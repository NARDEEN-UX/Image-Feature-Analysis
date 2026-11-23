# Project Progress

_Last updated: 2026-11-23_

This checklist tracks the current state of the Image Feature Analysis project. It covers the corner-detection study, the SIFT study, the interface, verification, documentation, and the remaining submission work.

## Done

### Corner detection

- [x] Implement Harris from scratch with NumPy (`structure_tensor`, custom Sobel, Gaussian weighting, response, NMS).
- [x] Implement Shi-Tomasi from scratch with the smaller eigenvalue and an explicit square root.
- [x] Compare against OpenCV `cornerHarris` and `goodFeaturesToTrack` on the same image and controls.
- [x] Add shared threshold, NMS, maximum-corner, block-size, Sobel-size, and Harris `k` controls.
- [x] Add presets, per-parameter reset, live update, and a manual run mode.
- [x] Add grid, overlay, and diff result views with a shared 4 px matching radius.
- [x] Add a quantitative summary table and a log/linear timing chart.
- [x] Cache structure tensors per image, block size, and Sobel size.

### SIFT and matching

- [x] Implement Gaussian scale space and difference-of-Gaussians extrema from scratch.
- [x] Add strict 3×3×3 extrema tests to avoid flat-plateau candidate explosions.
- [x] Add 3-D quadratic localisation, contrast rejection, and edge-response rejection.
- [x] Add 36-bin orientation histograms and secondary-orientation copies.
- [x] Add rotated 4×4×8 gradient-histogram descriptors (128-D, L2-normalised, clipped at 0.2).
- [x] Add SSD and NCC nearest-neighbour matching with Lowe's ratio test.
- [x] Restore the notebook's two substitute keypoint filters: Top-N and Threshold + NMS.
- [x] Return per-match Lowe ratio, descriptor distance, and geometric residual (Sampson or reprojection error).
- [x] Add homography and fundamental RANSAC with threshold and minimum-inlier controls.
- [x] Return zero accepted inliers when the RANSAC model falls below `min_inliers`.
- [x] Cache SIFT detections per image plus detection parameters.
- [x] Add `POST /api/sift/match` with validated request and response models.
- [x] Add image-pair selection, upload, saved-image selection, and current-image reuse.
- [x] Add keypoint and match canvases with letterbox-aware drawing.
- [x] Add performance colour modes: inlier/outlier, Lowe ratio, geometric error, and the notebook's distinct-hue view.
- [x] Add keypoint colour modes for response, scale, and orientation, with gradient legends.
- [x] Add a max-lines cap and a candidate-to-inlier caption with median ratio and residual.
- [x] Add outlier visibility, keypoint/match views, match export, and SIFT presets.
- [x] Add a SIFT parameter guide and a method explanation inside the interface.
- [x] Add a SIFT screenshot placeholder and architecture-diagram branch.

### Interface and accessibility

- [x] Rebuild the interface with the studio design system (soft-grey canvas, white rounded cards, Manrope type, teal and orange accents).
- [x] Add a landing page, numbered sections, step flow, recent images, toasts, footer, and error states.
- [x] Add responsive layouts for desktop, tablet, and mobile.
- [x] Group corner and SIFT controls into width-adaptive tabs — a horizontal strip in the sidebar, a compact side rail only when the panel has room — so the image view stays in reach.
- [x] Add keyboard support for the parameter tabs and align labels, values, and toggles on a shared grid.
- [x] Fix compact parameter rows: info icons stay attached to their labels, badges and values never wrap, and the two-column grid waits until the tab panel is at least 520 px wide.
- [x] Add keyboard focus styles, `aria-live` notifications, and reduced-motion support.
- [x] Move Home, Corners, SIFT, and Guide into a single tabbed workspace.

### Verification and documentation

- [x] Backend compile check passes.
- [x] Synthetic upload + SIFT match smoke test returns HTTP 200.
- [x] Both keypoint filter modes and per-match ratio/distance/residual fields verified over HTTP.
- [x] Repeated SIFT requests hit the detection cache.
- [x] `min_inliers` rejection returns `inlier_count: 0`.
- [x] Production frontend build passes with Vite.
- [x] Headless Chrome runtime check confirms SIFT pair selection, results, canvases, keypoint view, summary, and responsive layout.
- [x] Add README documentation for SIFT, the API, parameters, caching, and troubleshooting.
- [x] Add MIT license and screenshot placeholders.
- [x] Add the original SIFT notebook to `notebooks/`.

### Repository

- [x] Push the current work to `origin/main`.

## Remaining

### Required before submission

- [x] Replace the styled screenshot placeholders with real captures:
  - [x] Hero and masthead.
  - [x] Upload and parameter rail.
  - [x] Four corner result figures.
  - [x] Overlay and diff views.
  - [x] Mobile layout.
  - [x] SIFT keypoint and match views.
  - [x] Timing chart, zoom modal, and Guide tab.
- [ ] Replace team, course, instructor, and institution placeholders in `README.md`, `frontend/src/constants/strings.js`, and `LICENSE`.
- [ ] Do a final manual pass through both studies on the target machine and browser.
- [x] Confirm the final commit is pushed and the working tree is clean.

### Recommended follow-up

- [ ] Add backend unit tests for scale-space construction, descriptor normalisation, ratio matching, and RANSAC acceptance.
- [ ] Add frontend component tests for pair selection, preset activation, and export.
- [ ] Benchmark SIFT on a real image pair at the default settings and record the timings.
- [ ] Consider adding a small sample image pair to `images/` so the SIFT workflow can be tried without uploading.
- [ ] Profile the scratch SIFT implementation and document any deliberate optimisations.
- [ ] Add a short demo recording (10–15 s) if the course submission benefits from one.
