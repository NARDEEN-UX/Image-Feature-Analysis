import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { deleteImage, getImage, getRecentImages, imageUrl, uploadImage } from './api'
import { ComparisonSummary } from './components/ComparisonSummary'
import { CornerCanvas } from './components/CornerCanvas'
import { DiffView } from './components/DiffView'
import { ErrorBanner } from './components/ErrorBanner'
import { Footer } from './components/Footer'
import { GuideTab } from './components/GuideTab'
import { Header } from './components/Header'
import { Icon } from './components/Icon'
import { Landing } from './components/Landing'
import { OverlayView } from './components/OverlayView'
import { ParameterPanel } from './components/ParameterPanel'
import { RecentImages } from './components/RecentImages'
import { ResultCard } from './components/ResultCard'
import { ResultsToolbar } from './components/ResultsToolbar'
import { SectionHead } from './components/SectionHead'
import { SiftWorkspace } from './components/SiftWorkspace'
import { TimeChart } from './components/TimeChart'
import { ToastStack } from './components/ToastStack'
import { UploadDropzone } from './components/UploadDropzone'
import { DEFAULT_PARAMS, MAX_UPLOAD_BYTES, METHOD_DEFINITIONS, STRINGS } from './constants/strings'
import { useDebouncedDetection } from './hooks/useDebouncedDetection'
import { usePersistentImage } from './hooks/usePersistentImage'
import { useToasts } from './hooks/useToasts'

const ALL_METHODS = Object.fromEntries(METHOD_DEFINITIONS.map((definition) => [definition.key, true]))
const TAB_KEYS = ['home', 'corners', 'sift', 'guide']

function tabFromHash() {
  const value = window.location.hash.replace('#', '')
  return TAB_KEYS.includes(value) ? value : 'home'
}

function OfflineState({ onRetry }) {
  return (
    <div className="offline">
      <span className="offline-icon" aria-hidden="true">
        <Icon name="alert" size={22} />
      </span>
      <h2>{STRINGS.states.offline}</h2>
      <p>{STRINGS.states.offlineHint}</p>
      <button type="button" className="btn" onClick={onRetry}>
        {STRINGS.actions.retry}
      </button>
    </div>
  )
}

function EmptyResults() {
  return (
    <div className="empty-results">
      <span className="empty-icon" aria-hidden="true">
        <Icon name="image" size={26} />
      </span>
      <h3>{STRINGS.results.emptyHeading}</h3>
      <p>{STRINGS.results.emptyBody}</p>
    </div>
  )
}

function ResultsSkeleton() {
  return (
    <div className="skeleton-grid" aria-hidden="true">
      {METHOD_DEFINITIONS.map((definition) => (
        <div className="skeleton-card" key={definition.key} />
      ))}
    </div>
  )
}

