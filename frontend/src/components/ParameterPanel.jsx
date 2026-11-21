import { DEFAULT_PARAMS, PARAMS, PRESETS, STRINGS } from '../constants/strings'
import { Icon } from './Icon'

function normalize(param, raw) {
  const value = Number(raw)
  if (!Number.isFinite(value)) return null
  let next = Math.min(param.max, Math.max(param.min, value))
  if (param.step >= 1) {
    next = Math.round(next)
    if (param.step === 2 && next % 2 === 0) {
      next = next + 1 <= param.max ? next + 1 : next - 1
    }
  } else {
    next = Number(next.toFixed(3))
  }
  return next
}

function formatValue(param, value) {
  if (param.key === 'max_corners' && value === 0) return 'No limit'
  if (param.step < 1) return Number(value).toFixed(3)
  return String(value)
}

function isPresetActive(preset, values) {
  return PARAMS.every((param) => preset.values[param.key] === values[param.key])
}

function ParameterRow({ param, value, onChange }) {
  const inputId = `param-${param.key}`
  return (
    <div className="param-row">
      <div className="param-head">
        <label className="param-label" htmlFor={inputId}>
          {param.label}
          {param.badge && <span className="param-badge">{param.badge}</span>}
        </label>
        <div className="param-value">
          <input
            id={inputId}
            className="param-input"
            type="number"
            min={param.min}
            max={param.max}
            step={param.step}
            value={value}
            onChange={(event) => {
              const next = normalize(param, event.target.value)
              if (next !== null) onChange(param.key, next)
            }}
            aria-describedby={`${inputId}-range`}
          />
          <button
            type="button"
            className="icon-btn param-reset"
            onClick={() => onChange(param.key, DEFAULT_PARAMS[param.key])}
            aria-label={`Reset ${param.label}`}
            title={`Reset ${param.label}`}
          >
            <Icon name="reset" size={13} />
          </button>
        </div>
      </div>
      <input
        id={`${inputId}-range`}
        type="range"
        min={param.min}
        max={param.max}
        step={param.step}
        value={value}
        onChange={(event) => onChange(param.key, Number(event.target.value))}
        aria-label={param.label}
        aria-valuetext={formatValue(param, value)}
      />
      <div className="param-range">
        <span>{formatValue(param, param.min)}</span>
        <span className="param-info" title={param.info}>
          <Icon name="info" size={12} />
          <span className="sr-only">{param.info}</span>
        </span>
        <span>{formatValue(param, param.max)}</span>
      </div>
    </div>
  )
}

export function ParameterPanel({
  values,
  onChange,
  onReset,
  onPreset,
  live,
  onLiveChange,
  pending,
  onRun,
  loading,
}) {
  const core = PARAMS.filter((param) => param.group === 'core')
  const advanced = PARAMS.filter((param) => param.group === 'advanced')

  return (
    <div className="parameter-panel">
      <div className="param-presets" role="group" aria-label="Parameter presets">
        {PRESETS.map((preset) => (
          <button
            key={preset.key}
            type="button"
            className={`preset-btn ${isPresetActive(preset, values) ? 'is-active' : ''}`}
            onClick={() => onPreset(preset)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="param-group">
        {core.map((param) => (
          <ParameterRow key={param.key} param={param} value={values[param.key]} onChange={onChange} />
        ))}
      </div>

      <div className="param-divider">
        <span>Advanced</span>
      </div>

      <div className="param-group">
        {advanced.map((param) => (
          <ParameterRow key={param.key} param={param} value={values[param.key]} onChange={onChange} />
        ))}
      </div>

      <div className="live-row">
        <label className="switch">
          <input type="checkbox" checked={live} onChange={(event) => onLiveChange(event.target.checked)} />
          <span className="switch-track" aria-hidden="true">
            <span />
          </span>
          <span className="switch-copy">
            <strong>{STRINGS.live.label}</strong>
            <small>{live ? STRINGS.live.on : STRINGS.live.off}</small>
          </span>
        </label>
        {!live && (
          <button type="button" className="btn btn-secondary run-btn" onClick={onRun} disabled={loading}>
            <Icon name="play" size={13} />
            {loading ? STRINGS.actions.running : pending ? `${STRINGS.actions.run} *` : STRINGS.actions.run}
          </button>
        )}
      </div>

      {!live && pending && <p className="pending-note">{STRINGS.actions.pending}</p>}

      <button type="button" className="btn btn-ghost reset-all" onClick={onReset}>
        <Icon name="reset" size={14} />
        {STRINGS.actions.reset}
      </button>
    </div>
  )
}
