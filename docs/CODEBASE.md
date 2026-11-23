# Codebase map

A function-to-file/line guide for **Image Feature Analysis**. It complements the
narrative in [`README.md`](../README.md); the line numbers below were verified on
**2026-11-23** against the working tree on `main`.

> Paths are relative to the repository root. Backend paths start with `backend/`,
> frontend paths with `frontend/src/`.

---

## 1. Runtime at a glance

```text
Browser (React 19 + Vite, :5173)
  └─ fetch /api/*               (vite.config.js proxies /api → :8000)
       └─ FastAPI (:8000)
            ├─ ImageStore       backend/storage/images/{id}.png + {id}.json
            ├─ detectors.py     four corner methods, NumPy + OpenCV
            └─ sift.py          scale space → descriptors → matching → RANSAC
```

- **One image, four corner detectors:** scratch Harris, OpenCV Harris, scratch
  Shi-Tomasi, OpenCV `goodFeaturesToTrack`.
- **One SIFT pair:** from-scratch SIFT detection/description in both images, then
  SSD or NCC matching, Lowe's ratio test, and optional homography/fundamental
  RANSAC.
- **Persistence:** images live on the server; the selected image and per-image
  parameters live in `localStorage` on the client.
- **Everything is stateless over HTTP** except the server-side image store and
  its bounded LRU caches.

### Entry points

| Path | Role |
|---|---|
| `frontend/index.html` | Vite HTML shell; mounts `#root` |
| `frontend/src/main.jsx` | `createRoot(...).render(<App />)` inside `StrictMode` (line 6) |
| `backend/app/main.py` | FastAPI app, CORS/gzip, routes |
| `frontend/vite.config.js` | Dev server on `:5173`; proxies `/api` to `:8000` (lines 6–10) |

---

## 2. Backend

### 2.1 HTTP layer — `backend/app/main.py`

| Line | Symbol | Responsibility |
|---:|---|---|
| 34 | `lifespan` | Starts `ImageStore`, cleans stale files on shutdown |
| 56 | `GET /api/health` → `health` | Liveness probe; returns `{status, app}` |
| 61 | `POST /api/upload` → `upload_image` | Multipart upload → decode, grayscale, resize, dedupe, persist |
| 76 | `GET /api/images` → `list_images` | Recent images with thumbnails |
| 81 | `GET /api/images/{image_id}` → `get_image` | Full image payload (base64 PNG + metadata) |
| 90 | `DELETE /api/images/{image_id}` → `delete_image` | Remove one stored image |
| 99 | `_detect_sync` | Normalises to `[0,1]`, loads/caches the structure tensor, runs all four detectors |
| 118 | `POST /api/detect` → `detect` | Validates `DetectionRequest`, runs `_detect_sync` in a threadpool |
| 128 | `_public_keypoints` | Strips the 128-D descriptors before serialising keypoints |
| 148 | `_sift_sync` | Loads both images, gets cached SIFT detections, calls `match_sift_pair`, assembles the response |
| 207 | `POST /api/sift/match` → `sift_match` | Validates `SiftRequest`, runs `_sift_sync` in a threadpool |

Errors: missing files → 404; invalid SIFT geometry/settings → 400 (see the
`except` blocks after lines 214–215). `run_in_threadpool` keeps the event loop free
during the NumPy/OpenCV work.

### 2.2 Validation — `backend/app/schemas.py`

| Line | Model / helper | Notes |
|---:|---|---|
| 11 | `_odd_parameter` | Rejects even kernel/window sizes |
| 17 | `_sift_kernel_parameter` | Allows `3, 5, 7, 9, 11, 13, 15` only |
| 23 | `DetectionRequest` | `image_id` + six corner controls; `extra="forbid"` |
| 41 | `ImagePayload` | Metadata + `image_base64` |
| 52 | `ImageListItem` | Recent-image metadata + `thumbnail_base64` |
| 63 | `MethodResult` | `corners`, `time_ms`, optional `nms_time_ms`/`total_time_ms` |
| 70 | `DetectionResponse` | `results`, `speedups`, `cached`, `structure_tensor_time_ms` |
| 77 | `SiftDetectionOptions` | Shared scale-space/filter fields |
| 96 | `SiftRequest` | Inherits detection options + pair ids, matcher, RANSAC |
| 108 | `SiftKeypoint` | `x, y, scale, orientation, response, octave, level` |
| 118 | `SiftMatch` | Endpoints, `inlier`, `ratio`, `distance`, `error` |
| 131 | `SiftImageResult` | Per-image keypoints, counts, timing, `cached` |
| 143 | `SiftTimings` | `match_ms`, `ransac_ms`, `total_ms` |
| 149 | `SiftResponse` | Both image results, counts, matches, timings, echoed parameters |
| 163 | `HealthResponse` | `{status, app}` |

