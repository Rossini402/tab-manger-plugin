# Tab Manager Chrome 扩展 - 设计文档

## 概述

一键提取 Chrome 浏览器所有打开的 Tab，自动分析归类，导出为结构化 Markdown 文档。

**核心问题**：浏览器打开大量 tab 后，手动逐个查看、记录和整理非常耗时。

**解决方案**：Chrome Manifest V3 扩展，通过规则匹配 + AI 智能分析对 tab 进行自动分类，一键导出。

---

## 技术架构

### 方案：纯前端 Manifest V3 扩展

- 无需后端服务器
- Popup 弹窗交互
- 使用 `chrome.tabs` API 获取 tab 信息
- 规则引擎做快速分类 + AI API 做智能补充分析
- 用户通过设置页配置 AI 服务

### 文件结构

```
tab-manager/
├── manifest.json              # Manifest V3 配置
├── popup/
│   ├── popup.html             # 弹窗页面
│   ├── popup.css              # 样式
│   └── popup.js               # 弹窗逻辑（入口）
├── options/
│   ├── options.html           # 设置页面
│   ├── options.css
│   └── options.js             # AI Key / 模型配置逻辑
├── lib/
│   ├── classifier.js          # 分类引擎（协调规则 + AI）
│   ├── rules.js               # 域名-分类规则映射表
│   ├── ai-providers.js        # AI 服务商适配层（OpenAI / Claude / 自定义）
│   └── markdown.js            # Markdown 生成器
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 核心模块设计

### 1. Tab 信息采集

使用 `chrome.tabs.query({})` 获取当前所有窗口的 tab：

- `tab.title` - 页面标题
- `tab.url` - 页面 URL
- `tab.favIconUrl` - 网站图标（popup 显示用）
- `tab.windowId` - 所属窗口

权限要求：`manifest.json` 中声明 `"tabs"` 权限。

### 2. 分类引擎（classifier.js）

两层分类策略：

**第一层：规则匹配（rules.js）**

基于 URL 域名/路径模式的预定义映射表，优先快速归类：

| 分类 | 域名模式 |
|------|----------|
| 开发 | `github.com`, `gitlab.com`, `bitbucket.org`, `npmjs.com`, `developer.*` |
| 技术问答 | `stackoverflow.com`, `segmentfault.com`, `juejin.cn` |
| 视频 | `bilibili.com`, `youtube.com`, `youku.com` |
| 阅读/知识 | `zhihu.com`, `medium.com`, `juejin.cn/post`, `sspai.com` |
| 邮件 | `mail.google.com`, `outlook.live.com`, `mail.*` |
| 文档/协作 | `docs.google.com`, `notion.so`, `feishu.cn`, `yuque.com` |
| 社交媒体 | `twitter.com`, `x.com`, `weibo.com`, `instagram.com` |
| 购物 | `taobao.com`, `jd.com`, `amazon.*` |
| 搜索 | `google.com/search`, `baidu.com/s`, `bing.com/search` |

规则格式：

```javascript
// rules.js
export const RULES = [
  { pattern: 'github.com', category: '开发' },
  { pattern: 'gitlab.com', category: '开发' },
  { pattern: 'stackoverflow.com', category: '技术问答' },
  // ...
]
```

匹配逻辑：检查 `tab.url` 的 hostname 是否包含 pattern，首个命中即返回。

**第二层：AI 分析（可选）**

对规则未命中的 tab，用户可点击「AI 分析」按钮，将未分类 tab 的标题 + URL 批量发送给 AI API，请求返回分类和内容摘要。

### 3. AI 服务适配层（ai-providers.js）

支持多种 AI 服务商，统一接口：

```javascript
// 统一接口
async function analyzeTabs(tabs, config) → { category, summary }[]

