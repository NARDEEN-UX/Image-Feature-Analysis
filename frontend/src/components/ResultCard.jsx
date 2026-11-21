import { STRINGS } from '../constants/strings'
import { formatMs, totalMs } from '../utils/format'
import { CornerCanvas } from './CornerCanvas'
import { Icon } from './Icon'

export function ResultCard({ definition, result, visible = true, onToggle, onOpen, onDownload }) {
  const total = totalMs(result)
  const detail =
    result?.nms_time_ms != null
      ? `Call ${formatMs(result.time_ms)} + NMS ${formatMs(result.nms_time_ms)}`
      : formatMs(total)

  return (
    <article className={`result-card ${visible ? '' : 'is-hidden'}`}>
      <button
        type="button"
        className="result-figure"
        onClick={onOpen}
        disabled={!result}
        aria-label={`${STRINGS.actions.zoom}: ${definition.title}`}
      >
        <CornerCanvas
          src={definition.src}
          width={definition.width}
          height={definition.height}
          layers={[
            {
              key: definition.key,
              corners: visible ? result?.corners || [] : [],
              color: definition.color,
            },
          ]}
        />
        <span className="result-zoom" aria-hidden="true">
          <Icon name="expand" size={14} />
        </span>
      </button>
      <div className="result-caption">
        <div>
          <h3>{definition.title}</h3>
          <span className="method-badge">{definition.badge}</span>
        </div>
        <button
          type="button"
          className="icon-btn result-toggle"
          onClick={onToggle}
          aria-pressed={visible}
          aria-label={`${visible ? STRINGS.actions.hide : STRINGS.actions.show}: ${definition.title}`}
          title={visible ? STRINGS.actions.hide : STRINGS.actions.show}
        >
          <Icon name={visible ? 'eye' : 'eyeOff'} size={15} />
        </button>
      </div>
      <p className="result-description">{definition.description}</p>
      <div className="result-meta">
        <span>{result ? `${result.corners.length} corners` : '—'}</span>
        <span>{detail}</span>
        <button type="button" className="text-btn" onClick={onDownload} disabled={!result}>
          {STRINGS.actions.download}
        </button>
      </div>
    </article>
  )
}
