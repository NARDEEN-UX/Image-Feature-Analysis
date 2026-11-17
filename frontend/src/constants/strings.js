export const STRINGS = {
  appName: 'Image Feature Analysis',
  fullTitle: 'Image Feature Analysis: Harris vs. Shi-Tomasi Corner Detection',
  tagline: 'Built from scratch with NumPy, compared live against OpenCV.',
  shortDescription: 'Upload an image, move the sliders, and watch four corner detectors respond instantly.',
  inputHeading: '1. Input Image',
  inputHelper: 'Upload once, we keep it saved for you.',
  parametersHeading: '2. Parameters',
  parametersHelper: 'Changes apply instantly, no button needed.',
  recentImages: 'Recent Images',
  resultsHeading: '3. Results',
  resultsHelper: 'Detected corners are shown as red dots.',
  loading: 'Detecting corners…',
  offline: "Can't reach the server. Make sure the backend is running.",
  missingImage: 'Your previous image is no longer available. Please upload it again.',
  footer: 'Image Feature Analysis · Harris and Shi-Tomasi implemented in pure NumPy',
  emptyHeading: "Let's find some corners",
  emptyBody: 'Upload an image to compare four corner detectors side by side.',
  upload: 'Upload Image',
  replace: 'Replace Image',
  remove: 'Remove Image',
  reset: 'Reset to Defaults',
  download: 'Download PNG',
  export: 'Export JSON',
  guide: 'Parameter Guide',
  trySample: 'Try a sample image',
  saved: 'Saved',
  processedImage: 'processed grayscale',
  executionHeading: 'Execution Time Comparison',
  executionSubtitle: 'Log scale, lower is faster',
  scratchLegend: 'Scratch NumPy',
  opencvLegend: 'OpenCV',
  chartEmpty: 'Run detection to compare execution time.',
  noSavedImages: 'Your saved images will appear here.',
  restore: 'Restoring your saved image…',
  noLimit: 'No limit',
  resultDefinitions: [
    { key: 'scratch_harris', title: 'Scratch Harris', badge: 'NumPy from scratch' },
    { key: 'opencv_harris', title: 'OpenCV cornerHarris', badge: 'OpenCV built-in' },
    { key: 'scratch_shi_tomasi', title: 'Scratch Shi-Tomasi (λ-)', badge: 'NumPy from scratch' },
    { key: 'opencv_good_features', title: 'OpenCV goodFeaturesToTrack', badge: 'OpenCV built-in' },
  ],
}

export const DEFAULT_PARAMS = {
  block_size: 3,
  sobel_size: 3,
  k: 0.04,
  threshold: 0.01,
  nms_size: 5,
  max_corners: 500,
}

export const PARAMS = [
  { key: 'block_size', label: 'Block Size', min: 3, max: 15, step: 2, format: (v) => v, info: 'The Gaussian-weighted neighborhood used to judge whether a pixel is a corner.' },
  { key: 'sobel_size', label: 'Sobel Kernel Size', min: 3, max: 7, step: 2, format: (v) => v, info: 'The odd-size gradient filter used by the scratch methods and OpenCV cornerHarris.' },
  { key: 'k', label: 'Harris k', min: 0.01, max: 0.2, step: 0.005, format: (v) => Number(v).toFixed(3), info: 'The Harris edge-versus-corner sensitivity constant. Shi-Tomasi does not use it.' },
  { key: 'threshold', label: 'Threshold', min: 0.001, max: 0.5, step: 0.001, format: (v) => Number(v).toFixed(3), info: 'A fraction of the strongest response; goodFeaturesToTrack uses it as qualityLevel.' },
  { key: 'nms_size', label: 'NMS Size', min: 3, max: 21, step: 2, format: (v) => v, info: 'The neighborhood used to keep only the strongest local response.' },
  { key: 'max_corners', label: 'Max Corners', min: 0, max: 2000, step: 10, format: (v) => v === 0 ? STRINGS.noLimit : v, info: 'The maximum number of strongest corners. Zero means no limit.' },
]

export const GUIDE = `
| Parameter | Typical range | Default |
|---|---|---|
| Block size | 3 – 15 (odd) | 3 or 5 |
| Sobel kernel size | 3, 5, 7 | 3 |
| Harris k | 0.04 – 0.06 | 0.04 |
| Threshold | 0.001 – 0.1 | 0.01 |
| NMS size | 3 – 15 (odd) | 5 |

**Block Size (window size).** How large a neighbourhood is used to judge whether a pixel is a corner. The gradients inside this window are averaged with a Gaussian weighting.
- **Small (3–5):** precise corner locations and fine detail, but more sensitive to noise and texture.
- **Large (9–15):** smoother and more robust to noise, but corners get blurred and nearby corners can merge into one.

**Sobel Kernel Size.** The size of the filter that measures how fast brightness changes (the image gradient).
- **3:** sharp and fast; the standard choice.
- **5 or 7:** the filter smooths the image more while taking the gradient, so noisy images give cleaner corners, but fine detail is lost and cost goes up.
- OpenCV's goodFeaturesToTrack always uses a fixed 3×3 Sobel internally, so this slider only affects the other three methods.

**k (Harris constant).** Controls how strictly Harris separates corners from edges via R = det(M) − k·trace(M)². Shi-Tomasi doesn't use it.
- **Smaller (0.01–0.03):** more permissive, so you get more detections, including some points along edges.
- **Larger (0.06–0.20):** stricter, so you get fewer, stronger corners and edges are rejected more firmly.
- 0.04–0.06 works well for most images.

**Threshold.** Here it is a fraction of the strongest corner response (0.01 means “keep corners at least 1% as strong as the best one”). For goodFeaturesToTrack it is the qualityLevel.
- **Low (0.001–0.01):** many corners, including weak and noisy ones.
- **High (0.05–0.5):** only the most distinct corners survive.
- Raise it if you see clutter in flat or textured regions; lower it if real corners are missing.

**NMS Size (non-maximum suppression window).** Within this window only the strongest response is kept, so each corner appears as a single dot instead of a cluster. For goodFeaturesToTrack it is used as minDistance.
- **Small (3):** dense results and a possible cluster of dots around each corner.
- **Large (11–15):** sparse results with a guaranteed minimum spacing, but close real corners may be dropped.

**Quick tuning recipe**
1. Start with the defaults.
2. Too many noisy points? Raise the threshold, or increase the block size / Sobel size.
3. Missing real corners? Lower the threshold or k.
4. Several dots on the same corner? Increase the NMS size.
5. Compare the titles: the scratch versions are slower than OpenCV because they run Python loops over the kernel, while OpenCV uses optimized C++.
`
