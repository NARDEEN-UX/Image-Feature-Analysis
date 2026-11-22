/** Clamp a raw input to a slider parameter's range and step. */
export function normalize(param, raw) {
  const value = Number(raw)
  if (!Number.isFinite(value)) return null
  let next = Math.min(param.max, Math.max(param.min, value))
  if (param.step >= 1) {
    next = Math.round(next)
    if (param.step === 2 && next % 2 === 0) {
      next = next + 1 <= param.max ? next + 1 : next - 1
    }
  } else {
    const decimals = Math.max(0, Math.ceil(-Math.log10(param.step)))
    next = Number(next.toFixed(decimals))
  }
  return next
}

/** Format a parameter value for the range labels and aria text. */
export function formatValue(param, value) {
  if (param.key === 'max_corners' && value === 0) return 'No limit'
  if (param.step >= 1) return String(value)
  if (param.step >= 0.1) return Number(value).toFixed(2)
  return Number(value).toFixed(3)
}

/** True when every listed key of `values` matches the preset. */
export function isPresetActive(preset, values, keys) {
  return keys.every((key) => preset.values[key] === values[key])
}
