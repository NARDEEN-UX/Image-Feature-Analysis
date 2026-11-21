import { STRINGS } from '../constants/strings'
import { Icon } from './Icon'

export function Footer() {
  const { footer } = STRINGS
  return (
    <footer className="footer">
      <div className="colophon">
        <div>
          <strong>{STRINGS.appName}</strong>
          <p>{footer.tagline}</p>
        </div>
        <div className="footer-meta">
          <span>{footer.course}</span>
          <span>{footer.instructor}</span>
          <span>
            {footer.teamLabel}: {footer.team}
          </span>
        </div>
        <div className="footer-meta">
          <span>{footer.builtWith}</span>
          <span>{footer.notebook}</span>
          <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer">
            {STRINGS.nav.api}
            <Icon name="external" size={11} />
          </a>
          <span>{footer.license}</span>
        </div>
      </div>
    </footer>
  )
}
