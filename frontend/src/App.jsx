import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { deleteImage, getImage, getRecentImages, imageUrl, uploadImage } from './api'
import { CornerCanvas } from './components/CornerCanvas'
import { ParameterControls } from './components/ParameterControls'
import { ParameterGuide } from './components/ParameterGuide'
import { ResultCard } from './components/ResultCard'
import { TimeChart } from './components/TimeChart'
import { DEFAULT_PARAMS, STRINGS } from './constants/strings'
import { useDebouncedDetection } from './hooks/useDebouncedDetection'
import { usePersistentImage } from './hooks/usePersistentImage'

function LogoMark() {
  return <svg className="logo-mark" viewBox="0 0 48 48" aria-hidden="true"><path d="M9 35V9h26" fill="none" stroke="#60C1E5" strokeWidth="5" strokeLinecap="round" /><circle cx="35" cy="35" r="6" fill="#A0E0EF" /></svg>
}

function Toast({ toast, onClose }) {
  if (!toast) return null
  return <div className={`toast ${toast.type || 'error'}`} role="alert"><span>{toast.message}</span>{toast.retry && <button className="toast-retry" onClick={toast.retry}>Retry</button>}<button onClick={onClose} aria-label="Dismiss notification">×</button></div>
}

function EmptyState({ onUpload, onSample, disabled }) {
  return <div className="empty-state">
    <div className="empty-art" aria-hidden="true"><LogoMark /><span /><span /><span /></div>
    <h2>{STRINGS.emptyHeading}</h2>
    <p>{STRINGS.emptyBody}</p>
    <div className="empty-actions"><button className="button" onClick={onUpload} disabled={disabled}>{STRINGS.upload}</button><button className="button button-secondary" onClick={onSample} disabled={disabled}>{STRINGS.trySample}</button></div>
  </div>
}

function OfflineState({ onRetry }) {
  return <div className="offline-state"><div className="offline-icon">↯</div><h2>{STRINGS.offline}</h2><button className="button" onClick={onRetry}>Retry</button></div>
}

