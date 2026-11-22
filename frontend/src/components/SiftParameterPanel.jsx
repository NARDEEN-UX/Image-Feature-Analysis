import {
  SIFT_DEFAULT_PARAMS,
  SIFT_PARAMS,
  SIFT_PRESETS,
  STRINGS,
} from '../constants/strings'
import { isPresetActive } from '../utils/params'
import { Icon } from './Icon'
import { InfoTip } from './InfoTip'
import { ParamSlider } from './ParamSlider'

const SIFT_KEYS = Object.keys(SIFT_DEFAULT_PARAMS)
const RANSAC_ONLY_KEYS = ['ransac_threshold', 'min_inliers']

function Segmented({ label, value, options, onChange, info }) {
  return (
    <div className="param-row">
      <div className="param-head">
        <span className="param-label-wrap">
          <span className="param-label">{label}</span>
          {info && <InfoTip text={info} label={`About ${label}`} />}
        </span>
      </div>
      <div className="segmented" role="group" aria-label={label}>
        {options.map(([key, text]) => (
          <button
            key={key}
            type="button"
            className={value === key ? 'is-active' : ''}
            onClick={() => onChange(key)}
            aria-pressed={value === key}
          >
            {text}
          </button>
        ))}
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
  const core = SIFT_PARAMS.filter(
    (param) => param.group === 'core' && !param.filterMode,
  )
  const limit = SIFT_PARAMS.filter(
    (param) =>
      param.group === 'core' && param.filterMode === values.keypoint_filter,
  )
  const advanced = SIFT_PARAMS.filter(
    (param) =>
      param.group === 'advanced' &&
      !(values.ransac_method === 'none' && RANSAC_ONLY_KEYS.includes(param.key)),
  )

  return (
    <div className="parameter-panel sift-parameter-panel">
      <div className="param-presets" role="group" aria-label="SIFT presets">
        {SIFT_PRESETS.map((preset) => (
          <button
            key={preset.key}
            type="button"
            className={`preset-btn ${isPresetActive(preset, values, SIFT_KEYS) ? 'is-active' : ''}`}
            onClick={() => onPreset(preset)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="param-group">
        {core.map((param) => (
          <ParamSlider
            key={param.key}
            param={param}
            value={values[param.key]}
            defaultValue={SIFT_DEFAULT_PARAMS[param.key]}
            onChange={onChange}
            idPrefix="sift-param"
          />
        ))}
      </div>

      <div className="param-divider">
        <span>{STRINGS.sift.keypointFilter}</span>
      </div>

      <Segmented
        label="Filter mode"
        value={values.keypoint_filter}
        info="The notebook offers two substitutes: Top-N keeps a fixed budget of strongest responses; Threshold + NMS keeps everything above the contrast threshold and suppresses nearby duplicates."
        options={[
          ['top_n', STRINGS.sift.filterTopN],
          ['threshold_suppression', STRINGS.sift.filterThreshold],
        ]}
        onChange={(key) => onChange('keypoint_filter', key)}
      />

      <p className="param-hint">
        {values.keypoint_filter === 'top_n'
          ? STRINGS.sift.filterTopNInfo
          : STRINGS.sift.filterThresholdInfo}
      </p>

      <div className="param-group">
        {limit.map((param) => (
          <ParamSlider
            key={param.key}
            param={param}
            value={values[param.key]}
            defaultValue={SIFT_DEFAULT_PARAMS[param.key]}
            onChange={onChange}
            idPrefix="sift-param"
          />
        ))}
      </div>

      <div className="param-divider">
        <span>Matching</span>
      </div>

      <Segmented
        label="Descriptor distance"
        value={values.matcher}
        info="SSD compares the raw 128-D descriptors. NCC standardises them first, so it tolerates brightness and contrast changes."
        options={[
          ['ssd', 'SSD'],
          ['ncc', 'NCC'],
        ]}
        onChange={(key) => onChange('matcher', key)}
      />

      <Segmented
        label="Geometric model"
        value={values.ransac_method}
        info="None keeps every ratio-test match. Homography assumes a planar scene or pure rotation; Fundamental works for general 3-D scenes."
        options={[
          ['none', 'None'],
          ['homography', 'H'],
          ['fundamental', 'F'],
        ]}
        onChange={(key) => onChange('ransac_method', key)}
      />

      <div className="param-divider">
        <span>Advanced</span>
      </div>

      <div className="param-group">
        {advanced.map((param) => (
          <ParamSlider
            key={param.key}
            param={param}
            value={values[param.key]}
            defaultValue={SIFT_DEFAULT_PARAMS[param.key]}
            onChange={onChange}
            idPrefix="sift-param"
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
