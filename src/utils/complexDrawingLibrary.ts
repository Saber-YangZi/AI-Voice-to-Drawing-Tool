import type { DrawingInstruction } from '../types'

export interface ComplexDrawing {
  name: string
  category: 'animal' | 'portrait' | 'landscape'
  aliases: string[]
  instructions: (color?: string, fillColor?: string) => DrawingInstruction[]
}

// 动物绘图库
const animalDrawings: ComplexDrawing[] = [
  {
    name: '小猫',
    category: 'animal',
    aliases: ['猫', '小猫', 'kitty', 'cat'],
    instructions: (color = '#FFB6C1') => [
      // 头部 - 大圆
      { type: 'arc', params: [100, 100, 50, 0, Math.PI * 2], fillColor: color },
      // 左耳
      { type: 'moveTo', params: [60, 60] },
      { type: 'lineTo', params: [75, 30] },
      { type: 'lineTo', params: [90, 65] },
      { type: 'fill', params: [], fillColor: color },
      { type: 'stroke', params: [], color: '#333' },
      // 右耳
      { type: 'moveTo', params: [110, 65] },
      { type: 'lineTo', params: [125, 30] },
      { type: 'lineTo', params: [140, 60] },
      { type: 'fill', params: [], fillColor: color },
      { type: 'stroke', params: [], color: '#333' },
      // 左眼
      { type: 'arc', params: [80, 90, 8, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 右眼
      { type: 'arc', params: [120, 90, 8, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 鼻子
      { type: 'moveTo', params: [95, 110] },
      { type: 'lineTo', params: [100, 115] },
      { type: 'lineTo', params: [105, 110] },
      { type: 'fill', params: [], fillColor: '#FF69B4' },
      // 胡子左边
      { type: 'moveTo', params: [60, 105] },
      { type: 'lineTo', params: [85, 110] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 1 },
      { type: 'moveTo', params: [60, 115] },
      { type: 'lineTo', params: [85, 115] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 1 },
      // 胡子右边
      { type: 'moveTo', params: [115, 110] },
      { type: 'lineTo', params: [140, 105] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 1 },
      { type: 'moveTo', params: [115, 115] },
      { type: 'lineTo', params: [140, 115] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 1 },
    ]
  },
  {
    name: '小狗',
    category: 'animal',
    aliases: ['狗', '小狗', 'dog', 'puppy'],
    instructions: (color = '#D2691E') => [
      // 头部
      { type: 'arc', params: [100, 100, 50, 0, Math.PI * 2], fillColor: color },
      // 左耳 - 垂下来的
      { type: 'arc', params: [55, 85, 20, 0, Math.PI * 2], fillColor: color },
      // 右耳
      { type: 'arc', params: [145, 85, 20, 0, Math.PI * 2], fillColor: color },
      // 左眼
      { type: 'arc', params: [80, 90, 8, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 右眼
      { type: 'arc', params: [120, 90, 8, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 鼻子
      { type: 'arc', params: [100, 110, 10, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 嘴巴
      { type: 'moveTo', params: [100, 120] },
      { type: 'lineTo', params: [100, 125] },
      { type: 'moveTo', params: [85, 130] },
      { type: 'lineTo', params: [100, 125] },
      { type: 'lineTo', params: [115, 130] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 2 },
    ]
  },
  {
    name: '小兔子',
    category: 'animal',
    aliases: ['兔子', '兔', 'rabbit', 'bunny'],
    instructions: (color = '#FFF5EE') => [
      // 头部
      { type: 'arc', params: [100, 120, 40, 0, Math.PI * 2], fillColor: color },
      // 左耳 - 长耳朵
      { type: 'ellipse', params: [80, 40, 15, 40, 0, 0, Math.PI * 2], fillColor: color },
      { type: 'ellipse', params: [80, 40, 8, 30, 0, 0, Math.PI * 2], fillColor: '#FFB6C1' },
      { type: 'fill', params: [], fillColor: '#FFB6C1' },
      // 右耳
      { type: 'ellipse', params: [120, 40, 15, 40, 0, 0, Math.PI * 2], fillColor: color },
      { type: 'ellipse', params: [120, 40, 8, 30, 0, 0, Math.PI * 2], fillColor: '#FFB6C1' },
      { type: 'fill', params: [], fillColor: '#FFB6C1' },
      // 左眼
      { type: 'arc', params: [85, 115, 6, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 右眼
      { type: 'arc', params: [115, 115, 6, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 鼻子
      { type: 'arc', params: [100, 128, 5, 0, Math.PI * 2], fillColor: '#FF69B4' },
      { type: 'fill', params: [], fillColor: '#FF69B4' },
      // 胡须
      { type: 'moveTo', params: [70, 125] },
      { type: 'lineTo', params: [90, 128] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 1 },
      { type: 'moveTo', params: [70, 130] },
      { type: 'lineTo', params: [90, 130] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 1 },
      { type: 'moveTo', params: [110, 128] },
      { type: 'lineTo', params: [130, 125] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 1 },
      { type: 'moveTo', params: [110, 130] },
      { type: 'lineTo', params: [130, 130] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 1 },
    ]
  },
  {
    name: '小鸟',
    category: 'animal',
    aliases: ['鸟', '小鸟', 'bird'],
    instructions: (color = '#87CEEB') => [
      // 身体
      { type: 'arc', params: [100, 100, 35, 0, Math.PI * 2], fillColor: color },
      // 头
      { type: 'arc', params: [100, 60, 20, 0, Math.PI * 2], fillColor: color },
      // 眼睛
      { type: 'arc', params: [95, 55, 5, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 嘴巴
      { type: 'moveTo', params: [100, 60] },
      { type: 'lineTo', params: [110, 65] },
      { type: 'lineTo', params: [100, 70] },
      { type: 'fill', params: [], fillColor: '#FFA500' },
      { type: 'stroke', params: [], color: '#FFA500', lineWidth: 2 },
      // 翅膀
      { type: 'moveTo', params: [65, 100] },
      { type: 'lineTo', params: [40, 80] },
      { type: 'lineTo', params: [65, 120] },
      { type: 'fill', params: [], fillColor: '#4682B4' },
      { type: 'stroke', params: [], color: '#4682B4', lineWidth: 2 },
      // 腿
      { type: 'moveTo', params: [90, 135] },
      { type: 'lineTo', params: [90, 160] },
      { type: 'stroke', params: [], color: '#FFA500', lineWidth: 2 },
      { type: 'moveTo', params: [110, 135] },
      { type: 'lineTo', params: [110, 160] },
      { type: 'stroke', params: [], color: '#FFA500', lineWidth: 2 },
    ]
  },
  {
    name: '小鱼',
    category: 'animal',
    aliases: ['鱼', '金鱼', 'fish'],
    instructions: (color = '#FF6347') => [
      // 身体
      { type: 'ellipse', params: [100, 100, 50, 30, 0, 0, Math.PI * 2], fillColor: color },
      // 尾巴
      { type: 'moveTo', params: [50, 100] },
      { type: 'lineTo', params: [20, 70] },
      { type: 'lineTo', params: [20, 130] },
      { type: 'closePath', params: [] },
      { type: 'fill', params: [], fillColor: '#FF4500' },
      { type: 'stroke', params: [], color: '#FF4500', lineWidth: 2 },
      // 眼睛
      { type: 'arc', params: [130, 95, 8, 0, Math.PI * 2], fillColor: '#FFF' },
      { type: 'fill', params: [], fillColor: '#FFF' },
      { type: 'arc', params: [132, 95, 4, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 鱼鳍
      { type: 'moveTo', params: [100, 70] },
      { type: 'lineTo', params: [90, 40] },
      { type: 'lineTo', params: [110, 70] },
      { type: 'fill', params: [], fillColor: '#FF4500' },
      { type: 'stroke', params: [], color: '#FF4500', lineWidth: 2 },
    ]
  },
  {
    name: '蝴蝶',
    category: 'animal',
    aliases: ['蝴蝶', 'butterfly'],
    instructions: (color = '#FF69B4') => [
      // 身体
      { type: 'ellipse', params: [100, 100, 8, 40, 0, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 左上翅膀
      { type: 'ellipse', params: [60, 70, 35, 25, -0.5, 0, Math.PI * 2], fillColor: color },
      { type: 'fill', params: [], fillColor: color },
      { type: 'ellipse', params: [55, 65, 15, 10, 0, 0, Math.PI * 2], fillColor: '#FFF' },
      { type: 'fill', params: [], fillColor: '#FFF' },
      // 右上翅膀
      { type: 'ellipse', params: [140, 70, 35, 25, 0.5, 0, Math.PI * 2], fillColor: color },
      { type: 'fill', params: [], fillColor: color },
      { type: 'ellipse', params: [145, 65, 15, 10, 0, 0, Math.PI * 2], fillColor: '#FFF' },
      { type: 'fill', params: [], fillColor: '#FFF' },
      // 左下翅膀
      { type: 'ellipse', params: [60, 130, 30, 20, 0.5, 0, Math.PI * 2], fillColor: color },
      { type: 'fill', params: [], fillColor: color },
      // 右下翅膀
      { type: 'ellipse', params: [140, 130, 30, 20, -0.5, 0, Math.PI * 2], fillColor: color },
      { type: 'fill', params: [], fillColor: color },
      // 触角
      { type: 'moveTo', params: [95, 60] },
      { type: 'lineTo', params: [85, 30] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 2 },
      { type: 'moveTo', params: [105, 60] },
      { type: 'lineTo', params: [115, 30] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 2 },
      // 触角顶端
      { type: 'arc', params: [85, 28, 5, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      { type: 'arc', params: [115, 28, 5, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
    ]
  },
]

// 人物肖像绘图库
const portraitDrawings: ComplexDrawing[] = [
  {
    name: '笑脸',
    category: 'portrait',
    aliases: ['笑脸', '笑', 'smiley', 'happy face'],
    instructions: (color = '#FFD700') => [
      // 脸部
      { type: 'arc', params: [100, 100, 70, 0, Math.PI * 2], fillColor: color },
      { type: 'fill', params: [], fillColor: color },
      { type: 'stroke', params: [], color: '#333', lineWidth: 3 },
      // 左眼
      { type: 'arc', params: [75, 85, 10, 0, Math.PI * 2], fillColor: '#FFF' },
      { type: 'fill', params: [], fillColor: '#FFF' },
      { type: 'arc', params: [75, 85, 5, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 右眼
      { type: 'arc', params: [125, 85, 10, 0, Math.PI * 2], fillColor: '#FFF' },
      { type: 'fill', params: [], fillColor: '#FFF' },
      { type: 'arc', params: [125, 85, 5, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 微笑
      { type: 'moveTo', params: [60, 110] },
      { type: 'bezierCurveTo', params: [80, 145, 120, 145, 140, 110] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 4 },
    ]
  },
  {
    name: '小王子',
    category: 'portrait',
    aliases: ['王子', 'prince', '小王子'],
    instructions: (color = '#FFE4B5') => [
      // 脸部
      { type: 'arc', params: [100, 100, 50, 0, Math.PI * 2], fillColor: color },
      { type: 'fill', params: [], fillColor: color },
      { type: 'stroke', params: [], color: '#333', lineWidth: 2 },
      // 头发
      { type: 'arc', params: [100, 70, 50, Math.PI, 2 * Math.PI], fillColor: '#8B4513' },
      { type: 'fill', params: [], fillColor: '#8B4513' },
      // 皇冠
      { type: 'moveTo', params: [55, 55] },
      { type: 'lineTo', params: [65, 30] },
      { type: 'lineTo', params: [80, 50] },
      { type: 'lineTo', params: [100, 20] },
      { type: 'lineTo', params: [120, 50] },
      { type: 'lineTo', params: [135, 30] },
      { type: 'lineTo', params: [145, 55] },
      { type: 'closePath', params: [] },
      { type: 'fill', params: [], fillColor: '#FFD700' },
      { type: 'stroke', params: [], color: '#FFD700', lineWidth: 2 },
      // 眼睛
      { type: 'arc', params: [80, 95, 5, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      { type: 'arc', params: [120, 95, 5, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 嘴巴
      { type: 'moveTo', params: [90, 120] },
      { type: 'lineTo', params: [110, 120] },
      { type: 'stroke', params: [], color: '#333', lineWidth: 2 },
      // 围巾
      { type: 'moveTo', params: [50, 145] },
      { type: 'lineTo', params: [150, 145] },
      { type: 'stroke', params: [], color: '#FF6347', lineWidth: 10 },
    ]
  },
  {
    name: '小女孩',
    category: 'portrait',
    aliases: ['女孩', 'girl', '小女孩'],
    instructions: (color = '#FFE4E1') => [
      // 脸部
      { type: 'arc', params: [100, 100, 45, 0, Math.PI * 2], fillColor: color },
      { type: 'fill', params: [], fillColor: color },
      // 头发
      { type: 'arc', params: [100, 75, 48, Math.PI, 2 * Math.PI], fillColor: '#8B008B' },
      { type: 'fill', params: [], fillColor: '#8B008B' },
      // 左边头发
      { type: 'ellipse', params: [55, 95, 15, 50, 0, 0, Math.PI * 2], fillColor: '#8B008B' },
      { type: 'fill', params: [], fillColor: '#8B008B' },
      // 右边头发
      { type: 'ellipse', params: [145, 95, 15, 50, 0, 0, Math.PI * 2], fillColor: '#8B008B' },
      { type: 'fill', params: [], fillColor: '#8B008B' },
      // 发带
      { type: 'ellipse', params: [100, 60, 30, 8, 0, 0, Math.PI * 2], fillColor: '#FF1493' },
      { type: 'fill', params: [], fillColor: '#FF1493' },
      // 眼睛
      { type: 'arc', params: [80, 100, 8, 0, Math.PI * 2], fillColor: '#FFF' },
      { type: 'fill', params: [], fillColor: '#FFF' },
      { type: 'arc', params: [82, 100, 4, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      { type: 'arc', params: [120, 100, 8, 0, Math.PI * 2], fillColor: '#FFF' },
      { type: 'fill', params: [], fillColor: '#FFF' },
      { type: 'arc', params: [118, 100, 4, 0, Math.PI * 2], fillColor: '#333' },
      { type: 'fill', params: [], fillColor: '#333' },
      // 腮红
      { type: 'ellipse', params: [65, 115, 10, 6, 0, 0, Math.PI * 2], fillColor: '#FFB6C1' },
      { type: 'fill', params: [], fillColor: '#FFB6C1' },
      { type: 'ellipse', params: [135, 115, 10, 6, 0, 0, Math.PI * 2], fillColor: '#FFB6C1' },
      { type: 'fill', params: [], fillColor: '#FFB6C1' },
      // 嘴巴
      { type: 'arc', params: [100, 125, 8, 0, Math.PI, 0] },
      { type: 'stroke', params: [], color: '#FF69B4', lineWidth: 2 },
    ]
  },
]

// 风景绘图库
const landscapeDrawings: ComplexDrawing[] = [
  {
    name: '太阳',
    category: 'landscape',
    aliases: ['太阳', 'sun'],
    instructions: (color = '#FFD700') => [
      // 太阳主体
      { type: 'arc', params: [100, 80, 50, 0, Math.PI * 2], fillColor: color },
      { type: 'fill', params: [], fillColor: color },
      // 光芒
      ...Array.from({ length: 12 }, (_, i) => {
        const angle = (i * 30 * Math.PI) / 180
        const x1 = 100 + 60 * Math.cos(angle)
        const y1 = 80 + 60 * Math.sin(angle)
        const x2 = 100 + 90 * Math.cos(angle)
        const y2 = 80 + 90 * Math.sin(angle)
        return [
          { type: 'moveTo', params: [x1, y1] },
          { type: 'lineTo', params: [x2, y2] },
          { type: 'stroke', params: [], color: '#FFA500', lineWidth: 4 },
        ] as DrawingInstruction[]
      }).flat(),
    ]
  },
  {
    name: '房子',
    category: 'landscape',
    aliases: ['房子', '房屋', 'house', 'home'],
    instructions: (_color = '#DEB887') => [
      // 墙壁
      { type: 'moveTo', params: [30, 150] },
      { type: 'lineTo', params: [30, 80] },
      { type: 'lineTo', params: [100, 40] },
      { type: 'lineTo', params: [170, 80] },
      { type: 'lineTo', params: [170, 150] },
      { type: 'closePath', params: [] },
      { type: 'fill', params: [], fillColor: '#DEB887' },
      { type: 'stroke', params: [], color: '#8B4513', lineWidth: 3 },
      // 屋顶
      { type: 'moveTo', params: [20, 80] },
      { type: 'lineTo', params: [100, 20] },
      { type: 'lineTo', params: [180, 80] },
      { type: 'closePath', params: [] },
      { type: 'fill', params: [], fillColor: '#CD5C5C' },
      { type: 'stroke', params: [], color: '#8B0000', lineWidth: 3 },
      // 门
      { type: 'rect', params: [80, 110, 40, 40], fillColor: '#8B4513' },
      { type: 'fill', params: [], fillColor: '#8B4513' },
      { type: 'stroke', params: [], color: '#5D3A1A', lineWidth: 2 },
      // 门把手
      { type: 'arc', params: [112, 130, 3, 0, Math.PI * 2], fillColor: '#FFD700' },
      { type: 'fill', params: [], fillColor: '#FFD700' },
      // 窗户
      { type: 'rect', params: [45, 100, 25, 25], fillColor: '#87CEEB' },
      { type: 'fill', params: [], fillColor: '#87CEEB' },
      { type: 'stroke', params: [], color: '#8B4513', lineWidth: 2 },
      { type: 'rect', params: [130, 100, 25, 25], fillColor: '#87CEEB' },
      { type: 'fill', params: [], fillColor: '#87CEEB' },
      { type: 'stroke', params: [], color: '#8B4513', lineWidth: 2 },
      // 烟囱
      { type: 'rect', params: [140, 30, 20, 40], fillColor: '#CD853F' },
      { type: 'fill', params: [], fillColor: '#CD853F' },
      { type: 'stroke', params: [], color: '#8B4513', lineWidth: 2 },
    ]
  },
  {
    name: '大树',
    category: 'landscape',
    aliases: ['树', '大树', 'tree'],
    instructions: (color = '#228B22') => [
      // 树干
      { type: 'rect', params: [85, 100, 30, 100], fillColor: '#8B4513' },
      { type: 'fill', params: [], fillColor: '#8B4513' },
      { type: 'stroke', params: [], color: '#5D3A1A', lineWidth: 2 },
      // 树冠 - 三层
      { type: 'arc', params: [100, 80, 50, 0, Math.PI * 2], fillColor: color },
      { type: 'fill', params: [], fillColor: color },
      { type: 'arc', params: [80, 100, 40, 0, Math.PI * 2], fillColor: color },
      { type: 'fill', params: [], fillColor: '#228B22' },
      { type: 'arc', params: [120, 100, 40, 0, Math.PI * 2], fillColor: '#228B22' },
      { type: 'fill', params: [], fillColor: '#228B22' },
      { type: 'arc', params: [100, 50, 45, 0, Math.PI * 2], fillColor: '#32CD32' },
      { type: 'fill', params: [], fillColor: '#32CD32' },
    ]
  },
  {
    name: '彩虹',
    category: 'landscape',
    aliases: ['彩虹', 'rainbow'],
    instructions: () => [
      // 彩虹弧线，从外到内
      { type: 'arc', params: [100, 150, 120, Math.PI, 2 * Math.PI], stroke: '#FF0000', lineWidth: 12 },
      { type: 'arc', params: [100, 150, 105, Math.PI, 2 * Math.PI], stroke: '#FF7F00', lineWidth: 12 },
      { type: 'arc', params: [100, 150, 90, Math.PI, 2 * Math.PI], stroke: '#FFFF00', lineWidth: 12 },
      { type: 'arc', params: [100, 150, 75, Math.PI, 2 * Math.PI], stroke: '#00FF00', lineWidth: 12 },
      { type: 'arc', params: [100, 150, 60, Math.PI, 2 * Math.PI], stroke: '#0000FF', lineWidth: 12 },
      { type: 'arc', params: [100, 150, 45, Math.PI, 2 * Math.PI], stroke: '#4B0082', lineWidth: 12 },
    ]
  },
  {
    name: '小船',
    category: 'landscape',
    aliases: ['船', '小船', 'boat', 'ship'],
    instructions: () => [
      // 船身
      { type: 'moveTo', params: [20, 150] },
      { type: 'lineTo', params: [30, 180] },
      { type: 'lineTo', params: [170, 180] },
      { type: 'lineTo', params: [180, 150] },
      { type: 'closePath', params: [] },
      { type: 'fill', params: [], fillColor: '#8B4513' },
      { type: 'stroke', params: [], color: '#5D3A1A', lineWidth: 3 },
      // 桅杆
      { type: 'moveTo', params: [100, 150] },
      { type: 'lineTo', params: [100, 50] },
      { type: 'stroke', params: [], color: '#5D3A1A', lineWidth: 5 },
      // 船帆
      { type: 'moveTo', params: [100, 60] },
      { type: 'lineTo', params: [100, 140] },
      { type: 'lineTo', params: [150, 140] },
      { type: 'closePath', params: [] },
      { type: 'fill', params: [], fillColor: '#FFFFFF' },
      { type: 'stroke', params: [], color: '#333', lineWidth: 2 },
      // 旗帜
      { type: 'moveTo', params: [100, 50] },
      { type: 'lineTo', params: [130, 60] },
      { type: 'lineTo', params: [100, 70] },
      { type: 'fill', params: [], fillColor: '#FF0000' },
      { type: 'stroke', params: [], color: '#FF0000', lineWidth: 2 },
    ]
  },
  {
    name: '山',
    category: 'landscape',
    aliases: ['山', 'mountain', ' mountains'],
    instructions: () => [
      // 远山
      { type: 'moveTo', params: [0, 200] },
      { type: 'lineTo', params: [80, 80] },
      { type: 'lineTo', params: [160, 200] },
      { type: 'closePath', params: [] },
      { type: 'fill', params: [], fillColor: '#708090' },
      { type: 'stroke', params: [], color: '#2F4F4F', lineWidth: 2 },
      // 雪山山顶
      { type: 'moveTo', params: [80, 80] },
      { type: 'lineTo', params: [65, 105] },
      { type: 'lineTo', params: [95, 105] },
      { type: 'closePath', params: [] },
      { type: 'fill', params: [], fillColor: '#FFFFFF' },
      // 近山
      { type: 'moveTo', params: [100, 200] },
      { type: 'lineTo', params: [180, 60] },
      { type: 'lineTo', params: [260, 200] },
      { type: 'closePath', params: [] },
      { type: 'fill', params: [], fillColor: '#2F4F4F' },
      { type: 'stroke', params: [], color: '#1C2833', lineWidth: 2 },
      // 太阳
      { type: 'arc', params: [220, 50, 25, 0, Math.PI * 2], fillColor: '#FFD700' },
      { type: 'fill', params: [], fillColor: '#FFD700' },
    ]
  },
]

export const complexDrawings: ComplexDrawing[] = [
  ...animalDrawings,
  ...portraitDrawings,
  ...landscapeDrawings,
]

export function findDrawing(name: string): ComplexDrawing | undefined {
  const lowerName = name.toLowerCase()
  return complexDrawings.find(drawing =>
    drawing.aliases.some(alias => lowerName.includes(alias.toLowerCase()))
  )
}

export function getDrawingsByCategory(category: 'animal' | 'portrait' | 'landscape'): ComplexDrawing[] {
  return complexDrawings.filter(drawing => drawing.category === category)
}
