// 通义千问AI图像生成服务

// 在Vite中，使用 import.meta.env 访问环境变量
const API_KEY = import.meta.env.VITE_DASHSCOPE_API_KEY as string || ''
const BASE_URL = import.meta.env.VITE_DASHSCOPE_BASE_URL as string || 'https://dashscope.aliyuncs.com/api/v1'

export interface ImageGenerationResult {
  success: boolean
  imageUrl?: string
  error?: string
}

export interface ImageGenerationOptions {
  prompt: string
  model?: 'qwen-image-2.0-pro' | 'qwen-image-2.0' | 'qwen-image-plus' | 'qwen-image-max'
  size?: '1024*1024' | '2048*2048' | '1024*1792' | '1792*1024'
  n?: number
  promptExtend?: boolean
  watermark?: boolean
  negativePrompt?: string
}

/**
 * 使用通义千问API生成图像
 */
export async function generateImage(options: ImageGenerationOptions): Promise<ImageGenerationResult> {
  const {
    prompt,
    model = 'qwen-image-2.0-pro',
    size = '1024*1024',
    n = 1,
    promptExtend = true,
    watermark = false,
    negativePrompt = '低清晰度，文字模糊，构图混乱，过度变形，扭曲，残缺'
  } = options

  if (!API_KEY) {
    return {
      success: false,
      error: 'API密钥未配置。请在环境变量中设置 DASHSCOPE_API_KEY'
    }
  }

  try {
    const response = await fetch(`${BASE_URL}/services/aigc/multimodal-generation/generation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model,
        input: {
          messages: [
            {
              role: 'user',
              content: [{ text: prompt }],
            },
          ],
        },
        parameters: {
          size,
          n,
          prompt_extend: promptExtend,
          watermark,
          negative_prompt: negativePrompt,
        },
      }),
    })

    const data = await response.json()

    if (!response.ok || data.code) {
      return {
        success: false,
        error: `${data.code || response.status}: ${data.message || '未知错误'}`
      }
    }

    // 提取图像URL
    const images = data.output?.choices?.[0]?.message?.content
      ?.filter((item: { image?: string }) => item.image)
      ?.map((item: { image: string }) => item.image) || []

    if (images.length === 0) {
      return {
        success: false,
        error: '未生成图像'
      }
    }

    return {
      success: true,
      imageUrl: images[0]
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '网络请求失败'
    }
  }
}

/**
 * 将简单指令转换为详细的AI绘图提示词
 */
export function enhancePrompt(command: string): string {
  // 基础场景映射
  const sceneMappings: Record<string, string> = {
    '小猫': '一只可爱的小猫，柔软的毛发，圆圆的眼睛，温暖的室内光线，高清摄影风格',
    '小狗': '一只活泼可爱的小狗，毛茸茸的尾巴，明亮的眼睛，自然光线环境',
    '小兔子': '一只雪白的小兔子，长长的耳朵，粉红色的鼻子，柔软的皮毛，草地背景',
    '小鸟': '一只彩色的小鸟，停在树枝上，明亮的羽毛，柔和的自然光',
    '小鱼': '一条色彩斑斓的小鱼，在清澈的水中游泳，波光粼粼',
    '蝴蝶': '一只美丽的蝴蝶，展开翅膀，翅膀上有精美的花纹，花丛中飞舞',
    '笑脸': '一个温暖的微笑表情，圆脸，弯弯的眼睛，黄色背景，简单可爱',
    '小王子': '一个英俊的王子形象，头戴金色皇冠，身穿华丽的服装，优雅的姿态',
    '小女孩': '一个可爱的小女孩，扎着马尾辫，灿烂的笑容，清新的服装',
    '太阳': '一轮明亮的太阳，金色的光芒，天空中照耀，温暖的光线',
    '房子': '一座美丽的房子，有红色的屋顶，白色的墙壁，花园环绕',
    '大树': '一棵茂盛的大树，绿色的树冠，粗壮的树干，阳光透过树叶',
    '彩虹': '一道美丽的彩虹，七种颜色，天空中的拱形，清新自然',
    '小船': '一艘小帆船，在平静的湖面上航行，白色的帆，蓝天白云',
    '山': '连绵起伏的山脉，山顶有雪，蓝天白云，壮丽的自然风景',
    '动物': '一只可爱的动物，柔软的毛发，温暖的眼神，柔和的背景',
    '人物': '一个人的肖像，自然的表情，清晰的面部特征，柔和的光线',
    '风景': '美丽的自然风景，蓝天白云，绿草如茵，温暖的阳光',
  }

  // 检查命令是否包含关键词
  for (const [keyword, enhancement] of Object.entries(sceneMappings)) {
    if (command.includes(keyword)) {
      // 提取颜色信息
      const colorMatch = command.match(/([红蓝绿黄黑白天橙紫粉灰棕金白银青粉红])色/)
      const color = colorMatch ? `${colorMatch[1]}色的` : ''

      // 检查是否需要特殊风格
      const styleKeywords = ['写实', '卡通', '水墨', '油画', '动漫', '照片']
      let style = ''
      for (const styleKeyword of styleKeywords) {
        if (command.includes(styleKeyword)) {
          style = `，${styleKeyword}风格`
          break
        }
      }

      return `${color}${enhancement}${style}，高质量，细节丰富，4K分辨率`
    }
  }

  // 如果没有匹配，返回增强后的原始命令
  return `${command}，高质量，细节丰富，4K分辨率`
}

/**
 * 检查API是否已配置
 */
export function isAPIConfigured(): boolean {
  return !!API_KEY
}
