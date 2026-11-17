"""FastAPI application for Image Feature Analysis."""

from __future__ import annotations

from fastapi import FastAPI, File, HTTPException, Path as ApiPath, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware

from .detectors import compare_detectors
from .image_store import ImageStore
from .schemas import (
    DetectionRequest,
    DetectionResponse,
    HealthResponse,
    ImageListItem,
    ImagePayload,
)


APP_NAME = "Image Feature Analysis"
MAX_UPLOAD_BYTES = 10 * 1024 * 1024

app = FastAPI(
    title="Image Feature Analysis API",
    description="Corner detection comparison: scratch NumPy vs OpenCV",
    version="1.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

store = ImageStore()


@app.on_event("startup")
def startup() -> None:
    """Prepare storage and remove stale images."""
    store.startup()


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
