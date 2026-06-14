/**
 * 提示词增强器 —— 用 qwen-turbo 预处理用户的原始输入，
 * 修正语音识别错误、扩展模糊描述、补全风格指引，提升图像生成 / 编辑质量。
 */

// ── 系统提示词 ──────────────────────────────────────────────

const SYSTEM_GENERATE = `你是一个专业的 AI 绘图提示词优化器。用户会用口语描述想要的画面（可能来自语音输入，含有识别错误）。
你的任务是把原始输入改写成一段**高质量、细节丰富的中文图像生成提示词**。

规则：
1. **修正错误**：语音识别导致的错别字、同音字、语序颠倒必须纠正。
2. **补全细节**：模糊词要具体化。例如"好看的风景"→ 补全时间、季节、天气、构图。
3. **默认风格**：如果用户没有指定风格，默认采用"新中式水墨风格，绢本质感，留白得当，墨色浓淡相宜，平远构图"。
4. **避开敏感词**：不生成暴力、色情、政治相关内容。如有则改为"抽象艺术风格"。
5. **只输出提示词**：不要加"以下是优化后的提示词："之类的前缀，直接输出最终的提示词正文。
6. **保持语言**：输入是中文则输出中文，输入是英文则输出英文。`;

const SYSTEM_MODIFY = `你是一个专业的 AI 图像编辑指令优化器。用户会用口语描述想对现有图像做的修改。
你的任务是把原始输入改写成一段**精确的图像编辑指令**，供 AI 图像编辑模型使用。

规则：
1. **修正错误**：语音识别导致的错别字、同音字必须纠正。
2. **精确描述**：把"改一下天空"变成"将天空颜色从蓝色改为暖橙色晚霞，保留云层纹理"。
3. **保持其他不变**：明确告诉模型只修改指定部分，其余保持不变。在指令末尾可加"保持画面其他元素不变"。
4. **只输出指令**：不要加前缀解释，直接输出最终的编辑指令。
5. **保持语言**：中文输入输出中文。`;

// ── 增强函数 ────────────────────────────────────────────────

export interface EnhanceOptions {
  /** 提示词模式 */
  mode: 'generate' | 'modify';
  /** DashScope API Key */
  apiKey: string;
  /** 超时时间 ms */
  timeout?: number;
}

const ENHANCE_TIMEOUT = 8000; // 8 秒超时，避免拖慢体验

/**
 * 用 qwen-turbo 增强用户原始提示词。
 * - 失败时静默降级，直接返回原始输入。
 */
export async function enhancePrompt(
  rawPrompt: string,
  options: EnhanceOptions,
): Promise<string> {
  const { mode, apiKey, timeout = ENHANCE_TIMEOUT } = options;

  // 输入太短也送进去（模型会帮忙扩展）
  if (!rawPrompt || !rawPrompt.trim()) return rawPrompt;

  const systemPrompt = mode === 'generate' ? SYSTEM_GENERATE : SYSTEM_MODIFY;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    const response = await fetch(
      '/api/dashscope/compatible-mode/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'qwen-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: rawPrompt },
          ],
          temperature: 0.3,
          max_tokens: 600,
          stream: false,
        }),
        signal: controller.signal,
      },
    );

    clearTimeout(timer);

    if (!response.ok) {
      console.warn(
        `⚠️ 提示词增强请求失败 (${response.status})，使用原始输入`,
      );
      return rawPrompt;
    }

    const data = await response.json();
    const enhanced =
      data.choices?.[0]?.message?.content?.trim() || rawPrompt;

    if (enhanced && enhanced !== rawPrompt) {
      console.log('✨ 提示词增强完成');
      console.log('  原始输入:', rawPrompt);
      console.log('  增强结果:', enhanced);
    }

    return enhanced || rawPrompt;
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.warn('⏱️ 提示词增强超时，使用原始输入');
    } else {
      console.warn('⚠️ 提示词增强异常:', error.message);
    }
    return rawPrompt;
  }
}
