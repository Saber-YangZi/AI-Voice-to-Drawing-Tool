/**
 * 语音指令解析器 —— 将自然语言语音输入分类为系统指令或图像创作指令。
 *
 * 纯语音模式下，每句话需要区分是"操作命令"还是"创作描述"：
 * - 操作命令 → 触发 UI 操作（缩放、下载、撤销、帮助等）
 * - 创作描述 → 发送给 AI 进行图像生成 / 编辑
 */

// ── 指令类型 ────────────────────────────────────────────

export type CommandCategory =
  | 'generate'       // 生成新图像
  | 'modify'         // 修改当前图像
  | 'zoom_in'        // 放大
  | 'zoom_out'       // 缩小
  | 'zoom_reset'     // 重置缩放
  | 'rotate'         // 旋转
  | 'brightness'     // 调整亮度
  | 'contrast'       // 调整对比度
  | 'undo'           // 撤销
  | 'redo'           // 重做
  | 'download'       // 下载保存
  | 'fullscreen'     // 全屏
  | 'history_prev'   // 上一张
  | 'history_next'   // 下一张
  | 'regenerate'     // 重新生成
  | 'help'           // 帮助
  | 'cancel'         // 取消当前操作
  | 'clear'          // 清空画布
  | 'unknown';       // 无法识别 → 默认当作创作指令

export interface ParsedCommand {
  category: CommandCategory;
  /** 命令参数（如亮度值、旋转角度） */
  params?: Record<string, string | number>;
  /** 原始语音文本（当是创作指令时，保留原始文本用于 AI 生成） */
  rawText: string;
  /** 解析置信度 0-1 */
  confidence: number;
}

// ── 指令模式表 ──────────────────────────────────────────

interface CommandPattern {
  category: CommandCategory;
  patterns: RegExp[];
  /** 是否需要当前有图像才能执行 */
  requiresImage?: boolean;
}

const COMMAND_PATTERNS: CommandPattern[] = [
  // ── 导航 / 系统操作 ──
  {
    category: 'help',
    patterns: [
      /^帮[助我]/,
      /^能做什么/,
      /^有什么功能/,
      /^怎么用/,
      /^指令列表/,
      /^使用说明/,
    ],
  },
  {
    category: 'cancel',
    patterns: [
      /^停[止下]/,
      /^取消/,
      /^算了/,
      /^不要了/,
    ],
  },
  {
    category: 'download',
    patterns: [
      /^下载/,
      /^保存[图照片]/,
      /^导出/,
      /^存下[来]/,
    ],
  },
  {
    category: 'fullscreen',
    patterns: [
      /^全屏/,
      /^退出全屏/,
      /^最大化/,
    ],
  },

  // ── 缩放控制 ──
  {
    category: 'zoom_in',
    patterns: [
      /^放[大巨]/,
      /^拉近/,
      /^再大[一点些]/,
    ],
  },
  {
    category: 'zoom_out',
    patterns: [
      /^缩[小放]/,
      /^拉远/,
      /^再小[一点些]/,
    ],
  },
  {
    category: 'zoom_reset',
    patterns: [
      /^(重置|原始|恢复)[大小尺寸缩放]/,
      /^(回到|恢复)原[始状]/,
      /^一百[百分]/,
    ],
  },

  // ── 旋转 ──
  {
    category: 'rotate',
    patterns: [
      /^(向[左右])?旋转/,
      /^(顺时针|逆时针)旋转/,
      /^转[一二三四五六七八九十\d]+度/,
    ],
  },

  // ── 亮度 / 对比度 ──
  {
    category: 'brightness',
    patterns: [
      /^[调变].*[亮暗]/,
      /^亮度/,
      /^亮一[点些]/,
      /^暗一[点些]/,
    ],
  },
  {
    category: 'contrast',
    patterns: [
      /^对比度/,
      /^对比.*[高低强弱]/,
    ],
  },

  // ── 撤销 / 重做 ──
  {
    category: 'undo',
    patterns: [
      /^撤[销回消]/,
      /^[回退]一[步下]/,
      /^还[原是]/,
      /^上一步/,
      /^搞错了/,
    ],
  },
  {
    category: 'redo',
    patterns: [
      /^重[做新]/,
      /^[恢还]复.*撤销/,
      /^下一步/,
    ],
  },

  // ── 重新生成 ──
  {
    category: 'regenerate',
    patterns: [
      /^重[新生]/,
      /^(再|重新)来[一次张遍]/,
      /^换一[张个]/,
      /^再画一[张个遍次]/,
    ],
  },

  // ── 历史导航 ──
  {
    category: 'history_prev',
    patterns: [
      /^上[一张个幅]/,
      /^前[一张个幅面]/,
      /^看.*上一[张个]/,
    ],
  },
  {
    category: 'history_next',
    patterns: [
      /^下[一张个幅]/,
      /^后[一张个幅面]/,
      /^看.*下一[张个]/,
    ],
  },

  // ── 生成 / 修改（通过前缀关键词触发） ──
  {
    category: 'generate',
    patterns: [
      /^[画生创][一个张幅]/,
      /^生成/,
      /^(给我)?[画生创图]/,
    ],
  },
  {
    category: 'modify',
    patterns: [
      /^(把|将|给).*(改|换|变|修改|调整)/,
      /^修改/,
      /^[把将].*(变成|换成|改为)/,
    ],
    requiresImage: true,
  },

  // ── 清空 ──
  {
    category: 'clear',
    patterns: [
      /^清[空除]/,
      /^[重置]新[开始]/,
    ],
  },
];

