# AI Chat - DeepSeek 对话助手

基于 DeepSeek 大模型的智能对话系统，类似 ChatGPT 的对话界面。

## 功能特性

- 智能对话 - 流畅自然的对话体验
- 流式响应 - 实时显示 AI 回复
- Markdown 渲染 - 支持代码高亮、表格、列表等
- 代码高亮 - 支持多种编程语言语法高亮
- 历史记录 - 自动保存对话记录到本地
- 多模型支持 - 可配置不同的 DeepSeek 模型

## 技术栈

- React 18 + TypeScript
- Vite 构建工具
- Markdown 渲染 (marked)
- 代码高亮 (highlight.js)
- Lucide 图标

## 快速开始

### 1. 安装依赖

```bash
cd ai-chat
npm install
```

### 2. 运行项目

```bash
npm run dev
```

访问 http://localhost:5173

### 3. 配置 API Key

首次使用时，点击左下角"设置"按钮，输入你的 DeepSeek API Key。

获取 API Key: https://platform.deepseek.com

## 项目结构

```
ai-chat/
├── src/
│   ├── components/     # React 组件
│   │   ├── ChatContainer.tsx
│   │   ├── ChatInput.tsx
│   │   ├── MessageItem.tsx
│   │   ├── SettingsModal.tsx
│   │   └── Sidebar.tsx
│   ├── services/       # API 服务
│   │   └── deepseek.ts
│   ├── styles/         # 样式文件
│   │   └── index.css
│   ├── types/          # TypeScript 类型
│   │   └── index.ts
│   ├── utils/          # 工具函数
│   │   └── storage.ts
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## API 配置说明

在设置中可以配置以下参数：

- **API Key**: DeepSeek API 密钥
- **API 地址**: 默认为 https://api.deepseek.com/v1
- **模型**: 
  - deepseek-chat (通用对话)
  - deepseek-coder (代码专用)
- **温度**: 0-2，控制回答的创造性
- **最大 Token**: 单次回复的最大长度

## 快捷键

- `Enter` - 发送消息
- `Shift + Enter` - 换行

## License

MIT
