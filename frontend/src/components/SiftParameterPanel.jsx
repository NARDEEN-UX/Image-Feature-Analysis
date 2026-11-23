import { useState } from 'react'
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
import { ParamTabs } from './ParamTabs'

const SIFT_KEYS = Object.keys(SIFT_DEFAULT_PARAMS)

const DETECTION_KEYS = [
  'kernel_size',
  's',
  'num_octaves',
  'contrast_threshold',
  'initial_sigma',
  'edge_threshold',
]
const FILTER_KEYS = ['max_keypoints', 'suppression_radius']
const MATCH_KEYS = ['ratio_threshold']
const RANSAC_KEYS = ['ransac_threshold', 'min_inliers']

const TABS = [
  { key: 'detection', label: 'Detection', title: 'Scale space, contrast, and edge filtering' },
  { key: 'filtering', label: 'Filtering', title: 'Keypoint budget and suppression' },
  { key: 'matching', label: 'Matching', title: 'Descriptor matching and geometric verification' },
]

/** Keep SIFT_PARAMS order while selecting only the keys for one tab. */
function pickParams(keys) {
  return keys
    .map((key) => SIFT_PARAMS.find((param) => param.key === key))
    .filter(Boolean)
}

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
        {options.map((option) => (
          <button
            key={option.key}
            type="button"
            className={value === option.key ? 'is-active' : ''}
            onClick={() => onChange(option.key)}
            aria-pressed={value === option.key}
            aria-label={option.label}
            title={option.title || option.label}
          >
            {option.text}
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
  const [tab, setTab] = useState('detection')
  const detection = pickParams(DETECTION_KEYS)
  const filterParams = pickParams(FILTER_KEYS).filter(
    (param) => param.filterMode === values.keypoint_filter,
  )
  const ratio = pickParams(MATCH_KEYS)
  const ransac = pickParams(RANSAC_KEYS)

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

      <div className="param-dock">
        <ParamTabs
          id="sift-params"
          tabs={TABS}
          active={tab}
          onChange={setTab}
          label="SIFT parameter groups"
        />

        <div
          className="param-tabpanel"
          id="sift-params-panel-detection"
          role="tabpanel"
          aria-labelledby="sift-params-tab-detection"
          hidden={tab !== 'detection'}
        >
          <div className="param-group">
            {detection.map((param) => (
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
        </div>

        <div
          className="param-tabpanel"
          id="sift-params-panel-filtering"
          role="tabpanel"
          aria-labelledby="sift-params-tab-filtering"
          hidden={tab !== 'filtering'}
        >
          <Segmented
            label="Keypoint filter"
            value={values.keypoint_filter}
            info="Top-N keeps a fixed budget of the strongest responses. Threshold + NMS keeps everything above the contrast threshold and suppresses nearby duplicates."
            options={[
              { key: 'top_n', text: STRINGS.sift.filterTopN },
              { key: 'threshold_suppression', text: STRINGS.sift.filterThreshold },
            ]}
            onChange={(key) => onChange('keypoint_filter', key)}
          />

          <p className="param-hint">
            {values.keypoint_filter === 'top_n'
              ? STRINGS.sift.filterTopNInfo
              : STRINGS.sift.filterThresholdInfo}
          </p>

          <div className="param-group">
            {filterParams.map((param) => (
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
        </div>

        <div
          className="param-tabpanel"
          id="sift-params-panel-matching"
          role="tabpanel"
          aria-labelledby="sift-params-tab-matching"
          hidden={tab !== 'matching'}
        >
          <div className="param-group">
            {ratio.map((param) => (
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

          <div className="param-group">
            <Segmented
              label="Matcher"
              value={values.matcher}
              info="SSD compares the raw 128-D descriptors. NCC standardises them first, so it tolerates brightness and contrast changes."
              options={[
                {
                  key: 'ssd',
                  text: 'SSD',
                  label: 'Sum of squared differences',
                  title: 'SSD — raw descriptor distance',
                },
                {
                  key: 'ncc',
                  text: 'NCC',
                  label: 'Normalised cross-correlation',
                  title: 'NCC — brightness- and contrast-tolerant',
                },
              ]}
              onChange={(key) => onChange('matcher', key)}
            />

            <Segmented
              label="Geometric model"
              value={values.ransac_method}
              info="None keeps every ratio-test match. Homography assumes a planar scene or pure rotation; fundamental works for general 3-D scenes."
              options={[
                { key: 'none', text: 'None', label: 'None', title: 'Keep every ratio-test match' },
                { key: 'homography', text: 'H', label: 'Homography', title: 'Homography (planar scene)' },
                {
                  key: 'fundamental',
                  text: 'F',
                  label: 'Fundamental matrix',
                  title: 'Fundamental matrix (general 3-D scene)',
                },
              ]}
              onChange={(key) => onChange('ransac_method', key)}
            />
          </div>

          <p className="param-hint">H = homography (planar scene or pure rotation); F = fundamental matrix (general 3-D scene).</p>

          {values.ransac_method === 'none' ? (
            <p className="param-hint">RANSAC is off; every ratio-test match is kept.</p>
          ) : (
            <div className="param-group">
              {ransac.map((param) => (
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
          )}
        </div>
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
