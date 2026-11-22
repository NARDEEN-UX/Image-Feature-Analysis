<div align="center">

# Image Feature Analysis

### Harris, Shi-Tomasi & SIFT

*An interactive comparison of four corner detectors and a from-scratch SIFT matcher, implemented in NumPy and benchmarked against OpenCV.*

<br>

![Python](https://img.shields.io/badge/Python-3.10%2B-1e1c18?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-7b2d26?style=flat-square&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19-2f5d62?style=flat-square&logo=react&logoColor=white)
![NumPy](https://img.shields.io/badge/NumPy-2.x-4b5e8c?style=flat-square&logo=numpy&logoColor=white)
![OpenCV](https://img.shields.io/badge/OpenCV-4.11-b23a2e?style=flat-square&logo=opencv&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-7b2d26?style=flat-square&logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-1e1c18?style=flat-square)

<br>

![Image Feature Analysis home screen](docs/screenshots/01-hero.png)

*Figure 1 — Masthead, workflow steps, and primary actions.*

</div>

---

> **Abstract.** Image Feature Analysis turns two computer-vision notebooks into one interactive web application. Upload an image, move six parameters, and watch four corner implementations respond: Harris and Shi-Tomasi written from scratch in NumPy, and their OpenCV counterparts. Then choose two views and run a from-scratch SIFT pipeline — Gaussian scale space, difference-of-Gaussians extrema, orientation assignment, 128-D descriptors, Lowe's ratio test, and RANSAC. The app compares corner counts, execution time, agreement, and unique detections, and it renders keypoints, matches, overlays, and diffs as editorial figures. The numbers are honest, the scratch code is deliberately transparent, and the comparison is built to be fair.

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Quick start](#quick-start)
- [Usage](#usage)
- [API reference](#api-reference)
- [Parameters](#parameters)
- [Performance and caching](#performance-and-caching)
- [Troubleshooting](#troubleshooting)
- [Team](#team)
- [Acknowledgements](#acknowledgements)
- [License](#license)

---

## Overview

Corner detectors are the first step in many vision pipelines — stitching, tracking, reconstruction, and recognition all begin by finding repeatable points. Two classic responses dominate teaching and practice:

- **Harris** combines the two eigenvalues of the structure tensor into `R = det(M) − k·trace(M)²`.
- **Shi-Tomasi** keeps the smaller eigenvalue, `λ_min`, directly.

This project implements both from scratch using only NumPy and `math` — true 2-D convolution, Pascal-derived Sobel kernels, Gaussian weighting, non-maximum suppression, and the Shi-Tomasi square root. It then compares them against `cv2.cornerHarris` and `cv2.goodFeaturesToTrack` on the same image, with the same threshold, NMS window, and corner limit wherever possible.

The result is a tool that answers a concrete question: *what do the four implementations agree on, where do they differ, and how much of the difference is speed?* The second study extends the same interface to SIFT: a scale-invariant detector and descriptor built from scratch, matched with a ratio test, and verified with RANSAC on a pair of images.

---

## Features

- **Four detectors, one image.** Scratch Harris, OpenCV Harris, scratch Shi-Tomasi, and OpenCV goodFeaturesToTrack.
- **SIFT across two views.** Scale-space keypoints, orientation histograms, 128-D descriptors, SSD/NCC matching, Lowe's ratio test, and homography or fundamental RANSAC.
- **Live parameter tuning.** Six corner controls and fifteen SIFT controls, with presets, number inputs, and per-parameter reset.
- **Three comparison views.** Side-by-side grid, all-method overlay with a colour legend, and a scratch-vs-OpenCV diff.
- **Quantitative summary.** Corner counts, call time, NMS time, total time, speed-up, and overlap with the scratch reference.
- **Figure-style charts.** Log or linear scale, gridlines, and an accessible table fallback.
- **Persistent workspace.** Images are stored on the server; the selected image and per-image parameters survive a refresh.
- **Editorial interface.** Paper, ink, hairline rules, serif headings, and tabular data — no dashboard chrome.
- **Accessible by default.** Keyboard flow, focus trap in the zoom modal, `aria-live` notifications, and reduced-motion support.

---

## Screenshots

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/02-upload.png" alt="Input image panel with Taj Mahal grayscale preview" width="88%">
      <br>
      <em>Figure 2 — Input panel with the uploaded Taj Mahal (<code>CV (7).jpeg</code>, <code>600 × 399 px</code>, grayscale saved).</em>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/03-parameters.png" alt="Parameter presets and corner controls" width="88%">
      <br>
      <em>Figure 3 — Presets, six grouped corner controls, and the live-update switch.</em>
    </td>
  </tr>
</table>

<p align="center"><img src="docs/screenshots/04-results.png" alt="Four corner detector results on Taj Mahal" width="84%"></p>
<p align="center"><em>Figure 4 — Four corner detectors on the Taj Mahal (<code>CV (7).jpeg</code>): Scratch Harris (399 corners) vs. OpenCV <code>cornerHarris</code> (380 corners, 95% overlap, ×3.5 speed-up) and Scratch Shi-Tomasi (500 corners) vs. OpenCV <code>goodFeaturesToTrack</code> (500 corners, 92% overlap, ×20.9 speed-up).</em></p>

<p align="center"><img src="docs/screenshots/05-timing.png" alt="Execution time comparison chart on a logarithmic scale" width="78%"></p>
<p align="center"><em>Figure 5 — Execution time comparison chart on a logarithmic scale with an accessible table fallback.</em></p>

<p align="center"><img src="docs/screenshots/06-overlay.png" alt="Overlay of all four corner detectors" width="84%"></p>
<p align="center"><em>Figure 6 — All-method overlay view with detector toggles, colour legend, and dot opacity slider.</em></p>

<p align="center"><img src="docs/screenshots/07-diff.png" alt="Scratch versus OpenCV diff view" width="84%"></p>
<p align="center"><em>Figure 7 — Diff view separating shared corners (4 px radius: 378 Harris, 462 Shi-Tomasi) from implementation-only detections.</em></p>

<p align="center"><img src="docs/screenshots/11-zoom-modal.png" alt="Zoomed modal view on Great Sphinx" width="68%"></p>
<p align="center"><em>Figure 8 — Zoomed modal inspection on the Great Sphinx (<code>CV (1).jpeg</code>, Scratch Harris, 373 corners).</em></p>

<p align="center"><img src="docs/screenshots/08-sift-keypoints.png" alt="SIFT scale-space keypoints on articulated figurine" width="84%"></p>
<p align="center"><em>Figure 9 — SIFT scale-space keypoints on two poses of an articulated figurine (<code>CV (3).jpeg</code> and <code>CV (12).jpeg</code>: 190 and 240 keypoints with scale circles and dominant orientations).</em></p>

<p align="center"><img src="docs/screenshots/09-sift-matches-fundamental.png" alt="SIFT matching with NCC and Fundamental RANSAC" width="84%"></p>
<p align="center"><em>Figure 10 — SIFT matching across illumination and 3-D pose changes (<code>CV (3).jpeg</code> and <code>CV (12).jpeg</code>) using NCC descriptors (ratio 0.75) and Fundamental-matrix RANSAC (24 of 47 inliers, 51%).</em></p>

<p align="center"><img src="docs/screenshots/10-sift-matches-homography.png" alt="SIFT planar object matching in clutter with SSD and Homography RANSAC" width="84%"></p>
<p align="center"><em>Figure 11 — Planar object recognition under clutter, partial occlusion, scale, and rotation (<code>CV (9).jpeg</code> and <code>CV (10).jpeg</code>) using SSD descriptors (ratio 0.75) and Homography RANSAC (25 of 47 inliers, 53%).</em></p>

<p align="center"><img src="docs/screenshots/12-mobile.png" alt="Responsive single-column mobile layout" width="38%"></p>
<p align="center"><em>Figure 12 — Responsive single-column mobile layout at 390 px width.</em></p>

---

## How it works

### Pipeline

![Processing pipeline](docs/architecture.svg)

1. **Upload.** The image is decoded with OpenCV, resized so the longest side is at most 600 px, and converted to grayscale.
2. **Persist.** The processed grayscale PNG and metadata are written atomically to `backend/storage/images/`. Uploads are deduplicated by SHA-256.
3. **Detect.** `POST /api/detect` builds (or reuses) the structure tensor, evaluates both responses, applies NMS, and returns corners plus timings.
4. **Render.** React draws each result as a captioned figure and builds the summary, overlay, diff, and chart.

### Responses

**Harris**

```
R = det(M) − k · trace(M)²
```

**Shi-Tomasi**

```
λ_min = ½ ( (Sxx + Syy) − √((Sxx − Syy)² + 4Sxy²) )
```

`M = [[Sxx, Sxy], [Sxy, Syy]]` is the Gaussian-weighted structure tensor built from custom Sobel gradients.

### A fair comparison

- The scratch Harris and OpenCV `cornerHarris` maps share the same threshold, NMS window, and maximum corner count.
- `cv2.goodFeaturesToTrack` maps `qualityLevel` to the threshold and `minDistance` to the NMS window. Its Sobel kernel is fixed at 3×3 internally, so the Sobel slider affects only the other three methods.
- Scratch timings include the structure tensor, even when the tensor is reused from cache, so the reported comparison is not flattered by a warm cache.

### SIFT pipeline

SIFT is implemented from scratch in `backend/app/sift.py`; OpenCV is used only for image I/O, resizing, and RANSAC.

1. **Gaussian scale space.** Build `S + 3` blurred levels per octave. The first level is blurred to `initial_sigma`, and each subsequent level uses `k = 2^(1/S)`.
2. **Difference of Gaussians.** Subtract adjacent levels. A pixel becomes an extremum candidate only when it is a strict maximum or minimum in its 3×3×3 neighbourhood.
3. **Localisation.** Fit a 3-D quadratic to refine position and scale. Reject low-contrast candidates with the contrast threshold and edge-like candidates with the Hessian trace/determinant test.
4. **Keypoint filtering.** Apply exactly one of the notebook's branches: **Top-N** keeps the strongest `N` responses, while **Threshold + NMS** keeps responses above the contrast threshold and suppresses neighbours inside the suppression radius.
5. **Orientation.** Build a 36-bin gradient histogram over a `1.5σ` window. Peaks above 80% of the maximum create additional orientation copies.
6. **Descriptor.** Sample a rotated 4×4 grid of 8-bin gradient histograms, weight with a Gaussian, L2-normalise, clip at 0.2, and normalise again for a 128-D vector.
7. **Matching.** SSD or NCC finds the nearest and second-nearest descriptors. Lowe's ratio test keeps a candidate only when `d1 / d2 < ratio_threshold`; each surviving match carries its ratio and descriptor distance.
8. **Geometric verification.** Homography or fundamental RANSAC removes inconsistent pairs and reports each match's residual in pixels. A model is accepted only when it has at least `min_inliers` inliers.

```
D(x, y, σ) = L(x, y, kσ) − L(x, y, σ)
d1 / d2 < ratio threshold
```

Detection is cached per image and detection settings, so changing only the matcher, ratio, or RANSAC controls does not repeat the scale-space work.

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | React 19 + Vite 6 | Fast iteration, component model, no UI-framework overhead |
| Styling | Plain CSS with design tokens | Editorial look without a utility framework or extra dependencies |
| Data | Custom hooks + `fetch` | Small surface, no state library needed |
| Backend | FastAPI 0.115 | Threadpool offload, automatic validation, OpenAPI docs |
| Vision | NumPy 2 + OpenCV 4.11 | Transparent scratch implementations and optimized baselines |
| Persistence | Filesystem + JSON metadata | Simple, inspectable, no database required |

---

## Project structure

```text
Image-Feature-Analysis/
├── backend/
│   ├── app/
│   │   ├── main.py             FastAPI routes, lifespan, CORS, gzip
│   │   ├── detectors.py        Scratch Harris/Shi-Tomasi and comparison
│   │   ├── sift.py             Scale space, descriptors, matching, RANSAC
│   │   ├── schemas.py          Pydantic request/response models
│   │   └── image_store.py      Storage, dedupe, atomic writes, LRU caches
│   ├── requirements.txt
│   └── storage/images/         Runtime PNG + metadata (git-ignored)
├── frontend/
│   ├── index.html              Fonts, meta, favicon
│   └── src/
│       ├── App.jsx             Application composition and state
│       ├── api.js              API client
│       ├── styles.css          Editorial design system
│       ├── constants/strings.js
│       ├── hooks/              Persistence, corner detection, SIFT, toasts
│       ├── utils/              Corner matching and formatting
│       └── components/         Masthead, panels, figures, SIFT canvases, states
├── notebooks/
│   ├── Harris_and_lambda.ipynb Source-of-truth corner notebook
│   └── Scale_Invariant_Feature_Transform(SIFT).ipynb
├── images/                     Sample input images
├── docs/
│   ├── architecture.svg        Pipeline diagram
│   └── screenshots/            Application screenshots
└── README.md
```

---

## Quick start

### Prerequisites

- Python 3.10+
- Node 18+
- A modern browser

### 1. Backend

From the project root:

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API is then available at <http://localhost:8000> with interactive docs at <http://localhost:8000/docs>.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` to `http://localhost:8000`.

### 3. Try it

Click **Try a sample** to generate a small test image with clear corners, or upload your own PNG/JPG/WebP (10 MB or smaller). Corner detection starts automatically. For SIFT, upload a second view (or use two saved images) and choose the pair in **Image pair**.

---

## Usage

### 1 — Upload

Drag an image onto the dropzone, click to browse, or paste from the clipboard. The processed grayscale image is saved on the server and appears in **Recent images**.

### 2 — Tune

Use the sliders or number inputs. Presets give you a starting point:

| Preset | Intent |
|---|---|
| **Default** | Balanced, matches the notebook defaults |
| **Sensitive** | Low threshold, small windows, more corners |
| **Strict** | Large windows, high threshold, few strong corners |
| **Fast** | Small corner cap for quick iteration |

Turn **Live update** off if you want to change several controls before running. The app will show a pending marker and wait for **Run detection**.

### 3 — Compare

- **Grid** — four captioned figures, each with its corner count and timing.
- **Overlay** — all methods on one image. Toggle methods, adjust dot opacity, and read the legend.
- **Diff** — for each family, separate shared corners from points found only by the scratch implementation or only by OpenCV (4 px matching radius).
- **Summary** — a table of counts, call time, NMS time, total time, speed-up, and overlap with the scratch reference.
- **Chart** — execution time in milliseconds, log or linear scale.

Use the zoom button on a card for a larger view, or export the current results as JSON.

### 4 — Match with SIFT

The **SIFT & feature matching** section takes a pair of images:

- **Image A / Image B** — select two saved images, upload either slot, or reuse the current corner image.
- **Keypoint filtering** — choose either **Top-N** (a fixed budget of strongest responses) or **Threshold + NMS** (contrast floor plus radius suppression), matching the notebook's two substitute branches.
- **Keypoints** — inspect the detected scale-space keypoints, their size, and orientation; colour them by response, scale, or orientation.
- **Matches** — see ratio-test candidates and RANSAC inliers; outliers can be hidden. Colour lines by inlier/outlier, Lowe ratio, geometric residual, or the notebook's distinct-hue look, and cap the number of drawn lines.
- **Summary** — keypoint counts, candidate count, inlier count and ratio, plus detection, matching, and RANSAC timings.
- **Export matches** — download the full response as JSON.

Presets: **Default**, **Balanced**, **Fast** (fewer octaves and scales), and **Detailed** (denser scale space). The Fast preset is the best starting point on a laptop.

---

## API reference

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | Service status |
| `POST` | `/api/upload` | Upload and process one image (multipart) |
| `GET` | `/api/images` | Twenty most recent images with thumbnails |
| `GET` | `/api/images/{image_id}` | Restore one image and its processed PNG |
| `DELETE` | `/api/images/{image_id}` | Remove one image |
| `POST` | `/api/detect` | Run the four corner methods for a stored image |
| `POST` | `/api/sift/match` | Detect SIFT keypoints in two images and match them |

### `POST /api/detect`

Request body:

```json
{
  "image_id": "0123456789ab",
  "block_size": 3,
  "sobel_size": 3,
  "k": 0.04,
  "threshold": 0.01,
  "nms_size": 5,
  "max_corners": 500
}
```

Response:

```json
{
  "results": {
    "scratch_harris": { "corners": [[x, y]], "time_ms": 0.0 },
    "opencv_harris": { "corners": [[x, y]], "time_ms": 0.0, "nms_time_ms": 0.0, "total_time_ms": 0.0 },
    "scratch_shi_tomasi": { "corners": [[x, y]], "time_ms": 0.0 },
    "opencv_good_features": { "corners": [[x, y]], "time_ms": 0.0 }
  },
  "speedups": { "harris": 1.0, "shi_tomasi": 1.0 },
  "cached": false,
  "structure_tensor_time_ms": 0.0
}
```

Constraints are enforced by Pydantic: `block_size` 3–15 odd, `sobel_size` 3–7 odd, `k` 0.01–0.20, `threshold` 0.001–0.5, `nms_size` 3–21 odd, `max_corners` 0–2000.

### `POST /api/sift/match`

Request body:

```json
{
  "image_id_a": "0123456789ab",
  "image_id_b": "abcdef012345",
  "kernel_size": 7,
  "s": 3,
  "initial_sigma": 1.6,
  "num_octaves": 3,
  "contrast_threshold": 0.03,
  "edge_threshold": 10.0,
  "upsample_2x": false,
  "keypoint_filter": "top_n",
  "max_keypoints": 200,
  "suppression_radius": 5,
  "ratio_threshold": 0.8,
  "matcher": "ssd",
  "ransac_method": "fundamental",
  "ransac_threshold": 4.0,
  "min_inliers": 8
}
```

Response (abridged):

```json
{
  "image_a": {
    "image_id": "0123456789ab",
    "filename": "view-a.png",
    "width": 600,
    "height": 400,
    "keypoints": [{ "x": 0.0, "y": 0.0, "scale": 2.0, "orientation": 0.0, "response": 0.0, "octave": 0, "level": 0 }],
    "keypoint_count": 200,
    "raw_keypoint_count": 1240,
    "time_ms": 0.0,
    "cached": false
  },
  "image_b": { "keypoint_count": 180, "raw_keypoint_count": 980, "time_ms": 0.0, "cached": false },
  "matcher": "ssd",
  "ransac_method": "fundamental",
  "candidate_count": 42,
  "inlier_count": 31,
  "inlier_ratio": 0.738,
  "matches": [{ "index_a": 0, "index_b": 0, "x1": 0.0, "y1": 0.0, "x2": 0.0, "y2": 0.0, "inlier": true, "ratio": 0.62, "distance": 118.4, "error": 1.7 }],
  "descriptor_dimension": 128,
  "timings": { "detect_a_ms": 0.0, "detect_b_ms": 0.0, "match_ms": 0.0, "ransac_ms": 0.0, "total_ms": 0.0 },
  "parameters": {}
}
```

`kernel_size` must be one of 3, 5, 7, 9, 11, 13, or 15. `keypoint_filter` is `top_n` or `threshold_suppression`; `max_keypoints` is used only by Top-N and `suppression_radius` only by Threshold + NMS. `matcher` is `ssd` or `ncc`; `ransac_method` is `none`, `homography`, or `fundamental`. Each match reports its Lowe `ratio`, descriptor `distance`, and geometric `error` in pixels (`null` when RANSAC is off).

---

## Parameters

| Parameter | Typical range | Default | Notes |
|---|---|---|---|
| Block size | 3 – 15 (odd) | 3 | Gaussian neighbourhood |
| Sobel kernel | 3, 5, 7 | 3 | Not used internally by goodFeaturesToTrack |
| Harris k | 0.04 – 0.06 | 0.04 | Harris only |
| Threshold | 0.001 – 0.1 | 0.01 | Fraction of strongest response |
| NMS window | 3 – 15 (odd) | 5 | Local-maximum neighbourhood |
| Max corners | 0 – 2000 | 500 | 0 means no limit |

**Quick tuning recipe**

1. Start with the defaults.
2. Too many noisy points? Raise the threshold, or increase the block or Sobel size.
3. Missing real corners? Lower the threshold or `k`.
4. Several dots on the same corner? Increase the NMS window.
5. Compare the titles: the scratch versions are slower by design.

### SIFT parameters

| Parameter | Typical range | Default | Notes |
|---|---|---|---|
| Blur kernel | 3–15 (odd) | 7 | Gaussian kernel for every scale-space level |
| Scales per octave | 2–5 | 3 | More levels give denser scale coverage |
| Octaves | 2–4 | 3 | Each octave halves the image |
| Initial sigma | 1.0–2.0 | 1.6 | Assumed blur of the first level |
| Contrast threshold | 0.01–0.08 | 0.03 | Minimum refined DoG response; also the Threshold + NMS floor |
| Edge threshold | 5–15 | 10 | Higher values keep more edge-like keypoints |
| Keypoint filter | Top-N / Threshold + NMS | Top-N | Two substitutes, never combined |
| Max keypoints (Top-N) | 100–500 | 200 | Strongest keypoints before orientation assignment |
| Suppression radius | 3–15 px | 5 | Threshold + NMS neighbourhood radius |
| Ratio threshold | 0.7–0.9 | 0.8 | Lowe ratio test; lower is stricter |
| Matcher | SSD / NCC | SSD | NCC is less sensitive to brightness changes |
| RANSAC model | None / H / F | Fundamental | Fundamental needs at least eight matches |
| RANSAC threshold | 2–8 px | 4 | Reprojection tolerance |
| Min inliers | 8–30 | 8 | Model acceptance floor |

**SIFT tuning recipe**

1. Start with **Fast** or **Default** and two views of the same scene.
2. No keypoints? Lower the contrast threshold, then add an octave.
3. Too many weak keypoints? Raise the contrast threshold, or switch to Threshold + NMS and increase the suppression radius.
4. Matches look random? Lower the ratio threshold to 0.75 and try NCC, then use the quality colouring to see which matches are weak.
5. RANSAC rejects plausible matches? Raise the RANSAC threshold, or switch between homography and fundamental.
6. Too slow? Use the Fast preset: fewer octaves, fewer scales, and a smaller kernel.

---

## Performance and caching

- Uploads are limited to 10 MB and downscaled to 600 px on the longest side.
- The backend keeps bounded LRU caches for decoded images (8), structure tensors (12), and SIFT detections (6).
- The tensor cache is keyed by `(image_id, block_size, sobel_size)`. Changing only `k`, threshold, NMS window, or max corners does not repeat convolution.
- The SIFT cache is keyed by image plus detection settings, including `keypoint_filter`, `max_keypoints`, and `suppression_radius`. Changing the matcher, ratio threshold, or RANSAC settings reuses the keypoints and descriptors.
- Tensor and SIFT computation run outside the store lock, so concurrent requests are not serialised.
- Images older than seven days are removed, and at most twenty images are retained.
- The scratch implementations are intentionally slower: convolution, NMS, scale-space construction, and descriptor sampling are Python/NumPy loops. The speed-up and timing figures quantify exactly that cost.

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `Can't reach the server` | Backend not running | Start Uvicorn on port 8000, then click **Retry** |
| CORS error | Frontend not on port 5173 | Use <http://localhost:5173> |
| Upload rejected | File over 10 MB | Downscale first, or increase the limit in `main.py` |
| Previous image missing | Storage was cleared | Upload again; the app clears the stale selection |
| Detection feels slow | Large block/Sobel on a large image | Use a preset with smaller windows, or turn off live update |
| Modal corners look offset | Container aspect ratio differs from the image | Fixed in the current build; the overlay now matches `object-fit: contain` |
| SIFT finds no keypoints | Contrast threshold too high, or too few octaves | Lower the contrast threshold and add an octave |
| SIFT matches look random | Ratio threshold too loose, or repeated texture | Lower the ratio threshold, try NCC, or use a more distinctive pair |
| RANSAC rejects every match | Threshold too small, or the pair has no consistent geometry | Raise the RANSAC threshold, switch models, or lower min inliers |
| SIFT is slow | Many octaves/scales on a large image | Use the Fast preset, turn off live update, lower max keypoints, or raise the suppression radius |

---

## Team

| Name | Role | Contributions |
|---|---|---|
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

---

## Acknowledgements

- **Source notebooks:** [`notebooks/Harris_and_lambda.ipynb`](notebooks/Harris_and_lambda.ipynb) and [`notebooks/Scale_Invariant_Feature_Transform(SIFT).ipynb`](notebooks/Scale_Invariant_Feature_Transform(SIFT).ipynb) — the detector definitions, SIFT pipeline, parameter guides, and comparison structure originate here.
- **Libraries:** NumPy, OpenCV, FastAPI, Pydantic, React, and Vite.
- **Interface:** editorial academic design system built with CSS custom properties.

---

## License

Released under the [MIT License](LICENSE).

---

<div align="center">

*Image Feature Analysis · Harris, Shi-Tomasi & SIFT*

</div>
