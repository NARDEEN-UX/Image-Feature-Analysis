const API_BASE = import.meta.env.VITE_API_URL || ''

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options)
  let payload = null
  try { payload = await response.json() } catch { /* response has no JSON */ }
  if (!response.ok) {
    const error = new Error(payload?.detail || `Request failed (${response.status})`)
    error.status = response.status
    throw error
  }
  return payload
}

export const imageUrl = (base64) => `data:image/png;base64,${base64}`

export function getImage(imageId, signal) {
  return request(`/api/images/${imageId}`, { signal })
}

export function getRecentImages() {
  return request('/api/images')
}

export function uploadImage(file) {
  const body = new FormData()
  body.append('file', file)
  return request('/api/upload', { method: 'POST', body })
}

export function deleteImage(imageId) {
  return request(`/api/images/${imageId}`, { method: 'DELETE' })
}

export function detect(parameters, signal) {
  return request('/api/detect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(parameters),
    signal,
  })
}

export function siftMatch(parameters, signal) {
  return request('/api/sift/match', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(parameters),
    signal,
  })
}
