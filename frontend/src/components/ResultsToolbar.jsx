import { STRINGS } from '../constants/strings'
import { Icon } from './Icon'

const MODES = [
  { key: 'grid', label: STRINGS.results.grid, icon: 'grid' },
  { key: 'overlay', label: STRINGS.results.overlay, icon: 'layers' },
  { key: 'diff', label: STRINGS.results.diff, icon: 'diff' },
]

export function ResultsToolbar({ viewMode, onViewMode, onExport, hasResults }) {
  return (
    <div className="results-toolbar">
      <div className="segmented" role="group" aria-label="Results view">
        {MODES.map((mode) => (
          <button
            key={mode.key}
            type="button"
            className={viewMode === mode.key ? 'is-active' : ''}
            aria-pressed={viewMode === mode.key}
            onClick={() => onViewMode(mode.key)}
            disabled={!hasResults}
          >
            <Icon name={mode.icon} size={14} />
            {mode.label}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn-ghost export-btn" onClick={onExport} disabled={!hasResults}>
        <Icon name="download" size={14} />
        {STRINGS.actions.export}
      </button>
    </div>
  )
}
