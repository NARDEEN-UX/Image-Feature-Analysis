"""Persistent processed-image storage and bounded in-memory caches."""

from __future__ import annotations

import base64
import hashlib
import json
import os
import tempfile
import threading
import time
import uuid
from collections import OrderedDict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Iterable, Tuple

import cv2
import numpy as np

from .detectors import Tensor, structure_tensor
from .sift import detect_sift


MAX_SIDE = 600
MAX_IMAGES = 20
MAX_AGE_SECONDS = 7 * 24 * 60 * 60
IMAGE_CACHE_LIMIT = 8
TENSOR_CACHE_LIMIT = 12
SIFT_CACHE_LIMIT = 6


class ImageStore:
    """Store normalized grayscale PNGs and metadata with LRU memory caches."""

    def __init__(self, root: Path | None = None) -> None:
        self.root = root or Path(__file__).resolve().parents[1] / "storage" / "images"
        self.root.mkdir(parents=True, exist_ok=True)
        self._lock = threading.RLock()
        self._image_cache: OrderedDict[str, np.ndarray] = OrderedDict()
        self._tensor_cache: OrderedDict[Tuple[str, int, int], Tuple[Tensor, float]] = (
            OrderedDict()
        )
        self._sift_cache: OrderedDict[Tuple[Any, ...], Dict[str, Any]] = OrderedDict()

    def startup(self) -> None:
        """Remove stale and over-limit files when the API starts."""
        with self._lock:
            self.cleanup()

    @staticmethod
    def _metadata_path(image_id: str, root: Path) -> Path:
        return root / f"{image_id}.json"

    @staticmethod
    def _image_path(image_id: str, root: Path) -> Path:
        return root / f"{image_id}.png"

    @staticmethod
    def _now() -> datetime:
        return datetime.now(timezone.utc)

    @staticmethod
    def _atomic_write(path: Path, data: bytes) -> None:
        """Write beside the target and atomically replace it."""
        fd, temporary = tempfile.mkstemp(prefix=f".{path.name}.", dir=path.parent)
        try:
            with os.fdopen(fd, "wb") as handle:
                handle.write(data)
                handle.flush()
                os.fsync(handle.fileno())
            os.replace(temporary, path)
        finally:
            if os.path.exists(temporary):
                os.unlink(temporary)

    @staticmethod
    def _encode_png(gray: np.ndarray) -> bytes:
        success, encoded = cv2.imencode(".png", gray)
        if not success:
            raise ValueError("Could not encode the processed image as PNG.")
        return encoded.tobytes()

    @staticmethod
    def _decode_and_process(raw: bytes) -> np.ndarray:
        decoded = cv2.imdecode(np.frombuffer(raw, dtype=np.uint8), cv2.IMREAD_UNCHANGED)
        if decoded is None:
            raise ValueError("Could not read the uploaded file as an image.")
        # The notebook resizes the decoded color image before converting it to gray.
        # Keep that order so downscaled color images produce identical grayscale data.
        if decoded.ndim == 3:
            height, width = decoded.shape[:2]
            longest = max(height, width)
            if longest > MAX_SIDE:
                scale = MAX_SIDE / longest
                decoded = cv2.resize(
                    decoded,
                    (max(1, int(width * scale)), max(1, int(height * scale))),
                    interpolation=cv2.INTER_AREA,
                )
            if decoded.shape[2] == 4:
                gray = cv2.cvtColor(decoded, cv2.COLOR_BGRA2GRAY)
            else:
                gray = cv2.cvtColor(decoded, cv2.COLOR_BGR2GRAY)
        else:
            gray = decoded
        if gray.dtype != np.uint8:
            gray = cv2.normalize(gray, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
        height, width = gray.shape[:2]
        longest = max(height, width)
        if longest > MAX_SIDE:
            scale = MAX_SIDE / longest
            gray = cv2.resize(
                gray,
                (max(1, int(width * scale)), max(1, int(height * scale))),
                interpolation=cv2.INTER_AREA,
            )
        return gray

    @staticmethod
    def _metadata_from(path: Path) -> Dict[str, Any]:
        with path.open("r", encoding="utf-8") as handle:
            return json.load(handle)

    @staticmethod
    def _metadata_time(metadata: Dict[str, Any]) -> float:
        try:
            return datetime.fromisoformat(metadata["uploaded_at"]).timestamp()
        except (KeyError, ValueError, TypeError):
            return 0.0

    def _cache_image(self, image_id: str, gray: np.ndarray) -> np.ndarray:
        self._image_cache.pop(image_id, None)
        self._image_cache[image_id] = gray
        while len(self._image_cache) > IMAGE_CACHE_LIMIT:
            self._image_cache.popitem(last=False)
        return gray

    def _load_gray_unlocked(self, image_id: str) -> np.ndarray:
        cached = self._image_cache.get(image_id)
        if cached is not None:
            self._image_cache.move_to_end(image_id)
            return cached
        image_path = self._image_path(image_id, self.root)
        metadata_path = self._metadata_path(image_id, self.root)
        if not image_path.exists() or not metadata_path.exists():
            raise FileNotFoundError(f"Stored image '{image_id}' was not found.")
        gray = cv2.imdecode(
            np.frombuffer(image_path.read_bytes(), dtype=np.uint8), cv2.IMREAD_GRAYSCALE
        )
        if gray is None:
            raise FileNotFoundError(f"Stored image '{image_id}' could not be decoded.")
        return self._cache_image(image_id, gray)

    def get_gray(self, image_id: str) -> np.ndarray:
        """Load a grayscale image from the LRU cache or disk."""
        with self._lock:
            return self._load_gray_unlocked(image_id)

    def get_tensor(
        self, image_id: str, gray: np.ndarray, block_size: int, sobel_size: int
    ) -> Tuple[Tensor, float, bool]:
        """Get or build the structure tensor and return seconds plus cache status."""
        key = (image_id, block_size, sobel_size)
        with self._lock:
            cached = self._tensor_cache.get(key)
            if cached is not None:
                self._tensor_cache.move_to_end(key)
                tensor, elapsed = cached
                return tensor, elapsed, True

        # Convolution is CPU-bound; run it outside the lock so concurrent
        # detections for different images are not serialised.
        started = time.perf_counter()
        tensor = structure_tensor(gray.astype(np.float64) / 255.0, block_size, sobel_size)
        elapsed = time.perf_counter() - started

        with self._lock:
            cached = self._tensor_cache.get(key)
            if cached is not None:
                self._tensor_cache.move_to_end(key)
                return cached[0], cached[1], True
            self._tensor_cache[key] = (tensor, elapsed)
            while len(self._tensor_cache) > TENSOR_CACHE_LIMIT:
                self._tensor_cache.popitem(last=False)
            return tensor, elapsed, False

    def get_metadata(self, image_id: str) -> Dict[str, Any]:
        """Return stored metadata without reading or encoding the image payload."""
        with self._lock:
            self._load_gray_unlocked(image_id)
            return self._metadata_from(self._metadata_path(image_id, self.root))

    def get_sift(
        self, image_id: str, gray: np.ndarray, params: Dict[str, Any]
    ) -> Tuple[Dict[str, Any], bool]:
        """Get or build SIFT keypoints and descriptors for one image."""
        key = (
            image_id,
            params["kernel_size"],
            params["s"],
            params["initial_sigma"],
            params["num_octaves"],
            params["contrast_threshold"],
            params["edge_threshold"],
            params["upsample_2x"],
            params["keypoint_filter"],
            params["max_keypoints"],
            params["suppression_radius"],
        )
        with self._lock:
            cached = self._sift_cache.get(key)
            if cached is not None:
                self._sift_cache.move_to_end(key)
                return cached, True

        # SIFT is CPU-bound; keep it outside the store lock so a second image
        # can be processed concurrently.
        result = detect_sift(
            gray.astype(np.float64) / 255.0,
            kernel_size=params["kernel_size"],
            s=params["s"],
            initial_sigma=params["initial_sigma"],
            num_octaves=params["num_octaves"],
            contrast_threshold=params["contrast_threshold"],
            edge_threshold=params["edge_threshold"],
            upsample_2x=params["upsample_2x"],
            keypoint_filter=params["keypoint_filter"],
            max_keypoints=params["max_keypoints"],
            suppression_radius=params["suppression_radius"],
        )

        with self._lock:
            cached = self._sift_cache.get(key)
            if cached is not None:
                self._sift_cache.move_to_end(key)
                return cached, True
            self._sift_cache[key] = result
            while len(self._sift_cache) > SIFT_CACHE_LIMIT:
                self._sift_cache.popitem(last=False)
            return result, False

    def _payload_unlocked(self, image_id: str) -> Dict[str, Any]:
        metadata = self._metadata_from(self._metadata_path(image_id, self.root))
        png = self._image_path(image_id, self.root).read_bytes()
        return {
            **metadata,
            "image_base64": base64.b64encode(png).decode("ascii"),
        }

    def upload(self, raw: bytes, filename: str) -> Dict[str, Any]:
        """Process, deduplicate, atomically persist, cache, and return an image."""
        file_hash = hashlib.sha256(raw).hexdigest()
        safe_filename = Path(filename or "uploaded-image").name
        with self._lock:
            for metadata_path in self.root.glob("*.json"):
                try:
                    metadata = self._metadata_from(metadata_path)
                except (OSError, json.JSONDecodeError):
                    continue
                if metadata.get("sha256") == file_hash:
                    image_id = str(metadata["image_id"])
                    metadata["uploaded_at"] = self._now().isoformat()
                    metadata["filename"] = safe_filename
                    self._atomic_write(
                        metadata_path,
                        json.dumps(metadata, indent=2).encode("utf-8"),
                    )
                    self._load_gray_unlocked(image_id)
                    self.cleanup(keep_id=image_id)
                    return self._payload_unlocked(image_id)

            gray = self._decode_and_process(raw)
            image_id = uuid.uuid4().hex[:12]
            png = self._encode_png(gray)
            metadata = {
                "image_id": image_id,
                "filename": safe_filename,
                "width": int(gray.shape[1]),
                "height": int(gray.shape[0]),
                "uploaded_at": self._now().isoformat(),
                "sha256": file_hash,
            }
            self._atomic_write(self._image_path(image_id, self.root), png)
            self._atomic_write(
                self._metadata_path(image_id, self.root),
                json.dumps(metadata, indent=2).encode("utf-8"),
            )
            self._cache_image(image_id, gray)
            self.cleanup(keep_id=image_id)
            return {**metadata, "image_base64": base64.b64encode(png).decode("ascii")}

    def list_images(self) -> list[Dict[str, Any]]:
        """Return recent image metadata with small base64 thumbnails."""
        with self._lock:
            items: list[Dict[str, Any]] = []
            for metadata_path in self.root.glob("*.json"):
                try:
                    metadata = self._metadata_from(metadata_path)
                    image_id = str(metadata["image_id"])
                    gray = self._load_gray_unlocked(image_id)
                    height, width = gray.shape[:2]
                    scale = min(1.0, 160 / max(height, width))
                    thumbnail = gray
                    if scale < 1.0:
                        thumbnail = cv2.resize(
                            gray,
                            (max(1, int(width * scale)), max(1, int(height * scale))),
                            interpolation=cv2.INTER_AREA,
                        )
                    items.append(
                        {
                            "image_id": image_id,
                            "filename": metadata["filename"],
                            "width": metadata["width"],
                            "height": metadata["height"],
                            "uploaded_at": metadata["uploaded_at"],
                            "thumbnail_base64": base64.b64encode(
                                self._encode_png(thumbnail)
                            ).decode("ascii"),
                        }
                    )
                except (OSError, KeyError, json.JSONDecodeError, FileNotFoundError):
                    continue
            items.sort(key=lambda item: item["uploaded_at"], reverse=True)
            return items[:MAX_IMAGES]

    def get_payload(self, image_id: str) -> Dict[str, Any]:
        """Return a stored image payload or raise FileNotFoundError."""
        with self._lock:
            self._load_gray_unlocked(image_id)
            return self._payload_unlocked(image_id)

    def delete(self, image_id: str) -> None:
        """Delete an image and all associated memory caches."""
        with self._lock:
            image_path = self._image_path(image_id, self.root)
            metadata_path = self._metadata_path(image_id, self.root)
            if not image_path.exists() and not metadata_path.exists():
                raise FileNotFoundError(f"Stored image '{image_id}' was not found.")
            image_path.unlink(missing_ok=True)
            metadata_path.unlink(missing_ok=True)
            self._image_cache.pop(image_id, None)
            for key in [key for key in self._tensor_cache if key[0] == image_id]:
                self._tensor_cache.pop(key, None)
            for key in [key for key in self._sift_cache if key[0] == image_id]:
                self._sift_cache.pop(key, None)

    def cleanup(self, keep_id: str | None = None) -> None:
        """Delete images older than seven days and retain at most twenty."""
        records: list[tuple[Path, Dict[str, Any]]] = []
        now = time.time()
        for metadata_path in self.root.glob("*.json"):
            try:
                metadata = self._metadata_from(metadata_path)
                records.append((metadata_path, metadata))
            except (OSError, json.JSONDecodeError):
                continue
        records.sort(key=lambda pair: self._metadata_time(pair[1]), reverse=True)
        for index, (metadata_path, metadata) in enumerate(records):
            image_id = str(metadata.get("image_id", ""))
            too_old = now - self._metadata_time(metadata) > MAX_AGE_SECONDS
            over_limit = index >= MAX_IMAGES
            if image_id == keep_id:
                continue
            if too_old or over_limit:
                self._image_path(image_id, self.root).unlink(missing_ok=True)
                metadata_path.unlink(missing_ok=True)
                self._image_cache.pop(image_id, None)
                for key in [key for key in self._tensor_cache if key[0] == image_id]:
                    self._tensor_cache.pop(key, None)
                for key in [key for key in self._sift_cache if key[0] == image_id]:
                    self._sift_cache.pop(key, None)

