import { useState } from 'react'
import { METHOD_DEFINITIONS, STRINGS } from '../constants/strings'
import { formatMs, formatTick, totalMs } from '../utils/format'

const PLOT_HEIGHT = 230

export function TimeChart({ results }) {
  const [logScale, setLogScale] = useState(true)
  const data = METHOD_DEFINITIONS.map((definition) => ({
    ...definition,
    value: totalMs(results?.[definition.key]),
  })).filter((item) => Number.isFinite(item.value))

  if (!data.length) {
    return (
      <figure className="figure chart-figure">
        <figcaption>
          <span>{STRINGS.chart.figure}</span>
          {STRINGS.chart.heading}
        </figcaption>
        <p className="chart-empty">{STRINGS.chart.empty}</p>
      </figure>
    )
  }

  const positive = data.map((item) => Math.max(item.value, 0.01))
  const min = Math.min(...positive)
  const max = Math.max(...positive)
  const logMin = Math.log10(min)
  const logMax = Math.log10(max)
  const span = Math.max(logMax - logMin, 1)
  const ticks = logScale
    ? [0, 1, 2, 3].map((index) => 10 ** (logMin + (span * index) / 3))
    : [0, 1, 2, 3].map((index) => (max * index) / 3)

  const heightFor = (value) => {
    const safe = Math.max(value, 0.01)
    const ratio = logScale ? (Math.log10(safe) - logMin) / span : safe / Math.max(max, 0.01)
    return Math.max(6, Math.round(ratio * (PLOT_HEIGHT - 34)) + 12)
  }

  const positionFor = (value) => {
    const safe = Math.max(value, 0.01)
    if (logScale) return ((Math.log10(safe) - logMin) / span) * 100
    return (value / Math.max(max, 0.01)) * 100
  }

  return (
    <figure className="figure chart-figure" id="timing">
      <figcaption>
        <span>{STRINGS.chart.figure}</span>
        {STRINGS.chart.heading}
      </figcaption>
      <div className="chart-top">
        <p>{STRINGS.chart.note}</p>
        <button
          type="button"
          className="text-btn"
          onClick={() => setLogScale((value) => !value)}
          aria-pressed={logScale}
        >
          {logScale ? STRINGS.chart.log : STRINGS.chart.linear}
        </button>
      </div>

      <div className="chart" role="img" aria-label="Execution time comparison chart">
        <div className="chart-y" aria-hidden="true">
          {ticks.map((tick, index) => (
            <span key={index} style={{ bottom: `${positionFor(tick)}%` }}>
              {formatTick(tick)}
            </span>
          ))}
        </div>
        <div className="chart-plot">
          <div className="chart-grid" aria-hidden="true">
            {ticks.map((tick, index) => (
              <span key={index} style={{ bottom: `${positionFor(tick)}%` }} />
            ))}
          </div>
          <div className="chart-bars">
            {data.map((item) => (
              <div className="chart-bar-col" key={item.key} title={`${item.title}: ${formatMs(item.value)}`}>
                <span className="chart-value">{formatMs(item.value)}</span>
                <div
                  className="chart-bar"
                  style={{ height: `${heightFor(item.value)}px`, background: item.color }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="chart-labels" aria-hidden="true">
        {data.map((item) => (
          <span key={item.key}>{item.short}</span>
        ))}
      </div>

      <details className="chart-table">
        <summary>{STRINGS.actions.viewAsTable}</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">{STRINGS.results.method}</th>
              <th scope="col">{STRINGS.results.total}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.key}>
                <th scope="row">{item.title}</th>
                <td className="mono">{formatMs(item.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