The authoritative bounds live here. Notable ones: `max_corners` 0–2000 (0 =
no limit), `initial_sigma` 0.5–5.0, `max_keypoints` 1–1000,
`suppression_radius` 1–50, `ratio_threshold` 0.5–1.0, `ransac_threshold` 0.5–20,
`min_inliers` 4–100. The UI uses a slightly narrower initial-sigma range
(0.5–3.0) and a 20-keypoint floor; both remain inside these bounds.

### 2.3 Storage and caches — `backend/app/image_store.py`

`ImageStore` (line 33) is the only component that touches the filesystem.

| Line | Method | Responsibility |
|---:|---|---|
| 36 | `__init__` | Resolves `backend/storage/images/`, creates it |
| 46 | `startup` | Creates the directory and warms the metadata index |
| 52/56 | `_metadata_path` / `_image_path` | `{id}.json` / `{id}.png` paths |
| 60 | `_now` | UTC timestamp helper |
| 64 | `_atomic_write` | Write-to-temp + `os.replace` |
| 78 | `_encode_png` | Encode the grayscale array as PNG |
| 85 | `_decode_and_process` | Decode upload, EXIF-correct, grayscale, cap the long edge at 1600 px |
| 121 | `_metadata_from` | Read a metadata JSON file |
| 126 | `_metadata_time` | Sort key for recency |
| 132 | `_cache_image` | Insert into the decoded-image LRU |
| 139 | `_load_gray_unlocked` | Read PNG → grayscale array |
| 155 | `get_gray` | Public decoded-image accessor |
| 160 | `get_tensor` | Structure-tensor LRU keyed by image, block size, Sobel size |
| 188 | `get_metadata` | Metadata accessor |
| 194 | `get_sift` | SIFT-detection LRU keyed by image + detection settings |
| 243 | `_payload_unlocked` | Assemble `ImagePayload` (base64 PNG) |
| 251 | `upload` | Dedupe by SHA-256, process, persist, return payload |
| 293 | `list_images` | Recent images with 96 px thumbnails |
| 328 | `get_payload` | Full payload or 404 upstream |
| 334 | `delete` | Remove files and cache entries |
| 349 | `cleanup` | Drop files older than the retention window |

Caches are bounded LRU dictionaries: decoded images (8), structure tensors (12),
SIFT detections (6). The SIFT key includes `keypoint_filter`,
`max_keypoints`, and `suppression_radius`, so matching-only changes reuse the
scale-space work.

### 2.4 Corner detectors — `backend/app/detectors.py`

Ported directly from the notebook; comments explain each deviation.

| Line | Function | Responsibility |
|---:|---|---|
| 17 | `convolve2d` | True 2-D convolution, reflect padding, shifted-slice accumulation |
| 33 | `gaussian_kernel` | Notebook's normalised Gaussian for a block size |
| 44 | `_pascal_row` | One Pascal row; used by the Sobel builder |
| 56 | `sobel_kernels` | Odd-size Sobel pair from Pascal rows |
| 72 | `non_max_suppression` | Local maxima + relative threshold + `max_corners` cap |
| 100 | `elementwise_sqrt` | `math.sqrt` over the flat array (never `np.sqrt`) |
| 111 | `structure_tensor` | `Ix, Iy` → Gaussian-weighted `Sxx, Syy, Sxy` |
| 123 | `harris_from_tensor` | `det − k·trace²` → NMS |
| 134 | `shi_tomasi_from_tensor` | Smaller eigenvalue via the quadratic formula → NMS |
| 144 | `compare_detectors` | Runs scratch Harris/Shi-Tomasi and OpenCV Harris/`goodFeaturesToTrack`, times them, computes speed-ups |

`compare_detectors` returns the shape consumed by `DetectionResponse`:
`results` (four `MethodResult`s), `speedups`, `cached`, and
`structure_tensor_time_ms`.

### 2.5 SIFT pipeline — `backend/app/sift.py`

The functions are listed in pipeline order.

