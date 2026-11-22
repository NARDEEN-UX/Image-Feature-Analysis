"""SIFT keypoint detection, description, and matching.

This is a direct port of ``notebooks/Scale_Invariant_Feature_Transform(SIFT).ipynb``
with two implementation changes that keep the notebook semantics but make it
usable from a web request:

* Gaussian blurs reuse the vectorised ``convolve2d`` from ``detectors.py``.
* Scale-space extrema are found with NumPy neighbourhood reductions instead of
  a Python loop over every pixel.

Everything else - the DoG pyramid, 3-D quadratic refinement, edge rejection,
orientation histogram, 4x4x8 descriptor, Lowe ratio test, and RANSAC - follows
the notebook.
"""

from __future__ import annotations

import math
import time
from typing import Any, Dict, List, NamedTuple, Sequence, Tuple

import cv2
import numpy as np

from .detectors import convolve2d


Array = np.ndarray


class CandidateMatch(NamedTuple):
    """One ratio-test survivor with the quality numbers used for colouring."""

    index_a: int
    index_b: int
    ratio: float
    distance: float


ALLOWED_KERNEL_SIZES = (3, 5, 7, 9, 11, 13, 15)
DESCRIPTOR_DIMENSION = 128
DEFAULT_GRID_SIZE = 4
DEFAULT_ORIENTATION_BINS = 36
DEFAULT_DESCRIPTOR_BINS = 8


def gaussian_kernel(kernel_size: int, sigma: float = 1.0) -> Array:
    """Return a normalized 2-D Gaussian kernel, as in the notebook."""
    if kernel_size not in ALLOWED_KERNEL_SIZES:
        raise ValueError(
            f"kernel_size must be one of {ALLOWED_KERNEL_SIZES}, got {kernel_size}."
        )
    if sigma <= 0:
        raise ValueError("sigma must be positive.")
    radius = kernel_size // 2
    x, y = np.mgrid[-radius : radius + 1, -radius : radius + 1]
    kernel = np.exp(-(x**2 + y**2) / (2.0 * sigma**2))
    return kernel / kernel.sum()


def gaussian_blur(image: Array, kernel_size: int, sigma: float = 1.0) -> Array:
    """Blur with the notebook's Gaussian kernel and reflect padding."""
    return convolve2d(image.astype(np.float64), gaussian_kernel(kernel_size, sigma))


def central_diff_gradient(image: Array) -> Tuple[Array, Array]:
    """Classic SIFT central-difference gradient and orientation in degrees."""
    padded = np.pad(image.astype(np.float64), pad_width=1, mode="reflect")
    gx = 0.5 * (padded[1:-1, 2:] - padded[1:-1, :-2])
    gy = 0.5 * (padded[2:, 1:-1] - padded[:-2, 1:-1])
    magnitude = np.hypot(gx, gy)
    orientation = np.mod(np.arctan2(gy, gx) * (180.0 / np.pi), 360.0)
    return magnitude, orientation


def gaussian_pyramid(
    image: Array,
    kernel_size: int,
    s: int = 3,
    initial_sigma: float = 1.6,
    assumed_blur: float = 0.5,
) -> List[Array]:
    """Build the Gaussian pyramid for one octave (``S + 3`` levels)."""
    if s < 1:
        raise ValueError("s must be at least 1.")
    init_sigma_diff = math.sqrt(max(initial_sigma**2 - assumed_blur**2, 1e-6))
    pyramid = [gaussian_blur(image, kernel_size, init_sigma_diff)]
    levels = s + 3
    k = 2.0 ** (1.0 / s)

    for level in range(1, levels):
        sigma_prev = initial_sigma * (k ** (level - 1))
        sigma_curr = initial_sigma * (k**level)
        sigma_inc = math.sqrt(max(sigma_curr**2 - sigma_prev**2, 1e-6))
        pyramid.append(gaussian_blur(pyramid[-1], kernel_size, sigma_inc))
    return pyramid


