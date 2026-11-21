import { useState } from 'react'
import { STRINGS } from '../constants/strings'
import { Icon } from './Icon'

export function UploadDropzone({ onFile, onOpenFile, disabled = false, uploading = false }) {
  const [dragging, setDragging] = useState(false)

  const handleFiles = (files) => {
    const file = files?.[0]
    if (file) onFile(file)
  }

  return (
    <div
      className={`dropzone ${dragging ? 'is-dragging' : ''} ${disabled ? 'is-disabled' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={STRINGS.actions.upload}
      onClick={() => !disabled && onOpenFile()}
      onKeyDown={(event) => {
        if (disabled) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpenFile()
        }
      }}
      onDragOver={(event) => {
        event.preventDefault()
        if (!disabled) setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        if (!disabled) handleFiles(event.dataTransfer.files)
      }}
    >
      <span className="dropzone-icon">
        <Icon name="upload" size={28} />
      </span>
      <strong>{uploading ? STRINGS.upload.uploading : STRINGS.upload.drop}</strong>
      <span>{STRINGS.upload.browse}</span>
      <span className="dropzone-hint">
        {STRINGS.upload.paste} · {STRINGS.upload.hint}
      </span>
    </div>
  )
}
