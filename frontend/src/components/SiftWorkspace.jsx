import { useCallback, useEffect, useRef, useState } from 'react'
import { getImage, imageUrl, uploadImage } from '../api'
import {
  MAX_UPLOAD_BYTES,
  SIFT_DEFAULT_PARAMS,
  STRINGS,
} from '../constants/strings'
import { useDebouncedSift } from '../hooks/useDebouncedSift'
import { formatCount, formatMs, formatPercent } from '../utils/format'
import {
  ERROR_GRADIENT,
  KEYPOINT_COLOR_MODES,
  MATCH_COLOR_MODES,
  ORIENTATION_GRADIENT,
  QUALITY_GRADIENT,
  RESPONSE_GRADIENT,
  SCALE_GRADIENT,
} from '../utils/siftColors'
import { ErrorBanner } from './ErrorBanner'
import { Icon } from './Icon'
import { SiftKeypointCanvas, SiftMatchCanvas } from './SiftCanvas'
import { GradientLegend, SwatchLegend } from './SiftColorLegend'
import { SiftParameterPanel } from './SiftParameterPanel'

function SiftSlot({
  label,
  image,
  recent,
  onSelect,
  onUpload,
  onUseCurrent,
  onClear,
  uploading,
  loading,
  currentAvailable,
}) {
  const selectedId = image?.image_id || ''
  const selectedInRecent = recent.some((item) => item.image_id === selectedId)

  return (
    <div className={`sift-slot ${image ? 'has-image' : ''}`.trim()}>
      <div className="sift-slot-head">
        <span className="sift-slot-label">{label}</span>
        {image && (
          <button
            type="button"
            className="icon-btn"
            onClick={onClear}
            aria-label={`${STRINGS.actions.clearSlot} ${label}`}
            title={STRINGS.actions.clearSlot}
          >
            <Icon name="close" size={13} />
          </button>
        )}
      </div>

      {image ? (
        <div className="sift-slot-preview">
          <img src={imageUrl(image.image_base64)} alt={`${label}: ${image.filename}`} />
          <span>{image.filename}</span>
        </div>
      ) : (
        <div className="sift-slot-empty">
          <Icon name="image" size={18} />
          <span>{STRINGS.sift.choose}</span>
        </div>
      )}

      <div className="sift-slot-actions">
        <select
          value={selectedId}
          onChange={(event) => onSelect(event.target.value)}
          aria-label={`${label} image`}
          disabled={uploading || loading}
        >
          <option value="">{STRINGS.sift.choose}</option>
          {image && !selectedInRecent && (
            <option value={image.image_id}>{image.filename}</option>
          )}
          {recent.map((item) => (
            <option key={item.image_id} value={item.image_id}>
              {item.filename}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onUpload}
          disabled={uploading}
        >
          <Icon name="upload" size={13} />
          {uploading ? STRINGS.upload.uploading : STRINGS.sift.upload}
        </button>
        {currentAvailable && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onUseCurrent}>
            {STRINGS.actions.useCurrent}
          </button>
        )}
      </div>
      {loading && <p className="sift-slot-status">Loading image…</p>}
    </div>
  )
}

function SiftEmpty({ children }) {
  return <p className="sift-empty">{children}</p>
}

function median(values) {
  const finite = values.filter(Number.isFinite)
  if (!finite.length) return null
  const sorted = [...finite].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2
}

