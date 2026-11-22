export const STRINGS = {
  appName: 'Image Feature Analysis',
  nav: {
    api: 'API docs',
  },
  tabs: {
    home: 'Home',
    corners: 'Corners',
    sift: 'SIFT',
    guide: 'Guide',
  },
  landing: {
    eyebrow: 'Computer vision, live',
    title: 'See what your image is made of.',
    subtitle: 'Corner detection and SIFT matching, compared side by side.',
  },
  sections: {
    input: {
      num: '01',
      title: 'Input image',
      note: 'Upload once; the processed image stays saved for you.',
    },
    parameters: {
      num: '02',
      title: 'Parameters',
      note: 'Changes apply instantly unless live update is off.',
    },
    results: {
      num: '03',
      title: 'Results',
      note: 'Detected corners are drawn as coloured dots.',
    },
    sift: {
      num: '01',
      title: 'SIFT & matching',
      note: 'Scale-space keypoints, 128-D descriptors, and geometric verification.',
    },
  },
  actions: {
    upload: 'Upload an image',
    replace: 'Replace image',
    remove: 'Remove image',
    sample: 'Try a sample',
    reset: 'Reset to defaults',
    run: 'Run detection',
    running: 'Running…',
    pending: 'Changes pending',
    export: 'Export JSON',
    download: 'Download PNG',
    zoom: 'Open larger view',
    retry: 'Retry',
    close: 'Close',
    show: 'Show overlay',
    hide: 'Hide overlay',
    viewAsTable: 'View as table',
    showAll: 'Show all',
    hideAll: 'Hide all',
    runSift: 'Run matching',
    runningSift: 'Matching…',
    exportSift: 'Export matches',
    useCurrent: 'Use current image',
    clearSlot: 'Clear',
  },
  results: {
    grid: 'Grid',
    overlay: 'Overlay',
    diff: 'Diff',
    emptyHeading: 'No image yet',
    emptyBody: 'Upload an image to compare four corner detectors side by side.',
    summaryHeading: 'Comparison summary',
    summaryNote: 'Corner counts, timing, and agreement with the scratch reference.',
    method: 'Method',
    corners: 'Corners',
    call: 'Call',
    nms: 'NMS',
    total: 'Total',
    speedup: 'Speed-up',
    overlap: 'Overlap',
    reference: 'Reference',
    tensor: 'Structure tensor',
    tensorReused: 'reused',
    tensorRebuilt: 'rebuilt',
    tensorNote: 'Cached per image, block size, and Sobel size.',
    overlayHeading: 'All detectors overlaid',
    overlayNote: 'Toggle a method to isolate it. Dot opacity helps separate overlapping corners.',
    diffHeading: 'Unique vs. shared corners',
    diffNote: 'A corner is shared when a point from the other implementation lies within 4 px.',
    shared: 'Shared',
    scratchOnly: 'Scratch only',
    opencvOnly: 'OpenCV only',
    dotOpacity: 'Dot opacity',
    loading: 'Detecting corners…',
  },
  chart: {
    heading: 'Execution time comparison',
    note: 'Lower is faster. Scratch timings include the structure tensor when it is rebuilt.',
    log: 'Log scale',
    linear: 'Linear scale',
    empty: 'Run detection to compare execution time.',
    figure: 'Figure 4',
  },
  upload: {
    drop: 'Drop an image here',
    browse: 'or click to browse',
    paste: 'Paste from clipboard',
    hint: 'PNG, JPG, or WebP · max 10 MB · downscaled to 600 px',
    uploading: 'Uploading image…',
  },
  image: {
    saved: 'Saved',
    processed: 'processed grayscale',
  },
  recent: {
    heading: 'Recent images',
    empty: 'Your saved images will appear here.',
    delete: 'Remove from recent images',
  },
  live: {
    label: 'Live update',
    on: 'Detection runs automatically as you move a control.',
    off: 'Detection waits for the run button.',
  },
  states: {
    restoring: 'Restoring your saved image…',
    offline: "Can't reach the server. Start the backend and retry.",
    offlineHint: 'Expected at http://localhost:8000',
    missing: 'Your previous image is no longer available. Please upload it again.',
    uploadFailed: 'Upload failed. Try again.',
    detectionFailed: 'Detection request failed.',
    invalidFile: 'Please choose a valid image file.',
    fileTooLarge: 'Image files must be 10 MB or smaller.',
    imageSaved: 'Image saved. Detection is running.',
    removeFailed: 'Could not remove the image.',
    openFailed: 'Could not open that image.',
    confirmRemove: 'Remove this image?',
  },
  footer: {
    license: 'MIT License',
  },
  sift: {
    eyebrow: 'Study 02 · Scale-invariant features',
    title: 'SIFT & feature matching',
    deck: 'Detect difference-of-Gaussian keypoints, assign orientations, build 128-D descriptors, and match two views with Lowe’s ratio test and RANSAC.',
    pairHeading: 'Image pair',
    pairNote: 'Choose a left and right view. Images are processed at up to 600 px.',
    imageA: 'Image A',
    imageB: 'Image B',
    choose: 'Choose a saved image',
    upload: 'Upload',
    emptyHeading: 'Choose two images',
    emptyBody: 'SIFT needs a pair. Select two saved images or upload a second view.',
    resultsHeading: 'SIFT results',
    resultsNote: 'Keypoints, ratio-test matches, and RANSAC inliers.',
    keypoints: 'Keypoints',
    matches: 'Matches',
    showOutliers: 'Show outliers',
    colorBy: 'Colour by',
    maxLines: 'Max lines',
    maxLinesHint: '0 = all',
    rawKeypoints: 'raw',
    medianRatio: 'median ratio',
    medianError: 'median error',
    errorUnavailable: 'Enable homography or fundamental RANSAC to colour by geometric error.',
    qualityNote: 'Green = distinctive (low ratio), red = ambiguous (near 1). Outliers stay grey dashed.',
    errorNote: 'Green = low residual, red = at the RANSAC tolerance. Outliers stay grey dashed.',
    distinctNote: 'One colour per match, as in the notebook figure; colour carries no quality meaning.',
    responseNote: 'Low → high response, normalised per image.',
    scaleNote: 'Small → large keypoint scale, normalised per image.',
    orientationNote: 'Hue follows the keypoint orientation.',
    keypointFilter: 'Keypoint filtering',
    filterTopN: 'Top-N',
    filterThreshold: 'Threshold + NMS',
    filterTopNInfo: 'Keep the N strongest responses. This is the notebook top_n branch.',
    filterThresholdInfo: 'Keep responses above the contrast threshold, then suppress neighbours inside the radius. This is the notebook threshold_suppression branch. It can be much denser and slower than Top-N; raise the radius or contrast threshold to tame it.',
    summaryHeading: 'Matching summary',
    summaryNote: 'Detection, descriptor matching, and geometric verification.',
    keypointsA: 'Keypoints A',
    keypointsB: 'Keypoints B',
    candidates: 'Ratio-test matches',
    inliers: 'RANSAC inliers',
    inlierRatio: 'Inlier ratio',
    matcher: 'Matcher',
    ransac: 'RANSAC',
    detectA: 'Detect A',
    detectB: 'Detect B',
    matchTime: 'Match',
    ransacTime: 'RANSAC',
    totalTime: 'Total',
    descriptor: 'Descriptor',
    cached: 'cached',
    rebuilt: 'rebuilt',
    loading: 'Detecting SIFT keypoints and matching…',
    noMatches: 'No ratio-test matches. Lower the ratio threshold or try two views of the same scene.',
    noInliers: 'Matches found, but RANSAC did not find a consistent model. Try homography or a larger threshold.',
    noKeypoints: 'No keypoints at these settings. Lower the contrast threshold or add another octave.',
    legendInlier: 'Inlier',
    legendOutlier: 'Outlier',
    guideTitle: 'SIFT parameter guide',
    guideNote: 'Scale-space, descriptor, ratio-test, and RANSAC controls.',
    methodTitle: 'How SIFT works',
    methodBody:
      'SIFT finds features that survive changes in scale, rotation, and viewpoint. The pipeline builds a Gaussian scale space, subtracts neighbouring levels to get difference-of-Gaussians, localises stable extrema, assigns orientations, and describes each keypoint with a 4×4×8 gradient histogram. Matching uses a ratio test, then RANSAC keeps geometrically consistent pairs.',
    formula: 'D(x, y, σ) = L(x, y, kσ) − L(x, y, σ)',
    ratioFormula: 'd₁ / d₂ < ratio threshold',
    pipeline: [
      'Gaussian pyramid',
      'Difference of Gaussians',
      'Extrema',
      'Orientation',
      '128-D descriptor',
      'Ratio test',
      'RANSAC',
    ],
    stages: [
      {
        title: 'Scale space',
        body: 'Gaussian blurs at progressively larger σ form each octave. The image is halved between octaves, so one keypoint can be found at several scales.',
      },
      {
        title: 'Difference of Gaussians',
        body: 'Subtracting adjacent Gaussian levels approximates the scale-normalised Laplacian. A pixel is a candidate when it is a strict 3×3×3 maximum or minimum in the DoG stack.',
      },
      {
        title: 'Localisation',
        body: 'A 3-D quadratic fit refines the position and scale. Low-contrast candidates and edge-like responses are rejected with the contrast and edge thresholds.',
      },
      {
        title: 'Orientation',
        body: 'A 36-bin gradient histogram over a 1.5σ window gives the dominant direction. Secondary peaks above 80% of the maximum create extra orientation copies.',
      },
      {
        title: 'Descriptor',
        body: 'A 4×4 grid of 8-bin histograms is rotated into the keypoint frame, weighted by a Gaussian, L2-normalised, clipped at 0.2, and normalised again.',
      },
      {
        title: 'Matching & RANSAC',
        body: 'SSD or NCC compares descriptors. The ratio test keeps distinctive nearest neighbours; homography or fundamental RANSAC then removes geometrically inconsistent pairs.',
      },
    ],
  },
  method: {
    harrisTitle: 'Harris corner response',
    harrisFormula: 'R = det(M) − k · trace(M)²',
    harrisBody:
      'The structure tensor M collects Gaussian-weighted products of the horizontal and vertical gradients. A large positive response means intensity changes strongly in two directions — a corner.',
    shiTitle: 'Shi-Tomasi response',
    shiFormula: 'λ_min = ½ ( (Sxx + Syy) − √((Sxx − Syy)² + 4Sxy²) )',
    shiBody:
      'Instead of combining the eigenvalues with k, Shi-Tomasi keeps the smaller eigenvalue directly. A pixel is a corner when λ_min is large, which tends to be more stable across images.',
    pipeline: ['Upload', 'Grayscale', 'Gradients', 'Structure tensor', 'Response', 'NMS', 'Compare'],
    fairnessTitle: 'A fair comparison',
    fairnessBody:
      'The scratch and OpenCV Harris maps share the same threshold, NMS window, and max-corner limit. goodFeaturesToTrack maps qualityLevel to the threshold and minDistance to the NMS window, while its Sobel kernel stays fixed at 3×3.',
  },
}

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