def dog_pyramid(
    image: Array,
    kernel_size: int,
    s: int = 3,
    initial_sigma: float = 1.6,
    num_octaves: int = 3,
    upsample_2x: bool = False,
) -> Tuple[List[List[Array]], List[List[Array]]]:
    """Build Gaussian and difference-of-Gaussian pyramids across octaves."""
    if num_octaves < 1:
        raise ValueError("num_octaves must be at least 1.")
    gaussian_pyramids: List[List[Array]] = []
    dog_pyramids: List[List[Array]] = []

    if upsample_2x:
        height, width = image.shape
        current = cv2.resize(
            image.astype(np.float64),
            (width * 2, height * 2),
            interpolation=cv2.INTER_LINEAR,
        )
    else:
        current = image.astype(np.float64).copy()

    for _ in range(num_octaves):
        octave = gaussian_pyramid(current, kernel_size, s, initial_sigma)
        gaussian_pyramids.append(octave)
        dog_pyramids.append(
            [octave[index] - octave[index + 1] for index in range(len(octave) - 1)]
        )
        current = octave[s][::2, ::2]

    return gaussian_pyramids, dog_pyramids


def _refine_extrema(
    dog_octave: Sequence[Array],
    x: int,
    y: int,
    level: int,
    s: int,
    contrast_threshold: float = 0.03,
    edge_threshold: float = 10.0,
    max_attempts: int = 5,
) -> Dict[str, float] | None:
    """3-D quadratic interpolation plus contrast and edge rejection."""
    num_levels = len(dog_octave)
    height, width = dog_octave[0].shape
    scale_mult = (edge_threshold + 1.0) ** 2 / edge_threshold
    offset = np.zeros(3, dtype=np.float64)
    grad = np.zeros(3, dtype=np.float64)

    for _ in range(max_attempts):
        if (
            level < 1
            or level > num_levels - 2
            or y < 1
            or y > height - 2
            or x < 1
            or x > width - 2
        ):
            return None

        previous = dog_octave[level - 1]
        current = dog_octave[level]
        following = dog_octave[level + 1]

        dx = 0.5 * (current[y, x + 1] - current[y, x - 1])
        dy = 0.5 * (current[y + 1, x] - current[y - 1, x])
        ds = 0.5 * (following[y, x] - previous[y, x])
        grad = np.array([dx, dy, ds], dtype=np.float64)

        dxx = current[y, x + 1] - 2.0 * current[y, x] + current[y, x - 1]
        dyy = current[y + 1, x] - 2.0 * current[y, x] + current[y - 1, x]
        dss = following[y, x] - 2.0 * current[y, x] + previous[y, x]

        dxy = 0.25 * (
            current[y + 1, x + 1]
            - current[y + 1, x - 1]
            - current[y - 1, x + 1]
            + current[y - 1, x - 1]
        )
        dxs = 0.25 * (
            following[y, x + 1]
            - following[y, x - 1]
            - previous[y, x + 1]
            + previous[y, x - 1]
        )
        dys = 0.25 * (
            following[y + 1, x]
            - following[y - 1, x]
            - previous[y + 1, x]
            + previous[y - 1, x]
        )

        hessian = np.array(
            [[dxx, dxy, dxs], [dxy, dyy, dys], [dxs, dys, dss]],
            dtype=np.float64,
        )

        try:
            offset = -np.linalg.solve(hessian, grad)
        except np.linalg.LinAlgError:
            return None

        if np.max(np.abs(offset)) < 0.5:
            break

        x += int(round(offset[0]))
        y += int(round(offset[1]))
        level += int(round(offset[2]))

    if (
        level < 1
        or level > num_levels - 2
        or y < 1
        or y > height - 2
        or x < 1
        or x > width - 2
    ):
        return None

    extrema_value = abs(dog_octave[level][y, x] + 0.5 * np.dot(grad, offset))
    if extrema_value < contrast_threshold / s:
        return None

    trace = dxx + dyy
    determinant = dxx * dyy - dxy * dxy
    if determinant <= 0:
        return None
    if (trace * trace) / determinant >= scale_mult:
        return None

    return {
        "x_local": float(x + offset[0]),
        "y_local": float(y + offset[1]),
        "l_refined": float(level + offset[2]),
        "l_idx": int(level),
        "response": float(extrema_value),
    }


