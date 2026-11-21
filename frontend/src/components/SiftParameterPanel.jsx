import {
  SIFT_DEFAULT_PARAMS,
  SIFT_PARAMS,
  SIFT_PRESETS,
  STRINGS,
} from '../constants/strings'
import { Icon } from './Icon'

const SIFT_KEYS = Object.keys(SIFT_DEFAULT_PARAMS)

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
    const decimals = Math.max(0, Math.ceil(-Math.log10(param.step)))
    next = Number(next.toFixed(decimals))
  }
  return next
}

function formatValue(param, value) {
  if (param.step >= 1) return String(value)
  if (param.step >= 0.1) return Number(value).toFixed(2)
  return Number(value).toFixed(3)
}

function isPresetActive(preset, values) {
  return SIFT_KEYS.every((key) => preset.values[key] === values[key])
}

function SiftRow({ param, value, onChange }) {
  const inputId = `sift-param-${param.key}`
  return (
    <div className="param-row">
      <div className="param-head">
        <label className="param-label" htmlFor={inputId}>
          {param.label}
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
            onClick={() => onChange(param.key, SIFT_DEFAULT_PARAMS[param.key])}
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

export function SiftParameterPanel({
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
  const core = SIFT_PARAMS.filter((param) => param.group === 'core')
  const advanced = SIFT_PARAMS.filter((param) => param.group === 'advanced')

  return (
    <div className="parameter-panel sift-parameter-panel">
      <div className="param-presets" role="group" aria-label="SIFT presets">
        {SIFT_PRESETS.map((preset) => (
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
          <SiftRow
            key={param.key}
            param={param}
            value={values[param.key]}
            onChange={onChange}
          />
        ))}
      </div>

      <div className="param-divider">
        <span>Matching</span>
      </div>

      <div className="param-row">
        <div className="param-head">
          <span className="param-label">Descriptor distance</span>
        </div>
        <div className="segmented" role="group" aria-label="Descriptor matcher">
          {[
            ['ssd', 'SSD'],
            ['ncc', 'NCC'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={values.matcher === key ? 'is-active' : ''}
              onClick={() => onChange('matcher', key)}
              aria-pressed={values.matcher === key}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="param-row">
        <div className="param-head">
          <span className="param-label">Geometric model</span>
        </div>
        <div className="segmented" role="group" aria-label="RANSAC model">
          {[
            ['none', 'None'],
            ['homography', 'H'],
            ['fundamental', 'F'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={values.ransac_method === key ? 'is-active' : ''}
              onClick={() => onChange('ransac_method', key)}
              aria-pressed={values.ransac_method === key}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="param-divider">
        <span>Advanced</span>
      </div>

      <div className="param-group">
        {advanced.map((param) => (
          <SiftRow
            key={param.key}
            param={param}
            value={values[param.key]}
            onChange={onChange}
          />
        ))}
      </div>

      <div className="param-row">
        <label className="switch sift-switch">
          <input
            type="checkbox"
            checked={values.upsample_2x}
            onChange={(event) => onChange('upsample_2x', event.target.checked)}
          />
          <span className="switch-track" aria-hidden="true">
            <span />
          </span>
          <span className="switch-copy">
            <strong>Upsample 2×</strong>
            <small>Double the first octave. Better for tiny features, roughly 4× slower.</small>
          </span>
        </label>
      </div>

      <div className="live-row">
        <label className="switch">
          <input
            type="checkbox"
            checked={live}
            onChange={(event) => onLiveChange(event.target.checked)}
          />
          <span className="switch-track" aria-hidden="true">
            <span />
          </span>
          <span className="switch-copy">
            <strong>{STRINGS.live.label}</strong>
            <small>{live ? STRINGS.live.on : STRINGS.live.off}</small>
          </span>
        </label>
        {!live && (
          <button
            type="button"
            className="btn btn-secondary run-btn"
            onClick={onRun}
            disabled={loading}
          >
            <Icon name="play" size={13} />
            {loading
              ? STRINGS.actions.runningSift
              : pending
                ? `${STRINGS.actions.runSift} *`
                : STRINGS.actions.runSift}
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
