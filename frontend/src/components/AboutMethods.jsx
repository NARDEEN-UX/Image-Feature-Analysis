import { METHOD_DEFINITIONS, STRINGS } from '../constants/strings'
import { SectionHead } from './SectionHead'

export function AboutMethods() {
  const { method } = STRINGS
  return (
    <section className="method-section" id="method" aria-labelledby="method-heading">
      <SectionHead
        id="method-heading"
        num={STRINGS.sections.method.num}
        title={STRINGS.sections.method.title}
        note={STRINGS.sections.method.note}
      />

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

      <div className="pipeline" aria-label="Processing pipeline">
        {method.pipeline.map((step, index) => (
          <span className="pipeline-item" key={step}>
            <span className="pipeline-step">{step}</span>
            {index < method.pipeline.length - 1 && (
              <span className="pipeline-arrow" aria-hidden="true">
                →
              </span>
            )}
          </span>
        ))}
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

      <div className="method-note">
        <h3>{method.fairnessTitle}</h3>
        <p>{method.fairnessBody}</p>
      </div>
    </section>
  )
}