| Line | Function | Input → output |
|---:|---|---|
| 31 | `CandidateMatch` | NamedTuple for a pre-RANSAC match |
| 47 | `gaussian_kernel` | 1-D/Gaussian kernel for a given sigma |
| 61 | `gaussian_blur` | Reflect-padded convolution |
| 66 | `central_diff_gradient` | SIFT gradient magnitude + orientation (degrees) |
| 76 | `gaussian_pyramid` | `S + 3` levels for one octave |
| 99 | `dog_pyramid` | Gaussian and DoG pyramids across `num_octaves`; optional 2× upsample |
| 134 | `_refine_extrema` | 3-D quadratic fit, contrast rejection, edge-response rejection |
| 241 | `_octave_candidates` | Strict 3×3×3 extrema scan |
| 294 | `get_key_points` | Refined keypoints with global and per-octave coordinates/scales |
| 344 | `filter_keypoints` | `top_n` or `threshold_suppression` with a spatial grid |
| 407 | `gradient_pyramid` | Gradient fields aligned with the Gaussian pyramid |
| 417 | `_smooth_histogram` | Circular 1-2-1 smoothing of orientation histograms |
| 429 | `assign_orientations` | 36-bin histogram; secondary peaks ≥ 0.8·max create copies |
| 497 | `signature` | Rotated 4×4×8 histograms; 128-D, L2-normalised, clipped at 0.2 |
| 606 | `detect_sift` | Orchestrates scale space → filtering → orientation → descriptor; returns `keypoints`, `raw_keypoint_count`, `time_ms` |
| 662 | `_descriptor_matrix` | Stack descriptors for vectorised matching |
| 670 | `match_features_ssd_ratio` | SSD nearest/second-nearest + Lowe ratio test |
| 710 | `_standardize_descriptor` | Zero-mean/unit-variance descriptor for NCC |
| 717 | `match_features_ncc_ratio` | NCC matching + ratio test |
| 765 | `_geometric_errors` | Reprojection error (H) or Sampson distance (F) |
| 801 | `ransac_filter_matches` | Homography/fundamental RANSAC; returns accepted matches, model, inlier mask; rejects below `min_inliers` |
| 878 | `match_sift_pair` | Chooses matcher, runs ratio test, optionally RANSAC, returns counts/timings/annotated matches |

`detect_sift` is the cacheable unit. `match_sift_pair` is the cheap,
parameter-only part, which is why the server can reuse detections while the user
changes matcher/ratio/RANSAC settings.

---

## 3. Frontend

### 3.1 Boot and API client

| File | Line | Symbol | Role |
|---|---:|---|---|
| `frontend/src/main.jsx` | 6 | `createRoot` | Mounts `<App />` in `StrictMode`; imports `styles.css` |
| `frontend/src/api.js` | 3 | `request` | JSON fetch wrapper; parses `{detail}` errors and attaches `status` |
| `frontend/src/api.js` | 15 | `imageUrl` | `data:image/png;base64,...` helper |
| `frontend/src/api.js` | 17 | `getImage` | `GET /api/images/:id` |
| `frontend/src/api.js` | 21 | `getRecentImages` | `GET /api/images` |
| `frontend/src/api.js` | 25 | `uploadImage` | `POST /api/upload` (FormData) |
| `frontend/src/api.js` | 31 | `deleteImage` | `DELETE /api/images/:id` |
| `frontend/src/api.js` | 35 | `detect` | `POST /api/detect` |
| `frontend/src/api.js` | 44 | `siftMatch` | `POST /api/sift/match` |

### 3.2 `frontend/src/App.jsx` — corner workspace and shell

`App` (line 72) owns the corner study, image persistence, and the global shell.