function App() {
  const { saved, save, clear } = usePersistentImage()
  const { toasts, push, dismiss } = useToasts()

  const [image, setImage] = useState(null)
  const [recent, setRecent] = useState([])
  const [parameters, setParameters] = useState(saved.params || DEFAULT_PARAMS)
  const [results, setResults] = useState(null)
  const [restoring, setRestoring] = useState(true)
  const [offline, setOffline] = useState(false)
  const [missing, setMissing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [viewMode, setViewMode] = useState('grid')
  const [visible, setVisible] = useState(ALL_METHODS)
  const [overlayOpacity, setOverlayOpacity] = useState(0.9)
  const [live, setLive] = useState(true)
  const [pending, setPending] = useState(false)
  const [modalResult, setModalResult] = useState(null)
  const [tab, setTab] = useState(tabFromHash)

  useEffect(() => {
    if (window.location.hash !== `#${tab}`) {
      window.history.replaceState(null, '', `#${tab}`)
    }
  }, [tab])

  const fileInputRef = useRef(null)
  const modalRef = useRef(null)
  const retryRef = useRef(() => {})
  const paramsByImageRef = useRef({ ...(saved.paramsByImage || {}) })

  const setPayload = useCallback(
    (payload, paramsOverride) => {
      const nextParams = paramsOverride || parameters
      setImage({ ...payload, src: imageUrl(payload.image_base64) })
      setParameters(nextParams)
      setResults(null)
      setMissing(false)
      setOffline(false)
      paramsByImageRef.current = {
        ...paramsByImageRef.current,
        [payload.image_id]: nextParams,
      }
      save(payload.image_id, nextParams, paramsByImageRef.current)
    },
    [parameters, save],
  )

  const refreshRecent = useCallback(async () => {
    try {
      setRecent(await getRecentImages())
    } catch {
      /* recent images are optional */
    }
  }, [])

  const restore = useCallback(async () => {
    setRestoring(true)
    setOffline(false)
    try {
      let recentFailed = false
      const recentPromise = getRecentImages().catch(() => {
        recentFailed = true
        return []
      })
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

  useEffect(() => {
    restore()
    // restore the saved image exactly once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onDetection = useCallback((payload) => {
    setResults(payload)
    setPending(false)
    setOffline(false)
  }, [])

  const onDetectionError = useCallback(
    (error) => {
      if (error.status === 404) {
        setMissing(true)
        setImage(null)
        setResults(null)
        clear()
      } else {
        push(error.message || STRINGS.states.detectionFailed, 'error', () => retryRef.current())
      }
    },
    [clear, push],
  )

  const { loading, error, retry } = useDebouncedDetection(
    image?.image_id,
    parameters,
    onDetection,
    onDetectionError,
    { enabled: live },
  )
  retryRef.current = retry

  const handleFile = useCallback(
    async (file) => {
      if (!file) return
      if (!file.type.startsWith('image/')) {
        push(STRINGS.states.invalidFile, 'error')
        return
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        push(STRINGS.states.fileTooLarge, 'error')
        return
      }
      setUploading(true)
      try {
        const payload = await uploadImage(file)
        const nextParams = paramsByImageRef.current[payload.image_id] || parameters
        setPayload(payload, nextParams)
        await refreshRecent()
        push(STRINGS.states.imageSaved, 'success')
      } catch (err) {
        push(err.message || STRINGS.states.uploadFailed, 'error')
      } finally {
        setUploading(false)
      }
    },
    [parameters, push, refreshRecent, setPayload],
  )

  const makeSample = useCallback(async () => {
    const canvas = document.createElement('canvas')
    canvas.width = 420
    canvas.height = 280
    const context = canvas.getContext('2d')
    context.fillStyle = '#dcecf0'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.strokeStyle = '#1b365d'
    context.lineWidth = 8
    context.strokeRect(35, 35, 165, 165)
    context.strokeRect(225, 75, 145, 145)
    context.beginPath()
    context.moveTo(35, 230)
    context.lineTo(370, 30)
    context.stroke()
    context.fillStyle = '#005a9c'
    context.beginPath()
    context.arc(300, 175, 32, 0, Math.PI * 2)
    context.fill()
    canvas.toBlob((blob) => {
      if (!blob) return
      handleFile(new File([blob], 'sample-corners.png', { type: 'image/png' }))
    }, 'image/png')
  }, [handleFile])

  useEffect(() => {
    const onPaste = (event) => {
      const target = event.target
      if (target instanceof HTMLElement) {
        const tag = target.tagName
        if (tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable) return
      }
      const file = Array.from(event.clipboardData?.files || [])[0]
      if (file) {
        event.preventDefault()
        handleFile(file)
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [handleFile])

  const updateParameter = useCallback(
    (key, value) => {
      setParameters((current) => {
        const next = { ...current, [key]: value }
        if (image?.image_id) {
          paramsByImageRef.current = { ...paramsByImageRef.current, [image.image_id]: next }
          save(image.image_id, next, paramsByImageRef.current)
        } else {
          save(null, next, paramsByImageRef.current)
        }
        return next
      })
      if (!live) setPending(true)
    },
    [image?.image_id, live, save],
  )

  const resetParameters = useCallback(() => {
    setParameters(DEFAULT_PARAMS)
    if (image?.image_id) {
      paramsByImageRef.current = { ...paramsByImageRef.current, [image.image_id]: DEFAULT_PARAMS }
      save(image.image_id, DEFAULT_PARAMS, paramsByImageRef.current)
    } else {
      save(null, DEFAULT_PARAMS, paramsByImageRef.current)
    }
    if (!live) setPending(true)
  }, [image?.image_id, live, save])

  const applyPreset = useCallback(
    (preset) => {
      setParameters(preset.values)
      if (image?.image_id) {
        paramsByImageRef.current = { ...paramsByImageRef.current, [image.image_id]: preset.values }
        save(image.image_id, preset.values, paramsByImageRef.current)
      } else {
        save(null, preset.values, paramsByImageRef.current)
      }
      if (!live) setPending(true)
    },
    [image?.image_id, live, save],
  )

  const handleLiveChange = useCallback((next) => {
    setLive(next)
    if (next) setPending(false)
  }, [])

  const toggleMethod = useCallback((key) => {
    setVisible((current) => ({ ...current, [key]: !current[key] }))
  }, [])

  const showAllMethods = useCallback(() => setVisible(ALL_METHODS), [])
  const hideAllMethods = useCallback(() => setVisible({}), [])

  const switchImage = useCallback(
    async (imageId) => {
      try {
        const payload = await getImage(imageId)
        setPayload(payload, paramsByImageRef.current[imageId] || parameters)
      } catch (err) {
        push(err.message || STRINGS.states.openFailed, 'error')
      }
    },
    [parameters, push, setPayload],
  )

  const removeImage = useCallback(
    async (imageId) => {
      try {
        await deleteImage(imageId)
        if (image?.image_id === imageId) {
          setImage(null)
          setResults(null)
          clear()
          setMissing(false)
        }
        await refreshRecent()
      } catch (err) {
        push(err.message || STRINGS.states.removeFailed, 'error')
      }
    },
    [clear, image?.image_id, push, refreshRecent],
  )

  const removeCurrent = useCallback(async () => {
    if (!image) return
    if (!window.confirm(`${STRINGS.states.confirmRemove}\n\n${image.filename}`)) return
    await removeImage(image.image_id)
  }, [image, removeImage])

  const downloadResult = useCallback(
    (definition, result) => {
      if (!image || !result) return
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')
      const source = new Image()
      source.onload = () => {
        context.drawImage(source, 0, 0, image.width, image.height)
        context.fillStyle = definition.color
        result.corners.forEach(([x, y]) => {
          context.beginPath()
          context.arc(x, y, 4, 0, Math.PI * 2)
          context.fill()
        })
        const link = document.createElement('a')
        link.download = `${image.filename.replace(/\.[^.]+$/, '')}-${definition.key}.png`
        link.href = canvas.toDataURL('image/png')
        link.click()
      }
      source.src = image.src
    },
    [image],
  )

  const exportJson = useCallback(() => {
    if (!image || !results) return
    const data = JSON.stringify(
      {
        image_id: image.image_id,
        filename: image.filename,
        parameters,
        results: results.results,
        speedups: results.speedups,
        cached: results.cached,
        structure_tensor_time_ms: results.structure_tensor_time_ms,
        exported_at: new Date().toISOString(),
      },
      null,
      2,
    )
    const link = document.createElement('a')
    link.download = 'image-feature-analysis-results.json'
    link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }, [image, parameters, results])

  useEffect(() => {
    if (!modalResult) return undefined
    const modal = modalRef.current
    const previous = document.activeElement
    const focusable = modal?.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    )
    const first = focusable?.[0]
    const last = focusable?.[focusable.length - 1]
    first?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setModalResult(null)
        return
      }
      if (event.key !== 'Tab' || !focusable?.length) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [modalResult])

  const definitions = useMemo(
    () =>
      METHOD_DEFINITIONS.map((definition) => ({
        ...definition,
        src: image?.src,
        width: image?.width,
        height: image?.height,
      })),
    [image],
  )

  const modalDefinition = modalResult ? METHOD_DEFINITIONS.find((item) => item.key === modalResult) : null
  const modalCorners = modalResult ? results?.results?.[modalResult]?.corners || [] : []

  if (restoring) {
    return (
      <div className="restoring">
        <span className="restoring-mark" aria-hidden="true">
          IFA
        </span>
        <p>{STRINGS.states.restoring}</p>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to workspace
      </a>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          handleFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      <Header tab={tab} onTab={setTab} />

      <main id="main-content">
        <div className="tab-panel" hidden={tab !== 'home'}>
          <Landing
            onUpload={() => fileInputRef.current?.click()}
            onSample={makeSample}
            onGoCorners={() => setTab('corners')}
            uploading={uploading}
          />
        </div>

        <div className="tab-panel" hidden={tab !== 'corners'}>
        {missing && (
          <div className="notice" role="status">
            <Icon name="alert" size={15} />
            {STRINGS.states.missing}
          </div>
        )}

        {offline ? (
          <OfflineState onRetry={restore} />
        ) : (
          <div className={`workspace ${image ? 'has-image' : ''}`} id="workspace">
            <aside className="rail">
              <section className="panel" id="input" aria-labelledby="input-heading">
                <SectionHead
                  id="input-heading"
                  num={STRINGS.sections.input.num}
                  title={STRINGS.sections.input.title}
                  note={STRINGS.sections.input.note}
                />
                {!image ? (
                  <UploadDropzone
                    onFile={handleFile}
                    onOpenFile={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    uploading={uploading}
                  />
                ) : (
                  <>
                    <div className="image-summary">
                      <div className="image-thumb">
                        <CornerCanvas src={image.src} width={image.width} height={image.height} />
                      </div>
                      <div className="image-summary-copy">
                        <strong title={image.filename}>{image.filename}</strong>
                        <span>
                          {image.width} × {image.height} px · {STRINGS.image.processed}
                        </span>
                        <span className="badge">{STRINGS.image.saved}</span>
                      </div>
                    </div>
                    <div className="image-actions">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                      >
                        {STRINGS.actions.replace}
                      </button>
                      <button type="button" className="btn btn-danger" onClick={removeCurrent}>
                        {STRINGS.actions.remove}
                      </button>
                    </div>
                  </>
                )}
              </section>

              <section className="panel" aria-labelledby="parameters-heading">
                <SectionHead
                  id="parameters-heading"
                  num={STRINGS.sections.parameters.num}
                  title={STRINGS.sections.parameters.title}
                  note={STRINGS.sections.parameters.note}
                />
                <ParameterPanel
                  values={parameters}
                  onChange={updateParameter}
                  onReset={resetParameters}
                  onPreset={applyPreset}
                  live={live}
                  onLiveChange={handleLiveChange}
                  pending={pending}
                  onRun={retry}
                  loading={loading}
                />
              </section>

              <RecentImages
                items={recent}
                selectedId={image?.image_id}
                onSelect={switchImage}
                onDelete={removeImage}
                disabled={uploading}
              />
            </aside>

            <div className="output">
              <section className="panel results-panel" aria-labelledby="results-heading">
                <SectionHead
                  id="results-heading"
                  num={STRINGS.sections.results.num}
                  title={STRINGS.sections.results.title}
                  note={STRINGS.sections.results.note}
                  action={
                    <ResultsToolbar
                      viewMode={viewMode}
                      onViewMode={setViewMode}
                      onExport={exportJson}
                      hasResults={Boolean(results)}
                    />
                  }
                />

                {error && !missing && <ErrorBanner message={error} onRetry={retry} />}
                {loading && (
                  <div className="loading-line" role="status">
                    <span />
                    <em>{STRINGS.results.loading}</em>
                  </div>
                )}

                {!image || (error && !results) ? (
                  <EmptyResults />
                ) : !results ? (
                  <ResultsSkeleton />
                ) : (
                  <>
                    {viewMode === 'grid' && (
                      <div className="results-grid">
                        {definitions.map((definition) => (
                          <ResultCard
                            key={definition.key}
                            definition={definition}
                            result={results.results[definition.key]}
                            visible={Boolean(visible[definition.key])}
                            onToggle={() => toggleMethod(definition.key)}
                            onOpen={() => setModalResult(definition.key)}
                            onDownload={() => downloadResult(definition, results.results[definition.key])}
                          />
                        ))}
                      </div>
                    )}
                    {viewMode === 'overlay' && (
                      <OverlayView
                        image={image}
                        results={results.results}
                        visible={visible}
                        onToggle={toggleMethod}
                        opacity={overlayOpacity}
                        onOpacity={setOverlayOpacity}
                        onShowAll={showAllMethods}
                        onHideAll={hideAllMethods}
                      />
                    )}
                    {viewMode === 'diff' && <DiffView image={image} results={results.results} />}
                    <ComparisonSummary results={results} />
                  </>
                )}
              </section>

              {image && <TimeChart results={results?.results} />}
            </div>
          </div>
        )}
        </div>

        <div className="tab-panel" hidden={tab !== 'sift'}>
        {!offline && (
          <SiftWorkspace
            recent={recent}
            currentImage={image}
            onRefreshRecent={refreshRecent}
            onNotify={push}
          />
        )}
        </div>

        <div className="tab-panel" hidden={tab !== 'guide'}>
          <GuideTab />
        </div>
      </main>

      <Footer />

      {modalResult && image && modalDefinition && (
        <div className="modal-backdrop" role="presentation" onClick={() => setModalResult(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${modalDefinition.title} zoomed view`}
            ref={modalRef}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="icon-btn modal-close"
              onClick={() => setModalResult(null)}
              aria-label={STRINGS.actions.close}
            >
              <Icon name="close" size={16} />
            </button>
            <CornerCanvas
              src={image.src}
              width={image.width}
              height={image.height}
              layers={[{ key: modalDefinition.key, corners: modalCorners, color: modalDefinition.color }]}
            />
            <p className="modal-caption">
              <span>{modalDefinition.title}</span>
              <span>{modalCorners.length} corners</span>
            </p>
          </div>
        </div>
      )}

      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </div>
  )
}

export default App
