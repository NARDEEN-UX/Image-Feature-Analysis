import { STRINGS } from '../constants/strings'

export function TimeChart({ results }) {
  const data = [
    { key: 'scratch_harris', label: 'Scratch Harris', group: 'scratch', value: results?.scratch_harris?.time_ms },
    { key: 'opencv_harris', label: 'OpenCV cornerHarris', group: 'opencv', value: results?.opencv_harris?.total_time_ms ?? results?.opencv_harris?.time_ms, breakdown: results?.opencv_harris },
    { key: 'scratch_shi_tomasi', label: 'Scratch Shi-Tomasi', group: 'scratch', value: results?.scratch_shi_tomasi?.time_ms },
    { key: 'opencv_good_features', label: 'OpenCV goodFeaturesToTrack', group: 'opencv', value: results?.opencv_good_features?.time_ms },
  ].filter((item) => Number.isFinite(item.value))
  if (!data.length) return <div className="chart-empty">{STRINGS.chartEmpty}</div>
  const positive = data.map((item) => Math.max(item.value, 0.01))
  const min = Math.min(...positive)
  const max = Math.max(...positive)
  const span = Math.max(Math.log10(max) - Math.log10(min), 1)
  return (
    <div className="chart-wrap" role="img" aria-label="Log scale execution time comparison chart">
      <div className="chart-y-label">milliseconds · log scale</div>
      <div className="bars">
        {data.map((item) => {
          const value = Math.max(item.value, 0.01)
          const height = 18 + ((Math.log10(value) - Math.log10(min)) / span) * 70
          const tooltip = item.breakdown ? `Call ${item.breakdown.time_ms.toFixed(1)} ms + NMS ${item.breakdown.nms_time_ms.toFixed(1)} ms` : `${item.value.toFixed(1)} ms`
          return <div className="bar-column" key={item.key} title={tooltip}>
            <span className="bar-value">{item.value.toFixed(1)} ms</span>
            <div className={`bar ${item.group}`} style={{ height: `${height}%` }} aria-label={`${item.label}: ${item.value.toFixed(1)} milliseconds`} />
            <span className="bar-label">{item.label}</span>
          </div>
        })}
      </div>
      <div className="chart-legend"><span><i className="legend-swatch scratch" /> {STRINGS.scratchLegend}</span><span><i className="legend-swatch opencv" /> {STRINGS.opencvLegend}</span></div>
    </div>
  )
}
