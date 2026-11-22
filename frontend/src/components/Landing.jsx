import { useEffect, useState } from 'react'
import { STRINGS } from '../constants/strings'
import { Icon } from './Icon'

const VISITED_KEY = 'ifa:visited'

const DOTS = [
  { x: '18%', y: '26%', delay: 120 },
  { x: '34%', y: '18%', delay: 200, orange: true },
  { x: '52%', y: '32%', delay: 280 },
  { x: '70%', y: '22%', delay: 360 },
  { x: '28%', y: '58%', delay: 440 },
  { x: '46%', y: '66%', delay: 520 },
  { x: '64%', y: '54%', delay: 600 },
  { x: '78%', y: '70%', delay: 680 },
]

const STEPS = [
  { num: '01', title: 'Upload', body: 'Add an image or try the sample.' },
  { num: '02', title: 'Tune', body: 'Adjust corners or SIFT settings.' },
  { num: '03', title: 'Compare', body: 'Read counts, matches, and timings.' },
]

export function Landing({ onUpload, onSample, onGoCorners, uploading = false }) {
  const [animate, setAnimate] = useState(false)

  useEffect(() => {
    let first = false
    try {
      first = !window.localStorage.getItem(VISITED_KEY)
      if (first) window.localStorage.setItem(VISITED_KEY, '1')
    } catch {
      /* storage may be unavailable */
    }
    if (first) setAnimate(true)
  }, [])

  return (
    <section className={`landing ${animate ? 'is-entering' : ''}`.trim()} aria-labelledby="landing-title">
      <div className="landing-copy">
        <p className="landing-eyebrow">{STRINGS.landing.eyebrow}</p>
        <h1 id="landing-title">{STRINGS.landing.title}</h1>
        <p className="landing-sub">{STRINGS.landing.subtitle}</p>
        <div className="landing-actions">
          <button type="button" className="btn btn-primary" onClick={onUpload} disabled={uploading}>
            <Icon name="upload" size={16} />
            {uploading ? STRINGS.upload.uploading : STRINGS.actions.upload}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onSample} disabled={uploading}>
            <Icon name="sample" size={16} />
            {STRINGS.actions.sample}
          </button>
        </div>
        <button type="button" className="landing-link" onClick={onGoCorners}>
          Open the workspace
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="landing-visual" aria-hidden="true">
        <div className="landing-card">
          <span className="landing-grid" />
          {DOTS.map((dot) => (
            <span
              key={`${dot.x}-${dot.y}`}
              className={`landing-dot ${dot.orange ? 'is-orange' : ''}`.trim()}
              style={{ left: dot.x, top: dot.y, '--d': `${dot.delay}ms` }}
            />
          ))}
          <span className="landing-scan" />
        </div>
      </div>

      <ol className="landing-steps">
        {STEPS.map((step) => (
          <li className="landing-step" key={step.num}>
            <span>{step.num}</span>
            <strong>{step.title}</strong>
            <small>{step.body}</small>
          </li>
        ))}
      </ol>
    </section>
  )
}
