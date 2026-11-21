import { STRINGS } from '../constants/strings'
import { Icon } from './Icon'

export function Header({ onSample, sampleDisabled = false }) {
  return (
    <header className="topbar">
      <a className="wordmark" href="#overview">
        <span className="wordmark-mark" aria-hidden="true">
          IFA
        </span>
        <span className="wordmark-text">{STRINGS.appName}</span>
      </a>
      <nav className="topnav" aria-label="Primary">
        <a href="#overview">{STRINGS.nav.overview}</a>
        <a href="#sift">{STRINGS.nav.sift}</a>
        <a href="#method">{STRINGS.nav.method}</a>
        <a href="#parameter-guide">{STRINGS.nav.guide}</a>
        <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer">
          {STRINGS.nav.api}
          <Icon name="external" size={12} />
        </a>
      </nav>
      <div className="topbar-actions">
        <button className="btn btn-secondary" type="button" onClick={onSample} disabled={sampleDisabled}>
          <Icon name="sample" size={15} />
          {STRINGS.actions.sample}
        </button>
      </div>
    </header>
  )
}
