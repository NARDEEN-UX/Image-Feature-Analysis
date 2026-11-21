import { useCallback, useEffect, useRef, useState } from 'react'
import { detect } from '../api'

/**
 * Debounced detection with request cancellation.
 *
 * `enabled` gates parameter-driven runs. Changing the image always runs once so a
 * newly selected image is never left blank when live update is off.
 */
export function useDebouncedDetection(
  imageId,
  parameters,
  onResult,
  onError,
  { delay = 280, enabled = true } = {},
) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const controllerRef = useRef(null)
  const runIdRef = useRef(0)
  const previousImageRef = useRef(null)
  const parameterKey = JSON.stringify(parameters)

  const run = useCallback(() => {
    if (!imageId) return Promise.resolve()
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    const runId = runIdRef.current + 1
    runIdRef.current = runId
    setLoading(true)
    setError(null)
    return detect({ image_id: imageId, ...parameters }, controller.signal)
      .then((result) => {
        if (runId === runIdRef.current) onResult(result)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        if (runId === runIdRef.current) {
          setError(err.message)
          onError?.(err)
        }
      })
      .finally(() => {
        if (runId === runIdRef.current) setLoading(false)
      })
  }, [imageId, parameters, onError, onResult])

  useEffect(() => {
    if (!imageId) return undefined
    const imageChanged = previousImageRef.current !== imageId
    previousImageRef.current = imageId
    if (!imageChanged && !enabled) return undefined
    const timer = window.setTimeout(run, imageChanged ? 0 : delay)
    return () => window.clearTimeout(timer)
  }, [imageId, parameterKey, enabled, delay, run])

  useEffect(() => () => controllerRef.current?.abort(), [])

  return { loading, error, retry: run }
}
