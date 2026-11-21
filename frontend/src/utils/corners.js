const DEFAULT_RADIUS = 4

function bucketKey(x, y, cell) {
  return `${Math.floor(x / cell)},${Math.floor(y / cell)}`
}

function indexCorners(corners, cell) {
  const buckets = new Map()
  corners.forEach(([x, y]) => {
    const key = bucketKey(x, y, cell)
    const bucket = buckets.get(key)
    if (bucket) bucket.push([x, y])
    else buckets.set(key, [[x, y]])
  })
  return buckets
}

function hasMatch([x, y], buckets, cell, radiusSquared) {
  const cx = Math.floor(x / cell)
  const cy = Math.floor(y / cell)
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dy = -1; dy <= 1; dy += 1) {
      const bucket = buckets.get(`${cx + dx},${cy + dy}`)
      if (!bucket) continue
      for (const [qx, qy] of bucket) {
        if ((x - qx) ** 2 + (y - qy) ** 2 <= radiusSquared) return true
      }
    }
  }
  return false
}

/**
 * Split `source` into points that have a match in `target` and points that do not.
 * Matching uses a 4 px Euclidean radius by default.
 */
export function matchCorners(source = [], target = [], radius = DEFAULT_RADIUS) {
  const cell = Math.max(radius, 1)
  const buckets = indexCorners(target, cell)
  const radiusSquared = radius * radius
  const shared = []
  const onlySource = []
  source.forEach((point) => {
    if (hasMatch(point, buckets, cell, radiusSquared)) shared.push(point)
    else onlySource.push(point)
  })
  return { shared, onlySource }
}

/** Three-way split for a scratch/OpenCV pair. */
export function diffCorners(scratch = [], opencv = [], radius = DEFAULT_RADIUS) {
  const forward = matchCorners(scratch, opencv, radius)
  const reverse = matchCorners(opencv, scratch, radius)
  return {
    shared: forward.shared,
    onlyScratch: forward.onlySource,
    onlyOpenCV: reverse.onlySource,
  }
}

/** Share of the reference corners that also appear in `corners`. */
export function overlapPercent(corners = [], reference = [], radius = DEFAULT_RADIUS) {
  if (!reference.length) return NaN
  const { shared } = matchCorners(reference, corners, radius)
  return (shared.length / reference.length) * 100
}
