import { STRINGS } from '../constants/strings'
import { Icon } from './Icon'
import { TabBar } from './TabBar'

export function Header({ tab, onTab }) {
  return (
    <header className="topbar">
      <button type="button" className="wordmark" onClick={() => onTab('home')}>
        <span className="wordmark-mark" aria-hidden="true">
          IFA
        </span>
        <span className="wordmark-text">{STRINGS.appName}</span>
      </button>

      <TabBar tab={tab} onChange={onTab} />

      <div className="topbar-actions">
        <a className="api-link" href="http://localhost:8000/docs" target="_blank" rel="noreferrer">
          {STRINGS.nav.api}
          <Icon name="external" size={12} />
        </a>
      </div>
    </header>
  )
}
