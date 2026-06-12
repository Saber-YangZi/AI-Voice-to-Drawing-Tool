import type { DrawingAction, ShapeType } from '../types'

const COLOR_MAP: Record<string, string> = {
  '红色': '#FF0000',
  '绿色': '#00FF00',
  '蓝色': '#0000FF',
  '黄色': '#FFFF00',
  '黑色': '#000000',
  '白色': '#FFFFFF',
  '橙色': '#FFA500',
  '紫色': '#800080',
  '粉色': '#FFC0CB',
  '灰色': '#808080',
}

const SHAPE_MAP: Record<string, ShapeType> = {
  '直线': 'line',
  '线': 'line',
  '线段': 'line',
  '矩形': 'rectangle',
  '正方形': 'rectangle',
  '方形': 'rectangle',
  '方': 'rectangle',
  '圆': 'circle',
  '圆形': 'circle',
  '椭圆': 'ellipse',
  '椭圆形': 'ellipse',
  '三角形': 'triangle',
  '三角': 'triangle',
}

export function parseCommand(text: string): DrawingAction | null {
  const trimmedText = text.toLowerCase().trim()

  if (trimmedText.includes('清除') || trimmedText.includes('清空') || trimmedText.includes('擦除')) {
    return { type: 'clear' }
  }

  if (trimmedText.includes('撤销') || trimmedText.includes('后退')) {
    return { type: 'undo' }
  }

  if (trimmedText.includes('重做') || trimmedText.includes('前进')) {
    return { type: 'redo' }
  }

  const hasDrawKeyword = trimmedText.includes('画') || trimmedText.includes('绘制') || 
                        trimmedText.includes('画一个') || trimmedText.includes('画个') ||
                        trimmedText.includes('画一幅') || trimmedText.includes('画一张')

  if (hasDrawKeyword) {
    for (const [shapeName, shapeType] of Object.entries(SHAPE_MAP)) {
      if (trimmedText.includes(shapeName)) {
        let color = '#000000'
        for (const [colorName, colorValue] of Object.entries(COLOR_MAP)) {
          if (trimmedText.includes(colorName)) {
            color = colorValue
            break
          }
        }
        return { type: 'draw', shape: {
          id: Date.now().toString(),
          type: shapeType,
          color,
          strokeWidth: 2,
          points: generateRandomPoints(shapeType),
          fill: trimmedText.includes('填充') ? color : undefined,
        }}
      }
    }

    if (trimmedText.includes('图形') || trimmedText.includes('图') || trimmedText.includes('图案')) {
      const randomShapeTypes: ShapeType[] = ['line', 'rectangle', 'circle', 'ellipse', 'triangle']
      const randomShapeType = randomShapeTypes[Math.floor(Math.random() * randomShapeTypes.length)]
      return { type: 'draw', shape: {
        id: Date.now().toString(),
        type: randomShapeType,
        color: '#000000',
        strokeWidth: 2,
        points: generateRandomPoints(randomShapeType),
      }}
    }
  }

  for (const [colorName, colorValue] of Object.entries(COLOR_MAP)) {
    if (trimmedText.includes(colorName)) {
      return { type: 'selectColor', color: colorValue }
    }
  }

  for (const [shapeName, shapeType] of Object.entries(SHAPE_MAP)) {
    if (trimmedText.includes(shapeName)) {
      return { type: 'selectTool', tool: shapeType }
    }
  }

  return null
}

function generateRandomPoints(type: ShapeType): { x: number; y: number }[] {
  const centerX = 400 + Math.random() * 200
  const centerY = 300 + Math.random() * 200
  const size = 50 + Math.random() * 100

  switch (type) {
    case 'line':
      return [
        { x: centerX - size, y: centerY },
        { x: centerX + size, y: centerY },
      ]
    case 'rectangle':
      return [
        { x: centerX - size, y: centerY - size / 2 },
        { x: centerX + size, y: centerY + size / 2 },
      ]
    case 'circle':
      return [
        { x: centerX, y: centerY },
        { x: centerX + size, y: centerY },
      ]
    case 'ellipse':
      return [
        { x: centerX, y: centerY },
        { x: centerX + size, y: centerY + size / 2 },
      ]
    case 'triangle':
      return [
        { x: centerX, y: centerY - size },
        { x: centerX - size, y: centerY + size },
        { x: centerX + size, y: centerY + size },
      ]
    default:
      return [{ x: centerX, y: centerY }]
  }
}

export function getCommandHelp(): string[] {
  return [
    '画直线 / 画矩形 / 画圆形 / 画椭圆 / 画三角形',
    '画红色直线 / 画蓝色圆形 / 画黄色矩形',
    '填充红色圆形',
    '选择红色 / 选择蓝色 / 选择黄色',
    '选择直线工具 / 选择矩形工具',
    '清除画布 / 清空画布',
    '撤销 / 重做',
  ]
}