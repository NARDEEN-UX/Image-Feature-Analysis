"""Corner detector implementations ported directly from the source notebook."""

from __future__ import annotations

import math
import time
from typing import Dict, Tuple

import cv2
import numpy as np


Array = np.ndarray
Tensor = Tuple[Array, Array, Array]


def convolve2d(image: Array, kernel: Array) -> Array:
    """True 2-D convolution with reflect padding and shifted-slice accumulation."""
    kernel = np.flipud(np.fliplr(np.asarray(kernel, dtype=np.float64)))
    kh, kw = kernel.shape
    ph, pw = kh // 2, kw // 2
    height, width = image.shape
    padded = np.pad(
        image.astype(np.float64), ((ph, ph), (pw, pw)), mode="reflect"
    )
    output = np.zeros((height, width), dtype=np.float64)
    for i in range(kh):
        for j in range(kw):
            output += kernel[i, j] * padded[i : i + height, j : j + width]
    return output


def gaussian_kernel(block_size: int) -> Array:
    """Return the notebook's normalized Gaussian kernel."""
    if block_size % 2 == 0:
        block_size += 1
    sigma = 0.3 * ((block_size - 1) * 0.5 - 1) + 0.8
    axis = np.arange(block_size, dtype=np.float64) - (block_size - 1) / 2.0
    xx, yy = np.meshgrid(axis, axis)
    gaussian = np.exp(-(xx**2 + yy**2) / (2.0 * sigma**2))
    return gaussian / gaussian.sum()


def _pascal_row(n: int) -> list[int]:
    """Return the first n-element row of Pascal's triangle."""
    row = [1]
    for _ in range(n - 1):
        new = [1]
        for a in range(len(row) - 1):
            new.append(row[a] + row[a + 1])
        new.append(1)
        row = new
    return row


def sobel_kernels(size: int) -> Tuple[Array, Array]:
    """Build odd-size Sobel kernels from Pascal rows, as in the notebook."""
    if size < 3 or size % 2 == 0:
        raise ValueError("Sobel size must be odd and >= 3")
    smooth = _pascal_row(size)
    base = _pascal_row(size - 2)
    derivative = [0] * size
    for i, value in enumerate(base):
        derivative[i] -= value
        derivative[i + 2] += value
    kx = np.outer(
        np.array(smooth, dtype=np.float64), np.array(derivative, dtype=np.float64)
    )
    return kx, kx.T.copy()


def non_max_suppression(
    response: Array, nms_size: int, rel_threshold: float, max_corners: int = 0
) -> Array:
    """Return strongest local maxima as integer ``(x, y)`` pairs."""
    if response.max() <= 0:
        return np.empty((0, 2), dtype=int)
    if nms_size % 2 == 0:
        nms_size += 1
    radius = nms_size // 2
    height, width = response.shape
    padded = np.pad(response, radius, mode="constant", constant_values=-np.inf)
    local_max = np.full((height, width), -np.inf)
    for i in range(nms_size):
        for j in range(nms_size):
            local_max = np.maximum(
                local_max, padded[i : i + height, j : j + width]
            )
    mask = (response == local_max) & (
        response > rel_threshold * response.max()
    )
    ys, xs = np.nonzero(mask)
    order = np.argsort(-response[ys, xs])
    xs, ys = xs[order], ys[order]
    if max_corners and max_corners > 0:
        xs, ys = xs[:max_corners], ys[:max_corners]
    return np.column_stack((xs, ys))


def elementwise_sqrt(array: Array) -> Array:
    """Apply ``math.sqrt`` element by element, never ``np.sqrt``."""
    flat = array.ravel()
    output = np.fromiter(
        (math.sqrt(value) if value > 0.0 else 0.0 for value in flat),
        dtype=np.float64,
        count=flat.size,
    )
    return output.reshape(array.shape)


def structure_tensor(gray: Array, block_size: int, sobel_size: int) -> Tensor:
    """Compute Gaussian-weighted gradient products for the structure tensor."""
    kx, ky = sobel_kernels(sobel_size)
    ix = convolve2d(gray, kx)
    iy = convolve2d(gray, ky)
    gaussian = gaussian_kernel(block_size)
    sxx = convolve2d(ix * ix, gaussian)
    syy = convolve2d(iy * iy, gaussian)
    sxy = convolve2d(ix * iy, gaussian)
    return sxx, syy, sxy


def harris_from_tensor(
    tensor: Tensor, k: float, threshold: float, nms_size: int, max_corners: int
) -> Array:
    """Apply the Harris response and notebook NMS to a cached tensor."""
    sxx, syy, sxy = tensor
    determinant = sxx * syy - sxy * sxy
    trace = sxx + syy
    response = determinant - k * trace * trace
    return non_max_suppression(response, nms_size, threshold, max_corners)


