# AI语音绘图工具

一款基于语音识别的智能图像生成工具，支持通过语音或文字输入描述，自动调用AI生成或修改图像。

项目效果的视频链接：<https://pan.quark.cn/s/114a90abf030>

技术文档可见DESIGN.md文件

## 功能特性

### 核心功能

- **语音生成图像**：通过语音识别技术，将用户的语音描述转换为图像
- **图像智能修改**：基于已有图像，通过语音指令进行局部或全局修改
- **提示词增强**：集成LLM自动优化语音识别结果，生成更精准的图像描述
- **历史记录管理**：自动保存生成历史，支持快速回溯和复用
- **图像编辑工具**：提供缩放、旋转、亮度/对比度调节等基础编辑功能

### 技术亮点

- 纯前端实现，无需后端服务
- 智能CORS代理方案，解决跨域访问问题
- 支持同步/异步两种API响应模式
- 完整的错误处理和用户反馈

## 技术栈

| 分类   | 技术                    |
| ---- | --------------------- |
| 前端框架 | React 18 + TypeScript |
| 构建工具 | Vite 6                |
| 样式方案 | TailwindCSS 3         |
| 语音识别 | Web Speech API        |
| AI引擎 | 阿里云通义万相 (DashScope)   |
| 状态管理 | React Hooks           |
| 图标库  | Lucide React          |

## 项目结构

```
├── src/
│   ├── api/
│   │   └── imageApi.ts          # 通义万相API调用
│   ├── components/
│   │   ├── VoiceInput.tsx       # 语音输入组件
│   │   ├── ImageDisplay.tsx    # 图像展示与编辑
│   │   ├── LoadingSpinner.tsx  # 加载动画
│   │   └── HistoryPanel.tsx    # 历史记录面板
│   ├── hooks/
│   │   └── useSpeechRecognition.ts  # 语音识别Hook
│   ├── lib/
│   │   └── promptEnhancer.ts    # 提示词增强模块
│   ├── types/
│   │   └── index.ts             # TypeScript类型定义
│   ├── App.tsx                  # 主应用组件
│   └── main.tsx                 # 应用入口
├── proxy-server.cjs              # CORS代理服务器
├── vite.config.ts               # Vite配置
└── package.json                 # 项目依赖
```

## 快速开始

### 环境要求

- Node.js 18+
- npm 9+

### 安装依赖

```bash
npm install
```

### 配置API密钥

创建 `.env` 文件，添加阿里云通义万相API密钥：

```env
VITE_WANXIANG_API_KEY=your_api_key_here
```

API密钥获取方式：

1. 登录阿里云控制台
2. 开通通义万相服务
3. 创建API密钥

### 启动开发服务器

```bash
# 启动代理服务器（终端1）
node proxy-server.cjs

# 启动开发服务器（终端2）
npm run dev
```

访问 <http://localhost:5173> 即可使用。

### 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist` 目录。

## 使用说明

### 基本操作

1. **首次使用**：直接输入文字描述或点击麦克风进行语音输入
2. **生成图像**：描述你想要的图像内容，如"一幅日落时分的海边风景画"
3. **修改图像**：图像生成后，系统自动切换到修改模式，可继续语音指令修改
4. **编辑工具**：使用底部工具栏进行缩放、旋转、亮度/对比度调节
5. **查看历史**：右侧面板显示所有生成记录，点击可快速加载

### 语音输入

- 点击麦克风图标开始录音
- 再次点击或说完后自动停止
- 支持连续对话和长句识别
- 自动修正常见语音识别错误

### 修改模式

生成图像后，可使用以下类型的指令：

- **局部修改**："把天空改成蓝色"、"添加一只猫"
- **风格调整**："变成水彩画风格"、"添加油画效果"
- **整体变换**："变成夜景"、"变成冬天场景"

## API文档

### 通义万相API

本项目使用阿里云通义万相API进行图像生成和修改：

**图像生成**

- 端点：`/api/dashscope/api/v1/services/aigc/text2image/image-synthesis`
- 模型：`wanx2.1-t2i-turbo`

**图像修改**

- 端点：`/api/dashscope/api/v1/services/aigc/image2image/image-synthesis`
- 模型：`wanx2.1-imageedit`
- 功能：`description_edit`

详细API文档：[通义万相API文档](https://help.aliyun.com/zh/dashscope/)

## 常见问题

### 图像无法显示

**问题**：生成的图像URL可以获取，但浏览器无法显示

**解决方案**：

1. 确保代理服务器已启动：`node proxy-server.cjs`
2. 检查浏览器控制台是否有CORS错误
3. 确认API密钥配置正确且有效

### 语音识别不工作

**问题**：点击麦克风没有反应或无法识别

**解决方案**：

1. 确认使用Chrome/Edge等支持Web Speech API的浏览器
2. 检查浏览器是否授权麦克风权限
3. 确保网络连接正常

### API调用失败

**问题**：提示API Key无效或请求失败

**解决方案**：

1. 确认`.env`文件中API Key格式正确
2. 检查通义万相服务是否已开通
3. 确认账户余额充足（部分API需要付费）
4. 查看控制台具体错误信息

## 开发指南

### 添加新的AI模型

在 `src/api/imageApi.ts` 中添加新的API函数：

```typescript
export const generateWithNewModel = async (
  request: GenerateImageRequest,
  apiKey: string
): Promise<GenerateImageResponse> => {
  // 实现新的API调用逻辑
};
```

### 自定义语音识别

修改 `src/hooks/useSpeechRecognition.ts` 可自定义：

- 识别语言设置
- 中间结果回调
- 置信度阈值

### 扩展编辑功能

在 `src/components/ImageDisplay.tsx` 的工具栏区域添加新的编辑按钮。

## License

MIT License
