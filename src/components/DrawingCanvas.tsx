import { useEffect, useRef } from 'react'
import type { Shape } from '../types'

interface DrawingCanvasProps {
  shapes: Shape[]
}

export function DrawingCanvas({ shapes }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    shapes.forEach((shape) => {
      ctx.beginPath()
      ctx.strokeStyle = shape.color
      ctx.lineWidth = shape.strokeWidth

      if (shape.fill) {
        ctx.fillStyle = shape.fill
      }

      switch (shape.type) {
        case 'line':
          if (shape.points.length >= 2) {
            ctx.moveTo(shape.points[0].x, shape.points[0].y)
            ctx.lineTo(shape.points[1].x, shape.points[1].y)
          }
          break

        case 'rectangle':
          if (shape.points.length >= 2) {
            const width = shape.points[1].x - shape.points[0].x
            const height = shape.points[1].y - shape.points[0].y
            ctx.rect(shape.points[0].x, shape.points[0].y, width, height)
          }
          break

        case 'circle':
          if (shape.points.length >= 2) {
            const radius = Math.sqrt(
              Math.pow(shape.points[1].x - shape.points[0].x, 2) +
              Math.pow(shape.points[1].y - shape.points[0].y, 2)
            )
            ctx.arc(shape.points[0].x, shape.points[0].y, radius, 0, Math.PI * 2)
          }
          break

        case 'ellipse':
          if (shape.points.length >= 2) {
            const radiusX = Math.abs(shape.points[1].x - shape.points[0].x)
            const radiusY = Math.abs(shape.points[1].y - shape.points[0].y)
            ctx.ellipse(shape.points[0].x, shape.points[0].y, radiusX, radiusY, 0, 0, Math.PI * 2)
          }
          break

        case 'triangle':
          if (shape.points.length >= 3) {
            ctx.moveTo(shape.points[0].x, shape.points[0].y)
            ctx.lineTo(shape.points[1].x, shape.points[1].y)
            ctx.lineTo(shape.points[2].x, shape.points[2].y)
            ctx.closePath()
          }
          break
      }

      if (shape.fill) {
        ctx.fill()
      }
      ctx.stroke()
    })
  }, [shapes])

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={600}
      style={{
        border: '2px solid #ddd',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
      }}
    />
  )
}