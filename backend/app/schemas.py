"""API request and response models."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _odd_parameter(value: int) -> int:
    if value % 2 == 0:
        raise ValueError("must be an odd number")
    return value


def _sift_kernel_parameter(value: int) -> int:
    if value not in (3, 5, 7, 9, 11, 13, 15):
        raise ValueError("must be one of 3, 5, 7, 9, 11, 13, 15")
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


class SiftDetectionOptions(BaseModel):
    """Shared SIFT scale-space and descriptor settings."""

    model_config = ConfigDict(extra="forbid")

    kernel_size: int = Field(default=7, ge=3, le=15)
    s: int = Field(default=3, ge=1, le=8)
    initial_sigma: float = Field(default=1.6, ge=0.5, le=5.0)
    num_octaves: int = Field(default=3, ge=1, le=6)
    contrast_threshold: float = Field(default=0.03, ge=0.001, le=0.2)
    edge_threshold: float = Field(default=10.0, ge=3.0, le=20.0)
    upsample_2x: bool = False
    keypoint_filter: Literal["top_n", "threshold_suppression"] = "top_n"
    max_keypoints: int = Field(default=200, ge=1, le=1000)
    suppression_radius: int = Field(default=5, ge=1, le=50)

    _kernel_size_allowed = field_validator("kernel_size")(_sift_kernel_parameter)


class SiftRequest(SiftDetectionOptions):
    """Two stored images plus matching and RANSAC settings."""

    image_id_a: str = Field(min_length=12, max_length=12, pattern=r"^[a-f0-9]{12}$")
    image_id_b: str = Field(min_length=12, max_length=12, pattern=r"^[a-f0-9]{12}$")
    ratio_threshold: float = Field(default=0.8, ge=0.5, le=1.0)
    matcher: Literal["ssd", "ncc"] = "ssd"
    ransac_method: Literal["none", "homography", "fundamental"] = "fundamental"
    ransac_threshold: float = Field(default=4.0, ge=0.5, le=20.0)
    min_inliers: int = Field(default=8, ge=4, le=100)


class SiftKeypoint(BaseModel):
    x: float
    y: float
    scale: float
    orientation: float | None = None
    response: float
    octave: int
    level: int


class SiftMatch(BaseModel):
    index_a: int
    index_b: int
    x1: float
    y1: float
    x2: float
    y2: float
    inlier: bool
    ratio: float
    distance: float
    error: float | None = None


class SiftImageResult(BaseModel):
    image_id: str
    filename: str
    width: int
    height: int
    keypoints: List[SiftKeypoint]
    keypoint_count: int
    raw_keypoint_count: int
    time_ms: float
    cached: bool


class SiftTimings(BaseModel):
    match_ms: float
    ransac_ms: float
    total_ms: float


class SiftResponse(BaseModel):
    image_a: SiftImageResult
    image_b: SiftImageResult
    matcher: str
    ransac_method: str
    candidate_count: int
    inlier_count: int
    inlier_ratio: float
    matches: List[SiftMatch]
    descriptor_dimension: int
    timings: SiftTimings
    parameters: Dict[str, Any]


class HealthResponse(BaseModel):
    status: str
    app: str
