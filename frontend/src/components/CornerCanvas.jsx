import { useCallback, useEffect, useRef } from 'react'

export function CornerCanvas({ src, corners = [], width, height, className = '' }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  const draw = useCallback(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas || !width || !height) return
    const rect = wrap.getBoundingClientRect()
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.max(1, Math.round(rect.width * ratio))
    canvas.height = Math.max(1, Math.round(rect.height * ratio))
    canvas.style.width = `${rect.width}px`
    canvas.style.height = `${rect.height}px`
    const context = canvas.getContext('2d')
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    context.clearRect(0, 0, rect.width, rect.height)
    const scaleX = rect.width / width
    const scaleY = rect.height / height
    const radius = Math.max(2.5, Math.min(5, rect.width / 150))
    context.fillStyle = '#ef3340'
    context.shadowColor = 'rgba(255, 255, 255, 0.9)'
    context.shadowBlur = 2
    corners.forEach(([x, y]) => {
      context.beginPath()
      context.arc(x * scaleX, y * scaleY, radius, 0, Math.PI * 2)
      context.fill()
    })
    context.shadowBlur = 0
  }, [corners, width, height])

  useEffect(() => {
    draw()
    const observer = new ResizeObserver(draw)
    if (wrapRef.current) observer.observe(wrapRef.current)
    return () => observer.disconnect()
  }, [draw])

  return (
    <div ref={wrapRef} className={`corner-image ${className}`} style={{ aspectRatio: `${width} / ${height}` }}>
      <img src={src} alt="Processed grayscale input with detected corners" draggable="false" />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  )
}
