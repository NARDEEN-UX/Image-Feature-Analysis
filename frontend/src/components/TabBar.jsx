import { STRINGS } from '../constants/strings'

const TABS = [
  { key: 'home', label: STRINGS.tabs.home },
  { key: 'corners', label: STRINGS.tabs.corners },
  { key: 'sift', label: STRINGS.tabs.sift },
  { key: 'guide', label: STRINGS.tabs.guide },
]

export function TabBar({ tab, onChange }) {
  return (
    <nav className="tabbar" aria-label="Sections">
      {TABS.map((item) => (
        <button
          key={item.key}
          type="button"
          className={`tab ${tab === item.key ? 'is-active' : ''}`.trim()}
          aria-current={tab === item.key ? 'page' : undefined}
          onClick={() => onChange(item.key)}
        >
          {item.label}
        </button>
      ))}
    </nav>
  )
}