| Line | Symbol | Responsibility |
|---:|---|---|
| 30 | `tabFromHash` | Initial tab from `#corners`, `#sift`, … |
| 35 | `OfflineState` | Backend-unreachable screen |
| 50 | `EmptyResults` | Placeholder before an image is selected |
| 62 | `ResultsSkeleton` | Loading skeleton |
| 73–74 | hooks | `usePersistentImage`, `useToasts` |
| 76–90 | state | image, recent, params, results, restore/offline/missing/uploading, view mode, visible methods, overlay opacity, live/pending, modal, tab |
| 92 | effect | Mirrors the active tab into `location.hash` |
| 103 | `setPayload` | Stores the image, parameters, source URL; clears stale results |
| 120 | `refreshRecent` | Refetches the recent-images strip |
| 128 | `restore` | Restores the saved image + parameters; handles 404/offline |
| 156 | mount effect | Runs `restore` once |
| 162 | `onDetection` | Stores a detection response |
| 168 | `onDetectionError` | 404 → missing/clear; otherwise a retryable toast |
| 182 | `useDebouncedDetection` | Debounced, cancellable, live-gated detection |
| 191 | `handleFile` | Type/size validation → upload → set image → toast |
| 218 | `makeSample` | Draws a 420×280 sample canvas and uploads it as a PNG |
| 243 | paste effect | Global clipboard-image upload (ignores inputs/textareas) |
| 260 | `updateParameter` | Updates one parameter and persists per-image params |
| 277 | `resetParameters` | Resets to `DEFAULT_PARAMS` |
| 288 | `applyPreset` | Applies a corner preset |
| 302 | `handleLiveChange` | Live-update switch; clears `pending` when re-enabled |
| 307 | `toggleMethod` | Show/hide one detector |
| 311/312 | `showAllMethods` / `hideAllMethods` | Overlay visibility helpers |
| 314 | `switchImage` | Restores a recent image + its saved parameters |
| 326 | `removeImage` | Deletes an image and refreshes the strip |
| 344 | `removeCurrent` | Confirms and removes the current image |
| 350 | `downloadResult` | Renders one detector's corners onto a PNG and downloads it |
| 376 | `exportJson` | Exports parameters, results, speed-ups, cache info |
| 399 | modal effect | Escape/overlay close + body scroll lock for the zoom modal |
| 409 | `onKeyDown` | Modal focus trap / keyboard close |
| 445 | render | Restoring screen |
| 455 | render | Main shell and workspace (uses `has-image` for the compact layout) |

### 3.3 Hooks

| File | Line | Symbol | Role |
|---|---:|---|---|
| `hooks/useDebouncedDetection.js` | 10 | `useDebouncedDetection` | 280 ms debounce; image changes run immediately; aborts stale requests |
| `hooks/useDebouncedDetection.js` | 24/49/58 | `run` / effect / cleanup | Request, scheduling, abort on unmount |
| `hooks/useDebouncedSift.js` | 10 | `useDebouncedSift` | 500 ms default debounce for pairs (workspace passes 600 ms); pair changes run immediately |
| `hooks/useDebouncedSift.js` | 26/54/66 | `run` / effect / cleanup | Same pattern as detection |
| `hooks/usePersistentImage.js` | 6 | `readState` | Reads `localStorage` (`image-feature-analysis-state`) |
| `hooks/usePersistentImage.js` | 21 | `usePersistentImage` | Returns `{saved, save, clear}` |
| `hooks/usePersistentImage.js` | 24/30 | `save` / `clear` | Best-effort localStorage writes |
| `hooks/useToasts.js` | 3 | `useToasts` | `{toasts, push, dismiss}`; auto-dismiss handled by `ToastStack` |

### 3.4 SIFT workspace — `frontend/src/components/SiftWorkspace.jsx`

| Line | Symbol | Responsibility |
|---:|---|---|
| 25 | `SiftSlot` | One A/B image slot: preview, upload, saved-image select, reuse current image |
| 106 | `SiftEmpty` | Empty-pair placeholder |
| 110 | `median` | Median helper for the summary |
| 120 | `SiftResults` | Keypoint/match canvases, colour modes, legends, summary, export |
| 156 | effect in `SiftResults` | Redraws the match canvas when view/colour/outlier/lines change |
| 495 | `SiftWorkspace` | Owns the pair, parameters, live/pending state, view settings |
| 501–513 | state | images A/B, params, results, live/pending, view, outliers, colour modes, max lines, upload/loading states |
| 518 | `setSlot` | Writes a payload into slot A or B |
| 523 | `handleResult` | Stores a successful pair match |
| 528 | `handleError` | 404 → reset the slot; otherwise a retryable toast |
| 536 | `useDebouncedSift` | 600 ms debounce, gated by the live switch |
| 545 | effect | Aborts in-flight slot-image loads on unmount |
| 553 | `selectSaved` | Reuses a recent image in a slot |
| 582 | `useCurrent` | Reuses the current corner-study image in a slot |
| 592 | `handleUpload` | Uploads a new slot image |
| 620 | `openUpload` | Opens the file picker for a slot |
| 625 | `handleParamChange` | Updates one SIFT parameter |
| 633 | `handlePreset` | Applies a SIFT preset |
| 641 | `handleReset` | Restores `SIFT_DEFAULT_PARAMS` |
| 646 | `handleExport` | Downloads the match JSON |
| 665 | render | Workspace shell; adds `has-pair` for the compact pair layout |

