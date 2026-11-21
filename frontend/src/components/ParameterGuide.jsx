import { GUIDE, SIFT_GUIDE, STRINGS } from '../constants/strings'
import { Icon } from './Icon'

function renderGuide(text) {
  return text
    .trim()
    .split('\n')
    .map((line, index) => {
      if (!line.trim()) return <div className="guide-spacer" key={index} />
      if (line.startsWith('|')) {
        const cells = line.split('|').slice(1, -1).map((cell) => cell.trim())
        if (cells.every((cell) => /^-+$/.test(cell))) return null
        return (
          <div className="guide-table-row" key={index}>
            {cells.map((cell, cellIndex) => (
              <span key={cellIndex}>{cell}</span>
            ))}
          </div>
        )
      }
      if (line.startsWith('**')) {
        const match = line.match(/^\*\*(.+?)\*\*(.*)$/)
        return (
          <p key={index}>
            <strong>{match?.[1] || line}</strong>
            {match?.[2] || ''}
          </p>
        )
      }
      if (line.startsWith('- ')) {
        return (
          <p className="guide-bullet" key={index}>
            {line.slice(2)}
          </p>
        )
      }
      if (/^\d+\. /.test(line)) {
        return (
          <p className="guide-step" key={index}>
            {line}
          </p>
        )
      }
      return <p key={index}>{line}</p>
    })
}

export function ParameterGuide() {
  return (
    <section className="guide-section" id="parameter-guide" aria-labelledby="guide-heading">
      <details className="guide">
        <summary>
          <span className="guide-title">
            <span className="section-num">{STRINGS.sections.guide.num}</span>
            <span>
              <strong id="guide-heading">{STRINGS.sections.guide.title}</strong>
              <small>{STRINGS.sections.guide.note}</small>
            </span>
          </span>
          <Icon name="chevron" size={18} />
        </summary>
        <div className="guide-content">{renderGuide(GUIDE)}</div>
      </details>
      <details className="guide">
        <summary>
          <span className="guide-title">
            <span className="section-num">06b</span>
            <span>
              <strong>{STRINGS.sift.guideTitle}</strong>
              <small>{STRINGS.sift.guideNote}</small>
            </span>
          </span>
          <Icon name="chevron" size={18} />
        </summary>
        <div className="guide-content">{renderGuide(SIFT_GUIDE)}</div>
      </details>
    </section>
  )
}
