import { useCallback, useEffect, useRef, useState } from 'react'
import { siftMatch } from '../api'

/**
 * Debounced SIFT matching for an image pair.
 *
 * Changing either image runs immediately so a new pair is never left blank when
 * live update is off. Parameter changes respect `enabled` and the debounce delay.
 */
export function useDebouncedSift(
  imageAId,
  imageBId,
  parameters,
  onResult,
  onError,
  { delay = 500, enabled = true } = {},
) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const controllerRef = useRef(null)
  const runIdRef = useRef(0)
  const previousPairRef = useRef('')
  const parameterKey = JSON.stringify(parameters)
  const pairKey = imageAId && imageBId ? `${imageAId}:${imageBId}` : ''

  const run = useCallback(() => {
    if (!imageAId || !imageBId) return Promise.resolve()
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    const runId = runIdRef.current + 1
    runIdRef.current = runId
    setLoading(true)
    setError(null)
    return siftMatch(
      { image_id_a: imageAId, image_id_b: imageBId, ...parameters },
      controller.signal,
    )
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
  }, [imageAId, imageBId, parameters, onError, onResult])

  useEffect(() => {
    if (!pairKey) {
      previousPairRef.current = ''
      return undefined
    }
    const pairChanged = previousPairRef.current !== pairKey
    previousPairRef.current = pairKey
    if (!pairChanged && !enabled) return undefined
    const timer = window.setTimeout(run, pairChanged ? 0 : delay)
    return () => window.clearTimeout(timer)
  }, [pairKey, parameterKey, enabled, delay, run])

  useEffect(() => () => controllerRef.current?.abort(), [])

  return { loading, error, retry: run }
}