def _octave_candidates(dog_octave: Sequence[Array], s: int) -> List[Tuple[int, int, int]]:
    """Return integer ``(x, y, level)`` candidates for one octave.

    A pixel is a candidate when it is the maximum or minimum of its 3x3x3
    neighbourhood across the previous, current, and next DoG levels. The
    notebook does this with three Python loops per pixel; here the same test is
    expressed as NumPy reductions and only surviving candidates enter Python.
    """
    candidates: List[Tuple[int, int, int]] = []
    for level in range(1, s + 1):
        previous = dog_octave[level - 1]
        current = dog_octave[level]
        following = dog_octave[level + 1]
        height, width = current.shape
        stack = np.stack([previous, current, following])

        padded_max = np.pad(
            stack, ((1, 1), (1, 1), (1, 1)), mode="constant", constant_values=-np.inf
        )
        padded_min = np.pad(
            stack, ((1, 1), (1, 1), (1, 1)), mode="constant", constant_values=np.inf
        )
        maximum = np.full((height, width), -np.inf, dtype=np.float64)
        minimum = np.full((height, width), np.inf, dtype=np.float64)

        for d_level in range(3):
            for d_y in range(3):
                for d_x in range(3):
                    if d_level == 1 and d_y == 1 and d_x == 1:
                        continue
                    max_patch = padded_max[
                        d_level + 1,
                        d_y : d_y + height,
                        d_x : d_x + width,
                    ]
                    min_patch = padded_min[
                        d_level + 1,
                        d_y : d_y + height,
                        d_x : d_x + width,
                    ]
                    maximum = np.maximum(maximum, max_patch)
                    minimum = np.minimum(minimum, min_patch)

        # Strict comparisons avoid treating flat plateaus (common in line art
        # and clipped photos) as thousands of extrema. Standard SIFT uses the
        # same strict test; the notebook's ``>=``/``<=`` is equivalent away from
        # exact ties.
        mask = (current > maximum) | (current < minimum)
        ys, xs = np.nonzero(mask)
        candidates.extend((int(x), int(y), level) for y, x in zip(ys, xs))
    return candidates


def get_key_points(
    dog_pyramids: Sequence[Sequence[Array]],
    s: int = 3,
    initial_sigma: float = 1.6,
    contrast_threshold: float = 0.03,
    edge_threshold: float = 10.0,
    upsample_2x: bool = False,
) -> List[Dict[str, Any]]:
    """Find and refine keypoints across all octaves."""
    keypoints: List[Dict[str, Any]] = []
    k = 2.0 ** (1.0 / s)
    coordinate_scale = 0.5 if upsample_2x else 1.0

    for octave_index, octave in enumerate(dog_pyramids):
        for x, y, level in _octave_candidates(octave, s):
            refined = _refine_extrema(
                octave,
                x,
                y,
                level,
                s,
                contrast_threshold=contrast_threshold,
                edge_threshold=edge_threshold,
            )
            if refined is None:
                continue

            scale = (
                initial_sigma
                * (2.0**octave_index)
                * (k ** refined["l_refined"])
                * coordinate_scale
            )
            keypoints.append(
                {
                    "x": refined["x_local"] * (2.0**octave_index) * coordinate_scale,
                    "y": refined["y_local"] * (2.0**octave_index) * coordinate_scale,
                    "x_oct": refined["x_local"],
                    "y_oct": refined["y_local"],
                    "octave": octave_index,
                    "level": refined["l_idx"],
                    "scale": scale,
                    "scale_oct": initial_sigma * (k ** refined["l_refined"]),
                    "response": refined["response"],
                }
            )

    return keypoints


