import { STRINGS } from '../constants/strings'

export function StepFlow({ activeStep }) {
  return (
    <ol className="step-flow" aria-label="Workflow">
      {STRINGS.steps.map((step, index) => {
        const active = step.key === activeStep
        return (
          <li key={step.key} className={active ? 'is-active' : ''} aria-current={active ? 'step' : undefined}>
            <span className="step-num">{String(index + 1).padStart(2, '0')}</span>
            <span className="step-copy">
              <strong>{step.label}</strong>
              <small>{step.hint}</small>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
