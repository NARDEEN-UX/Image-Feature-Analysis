import { useState } from 'react'
import { DEFAULT_PARAMS, PARAMS, PRESETS, STRINGS } from '../constants/strings'
import { isPresetActive } from '../utils/params'
import { Icon } from './Icon'
import { ParamSlider } from './ParamSlider'
import { ParamTabs } from './ParamTabs'

const PARAM_KEYS = PARAMS.map((param) => param.key)

const TABS = [
  { key: 'basic', label: 'Basic', title: 'Core detector controls' },
  { key: 'advanced', label: 'Advanced', title: 'Gradient and Harris controls' },
]

function MaxCornersToggle({ unlimited, onChange }) {
  return (
    <label className="check-row">
      <input
        type="checkbox"
        checked={unlimited}
        onChange={(event) =>
          onChange('max_corners', event.target.checked ? 0 : DEFAULT_PARAMS.max_corners)
        }
      />
      No limit
    </label>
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
  const [tab, setTab] = useState('basic')
  const core = PARAMS.filter((param) => param.group === 'core')
  const advanced = PARAMS.filter((param) => param.group === 'advanced')
  const unlimited = values.max_corners === 0

  return (
    <div className="parameter-panel">
      <div className="param-presets" role="group" aria-label="Parameter presets">
        {PRESETS.map((preset) => (
          <button
            key={preset.key}
            type="button"
            className={`preset-btn ${isPresetActive(preset, values, PARAM_KEYS) ? 'is-active' : ''}`}
            onClick={() => onPreset(preset)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="param-dock">
        <ParamTabs id="corner-params" tabs={TABS} active={tab} onChange={setTab} label="Corner parameter groups" />

        <div
          className="param-tabpanel"
          id="corner-params-panel-basic"
          role="tabpanel"
          aria-labelledby="corner-params-tab-basic"
          hidden={tab !== 'basic'}
        >
          <div className="param-group">
            {core.map((param) =>
              param.key === 'max_corners' ? (
                <ParamSlider
                  key={param.key}
                  param={param}
                  value={values[param.key]}
                  defaultValue={DEFAULT_PARAMS[param.key]}
                  onChange={onChange}
                  disabled={unlimited}
                  toggle={<MaxCornersToggle unlimited={unlimited} onChange={onChange} />}
                />
              ) : (
                <ParamSlider
                  key={param.key}
                  param={param}
                  value={values[param.key]}
                  defaultValue={DEFAULT_PARAMS[param.key]}
                  onChange={onChange}
                />
              ),
            )}
          </div>
        </div>

        <div
          className="param-tabpanel"
          id="corner-params-panel-advanced"
          role="tabpanel"
          aria-labelledby="corner-params-tab-advanced"
          hidden={tab !== 'advanced'}
        >
          <div className="param-group">
            {advanced.map((param) => (
              <ParamSlider
                key={param.key}
                param={param}
                value={values[param.key]}
                defaultValue={DEFAULT_PARAMS[param.key]}
                onChange={onChange}
              />
            ))}
          </div>
        </div>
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