def filter_keypoints(
    keypoints: Sequence[Dict[str, Any]],
    mode: str = "top_n",
    n: int = 500,
    contrast_threshold: float = 0.03,
    radius: int = 5,
) -> List[Dict[str, Any]]:
    """Apply one of the notebook's two mutually exclusive keypoint filters.

    ``top_n`` keeps the ``n`` strongest responses. ``threshold_suppression``
    keeps responses above ``contrast_threshold`` and then greedily suppresses
    neighbours closer than ``radius`` pixels, exactly like the notebook. The
    notebook scans every accepted keypoint; here the same test uses a spatial
    grid so large threshold-mode keypoint sets stay responsive.
    """
    if not keypoints:
        return []

    if mode == "top_n":
        if n <= 0:
            return list(keypoints)
        return sorted(keypoints, key=lambda item: item["response"], reverse=True)[:n]

    if mode == "threshold_suppression":
        valid = [
            keypoint
            for keypoint in keypoints
            if keypoint["response"] >= contrast_threshold
        ]
        valid.sort(key=lambda item: item["response"], reverse=True)
        if radius <= 0:
            return valid

        radius_squared = float(radius) * float(radius)
        buckets: Dict[Tuple[int, int], List[Dict[str, Any]]] = {}
        filtered: List[Dict[str, Any]] = []

        for keypoint in valid:
            cell_x = int(math.floor(keypoint["x"] / radius))
            cell_y = int(math.floor(keypoint["y"] / radius))
            suppressed = False
            for offset_y in (-1, 0, 1):
                for offset_x in (-1, 0, 1):
                    for accepted in buckets.get((cell_x + offset_x, cell_y + offset_y), ()):
                        dx = keypoint["x"] - accepted["x"]
                        dy = keypoint["y"] - accepted["y"]
                        if dx * dx + dy * dy < radius_squared:
                            suppressed = True
                            break
                    if suppressed:
                        break
                if suppressed:
                    break
            if not suppressed:
                filtered.append(keypoint)
                buckets.setdefault((cell_x, cell_y), []).append(keypoint)
        return filtered

    raise ValueError(
        "keypoint filter mode must be 'top_n' or 'threshold_suppression'."
    )


def gradient_pyramid(
    gaussian_pyramids: Sequence[Sequence[Array]],
) -> List[List[Tuple[Array, Array]]]:
    """Compute magnitude and orientation for every Gaussian level."""
    return [
        [central_diff_gradient(level) for level in octave]
        for octave in gaussian_pyramids
    ]


def _smooth_histogram(histogram: Array) -> Array:
    """Six passes of the notebook's 0.25 / 0.5 / 0.25 circular smoother."""
    smoothed = histogram.copy()
    for _ in range(6):
        smoothed = (
            0.25 * np.roll(smoothed, 1)
            + 0.5 * smoothed
            + 0.25 * np.roll(smoothed, -1)
        )
    return smoothed


def assign_orientations(
    keypoints: Sequence[Dict[str, Any]],
    gradients: Sequence[Sequence[Tuple[Array, Array]]],
    num_bins: int = DEFAULT_ORIENTATION_BINS,
    peak_ratio: float = 0.8,
) -> List[Dict[str, Any]]:
    """Assign one or more canonical orientations to each keypoint."""
    oriented: List[Dict[str, Any]] = []
    bin_width = 360.0 / num_bins

    for keypoint in keypoints:
        octave = keypoint["octave"]
        level = keypoint["level"]
        center_x = keypoint["x_oct"]
        center_y = keypoint["y_oct"]
        sigma_oct = keypoint["scale_oct"]

        magnitude, orientation = gradients[octave][level]
        height, width = magnitude.shape

        radius = max(1, int(round(3.0 * 1.5 * sigma_oct)))
        weight_sigma = 1.5 * sigma_oct
        histogram = np.zeros(num_bins, dtype=np.float64)

        x_center = int(round(center_x))
        y_center = int(round(center_y))
        x_min = max(0, x_center - radius)
        x_max = min(width - 1, x_center + radius)
        y_min = max(0, y_center - radius)
        y_max = min(height - 1, y_center + radius)
        if x_min > x_max or y_min > y_max:
            continue

        for y in range(y_min, y_max + 1):
            for x in range(x_min, x_max + 1):
                dx = x - center_x
                dy = y - center_y
                if dx * dx + dy * dy <= radius * radius:
                    weight = math.exp(
                        -(dx * dx + dy * dy) / (2.0 * weight_sigma**2)
                    )
                    bin_index = int(math.floor(orientation[y, x] / bin_width)) % num_bins
                    histogram[bin_index] += magnitude[y, x] * weight

        smoothed = _smooth_histogram(histogram)
        maximum = float(np.max(smoothed))
        if maximum <= 1e-9:
            continue

        for bin_index in range(num_bins):
            left = smoothed[(bin_index - 1) % num_bins]
            center = smoothed[bin_index]
            right = smoothed[(bin_index + 1) % num_bins]
            if center >= left and center >= right and center >= peak_ratio * maximum:
                denominator = left - 2.0 * center + right
                delta = (
                    0.5 * (left - right) / denominator
                    if abs(denominator) > 1e-9
                    else 0.0
                )
                refined_bin = (bin_index + delta) % num_bins
                duplicate = dict(keypoint)
                duplicate["orientation"] = float((refined_bin * bin_width) % 360.0)
                oriented.append(duplicate)

    return oriented