// ── 解析函数 ────────────────────────────────────────────

export interface ParseOptions {
  /** 当前是否有图像（影响 generate vs modify 的判断） */
  hasImage: boolean;
}

/**
 * 解析用户的语音输入，返回结构化的指令对象。
 *
 * 策略：
 * 1. 先用正则快捷匹配系统指令
 * 2. 如果没匹配到，将整句话作为创作指令（generate 或 modify 由 hasImage 决定）
 */
export function parseVoiceCommand(
  input: string,
  options: ParseOptions,
): ParsedCommand {
  const text = input.trim();
  if (!text) {
    return { category: 'unknown', rawText: text, confidence: 0 };
  }

  // 依次尝试匹配系统指令
  for (const cp of COMMAND_PATTERNS) {
    // 需要图像但当前没有 → 跳过
    if (cp.requiresImage && !options.hasImage) continue;

    for (const pattern of cp.patterns) {
      if (pattern.test(text)) {
        return {
          category: cp.category,
          rawText: text,
          confidence: 0.85,
        };
      }
    }
  }

  // 未匹配到系统指令 → 当作创作指令
  // 根据是否有当前图像决定 generate 还是 modify
  return {
    category: options.hasImage ? 'modify' : 'generate',
    rawText: text,
    confidence: 0.6, // 较低置信度，因为没匹配到任何已知模式
  };
}

/**
 * 检查输入是否是明确的系统指令（非创作指令）
 */
export function isSystemCommand(category: CommandCategory): boolean {
  return !['generate', 'modify', 'unknown'].includes(category);
}

/**
 * 获取指令类别的中文描述（用于语音反馈）
 */
export function getCategoryDescription(category: CommandCategory): string {
  const map: Record<CommandCategory, string> = {
    generate: '生成新图像',
    modify: '修改当前图像',
    zoom_in: '放大图像',
    zoom_out: '缩小图像',
    zoom_reset: '重置缩放',
    rotate: '旋转图像',
    brightness: '调整亮度',
    contrast: '调整对比度',
    undo: '撤销操作',
    redo: '重做操作',
    download: '保存图像',
    fullscreen: '切换全屏',
    history_prev: '查看上一张',
    history_next: '查看下一张',
    regenerate: '重新生成',
    help: '显示帮助',
    cancel: '取消操作',
    clear: '清空画布',
    unknown: '创作指令',
  };
  return map[category] || '未知指令';
}
