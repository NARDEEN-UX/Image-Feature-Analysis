import { PARAMS, STRINGS } from '../constants/strings'

export function ParameterControls({ values, onChange, onReset }) {
  return (
    <div className="parameter-controls">
      {PARAMS.map((parameter) => (
        <label className="parameter" key={parameter.key}>
          <span className="parameter-heading">
            <span>{parameter.label}</span>
            <span className="value-pill">{parameter.format(values[parameter.key])}</span>
            <span className="info" title={parameter.info} aria-label={`${parameter.label}: ${parameter.info}`}>i</span>
          </span>
          <input
            type="range"
            min={parameter.min}
            max={parameter.max}
            step={parameter.step}
            value={values[parameter.key]}
            onChange={(event) => onChange(parameter.key, Number(event.target.value))}
            aria-label={parameter.label}
          />
          <span className="range-labels"><span>{parameter.format(parameter.min)}</span><span>{parameter.format(parameter.max)}</span></span>
        </label>
      ))}
      <button className="button button-secondary reset-button" onClick={onReset}>{STRINGS.reset}</button>
    </div>
  )
}