### 3.5 Components

| Component | File:line | Role |
|---|---|---|
| `Header` | `components/Header.jsx:5` | Brand, global tab bar, API-docs link |
| `TabBar` | `components/TabBar.jsx:10` | Home / Corners / SIFT / Guide (tabs defined at line 3) |
| `Landing` | `components/Landing.jsx:24` | Home hero; upload, sample, workspace actions |
| `UploadDropzone` | `components/UploadDropzone.jsx:5` | Drop, picker, paste affordance |
| `RecentImages` | `components/RecentImages.jsx:5` | Recent-image strip |
| `SectionHead` | `components/SectionHead.jsx:1` | Numbered section heading |
| `ParameterPanel` | `components/ParameterPanel.jsx:30` | Corner presets, Basic/Advanced tabs, live/manual run |
| `SiftParameterPanel` | `components/SiftParameterPanel.jsx:69` | SIFT presets, Detection/Filtering/Matching tabs |
| `ParamTabs` | `components/ParamTabs.jsx:12` | Keyboard-accessible, responsive tab strip |
| `ParamSlider` | `components/ParamSlider.jsx:10` | Label, info, value, reset, slider, range, optional toggle |
| `InfoTip` | `components/InfoTip.jsx:5` | Inline ⓘ help popover |
| `Icon` | `components/Icon.jsx:120` | Inline SVG icon set |
| `CornerCanvas` | `components/CornerCanvas.jsx:3` | Corner dots on one image |
| `ResultCard` | `components/ResultCard.jsx:6` | One detector: canvas, caption, timing, download, zoom |
| `OverlayView` | `components/OverlayView.jsx:4` | All detectors on one canvas + toggles |
| `DiffView` | `components/DiffView.jsx:9` | Scratch-vs-OpenCV matching-radius diff; `definitionFor` at 5 |
| `ComparisonSummary` | `components/ComparisonSummary.jsx:11` | Stat strip + comparison table; `speedupFor` at 5 |
| `TimeChart` | `components/TimeChart.jsx:7` | Log/linear execution-time chart |
| `ResultsToolbar` | `components/ResultsToolbar.jsx:10` | Grid/Overlay/Diff + export |
| `SiftCanvas` | `components/SiftCanvas.jsx:33/155` | `SiftKeypointCanvas` and `SiftMatchCanvas`; auto-resize at 16, pane fit at 126, match ordering at 138 |
| `SiftColorLegend` | `components/SiftColorLegend.jsx:3/22` | Gradient and swatch legends |
| `GuideTab` | `components/GuideTab.jsx:63` | Accordion guides; markdown-ish renderers at 4/13, card at 48 |
| `ToastStack` | `components/ToastStack.jsx:44` | Auto-dismissing toasts; item at 5 |
| `ErrorBanner` | `components/ErrorBanner.jsx:4` | Inline error |
| `Footer` | `components/Footer.jsx:4` | Footer |

#### Adaptive parameter tabs

`ParamTabs` (line 12) is deliberately dumb: it renders a `role="tablist"` and
handles `Arrow*`/`Home`/`End` with roving `tabIndex`. It does **not** hard-code
the orientation; a `ResizeObserver` reads the computed `grid-auto-flow` and sets
`aria-orientation` (lines 16–38), so CSS remains the single source of truth for
layout.

`ParamSlider` (line 10) renders one control card. `toggle` is placed **under**
the label/value head (line 70), which keeps the info icon beside the label and
prevents the "No limit" checkbox from squeezing the value input.

`ParameterPanel` groups the six corner controls into **Basic** (block size,
threshold, NMS window, max corners) and **Advanced** (Sobel kernel, Harris k).
`SiftParameterPanel` uses explicit key lists (lines 16–26) rather than relying
on the `group` field:

- **Detection:** blur kernel, scales per octave, octaves, contrast threshold,
  initial sigma, edge threshold, upsample 2×.
- **Filtering:** keypoint filter mode, then the active budget
  (`max_keypoints`) or suppression radius.
- **Matching:** ratio threshold, matcher (SSD/NCC), geometric model
  (None/H/F), and the RANSAC controls.