export const DEFAULT_PARAMS = {
  block_size: 3,
  sobel_size: 3,
  k: 0.04,
  threshold: 0.01,
  nms_size: 5,
  max_corners: 500,
}

export const PARAMS = [
  {
    key: 'block_size',
    label: 'Block size',
    min: 3,
    max: 15,
    step: 2,
    group: 'core',
    info: 'The Gaussian-weighted neighbourhood used to judge whether a pixel is a corner.',
  },
  {
    key: 'threshold',
    label: 'Threshold',
    min: 0.001,
    max: 0.5,
    step: 0.001,
    group: 'core',
    info: 'A fraction of the strongest response; goodFeaturesToTrack uses it as qualityLevel.',
  },
  {
    key: 'nms_size',
    label: 'NMS window',
    min: 3,
    max: 21,
    step: 2,
    group: 'core',
    info: 'The neighbourhood used to keep only the strongest local response.',
  },
  {
    key: 'max_corners',
    label: 'Max corners',
    min: 0,
    max: 2000,
    step: 10,
    group: 'core',
    info: 'The maximum number of strongest corners. Zero means no limit.',
  },
  {
    key: 'sobel_size',
    label: 'Sobel kernel',
    min: 3,
    max: 7,
    step: 2,
    group: 'advanced',
    info: 'The odd-size gradient filter used by the scratch methods and OpenCV cornerHarris.',
  },
  {
    key: 'k',
    label: 'Harris k',
    min: 0.01,
    max: 0.2,
    step: 0.005,
    group: 'advanced',
    badge: 'Harris only',
    info: 'The Harris edge-versus-corner sensitivity constant. Shi-Tomasi does not use it.',
  },
]