function SiftResults({
  results,
  imageA,
  imageB,
  view,
  setView,
  showOutliers,
  setShowOutliers,
  matchColorMode,
  setMatchColorMode,
  keypointColorMode,
  setKeypointColorMode,
  maxLines,
  setMaxLines,
  onExport,
}) {
  const inlierCount = results.inlier_count
  const outlierCount = Math.max(0, results.candidate_count - inlierCount)
  const hasMatches = results.matches.length > 0
  const hasKeypoints =
    results.image_a.keypoint_count > 0 || results.image_b.keypoint_count > 0
  const hasError =
    results.ransac_method !== 'none' &&
    inlierCount > 0 &&
    results.matches.some((match) => Number.isFinite(match.error))
  const errorMax = Number(results.parameters?.ransac_threshold) || 4
  const medianRatio = median(results.matches.map((match) => match.ratio))
  const medianError = median(
    results.matches.filter((match) => match.inlier).map((match) => match.error),
  )
  const visibleMatchCount = showOutliers ? results.matches.length : inlierCount
  const filterLabel =
    results.parameters?.keypoint_filter === 'threshold_suppression'
      ? STRINGS.sift.filterThreshold
      : STRINGS.sift.filterTopN

  useEffect(() => {
    if (!hasError && matchColorMode === 'error') setMatchColorMode('inlier')
  }, [hasError, matchColorMode, setMatchColorMode])

  return (
    <div className="sift-results-body">
      <div className="sift-stat-strip">
        <div>
          <span>{STRINGS.sift.keypointsA}</span>
          <strong>{results.image_a.keypoint_count}</strong>
        </div>
        <div>
          <span>{STRINGS.sift.keypointsB}</span>
          <strong>{results.image_b.keypoint_count}</strong>
        </div>
        <div>
          <span>{STRINGS.sift.candidates}</span>
          <strong>{results.candidate_count}</strong>
        </div>
        <div>
          <span>{STRINGS.sift.inliers}</span>
          <strong>{inlierCount}</strong>
        </div>
        <div>
          <span>{STRINGS.sift.inlierRatio}</span>
          <strong>{formatPercent(results.inlier_ratio * 100)}</strong>
        </div>
      </div>

      <div className="sift-viewbar">
        <div className="segmented" role="group" aria-label="SIFT result view">
          <button
            type="button"
            className={view === 'keypoints' ? 'is-active' : ''}
            onClick={() => setView('keypoints')}
            aria-pressed={view === 'keypoints'}
          >
            {STRINGS.sift.keypoints}
          </button>
          <button
            type="button"
            className={view === 'matches' ? 'is-active' : ''}
            onClick={() => setView('matches')}
            aria-pressed={view === 'matches'}
          >
            {STRINGS.sift.matches}
          </button>
        </div>

        <div className="sift-color-controls">
          <span className="sift-control-label">{STRINGS.sift.colorBy}</span>
          <div
            className="segmented segmented-compact"
            role="group"
            aria-label={STRINGS.sift.colorBy}
          >
            {(view === 'matches' ? MATCH_COLOR_MODES : KEYPOINT_COLOR_MODES).map(
              (mode) => {
                const active =
                  view === 'matches'
                    ? matchColorMode === mode.key
                    : keypointColorMode === mode.key
                const disabled =
                  view === 'matches' && mode.key === 'error' && !hasError
                return (
                  <button
                    key={mode.key}
                    type="button"
                    className={active ? 'is-active' : ''}
                    disabled={disabled}
                    title={disabled ? STRINGS.sift.errorUnavailable : undefined}
                    aria-pressed={active}
                    onClick={() =>
                      view === 'matches'
                        ? setMatchColorMode(mode.key)
                        : setKeypointColorMode(mode.key)
                    }
                  >
                    {mode.label}
                  </button>
                )
              },
            )}
          </div>
        </div>

        <div className="sift-view-actions">
          {view === 'matches' && (
            <label className="check-row">
              <input
                type="checkbox"
                checked={showOutliers}
                onChange={(event) => setShowOutliers(event.target.checked)}
              />
              {STRINGS.sift.showOutliers}
            </label>
          )}
          {view === 'matches' && (
            <label className="sift-lines" title={STRINGS.sift.maxLinesHint}>
              {STRINGS.sift.maxLines}
              <input
                type="number"
                min={0}
                max={500}
                step={10}
                value={maxLines}
                onChange={(event) => {
                  const next = Number(event.target.value)
                  setMaxLines(
                    Number.isFinite(next)
                      ? Math.max(0, Math.min(500, Math.round(next)))
                      : 0,
                  )
                }}
                aria-label={STRINGS.sift.maxLines}
              />
            </label>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={onExport}>
            <Icon name="download" size={13} />
            {STRINGS.actions.exportSift}
          </button>
        </div>
      </div>

      {view === 'keypoints' ? (
        !hasKeypoints ? (
          <SiftEmpty>{STRINGS.sift.noKeypoints}</SiftEmpty>
        ) : (
          <div className="sift-keypoint-wrap">
            <div className="sift-figures">
              {[
                ['A', results.image_a, imageA],
                ['B', results.image_b, imageB],
              ].map(([label, result, image]) => (
                <figure className="sift-figure" key={label}>
                  <SiftKeypointCanvas
                    src={imageUrl(image.image_base64)}
                    width={result.width}
                    height={result.height}
                    keypoints={result.keypoints}
                    color={label === 'A' ? '#0f9fb0' : '#ff8a3d'}
                    colorMode={keypointColorMode}
                  />
                  <figcaption>
                    <span>
                      {label} · {result.filename}
                    </span>
                    <span>
                      {formatCount(result.keypoint_count)}{' '}
                      {STRINGS.sift.keypoints.toLowerCase()}
                      {result.raw_keypoint_count > result.keypoint_count
                        ? ` · ${formatCount(result.raw_keypoint_count)} ${STRINGS.sift.rawKeypoints}`
                        : ''}
                      {' · '}
                      {result.cached ? STRINGS.sift.cached : STRINGS.sift.rebuilt}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
            {keypointColorMode === 'uniform' ? (
              <SwatchLegend
                items={[
                  { color: '#0f9fb0', label: STRINGS.sift.imageA },
                  { color: '#ff8a3d', label: STRINGS.sift.imageB },
                ]}
              />
            ) : keypointColorMode === 'response' ? (
              <GradientLegend
                gradient={RESPONSE_GRADIENT}
                left="low"
                right="high"
                note={STRINGS.sift.responseNote}
              />
            ) : keypointColorMode === 'scale' ? (
              <GradientLegend
                gradient={SCALE_GRADIENT}
                left="small"
                right="large"
                note={STRINGS.sift.scaleNote}
              />
            ) : (
              <GradientLegend
                gradient={ORIENTATION_GRADIENT}
                left="0°"
                right="360°"
                note={STRINGS.sift.orientationNote}
              />
            )}
          </div>
        )
      ) : !hasMatches ? (
        <SiftEmpty>{STRINGS.sift.noMatches}</SiftEmpty>
      ) : (
        <div className="sift-match-wrap">
          <p className="sift-match-caption">
            <strong>{results.candidate_count}</strong>{' '}
            {STRINGS.sift.candidates.toLowerCase()}
            {results.ransac_method === 'none' ? (
              <> · RANSAC off</>
            ) : (
              <>
                {' → '}
                <strong>{inlierCount}</strong> {STRINGS.sift.inliers} (
                {formatPercent(results.inlier_ratio * 100)})
              </>
            )}
            {medianRatio !== null && (
              <span>
                {' '}
                · {STRINGS.sift.medianRatio} {medianRatio.toFixed(2)}
              </span>
            )}
            {medianError !== null && (
              <span>
                {' '}
                · {STRINGS.sift.medianError} {medianError.toFixed(1)} px
              </span>
            )}
            {maxLines > 0 && (
              <span>
                {' '}
                · showing {Math.min(maxLines, visibleMatchCount)}
              </span>
            )}
          </p>
          <SiftMatchCanvas
            srcA={imageUrl(imageA.image_base64)}
            srcB={imageUrl(imageB.image_base64)}
            widthA={results.image_a.width}
            heightA={results.image_a.height}
            widthB={results.image_b.width}
            heightB={results.image_b.height}
            matches={results.matches}
            showOutliers={showOutliers}
            colorMode={matchColorMode}
            maxLines={maxLines}
            errorMax={errorMax}
          />
          {matchColorMode === 'inlier' && (
            <div className="sift-legend">
              <span>
                <i className="legend-dot legend-inlier" />
                {STRINGS.sift.legendInlier} · {inlierCount}
              </span>
              {showOutliers && (
                <span>
                  <i className="legend-dot legend-outlier" />
                  {STRINGS.sift.legendOutlier} · {outlierCount}
                </span>
              )}
              {results.ransac_method === 'none' && (
                <span className="sift-legend-note">RANSAC disabled</span>
              )}
            </div>
          )}
          {matchColorMode === 'quality' && (
            <GradientLegend
              gradient={QUALITY_GRADIENT}
              left="ratio 0.50"
              right="ratio 1.00"
              note={STRINGS.sift.qualityNote}
            />
          )}
          {matchColorMode === 'error' && hasError && (
            <GradientLegend
              gradient={ERROR_GRADIENT}
              left="0 px"
              right={`${errorMax.toFixed(1)} px`}
              note={STRINGS.sift.errorNote}
            />
          )}
          {matchColorMode === 'distinct' && (
            <div className="sift-legend">
              <span className="sift-legend-note">{STRINGS.sift.distinctNote}</span>
            </div>
          )}
          {inlierCount === 0 && <p className="sift-note">{STRINGS.sift.noInliers}</p>}
        </div>
      )}

      <table className="summary-table sift-summary-table">
        <caption>{STRINGS.sift.summaryHeading}</caption>
        <thead>
          <tr>
            <th scope="col">Stage</th>
            <th scope="col">Image A</th>
            <th scope="col">Image B</th>
            <th scope="col">Timing</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Keypoints</th>
            <td>
              {results.image_a.keypoint_count} · {formatMs(results.image_a.time_ms)}
            </td>
            <td>
              {results.image_b.keypoint_count} · {formatMs(results.image_b.time_ms)}
            </td>
            <td>
              {filterLabel} ·{' '}
              {results.image_a.cached && results.image_b.cached
                ? STRINGS.sift.cached
                : STRINGS.sift.rebuilt}
            </td>
          </tr>
          <tr>
            <th scope="row">{STRINGS.sift.matcher}</th>
            <td colSpan={2}>
              {results.matcher.toUpperCase()} · {results.descriptor_dimension}-D descriptors
            </td>
            <td>{formatMs(results.timings.match_ms)}</td>
          </tr>
          <tr>
            <th scope="row">{STRINGS.sift.candidates}</th>
            <td colSpan={2}>{results.candidate_count}</td>
            <td>ratio {Number(results.parameters.ratio_threshold).toFixed(2)}</td>
          </tr>
          <tr>
            <th scope="row">{STRINGS.sift.ransac}</th>
            <td colSpan={2}>
              {results.ransac_method === 'none'
                ? 'RANSAC off · all matches kept'
                : `${results.ransac_method} · ${inlierCount} ${STRINGS.sift.inliers} · ${formatPercent(results.inlier_ratio * 100)}`}
            </td>
            <td>{formatMs(results.timings.ransac_ms)}</td>
          </tr>
          <tr>
            <th scope="row">{STRINGS.sift.totalTime}</th>
            <td colSpan={3}>{formatMs(results.timings.total_ms)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export function SiftWorkspace({
  recent,
  currentImage,
  onRefreshRecent,
  onNotify,
}) {
  const [imageA, setImageA] = useState(null)
  const [imageB, setImageB] = useState(null)
  const [params, setParams] = useState(SIFT_DEFAULT_PARAMS)
  const [results, setResults] = useState(null)
  const [live, setLive] = useState(true)
  const [pending, setPending] = useState(false)
  const [view, setView] = useState('matches')
  const [showOutliers, setShowOutliers] = useState(true)
  const [matchColorMode, setMatchColorMode] = useState('inlier')
  const [keypointColorMode, setKeypointColorMode] = useState('uniform')
  const [maxLines, setMaxLines] = useState(0)
  const [uploading, setUploading] = useState('')
  const [loadingSlots, setLoadingSlots] = useState({ a: false, b: false })
  const fileInputRef = useRef(null)
  const uploadSlotRef = useRef('a')
  const controllersRef = useRef({ a: null, b: null })

  const setSlot = useCallback((slot, payload) => {
    if (slot === 'a') setImageA(payload)
    else setImageB(payload)
  }, [])

  const handleResult = useCallback((result) => {
    setResults(result)
    setPending(false)
  }, [])

  const handleError = useCallback(
    (error) => {
      setPending(false)
      onNotify?.(error.message || STRINGS.states.detectionFailed, 'error')
    },
    [onNotify],
  )

  const sift = useDebouncedSift(
    imageA?.image_id,
    imageB?.image_id,
    params,
    handleResult,
    handleError,
    { delay: 600, enabled: live },
  )

  useEffect(
    () => () => {
      controllersRef.current.a?.abort()
      controllersRef.current.b?.abort()
    },
    [],
  )

  const selectSaved = useCallback(
    (slot, imageId) => {
      controllersRef.current[slot]?.abort()
      if (!imageId) {
        setSlot(slot, null)
        setResults(null)
        return
      }
      const controller = new AbortController()
      controllersRef.current[slot] = controller
      setLoadingSlots((current) => ({ ...current, [slot]: true }))
      getImage(imageId, controller.signal)
        .then((payload) => {
          setSlot(slot, payload)
          setResults(null)
          setPending(false)
        })
        .catch((error) => {
          if (error.name !== 'AbortError') {
            onNotify?.(error.message || STRINGS.states.openFailed, 'error')
          }
        })
        .finally(() => {
          setLoadingSlots((current) => ({ ...current, [slot]: false }))
        })
    },
    [onNotify, setSlot],
  )

  const useCurrent = useCallback(
    (slot) => {
      if (!currentImage) return
      setSlot(slot, currentImage)
      setResults(null)
      setPending(false)
    },
    [currentImage, setSlot],
  )

  const handleUpload = useCallback(
    async (slot, file) => {
      if (!file) return
      if (!file.type.startsWith('image/')) {
        onNotify?.(STRINGS.states.invalidFile, 'error')
        return
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        onNotify?.(STRINGS.states.fileTooLarge, 'error')
        return
      }
      setUploading(slot)
      try {
        const payload = await uploadImage(file)
        setSlot(slot, payload)
        setResults(null)
        setPending(false)
        onRefreshRecent?.()
        onNotify?.(STRINGS.states.imageSaved, 'success')
      } catch (error) {
        onNotify?.(error.message || STRINGS.states.uploadFailed, 'error')
      } finally {
        setUploading('')
      }
    },
    [onNotify, onRefreshRecent, setSlot],
  )

  const openUpload = useCallback((slot) => {
    uploadSlotRef.current = slot
    fileInputRef.current?.click()
  }, [])

  const handleParamChange = useCallback(
    (key, value) => {
      setParams((current) => ({ ...current, [key]: value }))
      if (!live) setPending(true)
    },
    [live],
  )

  const handlePreset = useCallback(
    (preset) => {
      setParams({ ...SIFT_DEFAULT_PARAMS, ...preset.values })
      if (!live) setPending(true)
    },
    [live],
  )

  const handleReset = useCallback(() => {
    setParams({ ...SIFT_DEFAULT_PARAMS })
    if (!live) setPending(true)
  }, [live])

  const handleExport = useCallback(() => {
    if (!results) return
    const blob = new Blob([JSON.stringify(results, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `sift-matches-${results.image_a.image_id}-${results.image_b.image_id}.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  }, [results])

  const hasPair = Boolean(imageA && imageB)
  const loading = sift.loading
  const error = sift.error

  return (
    <section className="tab-section" id="sift">
      <div className={`workspace sift-workspace ${hasPair ? 'has-pair' : ''}`}>
        <aside className="rail">
          <section className="panel" aria-labelledby="sift-pair-heading">
            <div className="panel-head">
              <div>
                <p className="panel-eyebrow">{STRINGS.sections.sift.num}</p>
                <h2 id="sift-pair-heading">{STRINGS.sift.pairHeading}</h2>
                <p>{STRINGS.sift.pairNote}</p>
              </div>
            </div>
            <div className="panel-body">
              <div className="sift-slots">
                <SiftSlot
                  label={STRINGS.sift.imageA}
                  image={imageA}
                  recent={recent}
                  onSelect={(imageId) => selectSaved('a', imageId)}
                  onUpload={() => openUpload('a')}
                  onUseCurrent={() => useCurrent('a')}
                  onClear={() => selectSaved('a', '')}
                  uploading={uploading === 'a'}
                  loading={loadingSlots.a}
                  currentAvailable={Boolean(currentImage)}
                />
                <span className="sift-arrow" aria-hidden="true">
                  →
                </span>
                <SiftSlot
                  label={STRINGS.sift.imageB}
                  image={imageB}
                  recent={recent}
                  onSelect={(imageId) => selectSaved('b', imageId)}
                  onUpload={() => openUpload('b')}
                  onUseCurrent={() => useCurrent('b')}
                  onClear={() => selectSaved('b', '')}
                  uploading={uploading === 'b'}
                  loading={loadingSlots.b}
                  currentAvailable={Boolean(currentImage)}
                />
              </div>
              <input
                ref={fileInputRef}
                className="sr-only"
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  event.target.value = ''
                  if (file) handleUpload(uploadSlotRef.current, file)
                }}
              />
            </div>
          </section>

          <section className="panel" aria-labelledby="sift-params-heading">
            <div className="panel-head">
              <div>
                <p className="panel-eyebrow">{STRINGS.sections.parameters.num}</p>
                <h2 id="sift-params-heading">{STRINGS.sections.parameters.title}</h2>
                <p>{STRINGS.sections.parameters.note}</p>
              </div>
            </div>
            <div className="panel-body">
              <SiftParameterPanel
                values={params}
                onChange={handleParamChange}
                onReset={handleReset}
                onPreset={handlePreset}
                live={live}
                onLiveChange={(value) => {
                  setLive(value)
                  if (value) setPending(false)
                }}
                pending={pending}
                onRun={sift.retry}
                loading={loading}
              />
            </div>
          </section>
        </aside>

        <div className="output">
          <section className="panel sift-results-panel" aria-labelledby="sift-results-heading">
            <div className="panel-head">
              <div>
                <p className="panel-eyebrow">{STRINGS.sections.results.num}</p>
                <h2 id="sift-results-heading">{STRINGS.sift.resultsHeading}</h2>
                <p>{STRINGS.sift.resultsNote}</p>
              </div>
            </div>
            <div className="panel-body">
              {!hasPair ? (
                <div className="sift-empty-state">
                  <span className="sift-empty-icon" aria-hidden="true">
                    <Icon name="layers" size={24} />
                  </span>
                  <h3>{STRINGS.sift.emptyHeading}</h3>
                  <p>{STRINGS.sift.emptyBody}</p>
                </div>
              ) : (
                <>
                  {error && <ErrorBanner message={error} onRetry={sift.retry} />}
                  {loading && !results && (
                    <div className="sift-loading" role="status">
                      <span className="sift-spinner" aria-hidden="true" />
                      <p>{STRINGS.sift.loading}</p>
                      <small>Scale-space detection can take a few seconds for a pair.</small>
                    </div>
                  )}
                  {results && (
                    <SiftResults
                      results={results}
                      imageA={imageA}
                      imageB={imageB}
                      view={view}
                      setView={setView}
                      showOutliers={showOutliers}
                      setShowOutliers={setShowOutliers}
                      matchColorMode={matchColorMode}
                      setMatchColorMode={setMatchColorMode}
                      keypointColorMode={keypointColorMode}
                      setKeypointColorMode={setKeypointColorMode}
                      maxLines={maxLines}
                      setMaxLines={setMaxLines}
                      onExport={handleExport}
                    />
                  )}
                  {loading && results && (
                    <p className="sift-refreshing" role="status">
                      Updating…
                    </p>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </section>
  )
}
