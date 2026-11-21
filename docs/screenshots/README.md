# Screenshots

Real captures of the running application using the project's test images, referenced from [`README.md`](../../README.md).

| File | Feature / Content | Source image(s) |
|---|---|---|
| `01-hero.png` | Masthead, workflow steps, and empty dropzone | — |
| `02-upload.png` | Input panel with saved grayscale image (`600 × 399 px`) | `CV (7).jpeg` (Taj Mahal) |
| `03-parameters.png` | Parameter presets, six corner controls, and live-update switch | `CV (7).jpeg` |
| `04-results.png` | Four corner-detector cards and quantitative comparison summary | `CV (7).jpeg` |
| `05-timing.png` | Logarithmic execution-time bar chart and table toggle | `CV (7).jpeg` |
| `06-overlay.png` | All-method overlay view with detector toggles and dot opacity slider | `CV (7).jpeg` |
| `07-diff.png` | Scratch-vs-OpenCV diff view (4 px matching radius) | `CV (7).jpeg` |
| `08-sift-keypoints.png` | SIFT scale-space keypoints (`190` and `240`) with scale and orientation | `CV (3).jpeg`, `CV (12).jpeg` |
| `09-sift-matches-fundamental.png` | SIFT matching across pose and illumination (NCC, Fundamental RANSAC, 24/47 inliers) | `CV (3).jpeg`, `CV (12).jpeg` |
| `10-sift-matches-homography.png` | SIFT planar object matching in clutter and occlusion (SSD, Homography RANSAC, 25/47 inliers) | `CV (9).jpeg`, `CV (10).jpeg` |
| `11-zoom-modal.png` | Interactive zoom modal showing Scratch Harris corners (`373`) | `CV (1).jpeg` (Great Sphinx) |
| `12-mobile.png` | Single-column responsive mobile layout (`390 px` viewport) | `CV (7).jpeg` |

To regenerate them, start the backend and frontend (see **Quick start** in the main README), load the images above, and capture the desktop views at 1440 px width and the mobile view at 390 px width.