export const PRESETS = [
  { key: 'default', label: 'Default', values: DEFAULT_PARAMS },
  {
    key: 'sensitive',
    label: 'Sensitive',
    values: {
      block_size: 3,
      sobel_size: 3,
      k: 0.03,
      threshold: 0.002,
      nms_size: 3,
      max_corners: 1200,
    },
  },
  {
    key: 'strict',
    label: 'Strict',
    values: {
      block_size: 7,
      sobel_size: 5,
      k: 0.06,
      threshold: 0.05,
      nms_size: 9,
      max_corners: 300,
    },
  },
  {
    key: 'fast',
    label: 'Fast',
    values: {
      block_size: 3,
      sobel_size: 3,
      k: 0.04,
      threshold: 0.02,
      nms_size: 7,
      max_corners: 200,
    },
  },
]

export const METHOD_DEFINITIONS = [
  {
    key: 'scratch_harris',
    title: 'Scratch Harris',
    short: 'Scratch Harris',
    family: 'harris',
    group: 'scratch',
    color: '#0f9fb0',
    badge: 'NumPy from scratch',
    description: 'R = det(M) − k·trace(M)², with a custom Sobel and Gaussian window.',
    reference: null,
  },
  {
    key: 'opencv_harris',
    title: 'OpenCV cornerHarris',
    short: 'OpenCV Harris',
    family: 'harris',
    group: 'opencv',
    color: '#ff8a3d',
    badge: 'OpenCV built-in',
    description: 'The same response map from OpenCV, followed by the shared NMS.',
    reference: 'scratch_harris',
  },
  {
    key: 'scratch_shi_tomasi',
    title: 'Scratch Shi-Tomasi',
    short: 'Scratch Shi-Tomasi',
    family: 'shi',
    group: 'scratch',
    color: '#12c2d6',
    badge: 'NumPy from scratch',
    description: 'λ_min of the structure tensor, using math.sqrt element by element.',
    reference: null,
  },
  {
    key: 'opencv_good_features',
    title: 'OpenCV goodFeaturesToTrack',
    short: 'OpenCV GFT',
    family: 'shi',
    group: 'opencv',
    color: '#111315',
    badge: 'OpenCV built-in',
    description: 'Shi-Tomasi with qualityLevel and minDistance mapped to the same controls.',
    reference: 'scratch_shi_tomasi',
  },
]

