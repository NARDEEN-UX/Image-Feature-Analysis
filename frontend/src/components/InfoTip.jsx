import { useId, useState } from 'react'
import { Icon } from './Icon'

/** Small (i) button with a hover/focus popover and click toggle for touch. */
export function InfoTip({ text, label = 'More information' }) {
  const id = useId()
  const [open, setOpen] = useState(false)

  return (
    <span className="info-tip">
      <button
        type="button"
        className="info-tip-btn"
        aria-label={label}
        aria-describedby={id}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        onBlur={() => setOpen(false)}
      >
        <Icon name="info" size={13} />
      </button>
      <span id={id} role="tooltip" className={`info-tip-pop ${open ? 'is-open' : ''}`.trim()}>
        {text}
      </span>
    </span>
  )
}
