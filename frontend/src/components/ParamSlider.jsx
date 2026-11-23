import { formatValue, normalize } from '../utils/params'
import { Icon } from './Icon'
import { InfoTip } from './InfoTip'

/**
 * One parameter control: label, numeric input, reset button, slider, and range.
 * `toggle` adds an extra control beside the label (the unlimited max-corners
 * switch), and `disabled` collapses the slider entirely.
 */
export function ParamSlider({
  param,
  value,
  defaultValue,
  onChange,
  idPrefix = 'param',
  disabled = false,
  toggle = null,
  wide = false,
}) {
  const inputId = `${idPrefix}-${param.key}`

  return (
    <div className={`param-row ${disabled ? 'is-disabled' : ''} ${wide ? 'is-wide' : ''}`.trim()}>
      <div className="param-head">
        <span className="param-label-wrap">
          {disabled ? (
            <span className="param-label">
              {param.label}
              {param.badge && <span className="param-badge">{param.badge}</span>}
            </span>
          ) : (
            <label className="param-label" htmlFor={inputId} title={param.label}>
              {param.label}
              {param.badge && <span className="param-badge">{param.badge}</span>}
            </label>
          )}
          <InfoTip text={param.info} label={`About ${param.label}`} />
        </span>

        <div className="param-value">
          {!disabled && (
            <>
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
                onClick={() => onChange(param.key, defaultValue)}
                aria-label={`Reset ${param.label}`}
                title={`Reset ${param.label}`}
              >
                <Icon name="reset" size={13} />
              </button>
            </>
          )}
        </div>
      </div>

      {toggle && <div className="param-toggle">{toggle}</div>}

      {!disabled && (
        <>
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
            <span>{formatValue(param, param.max)}</span>
          </div>
        </>
      )}
    </div>
  )
}