export const DIFF_PAIRS = [
  {
    key: 'harris',
    label: 'Harris',
    scratch: 'scratch_harris',
    opencv: 'opencv_harris',
  },
  {
    key: 'shi',
    label: 'Shi-Tomasi',
    scratch: 'scratch_shi_tomasi',
    opencv: 'opencv_good_features',
  },
]

export const DIFF_COLORS = {
  shared: '#9aa3aa',
  scratch: '#0f9fb0',
  opencv: '#ff8a3d',
}

export const GUIDE = `
| Parameter | Typical range | Default |
|---|---|---|
| Block size | 3 – 15 (odd) | 3 or 5 |
| Sobel kernel size | 3, 5, 7 | 3 |
| Harris k | 0.04 – 0.06 | 0.04 |
| Threshold | 0.001 – 0.1 | 0.01 |
| NMS size | 3 – 15 (odd) | 5 |

**Block size (window size).** How large a neighbourhood is used to judge whether a pixel is a corner. The gradients inside this window are averaged with a Gaussian weighting.
- **Small (3–5):** precise corner locations and fine detail, but more sensitive to noise and texture.
- **Large (9–15):** smoother and more robust to noise, but corners get blurred and nearby corners can merge into one.

**Sobel kernel size.** The size of the filter that measures how fast brightness changes (the image gradient).
- **3:** sharp and fast; the standard choice.
- **5 or 7:** the filter smooths the image more while taking the gradient, so noisy images give cleaner corners, but fine detail is lost and cost goes up.
- OpenCV's goodFeaturesToTrack always uses a fixed 3×3 Sobel internally, so this slider only affects the other three methods.

**k (Harris constant).** Controls how strictly Harris separates corners from edges via R = det(M) − k·trace(M)². Shi-Tomasi doesn't use it.
- **Smaller (0.01–0.03):** more permissive, so you get more detections, including some points along edges.
- **Larger (0.06–0.20):** stricter, so you get fewer, stronger corners and edges are rejected more firmly.
- 0.04–0.06 works well for most images.

**Threshold.** Here it is a fraction of the strongest corner response (0.01 means "keep corners at least 1% as strong as the best one"). For goodFeaturesToTrack it is the qualityLevel.
- **Low (0.001–0.01):** many corners, including weak and noisy ones.
- **High (0.05–0.5):** only the most distinct corners survive.
- Raise it if you see clutter in flat or textured regions; lower it if real corners are missing.

**NMS window.** Within this window only the strongest response is kept, so each corner appears as a single dot instead of a cluster. For goodFeaturesToTrack it is used as minDistance.
- **Small (3):** dense results and a possible cluster of dots around each corner.
- **Large (11–15):** sparse results with a guaranteed minimum spacing, but close real corners may be dropped.

**Quick tuning recipe**
1. Start with the defaults.
2. Too many noisy points? Raise the threshold, or increase the block size / Sobel size.
3. Missing real corners? Lower the threshold or k.
4. Several dots on the same corner? Increase the NMS window.
5. Compare the titles: the scratch versions are slower than OpenCV because they run Python loops over the kernel, while OpenCV uses optimized C++.
`