### 3.6 Styles — `frontend/src/styles.css`

The file is a design-token system followed by two layers: the original layout
and a compact "studio" refinement. Section anchors:

| Line | Section | What lives there |
|---:|---|---|
| 34 | Base | Tokens, typography, resets |
| 148 | Buttons | `.btn`, pills, presets |
| 255 | Top bar | Header, tab bar |
| 337 | Masthead | Landing headline |
| 469 | Workspace | Grid, rail, panels (base) |
| 554 | Dropzone | Upload surface |
| 606 | Image preview | Original preview/meta |
| 683 | Parameters | Base parameter rows, inputs, ranges, switches |
| 934 | Recent images | Strip |
| 1024–1611 | Results | Toolbar, cards, figures, overlay/diff |
| 1338–1732 | Summary/chart | Stat strip, comparison, chart |
| 1733 | Guide | Accordions |
| 2010 | Toast | Toast stack |
| 2082 | Modal | Zoom modal |
| 2217 | SIFT study | SIFT workspace, slots, canvases |
| 2856 | Responsive (legacy) | Earlier breakpoints |
| 2981–3766 | Studio refresh | Tab panels, landing, form controls, SIFT, guide, footer, states |
| 3823 | **Compact workspace** | Image summary, compact parameter rows, recent strip, SIFT slots |
| 4049 | **Parameter dock** | Horizontal tab strip by default; labels, badges, inputs, segmented controls |
| 4235 | `@container (min-width: 430px)` | Switches the dock to the vertical side rail |
| 4256 | `@container (min-width: 520px)` | Switches param groups to two columns |
| 4266–4544 | Responsive | Desktop/tablet/mobile layout, including the single-column `has-image` stack |
| 4545 | Reduced motion | Motion opt-out |

Layout rules of thumb:

- `.parameter-panel` and `.param-tabpanel` are **container-query contexts**.
  The dock is horizontal below 430 px of panel width and a 76–96 px side rail
  above it. Two control columns require 520 px of *tab-panel* width.
- `.param-label` is `flex: 0 1 auto` inside a flex wrap, so the ⓘ stays 4 px
  from the text instead of being pushed to the right edge.
- Badges are `flex: none; white-space: nowrap`; inputs are 62 px with tabular
  numerals; reset buttons are 20 px; range labels are 0.6 rem.
- Segmented buttons are `flex: 1 1 0` with `white-space: nowrap`, so
  "THRESHOLD + NMS" never breaks mid-label.

### 3.7 Utilities and constants

| File | Line | Symbol | Role |
|---|---:|---|---|
| `utils/params.js` | 2 | `normalize` | Clamp + step rounding for numeric inputs |
| `utils/params.js` | 19 | `formatValue` | Range/aria formatting; `max_corners === 0` → "No limit" |
| `utils/params.js` | 27 | `isPresetActive` | Preset pill activation |
| `utils/corners.js` | 37 | `matchCorners` | 4 px-radius bipartite matching |
| `utils/corners.js` | 51 | `diffCorners` | Missed/extra split for the diff view |
| `utils/corners.js` | 62 | `overlapPercent` | Overlap metric |
| `utils/siftColors.js` | 25–61 | colour functions | Distinct, quality (ratio), error, response, scale, orientation |
| `utils/siftColors.js` | 10/17 | mode lists | Match and keypoint colour-mode options |
| `utils/format.js` | 1–27 | formatters | ms, ticks, %, counts, total time |
| `constants/strings.js` | 1 | `STRINGS` | Every visible label, hint, error, guide string |
| `constants/strings.js` | 259 | `DEFAULT_PARAMS` | Corner defaults |
| `constants/strings.js` | 268 | `PARAMS` | Corner controls: key, label, range, step, group, badge, info |
| `constants/strings.js` | 326 | `PRESETS` | Default / Sensitive / Strict / Fast |
| `constants/strings.js` | 366 | `METHOD_DEFINITIONS` | Four detector cards |
| `constants/strings.js` | 413/428 | `DIFF_PAIRS` / `DIFF_COLORS` | Diff view config |
| `constants/strings.js` | 434 | `GUIDE` | Corner guide markdown |
| `constants/strings.js` | 474 | `SIFT_DEFAULT_PARAMS` | SIFT defaults |
| `constants/strings.js` | 492 | `SIFT_PARAMS` | SIFT control metadata (incl. `filterMode`) |
| `constants/strings.js` | 596 | `SIFT_PRESETS` | SIFT presets |
| `constants/strings.js` | 636 | `SIFT_GUIDE` | SIFT guide markdown |

