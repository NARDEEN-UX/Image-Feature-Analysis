import { useCallback, useEffect, useRef } from 'react'

export function CornerCanvas({ src, corners = [], layers, width, height, className = '' }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const resolvedLayers = layers ?? [{ key: 'default', corners, color: '#b23a2e' }]

  const draw = useCallback(() => {
    const wrap = wrapRef.current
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

    // Match the letterboxed area used by object-fit: contain.
    const scale = Math.min(rect.width / width, rect.height / height)
    const displayWidth = width * scale
    const displayHeight = height * scale
    const offsetX = (rect.width - displayWidth) / 2
    const offsetY = (rect.height - displayHeight) / 2
    const radius = Math.max(2, Math.min(5, displayWidth / 160))

    context.shadowColor = 'rgba(250, 248, 243, 0.9)'
    context.shadowBlur = 2
    resolvedLayers.forEach((layer) => {
      if (!layer || layer.visible === false) return
      const points = layer.corners || []
      if (!points.length) return
      context.globalAlpha = layer.opacity ?? 1
      context.fillStyle = layer.color || '#b23a2e'
      points.forEach(([x, y]) => {
        context.beginPath()
        context.arc(offsetX + x * scale, offsetY + y * scale, radius, 0, Math.PI * 2)
        context.fill()
      })
    })
    context.globalAlpha = 1
    context.shadowBlur = 0
  }, [resolvedLayers, width, height])

  useEffect(() => {
    draw()
    const observer = new ResizeObserver(draw)
    if (wrapRef.current) observer.observe(wrapRef.current)
    return () => observer.disconnect()
  }, [draw])

  return (
    <div
      ref={wrapRef}
      className={`corner-image ${className}`.trim()}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <img src={src} alt="Processed grayscale input with detected corners" draggable="false" />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  )
}
