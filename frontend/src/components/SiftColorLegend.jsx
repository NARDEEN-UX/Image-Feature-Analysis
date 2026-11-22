/** Small legend blocks shared by the SIFT keypoint and match views. */

export function GradientLegend({ gradient, left, right, note }) {
  return (
    <div className="sift-legend sift-gradient-legend">
      <span className="legend-gradient">
        <span
          className="legend-gradient-bar"
          style={{ background: gradient }}
          aria-hidden="true"
        />
        <span className="legend-gradient-labels">
          <span>{left}</span>
          <span>{right}</span>
        </span>
      </span>
      {note && <span className="sift-legend-note">{note}</span>}
    </div>
  )
}

export function SwatchLegend({ items = [], note }) {
  return (
    <div className="sift-legend">
      {items.map((item) => (
        <span key={item.label}>
          <i className="legend-dot" style={{ background: item.color }} />
          {item.label}
        </span>
      ))}
      {note && <span className="sift-legend-note">{note}</span>}
    </div>
  )
}
