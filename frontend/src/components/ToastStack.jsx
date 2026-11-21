import { useEffect, useState } from 'react'
import { STRINGS } from '../constants/strings'
import { Icon } from './Icon'

function ToastItem({ toast, onDismiss }) {
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return undefined
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration ?? 6000)
    return () => window.clearTimeout(timer)
  }, [paused, toast.id, toast.duration, onDismiss])

  return (
    <div
      className={`toast toast-${toast.type || 'error'}`}
      role={toast.type === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="toast-icon" aria-hidden="true">
        <Icon name={toast.type === 'success' ? 'check' : toast.type === 'warning' ? 'alert' : 'alert'} size={16} />
      </span>
      <span className="toast-message">{toast.message}</span>
      {toast.retry && (
        <button type="button" className="toast-retry" onClick={toast.retry}>
          {STRINGS.actions.retry}
        </button>
      )}
      <button
        type="button"
        className="toast-close"
        onClick={() => onDismiss(toast.id)}
        aria-label={STRINGS.actions.close}
      >
        <Icon name="close" size={14} />
      </button>
    </div>
  )
}

export function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null
  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  )
}