def shi_tomasi_from_tensor(
    tensor: Tensor, threshold: float, nms_size: int, max_corners: int
) -> Array:
    """Apply the minimum-eigenvalue response and notebook NMS."""
    sxx, syy, sxy = tensor
    discriminant = (sxx - syy) ** 2 + 4.0 * sxy * sxy
    lambda_min = 0.5 * ((sxx + syy) - elementwise_sqrt(discriminant))
    return non_max_suppression(lambda_min, nms_size, threshold, max_corners)


def harris_detector(
    gray: Array,
    block_size: int = 3,
    sobel_size: int = 3,
    k: float = 0.04,
    threshold: float = 0.01,
    nms_size: int = 5,
    max_corners: int = 0,
) -> Tuple[Array, float]:
    """Run scratch Harris and return corners plus elapsed seconds."""
    started = time.perf_counter()
    tensor = structure_tensor(gray, block_size, sobel_size)
    corners = harris_from_tensor(tensor, k, threshold, nms_size, max_corners)
    return corners, time.perf_counter() - started


def shi_tomasi_detector(
    gray: Array,
    block_size: int = 3,
    sobel_size: int = 3,
    threshold: float = 0.01,
    nms_size: int = 5,
    max_corners: int = 0,
) -> Tuple[Array, float]:
    """Run scratch Shi-Tomasi and return corners plus elapsed seconds."""
    started = time.perf_counter()
    tensor = structure_tensor(gray, block_size, sobel_size)
    corners = shi_tomasi_from_tensor(tensor, threshold, nms_size, max_corners)
    return corners, time.perf_counter() - started


def compare_detectors(
    gray: Array,
    block_size: int,
    sobel_size: int,
    k: float,
    threshold: float,
    nms_size: int,
    max_corners: int,
    tensor: Tensor | None = None,
    tensor_time_seconds: float | None = None,
) -> Dict[str, object]:
    """Run all four notebook comparison methods using an optional cached tensor."""
    if tensor is None:
        tensor_started = time.perf_counter()
        tensor = structure_tensor(gray, block_size, sobel_size)
        tensor_time_seconds = time.perf_counter() - tensor_started
        cached = False
    else:
        cached = True
    assert tensor_time_seconds is not None

    started = time.perf_counter()
    scratch_harris = harris_from_tensor(
        tensor, k, threshold, nms_size, max_corners
    )
    scratch_harris_time = tensor_time_seconds + (time.perf_counter() - started)

    started = time.perf_counter()
    opencv_harris_response = cv2.cornerHarris(
        gray.astype(np.float32), block_size, sobel_size, k
    )
    opencv_harris_time = time.perf_counter() - started
    started = time.perf_counter()
    opencv_harris = non_max_suppression(
        opencv_harris_response.astype(np.float64),
        nms_size,
        threshold,
        max_corners,
    )
    opencv_harris_nms_time = time.perf_counter() - started

    started = time.perf_counter()
    scratch_shi = shi_tomasi_from_tensor(
        tensor, threshold, nms_size, max_corners
    )
    scratch_shi_time = tensor_time_seconds + (time.perf_counter() - started)

    started = time.perf_counter()
    points = cv2.goodFeaturesToTrack(
        (gray * 255.0).astype(np.uint8),
        maxCorners=int(max_corners) if max_corners > 0 else int(gray.size),
        qualityLevel=max(threshold, 1e-6),
        minDistance=nms_size,
        blockSize=block_size,
        useHarrisDetector=False,
    )
    opencv_shi_time = time.perf_counter() - started
    opencv_shi = (
        points.reshape(-1, 2).astype(int)
        if points is not None
        else np.empty((0, 2), dtype=int)
    )

    return {
        "results": {
            "scratch_harris": {
                "corners": scratch_harris.tolist(),
                "time_ms": scratch_harris_time * 1000.0,
            },
            "opencv_harris": {
                "corners": opencv_harris.tolist(),
                "time_ms": opencv_harris_time * 1000.0,
                "nms_time_ms": opencv_harris_nms_time * 1000.0,
                "total_time_ms": (opencv_harris_time + opencv_harris_nms_time)
                * 1000.0,
            },
            "scratch_shi_tomasi": {
                "corners": scratch_shi.tolist(),
                "time_ms": scratch_shi_time * 1000.0,
            },
            "opencv_good_features": {
                "corners": opencv_shi.tolist(),
                "time_ms": opencv_shi_time * 1000.0,
            },
        },
        "speedups": {
            "harris": scratch_harris_time
            / max(opencv_harris_time + opencv_harris_nms_time, 1e-12),
            "shi_tomasi": scratch_shi_time / max(opencv_shi_time, 1e-12),
        },
        "cached": cached,
        "structure_tensor_time_ms": tensor_time_seconds * 1000.0,
    }
