import { useCallback, useState } from 'react'
import { DEFAULT_PARAMS } from '../constants/strings'

const STORAGE_KEY = 'image-feature-analysis-state'

function readState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { imageId: null, params: DEFAULT_PARAMS, paramsByImage: {} }
    const parsed = JSON.parse(raw)
    return {
      imageId: parsed.imageId || null,
      params: { ...DEFAULT_PARAMS, ...(parsed.params || {}) },
      paramsByImage: parsed.paramsByImage || {},
    }
  } catch {
    return { imageId: null, params: DEFAULT_PARAMS, paramsByImage: {} }
  }
}

export function usePersistentImage() {
  const [saved] = useState(readState)

  const save = useCallback((imageId, params, paramsByImage = saved.paramsByImage) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ imageId, params, paramsByImage }))
    } catch { /* localStorage may be disabled or full */ }
  }, [saved.paramsByImage])

  const clear = useCallback(() => {
    try { localStorage.removeItem(STORAGE_KEY) } catch { /* best effort */ }
  }, [])

  return { saved, save, clear }
}
