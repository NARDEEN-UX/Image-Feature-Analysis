import { STRINGS } from '../constants/strings'
import { Icon } from './Icon'

export function Footer() {
  return (
    <footer className="footer">
      <span>{STRINGS.appName}</span>
      <span aria-hidden="true">·</span>
      <span>{STRINGS.footer.license}</span>
      <span aria-hidden="true">·</span>
      <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer">
        {STRINGS.nav.api}
        <Icon name="external" size={11} />
      </a>
    </footer>
  )
}
