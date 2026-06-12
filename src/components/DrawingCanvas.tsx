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
      // 处理复杂绘图（动物、人像、风景）
      if (shape.instructions && shape.instructions.length > 0) {
        drawComplexShape(ctx, shape)
        return
      }

      // 处理基本形状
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

// 绘制复杂图形的函数
function drawComplexShape(ctx: CanvasRenderingContext2D, shape: Shape) {
  if (!shape.instructions) return

  const offsetX = 300 // X轴偏移，使图形居中
  const offsetY = 150 // Y轴偏移

  shape.instructions.forEach((instruction) => {
    // 应用颜色和线宽
    if (instruction.color) {
      ctx.strokeStyle = instruction.color
    } else {
      ctx.strokeStyle = shape.color
    }

    if (instruction.fillColor) {
      ctx.fillStyle = instruction.fillColor
    } else {
      ctx.fillStyle = shape.fill || shape.color
    }

    if (instruction.lineWidth) {
      ctx.lineWidth = instruction.lineWidth
    } else {
      ctx.lineWidth = shape.strokeWidth
    }

    const params = instruction.params.map((p, i) => {
      // 奇数位为x坐标（0, 2, 4...），偶数位为y坐标（1, 3, 5...）
      return i % 2 === 0 ? p + offsetX : p + offsetY
    })

    switch (instruction.type) {
      case 'moveTo':
        ctx.beginPath()
        ctx.moveTo(params[0], params[1])
        break
      case 'lineTo':
        ctx.lineTo(params[0], params[1])
        break
      case 'arc':
        ctx.beginPath()
        ctx.arc(params[0], params[1], params[2], params[3], params[4], Boolean(params[5]))
        if (instruction.fillColor) {
          ctx.fill()
        }
        ctx.stroke()
        break
      case 'ellipse':
        ctx.beginPath()
        ctx.ellipse(params[0], params[1], params[2], params[3], params[4], params[5], params[6])
        if (instruction.fillColor) {
          ctx.fill()
        }
        ctx.stroke()
        break
      case 'bezierCurveTo':
        ctx.bezierCurveTo(params[0], params[1], params[2], params[3], params[4], params[5])
        break
      case 'rect':
        ctx.beginPath()
        ctx.rect(params[0], params[1], params[2], params[3])
        if (instruction.fillColor) {
          ctx.fill()
        }
        ctx.stroke()
        break
      case 'closePath':
        ctx.closePath()
        break
      case 'fill':
        ctx.fill()
        break
      case 'stroke':
        ctx.stroke()
        break
    }
  })
}