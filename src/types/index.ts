export type ShapeType = 'line' | 'rectangle' | 'circle' | 'triangle' | 'ellipse'

export interface Point {
  x: number
  y: number
}

export interface Shape {
  id: string
  type: ShapeType
  color: string
  strokeWidth: number
  points: Point[]
  fill?: string
}

export interface DrawingAction {
  type: 'draw' | 'clear' | 'undo' | 'redo' | 'selectColor' | 'selectTool' | 'resize'
  shape?: Shape
  color?: string
  tool?: ShapeType
}

export interface VoiceCommand {
  text: string
  action: DrawingAction
  confidence: number
}

export type RecognitionStatus = 'idle' | 'listening' | 'processing' | 'error'