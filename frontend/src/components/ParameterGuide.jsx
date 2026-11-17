import { GUIDE, STRINGS } from '../constants/strings'

function renderGuide(text) {
  return text.trim().split('\n').map((line, index) => {
    if (!line.trim()) return <div className="guide-spacer" key={index} />
    if (line.startsWith('|')) {
      const cells = line.split('|').slice(1, -1).map((cell) => cell.trim())
      if (cells.every((cell) => /^-+$/.test(cell))) return null
      return <div className="guide-table-row" key={index}>{cells.map((cell, i) => <span key={i}>{cell}</span>)}</div>
    }
    if (line.startsWith('**')) {
      const match = line.match(/^\*\*(.+?)\*\*(.*)$/)
      return <p key={index}><strong>{match?.[1] || line}</strong>{match?.[2] || ''}</p>
    }
    if (line.startsWith('- ')) return <p className="guide-bullet" key={index}>{line.slice(2)}</p>
    if (/^\d+\. /.test(line)) return <p className="guide-step" key={index}>{line}</p>
    return <p key={index}>{line}</p>
  })
}

export function ParameterGuide() {
  return <details className="guide" id="parameter-guide"><summary>{STRINGS.guide}<span>⌄</span></summary><div className="guide-content">{renderGuide(GUIDE)}</div></details>
}
