import { CornerCanvas } from './CornerCanvas'
import { STRINGS } from '../constants/strings'

export function ResultCard({ result, definition, onOpen, onDownload }) {
  const total = result?.total_time_ms ?? result?.time_ms ?? 0
  const detail = result?.nms_time_ms != null ? `Call ${result.time_ms.toFixed(1)} ms · NMS ${result.nms_time_ms.toFixed(1)} ms` : `${total.toFixed(1)} ms`
  return (
    <article className="result-card">
      <button className="result-image-button" onClick={onOpen} aria-label={`Open larger view of ${definition.title}`}>
        <CornerCanvas src={definition.src} corners={result?.corners || []} width={definition.width} height={definition.height} />
      </button>
      <div className="result-heading">
        <div>
          <h3>{definition.title}</h3>
          <span className="method-badge">{definition.badge}</span>
        </div>
        <span className="corner-count">{result?.corners?.length || 0} corners</span>
      </div>
      <div className="result-meta"><span>{detail}</span><button className="text-button" onClick={onDownload}>{STRINGS.download}</button></div>
    </article>
  )
}
