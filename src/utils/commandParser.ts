import type { DrawingAction, ShapeType } from '../types'
import { findDrawing, complexDrawings } from './complexDrawingLibrary'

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
  '棕色': '#8B4513',
  '金色': '#FFD700',
  '银色': '#C0C0C0',
  '青色': '#00FFFF',
  '粉红': '#FF69B4',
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

  // 检查是否需要使用AI绘图
  const isAIDraw = trimmedText.includes('ai画') ||
                   trimmedText.includes('ai生成') ||
                   trimmedText.includes('智能画') ||
                   trimmedText.includes('生成图') ||
                   trimmedText.includes('画个') && !trimmedText.includes('canvas') ||
                   trimmedText.includes('生成一幅') ||
                   trimmedText.includes('生成一张')

  if (isAIDraw) {
    // 提取AI绘图提示词
    let prompt = trimmedText
      .replace(/ai画|ai生成|智能画|生成图|生成一幅|生成一张/g, '')
      .trim()

    if (prompt) {
      return {
        type: 'aiDraw',
        prompt: prompt,
      } as DrawingAction
    }
  }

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
                        trimmedText.includes('画一幅') || trimmedText.includes('画一张') ||
                        trimmedText.includes('画个') || trimmedText.includes('画')

  if (hasDrawKeyword) {
    // 首先检查复杂绘图（动物、人像、风景）
    const foundDrawing = findDrawing(trimmedText)
    if (foundDrawing) {
      // 获取颜色
      let color = '#000000'
      for (const [colorName, colorValue] of Object.entries(COLOR_MAP)) {
        if (trimmedText.includes(colorName)) {
          color = colorValue
          break
        }
      }
      // 使用找到的绘图生成绘制指令
      const instructions = foundDrawing.instructions(color)
      return {
        type: 'draw',
        shape: {
          id: Date.now().toString(),
          type: foundDrawing.category,
          color,
          strokeWidth: 2,
          points: [{ x: 0, y: 0 }],
          name: foundDrawing.name,
          instructions,
        }
      }
    }

    // 如果没有找到复杂绘图，检查基本形状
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

  // 画动物
  if (trimmedText.includes('动物')) {
    const animals = complexDrawings.filter(d => d.category === 'animal')
    if (animals.length > 0) {
      const randomAnimal = animals[Math.floor(Math.random() * animals.length)]
      return {
        type: 'draw',
        shape: {
          id: Date.now().toString(),
          type: 'animal',
          color: '#000000',
          strokeWidth: 2,
          points: [{ x: 0, y: 0 }],
          name: randomAnimal.name,
          instructions: randomAnimal.instructions(),
        }
      }
    }
  }

  // 画人物
  if (trimmedText.includes('人物') || trimmedText.includes('人像') || trimmedText.includes('肖像')) {
    const portraits = complexDrawings.filter(d => d.category === 'portrait')
    if (portraits.length > 0) {
      const randomPortrait = portraits[Math.floor(Math.random() * portraits.length)]
      return {
        type: 'draw',
        shape: {
          id: Date.now().toString(),
          type: 'portrait',
          color: '#000000',
          strokeWidth: 2,
          points: [{ x: 0, y: 0 }],
          name: randomPortrait.name,
          instructions: randomPortrait.instructions(),
        }
      }
    }
  }

  // 画风景
  if (trimmedText.includes('风景') || trimmedText.includes('景色') || trimmedText.includes('景观')) {
    const landscapes = complexDrawings.filter(d => d.category === 'landscape')
    if (landscapes.length > 0) {
      const randomLandscape = landscapes[Math.floor(Math.random() * landscapes.length)]
      return {
        type: 'draw',
        shape: {
          id: Date.now().toString(),
          type: 'landscape',
          color: '#000000',
          strokeWidth: 2,
          points: [{ x: 0, y: 0 }],
          name: randomLandscape.name,
          instructions: randomLandscape.instructions(),
        }
      }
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
    // 基础图形
    '画直线 / 画矩形 / 画圆形 / 画椭圆 / 画三角形',
    '画红色直线 / 画蓝色圆形 / 画黄色矩形',
    '填充红色圆形',
    '选择红色 / 选择蓝色 / 选择黄色',
    '选择直线工具 / 选择矩形工具',
    '清除画布 / 清空画布',
    '撤销 / 重做',
    // 动物绘图
    '画小猫 / 画小狗 / 画小兔子',
    '画小鸟 / 画小鱼 / 画蝴蝶',
    '画动物（随机动物）',
    // 人物绘图
    '画笑脸 / 画小王子 / 画小女孩',
    '画人物 / 画人像',
    // 风景绘图
    '画太阳 / 画房子 / 画大树',
    '画彩虹 / 画小船 / 画山',
    '画风景（随机风景）',
    // AI绘图
    'AI画小猫 / AI生成风景图',
    '智能画一个可爱的小女孩',
    '画个蓝天白云',
  ]
}