---

## 4. Request flows

### 4.1 Upload → corner detection

```text
UploadDropzone / paste / sample
  → App.handleFile (App.jsx:191)
  → POST /api/upload (main.py:61)
  → ImageStore.upload (image_store.py:251)  [SHA-256 dedupe, grayscale, ≤1600 px]
  → App.setPayload (App.jsx:103)
  → useDebouncedDetection (hooks:10)  [280 ms, abortable]
  → POST /api/detect (main.py:118)
  → _detect_sync (main.py:99)
  → ImageStore.get_tensor (image_store.py:160)  [LRU by image/block/Sobel]
  → compare_detectors (detectors.py:144)
  → DetectionResponse → App.onDetection (App.jsx:162)
```

Changing an image runs immediately even when **Live update** is off; changing a
parameter only runs when live update is on (or when the user presses **Run
detection**, which calls the hook's `retry`).

### 4.2 SIFT pair → matches

```text
Slot A + Slot B (saved images or uploads)
  → useDebouncedSift (hooks:10)  [600 ms in the workspace, abortable]
  → POST /api/sift/match (main.py:207)
  → _sift_sync (main.py:148)
  → ImageStore.get_sift (image_store.py:194)  [LRU by image + detection settings]
  → sift.detect_sift (sift.py:606)
  → match_sift_pair (sift.py:878)
       ├─ match_features_ssd_ratio / match_features_ncc_ratio
       └─ ransac_filter_matches (sift.py:801)
  → SiftResponse → SiftWorkspace.handleResult (SiftWorkspace.jsx:523)
```

Pair changes run immediately; parameter changes respect the debounce and the
live switch.

### 4.3 Persistence

- **Server:** `backend/storage/images/{id}.png` + `{id}.json`; metadata includes
  the original filename, dimensions, upload time, and hash.
- **Client:** `localStorage["image-feature-analysis-state"]` stores
  `imageId`, the last parameter set, and a per-image parameter map
  (`usePersistentImage`). SIFT parameters are session-local.

---

## 5. Data contracts (quick reference)

`DetectionRequest`

```json
{
  "image_id": "84ee02d632e3",
  "block_size": 3,
  "sobel_size": 3,
  "k": 0.04,
  "threshold": 0.01,
  "nms_size": 5,
  "max_corners": 500
}
```

`DetectionResponse` → `results` (four keys: `scratch_harris`, `opencv_harris`,
`scratch_shi_tomasi`, `opencv_good_features`), `speedups` (`harris`,
`shi_tomasi`), `cached`, `structure_tensor_time_ms`.

`SiftRequest` = detection options + `image_id_a`, `image_id_b`,
`ratio_threshold`, `matcher` (`ssd|ncc`), `ransac_method`
(`none|homography|fundamental`), `ransac_threshold`, `min_inliers`.

`SiftResponse` → per-image keypoints/counts/timing/cache flag; `candidate_count`,
`inlier_count`, `inlier_ratio`; annotated matches (`ratio`, `distance`, `error`,
`inlier`); `descriptor_dimension` (128); `timings`; echoed `parameters`.

---

## 6. Parameter semantics

### Corner controls

| Control | UI range | Default | Consumed by |
|---|---|---|---|
| Block size | 3–15 odd | 3 | Gaussian window / OpenCV `blockSize` |
| Threshold | 0.001–0.5 | 0.01 | Relative NMS floor / `qualityLevel` |
| NMS window | 3–21 odd | 5 | NMS radius / `minDistance` |
| Max corners | 0–2000 | 500 | NMS cap; 0 = no limit |
| Sobel kernel | 3–7 odd | 3 | Scratch structure tensor only |
| Harris k | 0.01–0.20 | 0.04 | Harris only |

`PRESETS` (strings.js:326) override all six at once; `isPresetActive`
(params.js:27) lights a preset pill only when every key matches.

### SIFT controls

| Tab | Control | Notes |
|---|---|---|
| Detection | Blur kernel | 3–15, odd, from an allowed list |
| Detection | Scales per octave | `s`, 1–8 |
| Detection | Octaves | 1–6 |
| Detection | Contrast threshold | 0.001–0.2 |
| Detection | Initial sigma | UI 0.5–3.0; API 0.5–5.0 |
| Detection | Edge threshold | 3–20 |
| Detection | Upsample 2× | Doubles octave 0; ~4× slower |
| Filtering | Keypoint filter | `top_n` or `threshold_suppression` |
| Filtering | Max keypoints | Top-N only; UI 20–1000, API 1–1000 |
| Filtering | Suppression radius | Threshold mode only; 1–50 |
| Matching | Ratio threshold | 0.5–1.0 |
| Matching | Matcher | SSD or NCC |
| Matching | Geometric model | None, H (homography), F (fundamental) |
| Matching | RANSAC threshold | 0.5–20 px |
| Matching | Min inliers | 4–100 |

The two keypoint filters are mutually exclusive; the inactive filter's numeric
control is not rendered. `H` is best for planar scenes or pure rotation; `F` is
for general 3-D scenes and needs at least eight matches.

---

## 7. Caching and performance

| Cache | Key | Capacity | Code |
|---|---|---:|---|
| Decoded images | image id | 8 | `image_store.py:132/139/155` |
| Structure tensors | image id + block size + Sobel size | 12 | `image_store.py:160` |
| SIFT detections | image id + all detection settings (kernel, `s`, sigma, octaves, contrast/edge, upsample, filter mode, budget/radius) | 6 | `image_store.py:194` |

Corner timings: scratch methods include the tensor time; OpenCV Harris reports
response and NMS separately, and the speed-up denominators use the full OpenCV
time. SIFT timings separate detection (per image), matching, RANSAC, and total.

---

## 8. Where to change what

| Goal | Files / lines |
|---|---|
| Add a corner control | `schemas.py:23` (field + bounds) → `strings.js:268` (`PARAMS`) → it appears automatically in `ParameterPanel` via `group: 'core'|'advanced'`; add a default at `strings.js:259` and, if needed, a preset |
| Rename/move a SIFT control between tabs | `SiftParameterPanel.jsx:16–26` (key lists) + `strings.js:492` |
| Change tab labels/wording | `ParameterPanel.jsx:10`, `SiftParameterPanel.jsx:28`, `strings.js` hints |
| Change dock behaviour | `styles.css:4049` (base), `:4235` (side rail), `:4256` (two columns); `ParamTabs.jsx` only owns keyboard/ARIA |
| Add an API route | `main.py` + `schemas.py`, then `api.js` and a hook |
| Change detector maths | `detectors.py` (corner) or `sift.py` (SIFT) |
| Change storage limits | `image_store.py:33` (caps and LRU sizes), `strings.js:257` (client upload cap) |
| Change screenshots/docs | `docs/screenshots/`, `docs/screenshots/README.md`, `README.md` |

---

## 9. Verification

```bash
# Backend
cd backend
./venv/Scripts/python.exe -m compileall -q app          # Windows
# or: python -m compileall -q app
./venv/Scripts/python.exe -m uvicorn app.main:app --port 8000

# Frontend
cd ../frontend
npm run build
npm run dev -- --port 5173

# API smoke tests
curl http://localhost:8000/api/health
curl -X POST http://localhost:8000/api/detect \
  -H "Content-Type: application/json" \
  -d '{"image_id":"<12-hex-id>"}'
```

The UI checks used during development: 1440/1280/1100/1024/900/780/700/520/390 px
viewports, both corner tabs, all three SIFT tabs with and without a pair, the
430 px dock switch, the 520 px two-column switch, keyboard arrow navigation, and
the `has-image` single-column stack. The production build transforms 65 modules
and emits `dist/assets/index-*.{css,js}`.

---

## 10. Known constraints and notes

- `backend/app/schemas.py` is the source of truth for API bounds; the UI can be
  narrower but must stay inside it.
- The SIFT pipeline is deliberately from scratch (explicit loops in places), so
  it is slower than OpenCV; the UI exposes timings instead of hiding them.
- The SIFT detection cache is keyed by every detection setting. Changing only
  matcher/ratio/RANSAC reuses keypoints and descriptors.
- RANSAC returns zero accepted inliers when the model falls below
  `min_inliers`, even if a model was estimated.
- `localStorage` holds per-image corner parameters; SIFT parameters reset on
  reload by design.
- `LICENSE` still contains a team placeholder; replace it before submission.
- `frontend/dist/`, `node_modules/`, and backend `storage/images/` are build or
  runtime artifacts and are not part of the source map.
