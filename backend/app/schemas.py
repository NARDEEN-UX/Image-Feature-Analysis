"""API request and response models."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _odd_parameter(value: int) -> int:
    if value % 2 == 0:
        raise ValueError("must be an odd number")
    return value


class DetectionRequest(BaseModel):
    """Validated detector settings for an existing stored image."""

    model_config = ConfigDict(extra="forbid")

    image_id: str = Field(min_length=12, max_length=12, pattern=r"^[a-f0-9]{12}$")
    block_size: int = Field(default=3, ge=3, le=15)
    sobel_size: int = Field(default=3, ge=3, le=7)
    k: float = Field(default=0.04, ge=0.01, le=0.20)
    threshold: float = Field(default=0.01, ge=0.001, le=0.5)
    nms_size: int = Field(default=5, ge=3, le=21)
    max_corners: int = Field(default=500, ge=0, le=2000)

    _block_odd = field_validator("block_size")(_odd_parameter)
    _sobel_odd = field_validator("sobel_size")(_odd_parameter)
    _nms_odd = field_validator("nms_size")(_odd_parameter)


class ImagePayload(BaseModel):
    """Stored image metadata and a base64-encoded PNG."""

    image_id: str
    filename: str
    width: int
    height: int
    uploaded_at: datetime
    image_base64: str


class ImageListItem(BaseModel):
    """Compact image metadata used by the recent-images strip."""

    image_id: str
    filename: str
    width: int
    height: int
    uploaded_at: datetime
    thumbnail_base64: str


class MethodResult(BaseModel):
    corners: List[List[int]]
    time_ms: float
    nms_time_ms: float | None = None
    total_time_ms: float | None = None


class DetectionResponse(BaseModel):
    results: Dict[str, MethodResult]
    speedups: Dict[str, float]
    cached: bool
    structure_tensor_time_ms: float


class HealthResponse(BaseModel):
    status: str
    app: str


class ErrorResponse(BaseModel):
    detail: str
