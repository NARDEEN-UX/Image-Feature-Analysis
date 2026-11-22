"""FastAPI application for Image Feature Analysis."""

from __future__ import annotations

import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, HTTPException, Path as ApiPath, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from .detectors import compare_detectors
from .image_store import ImageStore
from .schemas import (
    DetectionRequest,
    DetectionResponse,
    HealthResponse,
    ImageListItem,
    ImagePayload,
    SiftRequest,
    SiftResponse,
)
from .sift import DESCRIPTOR_DIMENSION, match_sift_pair


APP_NAME = "Image Feature Analysis"
MAX_UPLOAD_BYTES = 10 * 1024 * 1024

store = ImageStore()


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Prepare storage and remove stale images."""
    store.startup()
    yield


app = FastAPI(
    title="Image Feature Analysis API",
    description="Corner detection and SIFT feature matching, scratch NumPy vs OpenCV",
    version="1.1.0",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)


@app.get("/api/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok", app=APP_NAME)


@app.post("/api/upload", response_model=ImagePayload)
async def upload_image(file: UploadFile = File(...)) -> ImagePayload:
    """Decode and persist one processed grayscale image."""
    raw = await file.read()
    if len(raw) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image files must be 10 MB or smaller.")
    if not raw:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    try:
        payload = await run_in_threadpool(store.upload, raw, file.filename or "image")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return ImagePayload.model_validate(payload)


@app.get("/api/images", response_model=list[ImageListItem])
def list_images() -> list[ImageListItem]:
    return [ImageListItem.model_validate(item) for item in store.list_images()]


@app.get("/api/images/{image_id}", response_model=ImagePayload)
def get_image(image_id: str = ApiPath(pattern=r"^[a-f0-9]{12}$")) -> ImagePayload:
    try:
        payload = store.get_payload(image_id)
    except (FileNotFoundError, OSError) as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return ImagePayload.model_validate(payload)


@app.delete("/api/images/{image_id}")
def delete_image(image_id: str = ApiPath(pattern=r"^[a-f0-9]{12}$")) -> dict[str, str]:
    try:
        store.delete(image_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return {"status": "deleted", "image_id": image_id}


def _detect_sync(request: DetectionRequest) -> dict:
    gray_uint8 = store.get_gray(request.image_id)
    gray = gray_uint8.astype("float64") / 255.0
    tensor, tensor_time, cached = store.get_tensor(
        request.image_id, gray_uint8, request.block_size, request.sobel_size
    )
    return compare_detectors(
        gray,
        request.block_size,
        request.sobel_size,
        request.k,
        request.threshold,
        request.nms_size,
        request.max_corners,
        tensor=tensor,
        tensor_time_seconds=tensor_time,
    ) | {"cached": cached}


@app.post("/api/detect", response_model=DetectionResponse)
async def detect(request: DetectionRequest) -> DetectionResponse:
    """Run detection off the event loop and reuse cached structure tensors."""
    try:
        result = await run_in_threadpool(_detect_sync, request)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return DetectionResponse.model_validate(result)


def _public_keypoints(keypoints: list[dict]) -> list[dict]:
    """Strip descriptors before sending keypoints over the API."""
    return [
        {
            "x": float(keypoint["x"]),
            "y": float(keypoint["y"]),
            "scale": float(keypoint["scale"]),
            "orientation": (
                float(keypoint["orientation"])
                if keypoint.get("orientation") is not None
                else None
            ),
            "response": float(keypoint["response"]),
            "octave": int(keypoint["octave"]),
            "level": int(keypoint["level"]),
        }
        for keypoint in keypoints
    ]


def _sift_sync(request: SiftRequest) -> dict:
    started = time.perf_counter()
    params = request.model_dump()
    metadata_a = store.get_metadata(request.image_id_a)
    metadata_b = store.get_metadata(request.image_id_b)
    gray_a = store.get_gray(request.image_id_a)
    gray_b = store.get_gray(request.image_id_b)

    sift_a, cached_a = store.get_sift(request.image_id_a, gray_a, params)
    sift_b, cached_b = store.get_sift(request.image_id_b, gray_b, params)
    matching = match_sift_pair(
        sift_a["keypoints"],
        sift_b["keypoints"],
        matcher=request.matcher,
        ratio_threshold=request.ratio_threshold,
        ransac_method=request.ransac_method,
        ransac_threshold=request.ransac_threshold,
        min_inliers=request.min_inliers,
    )

    return {
        "image_a": {
            "image_id": request.image_id_a,
            "filename": metadata_a["filename"],
            "width": int(metadata_a["width"]),
            "height": int(metadata_a["height"]),
            "keypoints": _public_keypoints(sift_a["keypoints"]),
            "keypoint_count": len(sift_a["keypoints"]),
            "raw_keypoint_count": int(sift_a.get("raw_keypoint_count", len(sift_a["keypoints"]))),
            "time_ms": float(sift_a["time_ms"]),
            "cached": cached_a,
        },
        "image_b": {
            "image_id": request.image_id_b,
            "filename": metadata_b["filename"],
            "width": int(metadata_b["width"]),
            "height": int(metadata_b["height"]),
            "keypoints": _public_keypoints(sift_b["keypoints"]),
            "keypoint_count": len(sift_b["keypoints"]),
            "raw_keypoint_count": int(sift_b.get("raw_keypoint_count", len(sift_b["keypoints"]))),
            "time_ms": float(sift_b["time_ms"]),
            "cached": cached_b,
        },
        "matcher": request.matcher,
        "ransac_method": request.ransac_method,
        "candidate_count": matching["candidate_count"],
        "inlier_count": matching["inlier_count"],
        "inlier_ratio": matching["inlier_ratio"],
        "matches": matching["matches"],
        "descriptor_dimension": DESCRIPTOR_DIMENSION,
        "timings": {
            "match_ms": float(matching["match_time_ms"]),
            "ransac_ms": float(matching["ransac_time_ms"]),
            "total_ms": (time.perf_counter() - started) * 1000.0,
        },
        "parameters": params,
    }


@app.post("/api/sift/match", response_model=SiftResponse)
async def sift_match(request: SiftRequest) -> SiftResponse:
    """Detect SIFT keypoints in two images and match their descriptors."""
    try:
        result = await run_in_threadpool(_sift_sync, request)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return SiftResponse.model_validate(result)
