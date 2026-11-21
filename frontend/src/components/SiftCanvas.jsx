import { useCallback, useEffect, useRef } from 'react'

const INK = '#1e1c18'
const OXBLOOD = '#7b2d26'
const OUTLIER = '#6f675b'

function useCanvasResize(draw) {
  const wrapRef = useRef(null)
  useEffect(() => {
    draw()
    const observer = new ResizeObserver(draw)
    if (wrapRef.current) observer.observe(wrapRef.current)
    return () => observer.disconnect()
  }, [draw])
  return wrapRef
}

export function SiftKeypointCanvas({
  src,
  width,
  height,
  keypoints = [],
  color = OXBLOOD,
  className = '',
}) {
  const canvasRef = useRef(null)

  const draw = useCallback(() => {
    const wrap = canvasRef.current?.parentElement
    const canvas = canvasRef.current
    if (!wrap || !canvas || !width || !height) return
    const rect = wrap.getBoundingClientRect()
    if (rect.width < 1 || rect.height < 1) return
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.max(1, Math.round(rect.width * ratio))
    canvas.height = Math.max(1, Math.round(rect.height * ratio))
    canvas.style.width = `${rect.width}px`
    canvas.style.height = `${rect.height}px`
    const context = canvas.getContext('2d')
    if (!context) return
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, rect.width, rect.height)

    const scale = Math.min(rect.width / width, rect.height / height)
    const offsetX = (rect.width - width * scale) / 2
    const offsetY = (rect.height - height * scale) / 2

    context.strokeStyle = color
    context.fillStyle = color
    context.lineWidth = 1.1
    context.globalAlpha = 0.9
    keypoints.forEach((keypoint) => {
      const x = offsetX + keypoint.x * scale
      const y = offsetY + keypoint.y * scale
      const radius = Math.max(2, Math.min(14, (keypoint.scale || 2) * 1.9 * scale))
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.stroke()
      context.beginPath()
      context.arc(x, y, 1.15, 0, Math.PI * 2)
      context.fill()

      if (Number.isFinite(keypoint.orientation)) {
        const angle = (keypoint.orientation * Math.PI) / 180
        const tipX = x + Math.cos(angle) * radius
        const tipY = y + Math.sin(angle) * radius
        context.beginPath()
        context.moveTo(x, y)
        context.lineTo(tipX, tipY)
        context.stroke()
        context.beginPath()
        context.arc(tipX, tipY, 1.6, 0, Math.PI * 2)
        context.fill()
      }
    })
    context.globalAlpha = 1
  }, [color, height, keypoints, width])

  const wrapRef = useCanvasResize(draw)

  return (
    <div
      ref={wrapRef}
      className={`corner-image sift-canvas ${className}`.trim()}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <img src={src} alt="SIFT keypoints" draggable="false" />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  )
}

function containBox(pane, imageWidth, imageHeight, containerRect) {
  if (!pane || !imageWidth || !imageHeight) return null
  const rect = pane.getBoundingClientRect()
  if (rect.width < 1 || rect.height < 1) return null
  const scale = Math.min(rect.width / imageWidth, rect.height / imageHeight)
  return {
    x: rect.left - containerRect.left + (rect.width - imageWidth * scale) / 2,
    y: rect.top - containerRect.top + (rect.height - imageHeight * scale) / 2,
    scale,
  }
}

export function SiftMatchCanvas({
  srcA,
  srcB,
  widthA,
  heightA,
  widthB,
  heightB,
  matches = [],
  showOutliers = true,
  className = '',
}) {
  const containerRef = useRef(null)
  const paneARef = useRef(null)
  const paneBRef = useRef(null)
  const canvasRef = useRef(null)

  const draw = useCallback(() => {
    const container = containerRef.current
    const paneA = paneARef.current
    const paneB = paneBRef.current
    const canvas = canvasRef.current
    if (!container || !paneA || !paneB || !canvas) return
    const rect = container.getBoundingClientRect()
    if (rect.width < 1 || rect.height < 1) return
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.max(1, Math.round(rect.width * ratio))
    canvas.height = Math.max(1, Math.round(rect.height * ratio))
    canvas.style.width = `${rect.width}px`
    canvas.style.height = `${rect.height}px`
    const context = canvas.getContext('2d')
    if (!context) return
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, rect.width, rect.height)

    const boxA = containBox(paneA, widthA, heightA, rect)
    const boxB = containBox(paneB, widthB, heightB, rect)
    if (!boxA || !boxB) return

    const pointA = (match) => ({
      x: boxA.x + match.x1 * boxA.scale,
      y: boxA.y + match.y1 * boxA.scale,
    })
    const pointB = (match) => ({
      x: boxB.x + match.x2 * boxB.scale,
      y: boxB.y + match.y2 * boxB.scale,
    })

    const visible = matches.filter((match) => showOutliers || match.inlier)
    const outliers = visible.filter((match) => !match.inlier)
    const inliers = visible.filter((match) => match.inlier)

    context.lineWidth = 1
    context.strokeStyle = OUTLIER
    context.globalAlpha = 0.3
    outliers.forEach((match) => {
      const a = pointA(match)
      const b = pointB(match)
      context.beginPath()
      context.moveTo(a.x, a.y)
      context.lineTo(b.x, b.y)
      context.stroke()
    })

    context.globalAlpha = 0.92
    context.strokeStyle = OXBLOOD
    context.fillStyle = OXBLOOD
    context.lineWidth = 1.35
    inliers.forEach((match) => {
      const a = pointA(match)
      const b = pointB(match)
      context.beginPath()
      context.moveTo(a.x, a.y)
      context.lineTo(b.x, b.y)
      context.stroke()
      ;[a, b].forEach((point) => {
        context.beginPath()
        context.arc(point.x, point.y, 1.7, 0, Math.PI * 2)
        context.fill()
      })
    })

    context.globalAlpha = 1
    context.strokeStyle = INK
    context.globalAlpha = 0.35
    context.lineWidth = 1
    context.strokeRect(0.5, 0.5, rect.width - 1, rect.height - 1)
    context.globalAlpha = 1
  }, [
    heightA,
    heightB,
    matches,
    showOutliers,
    widthA,
    widthB,
  ])

  const wrapRef = useCanvasResize(draw)

  return (
    <div
      ref={(node) => {
        containerRef.current = node
        wrapRef.current = node
      }}
      className={`match-canvas ${className}`.trim()}
      style={{
        aspectRatio: `${widthA + widthB} / ${Math.max(heightA, heightB)}`,
      }}
    >
      <div ref={paneARef} className="match-pane">
        <img src={srcA} alt="Image A with SIFT matches" draggable="false" />
      </div>
      <div ref={paneBRef} className="match-pane">
        <img src={srcB} alt="Image B with SIFT matches" draggable="false" />
      </div>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  )
}
