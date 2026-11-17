import { useCallback, useEffect, useRef, useState } from 'react'
import { detect } from '../api'

export function useDebouncedDetection(imageId, parameters, onResult, onError, delay = 280) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const controllerRef = useRef(null)
  const runIdRef = useRef(0)
  const parameterKey = JSON.stringify(parameters)

  const run = useCallback(() => {
    if (!imageId) return Promise.resolve()
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    const runId = ++runIdRef.current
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
  }, [imageId, parameterKey, onError, onResult])

  useEffect(() => {
    if (!imageId) return undefined
    const timer = window.setTimeout(() => run(), delay)
    return () => window.clearTimeout(timer)
  }, [imageId, parameterKey, delay, run])

  useEffect(() => () => controllerRef.current?.abort(), [])

  return { loading, error, retry: run }
}
