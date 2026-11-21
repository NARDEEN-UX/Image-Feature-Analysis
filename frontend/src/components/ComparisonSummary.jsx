import { METHOD_DEFINITIONS, STRINGS } from '../constants/strings'
import { overlapPercent } from '../utils/corners'
import { formatMs, formatPercent, totalMs } from '../utils/format'

function speedupFor(definition, speedups) {
  if (definition.group !== 'opencv') return NaN
  const key = definition.family === 'harris' ? 'harris' : 'shi_tomasi'
  return speedups?.[key]
}

export function ComparisonSummary({ results }) {
  const rows = METHOD_DEFINITIONS.map((definition) => {
    const result = results?.results?.[definition.key]
    const reference = definition.reference ? results?.results?.[definition.reference]?.corners : null
    return {
      definition,
      result,
      total: totalMs(result),
      speedup: speedupFor(definition, results?.speedups),
      overlap: definition.reference
        ? overlapPercent(result?.corners || [], reference || [])
        : NaN,
    }
  })

  const bestSpeedup = Math.max(
    Number.isFinite(results?.speedups?.harris) ? results.speedups.harris : 0,
    Number.isFinite(results?.speedups?.shi_tomasi) ? results.speedups.shi_tomasi : 0,
  )
  const maxCorners = Math.max(...rows.map((row) => row.result?.corners?.length || 0))
  const tensorTime = results?.structure_tensor_time_ms

  return (
    <section className="summary" aria-labelledby="summary-heading">
      <div className="summary-head">
        <div>
          <h3 id="summary-heading">{STRINGS.results.summaryHeading}</h3>
          <p>{STRINGS.results.summaryNote}</p>
        </div>
        <p className="tensor-note">
          {STRINGS.results.tensor}: <b>{results?.cached ? STRINGS.results.tensorReused : STRINGS.results.tensorRebuilt}</b>
          {Number.isFinite(tensorTime) && <span className="mono"> · {formatMs(tensorTime)}</span>}
        </p>
      </div>

      <div className="stat-strip">
        <div className="stat">
          <span>Detectors</span>
          <strong>4</strong>
          <small>2 scratch · 2 OpenCV</small>
        </div>
        <div className="stat">
          <span>Most corners</span>
          <strong>{maxCorners}</strong>
          <small>across the four methods</small>
        </div>
        <div className="stat">
          <span>Best speed-up</span>
          <strong>{bestSpeedup ? `×${bestSpeedup.toFixed(1)}` : '—'}</strong>
          <small>OpenCV over scratch</small>
        </div>
        <div className="stat">
          <span>Structure tensor</span>
          <strong>{results?.cached ? STRINGS.results.tensorReused : STRINGS.results.tensorRebuilt}</strong>
          <small>{STRINGS.results.tensorNote}</small>
        </div>
      </div>

      <div className="table-wrap">
        <table className="summary-table">
          <thead>
            <tr>
              <th scope="col">{STRINGS.results.method}</th>
              <th scope="col">{STRINGS.results.corners}</th>
              <th scope="col">{STRINGS.results.call}</th>
              <th scope="col">{STRINGS.results.nms}</th>
              <th scope="col">{STRINGS.results.total}</th>
              <th scope="col">{STRINGS.results.speedup}</th>
              <th scope="col">{STRINGS.results.overlap}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ definition, result, total, speedup, overlap }) => {
              const hasNms = result?.nms_time_ms != null
              return (
                <tr key={definition.key}>
                  <th scope="row">
                    <span className="method-cell">
                      <i className="swatch" style={{ background: definition.color }} />
                      {definition.title}
                    </span>
                  </th>
                  <td className="mono">{result?.corners?.length ?? '—'}</td>
                  <td className="mono">{hasNms ? formatMs(result.time_ms) : '—'}</td>
                  <td className="mono">{hasNms ? formatMs(result.nms_time_ms) : '—'}</td>
                  <td className="mono">{formatMs(total)}</td>
                  <td className="mono">{Number.isFinite(speedup) ? `×${speedup.toFixed(1)}` : '—'}</td>
                  <td className="mono">
                    {definition.reference ? formatPercent(overlap) : STRINGS.results.reference}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
