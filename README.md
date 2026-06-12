# AI Voice to Drawing Tool

一款纯语音控制的AI绘图工具，用户无需使用鼠标或键盘，仅通过语音指令即可完成绘图创作。

## ✨ 功能特点

- **语音识别**：基于 Web Speech API 实现实时语音识别
- **Canvas 绘图**：支持多种图形绘制（直线、矩形、圆形、椭圆、三角形）
- **智能指令解析**：支持自然语言指令，如"画红色圆形"、"清除画布"
- **实时状态反馈**：显示语音识别状态和指令历史
- **撤销/重做**：支持绘图操作的撤销和重做
- **多颜色支持**：支持多种颜色选择（红、绿、蓝、黄、黑、白、橙、紫、粉、灰）

## 🛠️ 技术栈

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite 5
- **语音识别**：Web Speech API (webkitSpeechRecognition)
- **绘图引擎**：Canvas API
- **样式**：CSS3

## 📦 安装与运行

### 前置要求

- Node.js >= 18.0.0
- npm >= 9.0.0
- 支持 Web Speech API 的浏览器（推荐 Chrome）

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 生产构建

```bash
npm run build
```

### 预览构建结果

```bash
npm run preview
```

## 🎯 使用说明

1. 打开应用后，点击「开始聆听」按钮启动语音识别
2. 允许浏览器访问麦克风权限
3. 说出绘图指令，例如：
   - "画一条直线"
   - "画一个红色的圆形"
   - "画黄色矩形"
   - "清除画布"
4. 系统会自动识别指令并在画布上绘制图形

## 🗣️ 支持的语音指令

### 绘图指令
- `画直线` / `画矩形` / `画圆形` / `画椭圆` / `画三角形`
- `画红色直线` / `画蓝色圆形` / `画黄色矩形`（颜色+形状）
- `填充红色圆形`（带填充的图形）

### 颜色选择
- `选择红色` / `选择绿色` / `选择蓝色` / `选择黄色`
- `选择黑色` / `选择白色` / `选择橙色` / `选择紫色`
- `选择粉色` / `选择灰色`

### 工具选择
- `选择直线工具` / `选择矩形工具` / `选择圆形工具`
- `选择椭圆工具` / `选择三角形工具`

### 操作指令
- `清除画布` / `清空画布` / `擦除画布`
- `撤销` / `后退`
- `重做` / `前进`

### 模糊指令
- `画图形` / `画图` / `画图案`（随机绘制一个形状）

## 📁 项目结构

```
├── src/
│   ├── components/
│   │   ├── CommandHistory.tsx   # 指令历史记录组件
│   │   ├── DrawingCanvas.tsx    # Canvas 绘图组件
│   │   ├── HelpPanel.tsx        # 帮助面板组件
│   │   └── VoiceStatus.tsx      # 语音状态组件
│   ├── hooks/
│   │   └── useVoiceRecognition.ts  # 语音识别 Hook
│   ├── types/
│   │   └── index.ts             # TypeScript 类型定义
│   ├── utils/
│   │   └── commandParser.ts     # 指令解析器
│   ├── App.tsx                  # 主应用组件
│   ├── main.tsx                 # 应用入口
│   └── index.css                # 全局样式
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🧩 核心模块说明

### useVoiceRecognition Hook
封装 Web Speech API，提供语音识别功能，处理状态管理和错误处理。

### commandParser
解析语音指令，将自然语言转换为绘图动作，支持多种形状、颜色和操作指令。

### DrawingCanvas
Canvas 绘图组件，根据形状数据绘制图形，支持五种基本形状。

## 🌐 浏览器兼容性

| 浏览器 | 支持状态 | 备注 |
|--------|----------|------|
| Chrome | ✅ 支持 | 推荐 |
| Edge | ✅ 支持 | 需要启用 Web Speech API |
| Firefox | ❌ 不支持 | 不支持 webkitSpeechRecognition |
| Safari | ⚠️ 部分支持 | 需要 HTTPS |

## 📝 License

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题或建议，欢迎通过 GitHub Issues 反馈。
