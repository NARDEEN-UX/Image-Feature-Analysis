<div align="center">

# Image Feature Analysis

### Harris · Shi-Tomasi · SIFT

**An interactive computer-vision lab that puts four corner detectors and a from-scratch SIFT pipeline side by side with OpenCV.**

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

<sub>Home screen: upload an image, try a generated sample, or open the workspace.</sub>

</div>

---

## Contents

- [What this is](#what-this-is)
- [Highlights](#highlights)
- [Gallery](#gallery)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Project layout](#project-layout)
- [Quick start](#quick-start)
- [Using the app](#using-the-app)
- [Colour modes](#colour-modes)
- [API reference](#api-reference)
- [Parameter reference](#parameter-reference)
- [Performance and caching](#performance-and-caching)
- [Troubleshooting](#troubleshooting)
- [Credits](#credits)
- [License](#license)

---

## What this is

Image Feature Analysis is a browser-based study of two foundational computer-vision problems.

**Corner detection.** Harris and Shi-Tomasi are implemented twice: once from scratch in NumPy and once with OpenCV. The scratch version performs its own convolution, builds Pascal-derived Sobel kernels, computes the Gaussian-weighted structure tensor, evaluates the response, and applies non-maximum suppression. The OpenCV version runs the same comparison with `cv2.cornerHarris` and `cv2.goodFeaturesToTrack`.

**Feature matching.** SIFT is implemented from scratch: Gaussian scale space, difference-of-Gaussians extrema, 3-D quadratic localisation, contrast and edge rejection, orientation histograms, 128-D descriptors, Lowe's ratio test, and geometric verification with homography or fundamental RANSAC. Only image resizing, perspective transforms, and RANSAC model fitting use OpenCV.

The interface is built for inspection rather than presentation. Every detector, parameter, keypoint, match, residual, and timing is visible. You can change one control and watch the four corner implementations diverge, or change the SIFT filter and see how the match set responds.

---

## Highlights

- **Four corner detectors on one image.** Scratch Harris, OpenCV Harris, scratch Shi-Tomasi, and OpenCV `goodFeaturesToTrack`, rendered as captioned figures.
- **A complete SIFT pipeline.** Scale-space detection, orientation assignment, 128-D descriptors, SSD/NCC matching, Lowe's ratio test, and homography or fundamental RANSAC.
- **Two keypoint filters, never combined.** Choose the notebook's **Top-N** branch or its **Threshold + NMS** branch. The unused control disappears, so the two strategies cannot be mixed accidentally.
- **Performance colouring.** Match lines can be coloured by inlier/outlier, Lowe ratio, geometric residual, or a distinct hue per match. Keypoints can be coloured by response, scale, or orientation.
- **Honest comparison.** The scratch Harris and OpenCV Harris maps share the same threshold, NMS window, and corner cap. Scratch timings include the structure tensor even when it is served from cache.
- **Quantitative summaries.** Corner counts, call time, NMS time, total time, speed-up, overlap, candidate-to-inlier ratios, and median residuals.
- **Three comparison views.** Side-by-side grid, all-method overlay, and a scratch-versus-OpenCV diff.
- **Persistent workspace.** Images live on the server; the selected image and per-image parameters survive a refresh through local storage.
- **Editorial interface.** Paper, ink, hairline rules, serif headings, and tabular data instead of dashboard chrome.
- **Accessible by default.** Keyboard flow, a focus trap in the zoom modal, `aria-live` notifications, and reduced-motion support.

---

## Gallery

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/02-upload.png" alt="Input panel with a grayscale Taj Mahal image" width="92%">
      <br>
      <sub><b>Input.</b> Upload, paste, or reuse a saved image. The server stores a 600 px grayscale PNG.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/03-parameters.png" alt="Corner parameter presets and controls" width="92%">
      <br>
      <sub><b>Controls.</b> Presets, six corner parameters, and a live-update switch.</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/04-results.png" alt="Four corner detector results on the Taj Mahal" width="86%">
</p>
<p align="center"><sub><b>Four detectors, one image.</b> Scratch Harris vs. OpenCV Harris and scratch Shi-Tomasi vs. OpenCV goodFeaturesToTrack, with counts, timings, and overlap.</sub></p>

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/06-overlay.png" alt="Overlay of all four corner detectors" width="92%">
      <br>
      <sub><b>Overlay.</b> Toggle methods, adjust dot opacity, and read the colour legend.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/07-diff.png" alt="Scratch versus OpenCV diff view" width="92%">
      <br>
      <sub><b>Diff.</b> Shared corners versus implementation-only detections at a 4 px matching radius.</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/08-sift-keypoints.png" alt="SIFT keypoints with scale circles and orientations" width="86%">
</p>
<p align="center"><sub><b>SIFT keypoints.</b> Scale circles and dominant orientations on two views of the same object.</sub></p>

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/09-sift-matches-fundamental.png" alt="SIFT matching with NCC and fundamental RANSAC" width="92%">
      <br>
      <sub><b>Fundamental RANSAC.</b> Matching across pose and illumination changes with NCC descriptors.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/screenshots/10-sift-matches-homography.png" alt="SIFT planar matching with SSD and homography RANSAC" width="92%">
      <br>
      <sub><b>Homography RANSAC.</b> Planar object matching under clutter, occlusion, scale, and rotation.</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/12-mobile.png" alt="Single-column mobile layout" width="38%">
</p>
<p align="center"><sub><b>Responsive layout.</b> The workspace collapses to a single column at mobile width.</sub></p>

---

## How it works

### System flow

![Processing pipeline](docs/architecture.svg)

1. **Upload.** The image is decoded with OpenCV, resized so its longest side is at most 600 px, converted to grayscale, and saved as a PNG.
2. **Persist.** The PNG and a JSON metadata file are written atomically to `backend/storage/images/`. Duplicate uploads are detected by SHA-256.
3. **Detect.** `POST /api/detect` reuses or builds the structure tensor, evaluates the four corner methods, applies NMS, and returns corners plus timings.
4. **Match.** `POST /api/sift/match` detects SIFT keypoints in both images, matches descriptors, optionally runs RANSAC, and returns keypoints, matches, residuals, and timings.
5. **Render.** React draws the figures, overlays, diff, summary, chart, and SIFT canvases.

### Corner detection

The structure tensor is built from custom Sobel gradients and a Gaussian window:

```
M = [[Sxx, Sxy],
     [Sxy, Syy]]
```

**Harris** combines the determinant and trace:

```
R = det(M) − k · trace(M)²
```

**Shi-Tomasi** keeps the smaller eigenvalue:

```
λ_min = ½ ( (Sxx + Syy) − √((Sxx − Syy)² + 4Sxy²) )
```

The scratch Shi-Tomasi implementation applies `math.sqrt` element by element, as in the source notebook, rather than calling `np.sqrt` on the whole array.

After the response map, a shared non-maximum suppression keeps the strongest local maximum inside each window, applies the relative threshold, and enforces the corner cap.

**What makes the comparison fair**

- Scratch Harris and OpenCV `cornerHarris` share the same threshold, NMS window, and maximum corner count.
- `cv2.goodFeaturesToTrack` maps `qualityLevel` to the threshold and `minDistance` to the NMS window. Its internal Sobel kernel is fixed at 3×3, so the Sobel slider affects only the other three methods.
- Scratch timings include the structure tensor even when it is reused from cache, so a warm cache does not flatter the comparison.

### SIFT pipeline

SIFT lives in `backend/app/sift.py`. The scale space and descriptors are NumPy; OpenCV is used for image resizing, perspective transforms, and RANSAC.

1. **Gaussian scale space.** Build `S + 3` blurred levels per octave. The first level is blurred to `initial_sigma`; each subsequent level uses `k = 2^(1/S)`.
2. **Difference of Gaussians.** Subtract adjacent levels. A pixel becomes an extremum candidate only when it is a strict maximum or minimum in its 3×3×3 neighbourhood.
3. **Localisation.** Fit a 3-D quadratic to refine position and scale. Reject low-contrast candidates with the contrast threshold and edge-like candidates with the Hessian trace/determinant test.
4. **Keypoint filtering.** Apply exactly one of the notebook's two branches: **Top-N** keeps the strongest `N` responses; **Threshold + NMS** keeps responses above the contrast threshold and greedily suppresses neighbours inside the suppression radius.
5. **Orientation.** Build a 36-bin gradient histogram over a `1.5σ` window. Peaks above 80% of the maximum create additional orientation copies.
6. **Descriptor.** Sample a rotated 4×4 grid of 8-bin gradient histograms, weight with a Gaussian, L2-normalise, clip at 0.2, and normalise again for a 128-D vector.
7. **Matching.** SSD or NCC finds the nearest and second-nearest descriptors. Lowe's ratio test keeps a candidate only when `d1 / d2 < ratio_threshold`. Each survivor carries its ratio and descriptor distance.
8. **Geometric verification.** Homography or fundamental RANSAC removes inconsistent pairs and reports each match's residual in pixels. A model is accepted only when it has at least `min_inliers` inliers.

```
D(x, y, σ) = L(x, y, kσ) − L(x, y, σ)
d1 / d2 < ratio threshold
```

The residual is Euclidean reprojection error for a homography and Sampson distance for a fundamental matrix. With RANSAC off, the residual is `null`.

Detection is cached per image and detection settings, so changing only the matcher, ratio, or RANSAC controls does not repeat the scale-space work.

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | React 19 + Vite 6 | Fast iteration, a component model, and no UI-framework overhead |
| Styling | Plain CSS with design tokens | The editorial look without a utility framework or extra dependencies |
| Data | Custom hooks + `fetch` | A small surface area; no state library needed |
| Backend | FastAPI 0.115 | Threadpool offload, automatic validation, and OpenAPI docs |
| Vision | NumPy 2 + OpenCV 4.11 | Transparent scratch implementations and optimised baselines |
| Persistence | Filesystem + JSON metadata | Simple, inspectable, and database-free |

---

## Project layout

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
│   ├── package.json
│   ├── vite.config.js          Dev server and /api proxy
│   └── src/
│       ├── App.jsx             Application composition and state
│       ├── api.js              API client
│       ├── styles.css          Editorial design system
│       ├── components/
│       │   ├── SiftCanvas.jsx          Keypoint and match drawing
│       │   ├── SiftWorkspace.jsx       SIFT state, views, legends
│       │   ├── SiftParameterPanel.jsx  Filter mode and SIFT controls
│       │   └── SiftColorLegend.jsx     Gradient and swatch legends
│       ├── constants/strings.js
│       ├── hooks/              Persistence, corner detection, SIFT, toasts
│       └── utils/              Corner matching, formatting, SIFT colours
├── notebooks/
│   ├── Harris_and_lambda.ipynb
│   └── Scale_Invariant_Feature_Transform(SIFT).ipynb
├── images/                     Sample input images
├── docs/
│   ├── architecture.svg        Pipeline diagram
│   └── screenshots/            Application screenshots
├── PROGRESS.md
├── LICENSE
└── README.md
```

---

## Quick start

### Prerequisites

- Python 3.10+
- Node 18+
- npm
- A modern browser

### 1. Backend

From the repository root:

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
# source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API is available at <http://localhost:8000>, with interactive documentation at <http://localhost:8000/docs>.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` to `http://localhost:8000`.

### 3. First run

Click **Try a sample** to generate a small test image with clear corners, or upload a PNG, JPG, or WebP file (10 MB or smaller). Corner detection starts automatically.

For SIFT, upload a second image or reuse a saved one, then choose the pair in the **SIFT** tab.

### Production build

```bash
cd frontend
npm run build
```

The static build is written to `frontend/dist/`. Serve it behind a reverse proxy that forwards `/api` to the FastAPI service.

---

## Using the app

The interface has four tabs: **Home**, **Corners**, **SIFT**, and **Guide**.

### Home

Start here. **Upload** opens a file picker, **Try a sample** generates a synthetic image with strong corners, and **Open the workspace** jumps to the Corners tab.

### Corners

1. If no image is loaded, drag one onto the dropzone, click to browse, or paste from the clipboard.
2. Choose a preset or move the six controls.
3. Keep **Live update** on for automatic runs, or turn it off and click **Run detection** when several changes are ready.
4. Switch between **Grid**, **Overlay**, and **Diff**.
5. Read the **Summary** table and the timing chart.
6. Use the zoom button on a card for a larger view, or export the current results as JSON.

Recent uploads appear below the parameter panel; select one to restore it, or delete it from the list.

The corner presets are **Default**, **Sensitive**, **Strict**, and **Fast**.

### SIFT

1. Choose **Image A** and **Image B**, upload either slot, or reuse the current corner image.
2. Choose the keypoint filter:
   - **Top-N** keeps a fixed budget of the strongest responses.
   - **Threshold + NMS** keeps everything above the contrast threshold, then suppresses neighbours inside the suppression radius.
3. Choose the descriptor matcher: **SSD** or **NCC**.
4. Choose the geometric model: **None**, **Homography**, or **Fundamental**.
5. Inspect the **Keypoints** and **Matches** views.
6. Colour the drawing, cap the number of match lines, and read the legend and caption.
7. Export the full response as JSON.

The SIFT presets are **Default**, **Balanced**, **Fast**, and **Detailed**. **Fast** is the best starting point on a laptop.

### Guide

The **Guide** tab explains the corner and SIFT parameters, the two keypoint filters, the colour encodings, and a short tuning recipe.

---

## Colour modes

The SIFT views encode useful information in colour instead of drawing every feature the same way.

### Keypoint colours

| Mode | What it shows |
|---|---|
| **Uniform** | Image A in teal, image B in orange |
| **Response** | Low to high DoG response, normalised per image |
| **Scale** | Small to large keypoint scale, normalised per image |
| **Orientation** | Hue follows the keypoint's dominant orientation |

### Match colours

| Mode | What it shows |
|---|---|
| **Inliers** | RANSAC inliers in teal; outliers in grey |
| **Quality** | Lowe ratio: green is distinctive, red is ambiguous |
| **Error** | Geometric residual: green is low, red is at the RANSAC tolerance |
| **Distinct** | One hue per match, following the notebook figure; colour carries no quality meaning |

**Error** colouring is available only when RANSAC is enabled and at least one inlier survives. The legend under the canvas states the encoding; gradient legends show the range. The caption reports the candidate count, the inlier count and ratio, the median Lowe ratio, and the median inlier residual. The **Max lines** box caps how many matches are drawn; `0` means all.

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

### `POST /api/upload`

```bash
curl -F "file=@images/Harris1.jpg" http://localhost:8000/api/upload
```

The response contains the image ID, filename, dimensions, upload time, and a base64-encoded processed PNG.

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
    "opencv_harris": {
      "corners": [[x, y]],
      "time_ms": 0.0,
      "nms_time_ms": 0.0,
      "total_time_ms": 0.0
    },
    "scratch_shi_tomasi": { "corners": [[x, y]], "time_ms": 0.0 },
    "opencv_good_features": { "corners": [[x, y]], "time_ms": 0.0 }
  },
  "speedups": { "harris": 1.0, "shi_tomasi": 1.0 },
  "cached": false,
  "structure_tensor_time_ms": 0.0
}
```

Constraints are enforced by Pydantic: `block_size` 3–15 odd, `sobel_size` 3–7 odd, `k` 0.01–0.20, `threshold` 0.001–0.5, `nms_size` 3–21 odd, and `max_corners` 0–2000.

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
    "keypoints": [
      {
        "x": 0.0,
        "y": 0.0,
        "scale": 2.0,
        "orientation": 0.0,
        "response": 0.0,
        "octave": 0,
        "level": 0
      }
    ],
    "keypoint_count": 200,
    "raw_keypoint_count": 1240,
    "time_ms": 0.0,
    "cached": false
  },
  "image_b": {
    "keypoint_count": 180,
    "raw_keypoint_count": 980,
    "time_ms": 0.0,
    "cached": false
  },
  "matcher": "ssd",
  "ransac_method": "fundamental",
  "candidate_count": 42,
  "inlier_count": 31,
  "inlier_ratio": 0.738,
  "matches": [
    {
      "index_a": 0,
      "index_b": 0,
      "x1": 0.0,
      "y1": 0.0,
      "x2": 0.0,
      "y2": 0.0,
      "inlier": true,
      "ratio": 0.62,
      "distance": 118.4,
      "error": 1.7
    }
  ],
  "descriptor_dimension": 128,
  "timings": {
    "match_ms": 0.0,
    "ransac_ms": 0.0,
    "total_ms": 0.0
  },
  "parameters": {}
}
```

`kernel_size` must be one of 3, 5, 7, 9, 11, 13, or 15. `keypoint_filter` is `top_n` or `threshold_suppression`; `max_keypoints` is used only by Top-N and `suppression_radius` only by Threshold + NMS. `matcher` is `ssd` or `ncc`; `ransac_method` is `none`, `homography`, or `fundamental`.

Pydantic also enforces `s` 1–8, `initial_sigma` 0.5–5.0, `num_octaves` 1–6, `contrast_threshold` 0.001–0.2, `edge_threshold` 3–20, `max_keypoints` 1–1000, `suppression_radius` 1–50, `ratio_threshold` 0.5–1.0, `ransac_threshold` 0.5–20, and `min_inliers` 4–100.

Each match reports its Lowe `ratio`, descriptor `distance`, and geometric `error` in pixels. `error` is `null` when RANSAC is off.

---

## Parameter reference

### Corner controls

| Parameter | UI range | Default | Notes |
|---|---|---|---|
| Block size | 3–15 odd | 3 | Gaussian neighbourhood used to judge a corner |
| Sobel kernel | 3, 5, 7 | 3 | Not used internally by `goodFeaturesToTrack` |
| Harris k | 0.01–0.20 | 0.04 | Harris only |
| Threshold | 0.001–0.5 | 0.01 | Fraction of the strongest response; `qualityLevel` for OpenCV |
| NMS window | 3–21 odd | 5 | Local-maximum neighbourhood |
| Max corners | 0–2000 | 500 | `0` means no limit |

**Corner presets**

| Preset | Block | Sobel | k | Threshold | NMS | Max corners |
|---|---|---|---|---|---|---|
| Default | 3 | 3 | 0.04 | 0.01 | 5 | 500 |
| Sensitive | 3 | 3 | 0.03 | 0.002 | 3 | 1200 |
| Strict | 7 | 5 | 0.06 | 0.05 | 9 | 300 |
| Fast | 3 | 3 | 0.04 | 0.02 | 7 | 200 |

### SIFT controls

| Parameter | UI range | Default | Notes |
|---|---|---|---|
| Blur kernel | 3–15 odd | 7 | Gaussian kernel for every scale-space level |
| Scales per octave | 1–8 | 3 | More levels give denser scale coverage |
| Octaves | 1–6 | 3 | Each octave halves the image |
| Initial sigma | 0.5–3.0 | 1.6 | Assumed blur of the first level |
| Contrast threshold | 0.001–0.2 | 0.03 | Minimum refined DoG response; also the Threshold + NMS floor |
| Edge threshold | 3–20 | 10 | Higher values keep more edge-like keypoints |
| Keypoint filter | Top-N / Threshold + NMS | Top-N | Two substitutes, never combined |
| Max keypoints | 20–1000 | 200 | Top-N only; applied before orientation assignment, so the final oriented count can be slightly larger |
| Suppression radius | 1–50 px | 5 | Threshold + NMS only |
| Ratio threshold | 0.5–1.0 | 0.8 | Lowe ratio test; lower is stricter |
| Matcher | SSD / NCC | SSD | NCC is less sensitive to brightness and contrast |
| Geometric model | None / H / F | Fundamental | Fundamental needs at least eight matches |
| RANSAC threshold | 0.5–20 px | 4.0 | Reprojection tolerance |
| Min inliers | 4–100 | 8 | Model acceptance floor |
| Upsample 2× | on / off | off | Doubles the first octave; better for tiny features, roughly 4× slower |

**SIFT presets**

| Preset | Blur kernel | Scales | Octaves | Contrast | Max keypoints | Ratio |
|---|---|---|---|---|---|---|
| Default | 7 | 3 | 3 | 0.03 | 200 | 0.80 |
| Balanced | 7 | 3 | 3 | 0.02 | 300 | 0.80 |
| Fast | 5 | 2 | 2 | 0.04 | 100 | 0.75 |
| Detailed | 9 | 4 | 3 | 0.01 | 500 | 0.85 |

**SIFT tuning recipe**

1. Start with **Fast** or **Default** and two views of the same scene.
2. No keypoints? Lower the contrast threshold, then add an octave.
3. Too many weak keypoints? Raise the contrast threshold, or switch to **Threshold + NMS** and increase the suppression radius.
4. Matches look random? Lower the ratio threshold to 0.75 and try NCC, then use **Quality** colouring to see which matches are weak.
5. RANSAC rejects plausible matches? Raise the RANSAC threshold, or switch between homography and fundamental.
6. Too slow? Use the **Fast** preset: fewer octaves, fewer scales, and a smaller kernel.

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
| `Can't reach the server` | Backend is not running | Start Uvicorn on port 8000, then click **Retry** |
| CORS error | Frontend is not on port 5173 | Use <http://localhost:5173> |
| Upload rejected | File is over 10 MB | Downscale first, or raise the limit in `main.py` |
| Previous image missing | Storage was cleared | Upload again; the app clears the stale selection |
| Detection feels slow | Large block/Sobel on a large image | Use a preset with smaller windows, or turn off live update |
| SIFT finds no keypoints | Contrast threshold too high, or too few octaves | Lower the contrast threshold and add an octave |
| Threshold + NMS is too dense or slow | Radius too small, or contrast floor too low | Increase the suppression radius or contrast threshold |
| SIFT matches look random | Ratio threshold too loose, or repeated texture | Lower the ratio threshold, try NCC, or use a more distinctive pair |
| Error colouring is disabled | RANSAC is off, or no inliers survived | Enable homography or fundamental RANSAC and lower `min_inliers` if needed |
| RANSAC rejects every match | Threshold too small, or the pair has no consistent geometry | Raise the RANSAC threshold, switch models, or lower `min_inliers` |
| SIFT is slow | Many octaves/scales on a large image | Use the Fast preset, turn off live update, lower max keypoints, or raise the suppression radius |

---

## Credits

- **Source notebooks:** [`notebooks/Harris_and_lambda.ipynb`](notebooks/Harris_and_lambda.ipynb) and [`notebooks/Scale_Invariant_Feature_Transform(SIFT).ipynb`](<notebooks/Scale_Invariant_Feature_Transform(SIFT).ipynb>). The detector definitions, SIFT pipeline, parameter guides, and comparison structure originate there.
- **Libraries:** NumPy, OpenCV, FastAPI, Pydantic, React, and Vite.
- **Interface:** an editorial academic design system built with CSS custom properties.
- **Context:** a Computer Vision course project.
- **Project status:** [`PROGRESS.md`](PROGRESS.md) tracks implemented features and verification checks.

---

## License

Released under the [MIT License](LICENSE).

---

<div align="center">

*Image Feature Analysis · Harris, Shi-Tomasi & SIFT*

</div>