export const SIFT_DEFAULT_PARAMS = {
  kernel_size: 7,
  s: 3,
  initial_sigma: 1.6,
  num_octaves: 3,
  contrast_threshold: 0.03,
  edge_threshold: 10,
  upsample_2x: false,
  keypoint_filter: 'top_n',
  max_keypoints: 200,
  suppression_radius: 5,
  ratio_threshold: 0.8,
  matcher: 'ssd',
  ransac_method: 'fundamental',
  ransac_threshold: 4.0,
  min_inliers: 8,
}

export const SIFT_PARAMS = [
  {
    key: 'kernel_size',
    label: 'Blur kernel',
    min: 3,
    max: 15,
    step: 2,
    group: 'core',
    info: 'Odd Gaussian kernel used for every pyramid level. Larger kernels smooth more but cost more.',
  },
  {
    key: 's',
    label: 'Scales per octave',
    min: 1,
    max: 8,
    step: 1,
    group: 'core',
    info: 'Number of Gaussian intervals in each octave. More scales give denser coverage of scale space.',
  },
  {
    key: 'num_octaves',
    label: 'Octaves',
    min: 1,
    max: 6,
    step: 1,
    group: 'core',
    info: 'How many times the image is halved. More octaves find larger structures and cost more time.',
  },
  {
    key: 'contrast_threshold',
    label: 'Contrast threshold',
    min: 0.001,
    max: 0.2,
    step: 0.001,
    group: 'core',
    info: 'Minimum refined DoG response. Raise it to discard weak, noisy keypoints. In Threshold + NMS mode it is also the post-filter response floor.',
  },
  {
    key: 'max_keypoints',
    label: 'Max keypoints',
    min: 20,
    max: 1000,
    step: 10,
    group: 'core',
    filterMode: 'top_n',
    info: 'Top-N only. Keep only the strongest keypoints before orientation assignment. Matching then uses their descriptors.',
  },
  {
    key: 'suppression_radius',
    label: 'Suppression radius',
    min: 1,
    max: 50,
    step: 1,
    group: 'core',
    filterMode: 'threshold_suppression',
    info: 'After the contrast floor, keep the strongest keypoint in each neighbourhood of this radius (pixels). Larger values give fewer, better-spaced keypoints.',
  },
  {
    key: 'ratio_threshold',
    label: 'Ratio threshold',
    min: 0.5,
    max: 1.0,
    step: 0.01,
    group: 'core',
    info: 'Lowe ratio test: keep a match only when the best distance is clearly smaller than the second best.',
  },
  {
    key: 'initial_sigma',
    label: 'Initial sigma',
    min: 0.5,
    max: 3.0,
    step: 0.1,
    group: 'advanced',
    info: 'Assumed blur of the first Gaussian level. 1.6 is the classic SIFT value.',
  },
  {
    key: 'edge_threshold',
    label: 'Edge threshold',
    min: 3,
    max: 20,
    step: 0.5,
    group: 'advanced',
    info: 'Rejects keypoints whose Hessian is too edge-like. Higher values keep more edge responses.',
  },
  {
    key: 'ransac_threshold',
    label: 'RANSAC threshold',
    min: 0.5,
    max: 20,
    step: 0.5,
    group: 'advanced',
    info: 'Maximum reprojection error, in pixels, for a match to count as a geometric inlier.',
  },
  {
    key: 'min_inliers',
    label: 'Min inliers',
    min: 4,
    max: 100,
    step: 1,
    group: 'advanced',
    info: 'A model is accepted only when it has at least this many inliers.',
  },
]

