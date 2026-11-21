import { METHOD_DEFINITIONS, STRINGS } from '../constants/strings'
import { CornerCanvas } from './CornerCanvas'

export function OverlayView({
  image,
  results,
  visible,
  onToggle,
  opacity,
  onOpacity,
  onShowAll,
  onHideAll,
}) {
  const layers = METHOD_DEFINITIONS.map((definition) => ({
    key: definition.key,
    color: definition.color,
    visible: visible[definition.key],
    opacity,
    corners: results?.[definition.key]?.corners || [],
  }))

  return (
    <div className="overlay-view">
      <figure className="figure overlay-figure">
        <figcaption>
          <span>Figure 3</span>
          {STRINGS.results.overlayHeading}
        </figcaption>
        <CornerCanvas src={image.src} width={image.width} height={image.height} layers={layers} />
      </figure>
      <div className="legend" aria-label="Overlay legend">
        {METHOD_DEFINITIONS.map((definition) => (
          <label className="legend-item" key={definition.key}>
            <input
              type="checkbox"
              checked={Boolean(visible[definition.key])}
              onChange={() => onToggle(definition.key)}
            />
            <span className="swatch" style={{ background: definition.color }} aria-hidden="true" />
            <span>{definition.title}</span>
            <small>{results?.[definition.key]?.corners?.length ?? 0}</small>
          </label>
        ))}
      </div>
      <div className="overlay-controls">
        <p>{STRINGS.results.overlayNote}</p>
        <div className="overlay-actions">
          <button type="button" className="text-btn" onClick={onShowAll}>
            {STRINGS.actions.showAll}
          </button>
          <button type="button" className="text-btn" onClick={onHideAll}>
            {STRINGS.actions.hideAll}
          </button>
        </div>
        <label className="opacity-control">
          <span>{STRINGS.results.dotOpacity}</span>
          <input
            type="range"
            min="0.3"
            max="1"
            step="0.05"
            value={opacity}
            onChange={(event) => onOpacity(Number(event.target.value))}
            aria-label={STRINGS.results.dotOpacity}
          />
          <span className="mono">{Math.round(opacity * 100)}%</span>
        </label>
      </div>
    </div>
  )
}
