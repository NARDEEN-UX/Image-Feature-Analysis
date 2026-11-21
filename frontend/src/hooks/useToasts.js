import { useCallback, useRef, useState } from 'react'

export function useToasts() {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const push = useCallback((message, type = 'error', retry = null, duration = 6000) => {
    const id = idRef.current + 1
    idRef.current = id
    setToasts((current) => [...current, { id, message, type, retry, duration }])
    return id
  }, [])

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  return { toasts, push, dismiss }
}