// 支持的服务商
// - OpenAI (GPT-4o-mini / GPT-4o)
// - Anthropic Claude (Claude Haiku / Sonnet)
// - 自定义 endpoint（兼容 OpenAI 格式）
```

**AI Prompt 设计**：

将未分类 tab 的标题和 URL 组成列表，要求 AI 返回 JSON 数组：

```
请分析以下浏览器标签页，为每个返回分类和简要摘要（中文，15字以内）。
返回 JSON 数组格式：[{ "index": 0, "category": "分类名", "summary": "摘要" }]

标签页列表：
1. 标题：xxx | URL：xxx
2. 标题：xxx | URL：xxx
```

### 4. Markdown 生成器（markdown.js）

输出格式：

```markdown
# Tab 整理报告

> 生成时间：2026-04-11 12:30
> 总计：42 个标签页

## 开发 (8)

| 标题 | URL | 摘要 |
|------|-----|------|
| anthropics/claude-code | https://github.com/... | Claude Code 开源仓库 |

## 视频 (5)

| 标题 | URL | 摘要 |
|------|-----|------|
| ... | ... | ... |

## 未分类 (3)

| 标题 | URL | 摘要 |
|------|-----|------|
| ... | ... | ... |
```

- 按分类分组，每组一个二级标题 + 数量
- 表格三列：标题、URL、摘要
- 「未分类」始终放在最后
- 摘要列：规则匹配的 tab 基于标题生成简短摘要，AI 分析的 tab 使用 AI 返回的摘要

### 5. Popup 界面（popup.html）

布局（从上到下）：

1. **顶部栏**：扩展名 + 齿轮图标（跳转设置页）
2. **统计信息**：总 tab 数 | 已分类 | 未分类
3. **分类列表**：按分类折叠展示，可展开/收起查看具体 tab
4. **操作按钮区**：
   - 「AI 分析未分类」- 调用 AI 分析未命中规则的 tab（未配置 AI 时置灰并提示）
   - 「复制 Markdown」- 复制到剪贴板
   - 「下载 .md」- 下载文件

尺寸：宽 400px，高度自适应（最大 600px，超出滚动）。

### 6. 设置页（options.html）

配置项：

- AI 服务商选择（OpenAI / Claude / 自定义）
- API Key 输入（密码框，可切换显示）
- API Base URL（自定义服务商时需要填）
- 模型选择（根据服务商提供下拉选项）
- 「测试连接」按钮 - 验证 Key 是否有效

使用 `chrome.storage.local` 存储配置。

---

## manifest.json 配置

```json
{
  "manifest_version": 3,
  "name": "Tab Manager - 标签整理助手",
  "version": "1.0.0",
  "description": "一键提取并归类浏览器标签页，导出为 Markdown 文档",
  "permissions": ["tabs"],
  "action": {
    "default_popup": "popup/popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "options_page": "options/options.html",
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
}
```

---

## 数据流

```
用户点击扩展图标
  → popup.js: chrome.tabs.query({}) 获取所有 tab
  → classifier.js: 规则匹配分类
  → popup.js: 渲染分类结果到界面
  → [用户点击「AI 分析」]
      → ai-providers.js: 读取配置，调用 AI API
      → classifier.js: 合并 AI 分析结果
      → popup.js: 更新界面
  → [用户点击「复制」或「下载」]
      → markdown.js: 生成 Markdown 文本
      → 复制到剪贴板 / 触发文件下载
```

---

## 错误处理

- AI Key 未配置：「AI 分析」按钮置灰，tooltip 提示「请先在设置中配置 AI 服务」
- AI API 调用失败：在 popup 中显示错误提示，不影响已有的规则分类结果
- AI 返回格式异常：fallback 到规则分类结果，将 AI 分析失败的 tab 保留在「未分类」

---

## 技术决策

- **纯原生 JS + CSS**：不引入框架，保持扩展轻量
- **Manifest V3**：Chrome 最新扩展标准，长期支持
- **chrome.storage.local**：存储 AI 配置，扩展自带，无需额外依赖
- **批量 AI 请求**：将所有未分类 tab 合并为一次 API 调用，而非逐个请求，节省 Token 和时间
