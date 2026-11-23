# Screenshots

Real captures of the running application using the project's test images, referenced from [`README.md`](../../README.md).

| File | Feature / Content | Source image(s) |
|---|---|---|
| `01-hero.png` | Home landing: premise, primary actions, and the three-step workflow | — |
| `02-rail.png` | Input image card (`564 × 564 px`) and parameter panel with presets and **Basic** / **Advanced** tabs | `corners.jpg` (box pattern) |
| `03-results.png` | Four corner-detector cards and the comparison summary (`46 / 51 / 56 / 56`, best speed-up `×28.5`) | `corners.jpg` |
| `04-overlay.png` | All-detector overlay with method toggles and `90%` dot opacity (`46 / 51 / 56 / 56`) | `corners.jpg` |
| `05-diff.png` | Scratch-vs-OpenCV diff at a 4 px radius (Harris `46 / 0 / 5`, Shi-Tomasi `55 / 1 / 1`) | `corners.jpg` |
| `06-timing.png` | Logarithmic execution-time chart (`109`, `22.3`, `132`, `4.64` ms) | `corners.jpg` |
| `07-sift-keypoints.png` | SIFT keypoints (`190` and `240`) with scale circles, orientations, and the matching summary | `CV (3).jpeg`, `CV (12).jpeg` |
| `08-sift-matches.png` | Inlier-coloured matches: `31 / 68` inliers (`46%`), median ratio `0.67`, median error `0.4 px` | `CV (3).jpeg`, `CV (12).jpeg` |
| `09-sift-homography.png` | Planar matching in clutter: `25 / 64` homography inliers (`39%`), median error `11 px` | `CV (9).jpeg`, `CV (10).jpeg` |
| `10-zoom.png` | Zoom modal showing Scratch Harris (`46` corners) | `corners.jpg` |
| `11-guide.png` | Guide tab: **Guides** page with the **Corner parameters** accordion open | — |
| `12-mobile.png` | Single-column mobile results layout (`390 px` viewport) | `corners.jpg` |

To regenerate them, start the backend and frontend (see **Quick start** in the main README), load the images above, and capture the desktop views at a 1440–1600 px viewport and the mobile view at a 390 px viewport. Capture at 2× device scale and downscale to keep text crisp.
