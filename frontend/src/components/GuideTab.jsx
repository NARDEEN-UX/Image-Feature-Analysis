import { GUIDE, METHOD_DEFINITIONS, SIFT_GUIDE, STRINGS } from '../constants/strings'
import { Icon } from './Icon'

function renderInline(text) {
  return text.split(/(\*\*.+?\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }
    return part
  })
}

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
              <span key={cellIndex}>{renderInline(cell)}</span>
            ))}
          </div>
        )
      }
      if (line.startsWith('- ')) {
        return (
          <p className="guide-bullet" key={index}>
            {renderInline(line.slice(2))}
          </p>
        )
      }
      if (/^\d+\. /.test(line)) {
        return (
          <p className="guide-step" key={index}>
            {renderInline(line)}
          </p>
        )
      }
      return <p key={index}>{renderInline(line)}</p>
    })
}

function GuideCard({ title, note, children, defaultOpen = false }) {
  return (
    <details className="guide-card" open={defaultOpen || undefined}>
      <summary>
        <span>
          <strong>{title}</strong>
          {note && <small>{note}</small>}
        </span>
        <Icon name="chevron" size={18} />
      </summary>
      <div className="guide-content">{children}</div>
    </details>
  )
}

export function GuideTab() {
  const { method, sift } = STRINGS

  return (
    <section className="guide-tab" aria-labelledby="guide-tab-title">
      <header className="tab-heading">
        <p className="tab-eyebrow">Reference</p>
        <h1 id="guide-tab-title">Guides</h1>
        <p>Short explanations, kept out of the way.</p>
      </header>

      <GuideCard title="Corner parameters" note="Harris and Shi-Tomasi controls" defaultOpen>
        {renderGuide(GUIDE)}
      </GuideCard>

      <GuideCard title={sift.guideTitle} note={sift.guideNote}>
        {renderGuide(SIFT_GUIDE)}
      </GuideCard>

      <GuideCard title="How it works" note="Responses, scale space, and matching">
        <div className="method-grid">
          <article className="method-card">
            <h3>{method.harrisTitle}</h3>
            <p className="formula">{method.harrisFormula}</p>
            <p>{method.harrisBody}</p>
          </article>
          <article className="method-card">
            <h3>{method.shiTitle}</h3>
            <p className="formula">{method.shiFormula}</p>
            <p>{method.shiBody}</p>
          </article>
        </div>
        <div className="method-cards">
          {METHOD_DEFINITIONS.map((definition) => (
            <article className="method-mini" key={definition.key}>
              <span className="swatch" style={{ background: definition.color }} aria-hidden="true" />
              <div>
                <h4>{definition.title}</h4>
                <p>{definition.description}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="guide-lead">{sift.methodBody}</p>
        <div className="sift-pipeline" aria-label="SIFT pipeline">
          {sift.pipeline.map((step, index) => (
            <span key={step}>
              {step}
              {index < sift.pipeline.length - 1 && <i aria-hidden="true">→</i>}
            </span>
          ))}
        </div>
        <div className="sift-formula-row">
          <code>{sift.formula}</code>
          <code>{sift.ratioFormula}</code>
        </div>
        <div className="sift-stage-grid">
          {sift.stages.map((stage, index) => (
            <article className="sift-stage" key={stage.title}>
              <span className="sift-stage-num">{String(index + 1).padStart(2, '0')}</span>
              <h3>{stage.title}</h3>
              <p>{stage.body}</p>
            </article>
          ))}
        </div>
      </GuideCard>
    </section>
  )
}
