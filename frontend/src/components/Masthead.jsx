import { STRINGS } from '../constants/strings'
import { Icon } from './Icon'
import { StepFlow } from './StepFlow'

export function Masthead({ onUpload, onSample, uploading = false, activeStep = 'upload', hasImage = false }) {
  return (
    <header className="masthead" id="overview">
      <p className="eyebrow">{STRINGS.eyebrow}</p>
      <h1>{STRINGS.appName}</h1>
      <p className="subtitle">{STRINGS.subtitle}</p>
      <p className="deck">{STRINGS.deck}</p>
      <ul className="meta-row" aria-label="Built with">
        {STRINGS.meta.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="masthead-actions">
        <button className="btn" type="button" onClick={onUpload} disabled={uploading}>
          <Icon name="upload" size={16} />
          {uploading ? STRINGS.upload.uploading : hasImage ? STRINGS.actions.replace : STRINGS.actions.upload}
        </button>
        <button className="btn btn-secondary" type="button" onClick={onSample} disabled={uploading}>
          <Icon name="sample" size={16} />
          {STRINGS.actions.sample}
        </button>
      </div>
      <StepFlow activeStep={activeStep} />
    </header>
  )
}