export const SIFT_PRESETS = [
  { key: 'default', label: 'Default', values: SIFT_DEFAULT_PARAMS },
  {
    key: 'balanced',
    label: 'Balanced',
    values: {
      ...SIFT_DEFAULT_PARAMS,
      contrast_threshold: 0.02,
      max_keypoints: 300,
      ratio_threshold: 0.8,
    },
  },
  {
    key: 'fast',
    label: 'Fast',
    values: {
      ...SIFT_DEFAULT_PARAMS,
      kernel_size: 5,
      s: 2,
      num_octaves: 2,
      contrast_threshold: 0.04,
      max_keypoints: 100,
      ratio_threshold: 0.75,
    },
  },
  {
    key: 'detailed',
    label: 'Detailed',
    values: {
      ...SIFT_DEFAULT_PARAMS,
      kernel_size: 9,
      s: 4,
      num_octaves: 3,
      contrast_threshold: 0.01,
      max_keypoints: 500,
      ratio_threshold: 0.85,
    },
  },
]

export const SIFT_GUIDE = `
| Parameter | Typical range | Default |
|---|---|---|
| Blur kernel | 3 – 15 (odd) | 7 |
| Scales per octave | 2 – 5 | 3 |
| Octaves | 2 – 4 | 3 |
| Contrast threshold | 0.01 – 0.08 | 0.03 |
| Edge threshold | 5 – 15 | 10 |
| Keypoint filter | Top-N / Threshold + NMS | Top-N |
| Max keypoints (Top-N) | 100 – 500 | 200 |
| Suppression radius | 3 – 15 px | 5 |
| Ratio threshold | 0.7 – 0.9 | 0.8 |
| RANSAC threshold | 2 – 8 px | 4 |

**Blur kernel.** The Gaussian filter applied at every scale-space level. A larger kernel is a better approximation to a true Gaussian, but the cost grows with kernel area. 7 is a good compromise.

**Scales per octave (S).** How finely each octave is sampled. More scales mean more DoG levels and a better chance of localising a feature at its natural scale, but more Gaussian blurs.
- **Low (2–3):** faster, good for small images and quick experiments.
- **High (4–6):** denser scale coverage and more keypoints, but noticeably slower.

**Octaves.** Each octave halves the image, so the detector can find larger structures. Two octaves cover a 2× scale range; three octaves cover 4×. More octaves add robustness for large scale changes at a modest cost.

**Initial sigma.** The blur assumed for the first level. 1.6 is the classic SIFT choice; 1.0 is sharper and produces more high-frequency keypoints. The first blur is computed as √(σ² − 0.5²), so values below 0.5 are clamped internally.

**Contrast threshold.** The minimum refined DoG response. Raise it when flat regions produce clutter; lower it when real features disappear. This is the first control to try if an image has too few keypoints. In Threshold + NMS mode the same value is also the post-filter response floor.

**Edge threshold.** SIFT rejects a keypoint when the ratio trace(H)² / det(H) is too large, which means the response is edge-like. Higher values are more permissive and keep more edge points; lower values keep only blob-like corners.

**Keypoint filter.** The notebook offers two substitutes, not a combination:

- **Top-N** sorts by response and keeps the strongest *N* keypoints. The final oriented count can be slightly larger because a keypoint may produce more than one orientation.
- **Threshold + NMS** keeps every keypoint whose response is at least the contrast threshold, then suppresses neighbours inside the suppression radius. It adapts to image content instead of a fixed budget, but can return many more keypoints and is slower.

**Suppression radius.** Used only by Threshold + NMS. The strongest response wins each neighbourhood, so larger radii produce fewer, better-spaced keypoints. Raise it if the threshold mode is too dense or slow.

**Ratio threshold.** The nearest descriptor must be closer than this fraction of the second nearest. Lower values are stricter and produce fewer but more distinctive matches. 0.75–0.8 is the usual range.

**Matcher.** SSD compares the raw 128-D descriptor vectors; NCC standardises each descriptor first, so it is less sensitive to overall brightness and contrast changes.

**RANSAC.** Homography assumes a planar scene or a pure camera rotation. Fundamental works for general 3-D scenes and requires at least eight matches. RANSAC threshold is the pixel tolerance; min inliers is the acceptance floor.

**Reading the colours.** The match view can colour lines by inlier/outlier, by Lowe ratio (green = distinctive, red = ambiguous), by geometric residual (green = low error, red = near the RANSAC tolerance), or by a distinct hue per match. Keypoints can be uniform, or coloured by response, scale, or orientation. The legend under each figure states the encoding and its range.

**Quick tuning recipe**
1. Start with the defaults and two views of the same scene.
2. No keypoints? Lower the contrast threshold, then add an octave.
3. Too many weak keypoints? Raise the contrast threshold, or switch from Top-N to Threshold + NMS and increase the suppression radius.
4. Matches look random? Lower the ratio threshold to 0.75 and try NCC, then read the quality colours to see whether the weak matches survive.
5. Matches are plausible but RANSAC rejects them? Raise the RANSAC threshold, or switch between homography and fundamental.
6. Everything is slow? Use the Fast preset: fewer octaves, fewer scales, and a smaller kernel.
`
