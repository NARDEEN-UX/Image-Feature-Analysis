export function SectionHead({ id, num, title, note, action }) {
  return (
    <div className="section-head">
      <div className="section-title">
        <span className="section-num">{num}</span>
        <div>
          <h2 id={id}>{title}</h2>
          {note && <p>{note}</p>}
        </div>
      </div>
      {action && <div className="section-action">{action}</div>}
    </div>
  )
}
