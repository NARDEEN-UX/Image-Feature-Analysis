/**
 * Colour ramps shared by the SIFT canvases and their legends.
 *
 * Every helper returns a CSS colour string so a canvas stroke and a DOM
 * swatch/gradient can use exactly the same encoding.
 */

const clamp01 = (value) => Math.min(1, Math.max(0, Number(value) || 0))

export const MATCH_COLOR_MODES = [
  { key: 'inlier', label: 'Inliers' },
  { key: 'quality', label: 'Quality' },
  { key: 'error', label: 'Error' },
  { key: 'distinct', label: 'Distinct' },
]

export const KEYPOINT_COLOR_MODES = [
  { key: 'uniform', label: 'Uniform' },
  { key: 'response', label: 'Response' },
  { key: 'scale', label: 'Scale' },
  { key: 'orientation', label: 'Orientation' },
]

/** One stable hue per match, following the notebook's golden-ratio walk. */
export function distinctColor(index) {
  const hue = (Number(index) * 137.508) % 360
  return `hsl(${hue.toFixed(1)}, 72%, 46%)`
}

/**
 * Lowe ratio: 0.5 (very distinctive) is green, 1.0 (ambiguous) is red.
 * Both SSD and NCC ratios live in the same range, so one ramp serves both.
 */
export function qualityColor(ratio) {
  const t = clamp01((Number(ratio) - 0.5) / 0.5)
  const hue = 145 - 141 * t
  return `hsl(${hue.toFixed(1)}, 72%, 44%)`
}

/** Geometric residual: 0 px is green, the RANSAC tolerance is red. */
export function errorColor(error, maxError) {
  const limit = Number(maxError) > 0 ? Number(maxError) : 1
  const t = clamp01(Number(error) / limit)
  const hue = 145 - 141 * t
  return `hsl(${hue.toFixed(1)}, 72%, 44%)`
}

/** Sequential ramp for keypoint response, t in [0, 1]. */
export function responseColor(t) {
  const value = clamp01(t)
  return `hsl(188, 62%, ${(72 - 52 * value).toFixed(1)}%)`
}

/** Sequential ramp for keypoint scale, t in [0, 1]. */
export function scaleColor(t) {
  const value = clamp01(t)
  return `hsl(28, 78%, ${(70 - 48 * value).toFixed(1)}%)`
}

/** Hue wheel for the keypoint orientation in degrees. */
export function orientationColor(angle) {
  const hue = ((Number(angle) % 360) + 360) % 360
  return `hsl(${hue.toFixed(1)}, 70%, 46%)`
}

export function normalizeValue(value, min, max) {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max)) {
    return 0.5
  }
  if (max <= min) return 0.5
  return clamp01((value - min) / (max - min))
}

export const QUALITY_GRADIENT =
  'linear-gradient(90deg, hsl(145, 72%, 42%) 0%, hsl(98, 72%, 42%) 33%, hsl(52, 74%, 44%) 66%, hsl(4, 74%, 46%) 100%)'

export const ERROR_GRADIENT = QUALITY_GRADIENT

export const RESPONSE_GRADIENT =
  'linear-gradient(90deg, hsl(188, 62%, 72%), hsl(188, 62%, 20%))'

export const SCALE_GRADIENT =
  'linear-gradient(90deg, hsl(28, 78%, 70%), hsl(28, 78%, 22%))'

export const ORIENTATION_GRADIENT =
  'linear-gradient(90deg, hsl(0, 70%, 46%), hsl(60, 70%, 46%), hsl(120, 70%, 46%), hsl(180, 70%, 46%), hsl(240, 70%, 46%), hsl(300, 70%, 46%), hsl(360, 70%, 46%))'
