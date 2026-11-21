import { STRINGS } from '../constants/strings'
import { Icon } from './Icon'

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null
  return (
    <div className="error-banner" role="alert">
      <span className="error-copy">
        <Icon name="alert" size={15} />
        {message}
      </span>
      {onRetry && (
        <button type="button" className="text-btn" onClick={onRetry}>
          {STRINGS.actions.retry}
        </button>
      )}
    </div>
  )
}