function App() {
  const { saved, save, clear } = usePersistentImage()
  const [image, setImage] = useState(null)
  const [recent, setRecent] = useState([])
  const [parameters, setParameters] = useState(saved.params || DEFAULT_PARAMS)
  const [results, setResults] = useState(null)
  const [restoring, setRestoring] = useState(true)
  const [offline, setOffline] = useState(false)
  const [missing, setMissing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [toast, setToast] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalResult, setModalResult] = useState(null)
  const fileInputRef = useRef(null)
  const detectionRetryRef = useRef(() => {})
  const paramsByImageRef = useRef({ ...(saved.paramsByImage || {}) })

  const showToast = useCallback((message, type = 'error', retryAction = null) => {
    setToast({ message, type, retry: retryAction })
    window.setTimeout(() => setToast(null), 4800)
  }, [])

  const setPayload = useCallback((payload, paramsOverride) => {
    const nextParams = paramsOverride || parameters
    setImage({ ...payload, src: imageUrl(payload.image_base64) })
    setParameters(nextParams)
    setMissing(false)
    setOffline(false)
    paramsByImageRef.current = { ...paramsByImageRef.current, [payload.image_id]: nextParams }
    save(payload.image_id, nextParams, paramsByImageRef.current)
  }, [parameters, save])

  const refreshRecent = useCallback(async () => {
    try { setRecent(await getRecentImages()) } catch { /* recent images are optional */ }
  }, [])

  const restore = useCallback(async () => {
    setRestoring(true)
    setOffline(false)
    try {
      let recentFailed = false
      const recentPromise = getRecentImages().catch(() => { recentFailed = true; return [] })
      const payload = saved.imageId ? await getImage(saved.imageId) : null
      setRecent(await recentPromise)
      if (!payload && recentFailed) setOffline(true)
      if (payload) {
        const restoredParams = saved.paramsByImage?.[payload.image_id] || saved.params || DEFAULT_PARAMS
        setPayload(payload, restoredParams)
      }
    } catch (error) {
      if (error.status === 404) {
        clear()
        setMissing(true)
      } else {
        setOffline(true)
      }
    } finally {
      setRestoring(false)
    }
  }, [clear, saved, setPayload])

  useEffect(() => { restore() }, []) // restore only once on app load

  useEffect(() => {
    if (!modalOpen) return undefined
    const closeOnEscape = (event) => { if (event.key === 'Escape') setModalOpen(false) }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [modalOpen])

  const onDetection = useCallback((payload) => {
    setResults(payload)
    setOffline(false)
  }, [])

  const onDetectionError = useCallback((error) => {
    if (error.status === 404) {
      setMissing(true)
      setImage(null)
      clear()
    } else showToast(error.message || 'Detection request failed.', 'error', () => detectionRetryRef.current())
  }, [clear, showToast])

  const { loading, retry } = useDebouncedDetection(image?.image_id, parameters, onDetection, onDetectionError)
  detectionRetryRef.current = retry

  const handleFile = useCallback(async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) { showToast('Please choose a valid image file.'); return }
    if (file.size > 10 * 1024 * 1024) { showToast('Image files must be 10 MB or smaller.'); return }
    setUploading(true)
    try {
      const payload = await uploadImage(file)
      const nextParams = paramsByImageRef.current[payload.image_id] || parameters
      setPayload(payload, nextParams)
      await refreshRecent()
      showToast('Image saved. Detection is running.', 'success')
    } catch (error) {
      showToast(error.message || 'Upload failed. Try again.')
    } finally { setUploading(false) }
  }, [parameters, refreshRecent, setPayload, showToast])

  const makeSample = useCallback(async () => {
    const canvas = document.createElement('canvas')
    canvas.width = 420; canvas.height = 280
    const context = canvas.getContext('2d')
    context.fillStyle = '#dcecf0'; context.fillRect(0, 0, canvas.width, canvas.height)
    context.strokeStyle = '#1b365d'; context.lineWidth = 8
    context.strokeRect(35, 35, 165, 165); context.strokeRect(225, 75, 145, 145)
    context.beginPath(); context.moveTo(35, 230); context.lineTo(370, 30); context.stroke()
    context.fillStyle = '#005a9c'; context.beginPath(); context.arc(300, 175, 32, 0, Math.PI * 2); context.fill()
    canvas.toBlob((blob) => blob && handleFile(new File([blob], 'sample-corners.png', { type: 'image/png' })), 'image/png')
  }, [handleFile])

  const updateParameter = useCallback((key, value) => {
    setParameters((current) => {
      const next = { ...current, [key]: value }
      if (image?.image_id) {
        paramsByImageRef.current = { ...paramsByImageRef.current, [image.image_id]: next }
        save(image.image_id, next, paramsByImageRef.current)
      } else save(null, next, paramsByImageRef.current)
      return next
    })
  }, [image?.image_id, save])

  const resetParameters = useCallback(() => {
    setParameters(DEFAULT_PARAMS)
    if (image?.image_id) save(image.image_id, DEFAULT_PARAMS, { ...paramsByImageRef.current, [image.image_id]: DEFAULT_PARAMS })
  }, [image?.image_id, save])

  const switchImage = useCallback(async (imageId) => {
    try {
      const payload = await getImage(imageId)
      setPayload(payload, paramsByImageRef.current[imageId] || parameters)
    } catch (error) { showToast(error.message || 'Could not open that image.') }
  }, [parameters, setPayload, showToast])

  const removeCurrent = useCallback(async () => {
    if (!image || !window.confirm(`Remove ${image.filename}?`)) return
    try {
      await deleteImage(image.image_id)
      setImage(null); setResults(null); clear(); setMissing(false)
      await refreshRecent()
    } catch (error) { showToast(error.message || 'Could not remove the image.') }
  }, [clear, image, refreshRecent, showToast])

  const downloadResult = useCallback((definition, result) => {
    if (!image || !result) return
    const canvas = document.createElement('canvas')
    canvas.width = image.width; canvas.height = image.height
    const context = canvas.getContext('2d')
    const source = new Image()
    source.onload = () => {
      context.drawImage(source, 0, 0, image.width, image.height)
      context.fillStyle = '#ef3340'; result.corners.forEach(([x, y]) => { context.beginPath(); context.arc(x, y, 4, 0, Math.PI * 2); context.fill() })
      const link = document.createElement('a'); link.download = `${image.filename.replace(/\.[^.]+$/, '')}-${definition.key}.png`; link.href = canvas.toDataURL('image/png'); link.click()
    }
    source.src = image.src
  }, [image])

  const exportJson = useCallback(() => {
    if (!image || !results) return
    const data = JSON.stringify({ image_id: image.image_id, filename: image.filename, parameters, results: results.results, speedups: results.speedups }, null, 2)
    const link = document.createElement('a'); link.download = 'image-feature-analysis-results.json'; link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); link.click(); URL.revokeObjectURL(link.href)
  }, [image, parameters, results])

  const definitions = useMemo(() => STRINGS.resultDefinitions.map((definition) => ({ ...definition, src: image?.src, width: image?.width, height: image?.height })), [image])

  if (restoring) return <div className="restoring-screen"><div className="loader-mark"><LogoMark /></div><p>{STRINGS.restore}</p></div>

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><LogoMark /><span>{STRINGS.appName}</span></div>
      <nav><button className="nav-link" onClick={() => document.getElementById('parameter-guide')?.scrollIntoView({ behavior: 'smooth' })}>{STRINGS.guide}</button><button className="nav-link" onClick={resetParameters}>Reset</button></nav>
    </header>
    <main>
      <section className="intro"><p className="eyebrow">{STRINGS.shortDescription}</p><h1>{STRINGS.fullTitle}</h1><p className="tagline">{STRINGS.tagline}</p></section>
      {missing && <div className="notice missing" role="status">{STRINGS.missingImage}</div>}
      {offline && <OfflineState onRetry={restore} />}
      {!offline && <div className="workspace">
        <aside className="input-panel">
          <section className="card input-card"><div className="section-heading"><div><h2>{STRINGS.inputHeading}</h2><p>{STRINGS.inputHelper}</p></div></div>
            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={(event) => { handleFile(event.target.files?.[0]); event.target.value = '' }} />
            {!image ? <EmptyState onUpload={() => fileInputRef.current?.click()} onSample={makeSample} disabled={uploading} /> : <>
              <div className="input-preview"><CornerCanvas src={image.src} width={image.width} height={image.height} /></div>
              <div className="image-info"><div><strong>{image.filename}</strong><span>{image.width} × {image.height} px · {STRINGS.processedImage}</span></div><span className="saved-badge">{STRINGS.saved}</span></div>
              <div className="image-actions"><button className="button button-secondary" onClick={() => fileInputRef.current?.click()}>{STRINGS.replace}</button><button className="button button-danger" onClick={removeCurrent}>{STRINGS.remove}</button></div>
            </>}
          </section>
          <section className="card parameters-card"><div className="section-heading"><div><h2>{STRINGS.parametersHeading}</h2><p>{STRINGS.parametersHelper}</p></div></div><ParameterControls values={parameters} onChange={updateParameter} onReset={resetParameters} /></section>
          <section className="recent-section"><h2>{STRINGS.recentImages}</h2>{recent.length ? <div className="recent-strip">{recent.map((item) => <button className={`recent-item ${image?.image_id === item.image_id ? 'selected' : ''}`} key={item.image_id} onClick={() => switchImage(item.image_id)}><img src={imageUrl(item.thumbnail_base64)} alt="" /><span title={item.filename}>{item.filename}</span></button>)}</div> : <p className="muted">{STRINGS.noSavedImages}</p>}</section>
        </aside>
        <section className={`output-panel ${loading ? 'is-loading' : ''}`}>
          <section className="card results-card"><div className="section-heading results-heading"><div><h2>{STRINGS.resultsHeading}</h2><p>{STRINGS.resultsHelper}</p></div>{image && <button className="button button-secondary export-button" onClick={exportJson}>{STRINGS.export}</button>}</div>
            {loading && <div className="progress-line"><span /><em>{STRINGS.loading}</em></div>}
            {!image ? <div className="results-empty"><LogoMark /><p>{STRINGS.shortDescription}</p></div> : <div className="results-grid">{definitions.map((definition) => <ResultCard key={definition.key} definition={definition} result={results?.results?.[definition.key]} onOpen={() => { setModalResult(definition.key); setModalOpen(true) }} onDownload={() => downloadResult(definition, results?.results?.[definition.key])} />)}</div>}
          </section>
          {image && <><section className="card chart-card"><div className="section-heading"><div><h2>{STRINGS.executionHeading}</h2><p>{STRINGS.executionSubtitle}</p></div></div><TimeChart results={results?.results} /></section><div className="stats-row"><div className="stat-card"><span>Harris speed-up</span><strong>{results?.speedups?.harris ? `×${results.speedups.harris.toFixed(1)}` : '—'}</strong><small>OpenCV over scratch</small></div><div className="stat-card"><span>Shi-Tomasi speed-up</span><strong>{results?.speedups?.shi_tomasi ? `×${results.speedups.shi_tomasi.toFixed(1)}` : '—'}</strong><small>OpenCV over scratch</small></div></div></>}
        </section>
      </div>}
      <ParameterGuide />
    </main>
    <footer>{STRINGS.footer} · <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer">API docs</a></footer>
    {modalOpen && image && modalResult && <div className="modal-backdrop" role="presentation" onClick={() => setModalOpen(false)}><div className="modal" role="dialog" aria-modal="true" aria-label="Zoomed corner detection result" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setModalOpen(false)} aria-label="Close zoom view">×</button><CornerCanvas src={image.src} corners={results?.results?.[modalResult]?.corners || []} width={image.width} height={image.height} /><p>{STRINGS.resultDefinitions.find((item) => item.key === modalResult)?.title}</p></div></div>}
    <Toast toast={toast} onClose={() => setToast(null)} />
  </div>
}

export default App
