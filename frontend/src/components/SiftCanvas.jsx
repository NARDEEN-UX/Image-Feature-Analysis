import { useCallback, useEffect, useRef } from 'react'
import {
  distinctColor,
  errorColor,
  normalizeValue,
  orientationColor,
  qualityColor,
  responseColor,
  scaleColor,
} from '../utils/siftColors'

const INK = '#111315'
const OXBLOOD = '#0f9fb0'
const OUTLIER = '#9aa3aa'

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

function extent(values, fallback = 0) {
  const finite = values.filter(Number.isFinite)
  if (!finite.length) return [fallback, fallback]
  return [Math.min(...finite), Math.max(...finite)]
}

export function SiftKeypointCanvas({
  src,
  width,
  height,
  keypoints = [],
  color = OXBLOOD,
  colorMode = 'uniform',
  className = '',
}) {
  const canvasRef = useRef(null)

  const draw = useCallback(() => {
    const wrap = canvasRef.current?.parentElement
    const canvas = canvasRef.current
    if (!wrap || !canvas || !width || !height) return
    const rect = canvas.getBoundingClientRect()
    if (rect.width < 1 || rect.height < 1) return
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.max(1, Math.round(rect.width * ratio))
    canvas.height = Math.max(1, Math.round(rect.height * ratio))
    const context = canvas.getContext('2d')
    if (!context) return
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, rect.width, rect.height)

    const scale = Math.min(rect.width / width, rect.height / height)
    const offsetX = (rect.width - width * scale) / 2
    const offsetY = (rect.height - height * scale) / 2

    const [responseMin, responseMax] = extent(keypoints.map((keypoint) => keypoint.response))
    const [scaleMin, scaleMax] = extent(keypoints.map((keypoint) => keypoint.scale))

    const colorFor = (keypoint) => {
      if (colorMode === 'response') {
        return responseColor(
          normalizeValue(keypoint.response, responseMin, responseMax),
        )
      }
      if (colorMode === 'scale') {
        return scaleColor(normalizeValue(keypoint.scale, scaleMin, scaleMax))
      }
      if (colorMode === 'orientation' && Number.isFinite(keypoint.orientation)) {
        return orientationColor(keypoint.orientation)
      }
      return color
    }

    context.lineWidth = 1.1
    context.globalAlpha = 0.9
    keypoints.forEach((keypoint) => {
      const x = offsetX + keypoint.x * scale
      const y = offsetY + keypoint.y * scale
      const radius = Math.max(2, Math.min(14, (keypoint.scale || 2) * 1.9 * scale))
      const stroke = colorFor(keypoint)
      context.strokeStyle = stroke
      context.fillStyle = stroke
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
  }, [color, colorMode, height, keypoints, width])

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

function orderMatches(matches, colorMode) {
  if (colorMode === 'quality') {
    return [...matches].sort((a, b) => (a.ratio ?? 1) - (b.ratio ?? 1))
  }
  if (colorMode === 'error') {
    return [...matches].sort(
      (a, b) => (a.error ?? Infinity) - (b.error ?? Infinity),
    )
  }
  if (colorMode === 'inlier') {
    return [...matches].sort(
      (a, b) => Number(b.inlier) - Number(a.inlier),
    )
  }
  return matches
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
  colorMode = 'inlier',
  maxLines = 0,
  errorMax = 4,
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
    const rect = canvas.getBoundingClientRect()
    if (rect.width < 1 || rect.height < 1) return
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.max(1, Math.round(rect.width * ratio))
    canvas.height = Math.max(1, Math.round(rect.height * ratio))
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
    const prioritized = orderMatches(visible, colorMode)
    const selected = maxLines > 0 ? prioritized.slice(0, maxLines) : prioritized
    const shown = colorMode === 'distinct' ? selected : [...selected].reverse()

    const drawMatch = (
      match,
      color,
      { alpha = 0.92, lineWidth = 1.3, dots = true, dash = null } = {},
    ) => {
      const a = pointA(match)
      const b = pointB(match)
      context.globalAlpha = alpha
      context.strokeStyle = color
      context.fillStyle = color
      context.lineWidth = lineWidth
      context.setLineDash(dash || [])
      context.beginPath()
      context.moveTo(a.x, a.y)
      context.lineTo(b.x, b.y)
      context.stroke()
      context.setLineDash([])
      if (dots) {
        ;[a, b].forEach((point) => {
          context.beginPath()
          context.arc(point.x, point.y, 1.7, 0, Math.PI * 2)
          context.fill()
        })
      }
    }

    if (colorMode === 'quality') {
      shown.forEach((match) => {
        if (match.inlier) {
          drawMatch(match, qualityColor(match.ratio ?? 1), {
            alpha: 0.92,
            lineWidth: 1.3,
          })
        } else {
          drawMatch(match, OUTLIER, {
            alpha: 0.28,
            lineWidth: 1,
            dots: false,
            dash: [3, 3],
          })
        }
      })
    } else if (colorMode === 'error') {
      shown.forEach((match) => {
        if (match.inlier) {
          drawMatch(match, errorColor(match.error ?? 0, errorMax), {
            alpha: 0.92,
            lineWidth: 1.3,
          })
        } else {
          drawMatch(match, OUTLIER, {
            alpha: 0.28,
            lineWidth: 1,
            dots: false,
            dash: [3, 3],
          })
        }
      })
    } else if (colorMode === 'distinct') {
      shown.forEach((match, index) => {
        const color = distinctColor(index)
        if (match.inlier) {
          drawMatch(match, color, { alpha: 0.86, lineWidth: 1.2 })
        } else {
          drawMatch(match, color, {
            alpha: 0.32,
            lineWidth: 1,
            dots: false,
            dash: [3, 3],
          })
        }
      })
    } else {
      shown.forEach((match) => {
        if (match.inlier) {
          drawMatch(match, OXBLOOD, { alpha: 0.92, lineWidth: 1.35 })
        } else {
          drawMatch(match, OUTLIER, {
            alpha: 0.3,
            lineWidth: 1,
            dots: false,
          })
        }
      })
    }

    const dividerX =
      (paneA.getBoundingClientRect().right + paneB.getBoundingClientRect().left) /
        2 -
      rect.left
    context.globalAlpha = 0.35
    context.strokeStyle = INK
    context.lineWidth = 1
    context.setLineDash([])
    context.beginPath()
    context.moveTo(dividerX, 0)
    context.lineTo(dividerX, rect.height)
    context.stroke()
    context.globalAlpha = 0.85
    context.strokeStyle = '#ffffff'
    context.setLineDash([4, 4])
    context.beginPath()
    context.moveTo(dividerX, 0)
    context.lineTo(dividerX, rect.height)
    context.stroke()
    context.setLineDash([])

    context.globalAlpha = 0.35
    context.strokeStyle = INK
    context.lineWidth = 1
    context.strokeRect(0.5, 0.5, rect.width - 1, rect.height - 1)
    context.globalAlpha = 1
  }, [
    colorMode,
    errorMax,
    heightA,
    heightB,
    matches,
    maxLines,
    showOutliers,
    widthA,
    widthB,
  ])

  const wrapRef = useCanvasResize(draw)
  const setContainer = useCallback(
    (node) => {
      containerRef.current = node
      wrapRef.current = node
    },
    [wrapRef],
  )

  return (
    <div
      ref={setContainer}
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