def signature(
    keypoints: Sequence[Dict[str, Any]],
    gradients: Sequence[Sequence[Tuple[Array, Array]]],
    grid_size: int = DEFAULT_GRID_SIZE,
    num_bins: int = DEFAULT_DESCRIPTOR_BINS,
) -> List[Dict[str, Any]]:
    """Build the notebook's 4x4x8, L2-normalized, clipped SIFT descriptor."""
    bin_width = 360.0 / num_bins

    for keypoint in keypoints:
        octave = keypoint["octave"]
        level = keypoint["level"]
        center_x = keypoint["x_oct"]
        center_y = keypoint["y_oct"]
        sigma_oct = keypoint["scale_oct"]
        theta = math.radians(keypoint.get("orientation", 0.0))

        magnitude, orientation = gradients[octave][level]
        height, width = magnitude.shape

        histogram_width = 3.0 * sigma_oct
        half_window = int(
            round(0.5 * histogram_width * (grid_size + 1) * math.sqrt(2.0))
        )
        cos_theta = math.cos(-theta)
        sin_theta = math.sin(-theta)
        gaussian_sigma = 0.5 * (grid_size * histogram_width)

        descriptor = np.zeros((grid_size, grid_size, num_bins), dtype=np.float64)

        x_center = int(round(center_x))
        y_center = int(round(center_y))
        x_min = max(0, x_center - half_window)
        x_max = min(width - 1, x_center + half_window)
        y_min = max(0, y_center - half_window)
        y_max = min(height - 1, y_center + half_window)
        if x_min > x_max or y_min > y_max:
            keypoint["descriptor"] = np.zeros(
                grid_size * grid_size * num_bins, dtype=np.float64
            )
            continue

        for y in range(y_min, y_max + 1):
            for x in range(x_min, x_max + 1):
                dx = x - center_x
                dy = y - center_y
                rotated_x = cos_theta * dx - sin_theta * dy
                rotated_y = sin_theta * dx + cos_theta * dy

                cell_x = (rotated_x / histogram_width) + 0.5 * (grid_size - 1)
                cell_y = (rotated_y / histogram_width) + 0.5 * (grid_size - 1)

                if (
                    -1.0 < cell_x < grid_size
                    and -1.0 < cell_y < grid_size
                ):
                    relative_angle = (
                        orientation[y, x] - keypoint.get("orientation", 0.0)
                    ) % 360.0
                    orientation_bin = relative_angle / bin_width
                    weight = (
                        math.exp(
                            -(rotated_x**2 + rotated_y**2)
                            / (2.0 * gaussian_sigma**2)
                        )
                        * magnitude[y, x]
                    )

                    y0 = int(math.floor(cell_y))
                    x0 = int(math.floor(cell_x))
                    o0 = int(math.floor(orientation_bin)) % num_bins
                    dy_fraction = cell_y - y0
                    dx_fraction = cell_x - x0
                    do_fraction = orientation_bin - math.floor(orientation_bin)

                    for y_offset, y_weight in (
                        (0, 1.0 - dy_fraction),
                        (1, dy_fraction),
                    ):
                        yi = y0 + y_offset
                        if 0 <= yi < grid_size:
                            for x_offset, x_weight in (
                                (0, 1.0 - dx_fraction),
                                (1, dx_fraction),
                            ):
                                xj = x0 + x_offset
                                if 0 <= xj < grid_size:
                                    for o_offset, o_weight in (
                                        (0, 1.0 - do_fraction),
                                        (1, do_fraction),
                                    ):
                                        ok = (o0 + o_offset) % num_bins
                                        descriptor[yi, xj, ok] += (
                                            weight * y_weight * x_weight * o_weight
                                        )

        vector = descriptor.flatten()
        norm = np.linalg.norm(vector)
        if norm > 1e-6:
            vector /= norm
        vector = np.clip(vector, 0.0, 0.2)
        norm = np.linalg.norm(vector)
        if norm > 1e-6:
            vector /= norm
        keypoint["descriptor"] = vector

    return list(keypoints)


