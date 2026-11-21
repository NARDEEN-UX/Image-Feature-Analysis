export function formatMs(value) {
  if (!Number.isFinite(value)) return '—'
  if (value >= 1000) return `${(value / 1000).toFixed(2)} s`
  if (value >= 100) return `${value.toFixed(0)} ms`
  if (value >= 10) return `${value.toFixed(1)} ms`
  return `${value.toFixed(2)} ms`
}

export function formatTick(value) {
  if (!Number.isFinite(value)) return '—'
  if (value >= 1000) return `${(value / 1000).toFixed(1)}s`
  if (value >= 10) return `${value.toFixed(0)}ms`
  if (value >= 1) return `${value.toFixed(1)}ms`
  return `${value.toFixed(2)}ms`
}

export function formatPercent(value) {
  if (!Number.isFinite(value)) return '—'
  return `${value.toFixed(0)}%`
}

export function formatCount(value) {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('en-US').format(value)
}

export function totalMs(result) {
  if (!result) return NaN
  return result.total_time_ms ?? result.time_ms
}
