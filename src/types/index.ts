export type ShapeType = 'line' | 'rectangle' | 'circle' | 'triangle' | 'ellipse' | 'animal' | 'portrait' | 'landscape'

export interface Point {
  x: number
  y: number
}

export interface DrawingInstruction {
  type: 'moveTo' | 'lineTo' | 'arc' | 'ellipse' | 'bezierCurveTo' | 'fill' | 'stroke' | 'rect' | 'closePath'
  params: number[]
  color?: string
  fillColor?: string
  lineWidth?: number
}

export interface Shape {
  id: string
  type: ShapeType
  color: string
  strokeWidth: number
  points: Point[]
  fill?: string
  name?: string // 复杂图形的名称，如"小猫"、"太阳"等
  instructions?: DrawingInstruction[] // 复杂图形的绘制指令
}

export interface DrawingAction {
  type: 'draw' | 'clear' | 'undo' | 'redo' | 'selectColor' | 'selectTool' | 'resize' | 'aiDraw'
  shape?: Shape
  color?: string
  tool?: ShapeType
  prompt?: string // AI绘图的提示词
}

export interface VoiceCommand {
  text: string
  action: DrawingAction
  confidence: number
}

export type RecognitionStatus = 'idle' | 'listening' | 'processing' | 'error'