def detect_sift(
    gray: Array,
    kernel_size: int = 7,
    s: int = 3,
    initial_sigma: float = 1.6,
    num_octaves: int = 3,
    contrast_threshold: float = 0.03,
    edge_threshold: float = 10.0,
    upsample_2x: bool = False,
    keypoint_filter: str = "top_n",
    max_keypoints: int = 200,
    suppression_radius: int = 5,
) -> Dict[str, Any]:
    """Run the full SIFT detection and description pipeline for one image.

    ``keypoint_filter`` selects exactly one of the notebook's two branches:
    ``top_n`` or ``threshold_suppression``.
    """
    started = time.perf_counter()
    gaussian_pyramids, dog_pyramids = dog_pyramid(
        gray,
        kernel_size,
        s,
        initial_sigma,
        num_octaves,
        upsample_2x=upsample_2x,
    )
    keypoints = get_key_points(
        dog_pyramids,
        s,
        initial_sigma,
        contrast_threshold,
        edge_threshold,
        upsample_2x=upsample_2x,
    )
    raw_keypoint_count = len(keypoints)
    keypoints = filter_keypoints(
        keypoints,
        mode=keypoint_filter,
        n=max_keypoints,
        contrast_threshold=contrast_threshold,
        radius=suppression_radius,
    )
    gradients = gradient_pyramid(gaussian_pyramids)
    oriented = assign_orientations(keypoints, gradients)
    described = signature(oriented, gradients)
    return {
        "keypoints": described,
        "raw_keypoint_count": raw_keypoint_count,
        "time_ms": (time.perf_counter() - started) * 1000.0,
        "octaves": len(gaussian_pyramids),
        "scales_per_octave": s,
        "descriptor_dimension": DESCRIPTOR_DIMENSION,
    }


def _descriptor_matrix(keypoints: Sequence[Dict[str, Any]]) -> Array:
    if not keypoints:
        return np.empty((0, DESCRIPTOR_DIMENSION), dtype=np.float64)
    return np.stack(
        [np.asarray(keypoint["descriptor"], dtype=np.float64) for keypoint in keypoints]
    )


def match_features_ssd_ratio(
    keypoints_a: Sequence[Dict[str, Any]],
    keypoints_b: Sequence[Dict[str, Any]],
    ratio_threshold: float = 0.8,
) -> List[CandidateMatch]:
    """Lowe ratio test on squared Euclidean descriptor distance."""
    if not keypoints_a or len(keypoints_b) < 2:
        return []

    descriptors_a = _descriptor_matrix(keypoints_a)
    descriptors_b = _descriptor_matrix(keypoints_b)
    matches: List[CandidateMatch] = []
    chunk = 64

    for start in range(0, len(descriptors_a), chunk):
        block = descriptors_a[start : start + chunk]
        difference = block[:, None, :] - descriptors_b[None, :, :]
        distance = np.einsum("ijk,ijk->ij", difference, difference)
        best_index = np.argmin(distance, axis=1)
        rows = np.arange(distance.shape[0])
        best_distance = distance[rows, best_index]
        second_distance = np.partition(distance, 1, axis=1)[:, 1]

        for offset in range(distance.shape[0]):
            if (
                second_distance[offset] > 0.0
                and best_distance[offset] / second_distance[offset] < ratio_threshold
            ):
                matches.append(
                    CandidateMatch(
                        index_a=start + offset,
                        index_b=int(best_index[offset]),
                        ratio=float(best_distance[offset] / second_distance[offset]),
                        distance=float(math.sqrt(best_distance[offset])),
                    )
                )

    return matches


def _standardize_descriptor(vector: Array, eps: float = 1e-12) -> Array:
    standard_deviation = float(np.std(vector))
    if standard_deviation < eps:
        return np.zeros_like(vector)
    return (vector - np.mean(vector)) / standard_deviation


def match_features_ncc_ratio(
    keypoints_a: Sequence[Dict[str, Any]],
    keypoints_b: Sequence[Dict[str, Any]],
    ratio_threshold: float = 0.8,
    eps: float = 1e-12,
) -> List[CandidateMatch]:
    """Lowe ratio test on normalized cross-correlation dissimilarity."""
    if not keypoints_a or len(keypoints_b) < 2:
        return []

    descriptors_a = _descriptor_matrix(keypoints_a)
    descriptors_b = _descriptor_matrix(keypoints_b)
    dimension = descriptors_a.shape[1]
    if dimension == 0:
        return []

    normed_a = np.stack(
        [_standardize_descriptor(row, eps=eps) for row in descriptors_a]
    )
    normed_b = np.stack(
        [_standardize_descriptor(row, eps=eps) for row in descriptors_b]
    )
    correlation = (normed_a @ normed_b.T) / float(dimension)

    best_index = np.argmax(correlation, axis=1)
    rows = np.arange(correlation.shape[0])
    best_correlation = correlation[rows, best_index]
    second_correlation = np.partition(correlation, -2, axis=1)[:, -2]

    matches: List[CandidateMatch] = []
    for offset in range(correlation.shape[0]):
        best_dissimilarity = max(0.0, 1.0 - float(best_correlation[offset]))
        second_dissimilarity = max(0.0, 1.0 - float(second_correlation[offset]))
        if (
            second_dissimilarity > eps
            and best_dissimilarity / second_dissimilarity < ratio_threshold
        ):
            matches.append(
                CandidateMatch(
                    index_a=offset,
                    index_b=int(best_index[offset]),
                    ratio=best_dissimilarity / second_dissimilarity,
                    distance=best_dissimilarity,
                )
            )
    return matches


def _geometric_errors(
    points_a: Array,
    points_b: Array,
    model: Array | None,
    method: str,
) -> Array:
    """Per-match geometric residual in pixels (reprojection or Sampson)."""
    count = len(points_a)
    if model is None or count == 0:
        return np.full(count, np.nan, dtype=np.float64)

    a = points_a.reshape(-1, 2).astype(np.float64)
    b = points_b.reshape(-1, 2).astype(np.float64)

    if method == "homography":
        projected = cv2.perspectiveTransform(
            a.reshape(-1, 1, 2), model
        ).reshape(-1, 2)
        return np.linalg.norm(projected - b, axis=1)

    ones = np.ones((count, 1), dtype=np.float64)
    x1 = np.hstack([a, ones])
    x2 = np.hstack([b, ones])
    fx1 = x1 @ model.T
    ftx2 = x2 @ model
    numerator = np.sum(x2 * fx1, axis=1) ** 2
    denominator = (
        fx1[:, 0] ** 2
        + fx1[:, 1] ** 2
        + ftx2[:, 0] ** 2
        + ftx2[:, 1] ** 2
    )
    with np.errstate(divide="ignore", invalid="ignore"):
        return np.sqrt(numerator / denominator)


def ransac_filter_matches(
    keypoints_a: Sequence[Dict[str, Any]],
    keypoints_b: Sequence[Dict[str, Any]],
    matches: Sequence[CandidateMatch],
    method: str = "fundamental",
    reprojection_threshold: float = 4.0,
    confidence: float = 0.99,
    max_iterations: int = 2000,
    min_inliers: int = 8,
) -> Tuple[List[CandidateMatch], Array | None, Array, Array]:
    """Filter matches with OpenCV RANSAC and return mask plus residuals."""
    if method not in ("homography", "fundamental"):
        raise ValueError("method must be 'homography' or 'fundamental'.")

    minimum_samples = 4 if method == "homography" else 8
    if not matches or len(matches) < minimum_samples:
        return (
            [],
            None,
            np.zeros(len(matches), dtype=bool),
            np.full(len(matches), np.nan, dtype=np.float64),
        )

    points_a = np.array(
        [
            [keypoints_a[match.index_a]["x"], keypoints_a[match.index_a]["y"]]
            for match in matches
        ],
        dtype=np.float64,
    ).reshape(-1, 1, 2)
    points_b = np.array(
        [
            [keypoints_b[match.index_b]["x"], keypoints_b[match.index_b]["y"]]
            for match in matches
        ],
        dtype=np.float64,
    ).reshape(-1, 1, 2)

    if method == "homography":
        model, mask = cv2.findHomography(
            points_a,
            points_b,
            method=cv2.RANSAC,
            ransacReprojThreshold=reprojection_threshold,
            maxIters=max_iterations,
            confidence=confidence,
        )
    else:
        model, mask = cv2.findFundamentalMat(
            points_a,
            points_b,
            method=cv2.FM_RANSAC,
            ransacReprojThreshold=reprojection_threshold,
            confidence=confidence,
            maxIters=max_iterations,
        )

    if model is None or mask is None:
        return (
            [],
            None,
            np.zeros(len(matches), dtype=bool),
            np.full(len(matches), np.nan, dtype=np.float64),
        )

    residuals = _geometric_errors(points_a, points_b, model, method)
    inlier_mask = mask.ravel().astype(bool)
    inlier_matches = [
        match for match, is_inlier in zip(matches, inlier_mask) if bool(is_inlier)
    ]
    if len(inlier_matches) < min_inliers:
        # The model is not accepted, so expose no accepted inliers to the API
        # even though OpenCV still returned a candidate mask.
        return [], model, np.zeros(len(matches), dtype=bool), residuals
    return inlier_matches, model, inlier_mask, residuals


def match_sift_pair(
    keypoints_a: Sequence[Dict[str, Any]],
    keypoints_b: Sequence[Dict[str, Any]],
    matcher: str = "ssd",
    ratio_threshold: float = 0.8,
    ransac_method: str = "fundamental",
    ransac_threshold: float = 4.0,
    min_inliers: int = 8,
) -> Dict[str, Any]:
    """Match two descriptor sets and optionally filter with RANSAC."""
    started = time.perf_counter()
    if matcher == "ncc":
        candidates = match_features_ncc_ratio(
            keypoints_a, keypoints_b, ratio_threshold=ratio_threshold
        )
    elif matcher == "ssd":
        candidates = match_features_ssd_ratio(
            keypoints_a, keypoints_b, ratio_threshold=ratio_threshold
        )
    else:
        raise ValueError("matcher must be 'ssd' or 'ncc'.")
    match_time_ms = (time.perf_counter() - started) * 1000.0

    ransac_time_ms = 0.0
    if ransac_method == "none":
        inlier_mask = np.ones(len(candidates), dtype=bool)
        residuals = np.full(len(candidates), np.nan, dtype=np.float64)
    else:
        ransac_started = time.perf_counter()
        _, _, inlier_mask, residuals = ransac_filter_matches(
            keypoints_a,
            keypoints_b,
            candidates,
            method=ransac_method,
            reprojection_threshold=ransac_threshold,
            min_inliers=min_inliers,
        )
        ransac_time_ms = (time.perf_counter() - ransac_started) * 1000.0

    matches: List[Dict[str, Any]] = []
    for index, candidate in enumerate(candidates):
        index_a = candidate.index_a
        index_b = candidate.index_b
        keypoint_a = keypoints_a[index_a]
        keypoint_b = keypoints_b[index_b]
        residual = float(residuals[index]) if index < len(residuals) else math.nan
        matches.append(
            {
                "index_a": int(index_a),
                "index_b": int(index_b),
                "x1": float(keypoint_a["x"]),
                "y1": float(keypoint_a["y"]),
                "x2": float(keypoint_b["x"]),
                "y2": float(keypoint_b["y"]),
                "inlier": bool(inlier_mask[index]) if index < len(inlier_mask) else False,
                "ratio": float(candidate.ratio),
                "distance": float(candidate.distance),
                "error": residual if math.isfinite(residual) else None,
            }
        )

    inlier_count = int(np.count_nonzero(inlier_mask)) if len(inlier_mask) else 0
    return {
        "matches": matches,
        "candidate_count": len(candidates),
        "inlier_count": inlier_count,
        "inlier_ratio": (inlier_count / len(candidates)) if candidates else 0.0,
        "match_time_ms": match_time_ms,
        "ransac_time_ms": ransac_time_ms,
    }
