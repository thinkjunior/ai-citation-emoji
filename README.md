# AI Citation Emoji · 来源标签表情化

> 将主流AI搜索与对话回答中的冗长来源卡片、域名药丸与数字角标替换为小巧统一的 `🔗`，同时将原来源名称/域名保留在鼠标悬停 `title` 提示中，兼顾阅读心流与随时溯源。
>
> Replace verbose AI citation pills, source domain chips, and numeric footnotes with a clean `🔗` emoji while keeping the full source domain/name on hover (`title` tooltip).

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/Version-5.0.0-green.svg)](./ai-citation-emoji.user.js)

---

## ✨ 一键安装 / Install

1. 确认浏览器已安装 **Tampermonkey** 或 **Violentmonkey** 扩展。
2. 点击下方直链安装脚本：
   👉 **[点击安装 `ai-citation-emoji.user.js`](https://raw.githubusercontent.com/thinkjunior/ai-citation-emoji/main/ai-citation-emoji.user.js)**

---

## 🎯 核心特性 / Features

- **清爽阅读体验**：把回答正文或段落末尾大段占行宽的网站名卡片、数字角标统一收敛为 `🔗`，保留原站点 Favicon/可信盾牌图标（适用平台如 ChatGPT、Perplexity）。
- **隐藏冗余计数**：自动隐藏来源标签旁的 `+1`、`+4` 等聚合计数角标，减少视觉噪声。
- **悬停保留原出处**：替换为 `🔗` 前，自动把原始来源站点名称或域名写入 `title` 属性，鼠标悬停即可查看出处，点击照常跳转。
- **动态重渲染自愈**：结合 `MutationObserver`、`Shadow DOM` 监听（Gemini）与定时兜底，React/Angular 前端重建节点后自动重新处理并保持幂等。
- **Claude 中文排版增强（Windows 微软雅黑）**：针对 `claude.ai` 中文回退字重偏粗问题，将中文正文压至 `Microsoft YaHei Light (300)`、粗体与标题提至 `700`，英文字体仍保持原生 `anthropic-serif`。

---

## 🌐 支持平台 / Supported Platforms（10个）

| 平台 | 匹配域名 | 处理策略 |
|---|---|---|
| **Perplexity** | `www.perplexity.ai` | 旧版 `.citation .rounded-badge`、新版 `rounded-md` 芯片（含单来源无 `+N` 场景）及正文纯数字角标替换 `🔗`；保留可信域名盾牌图标 |
| **ChatGPT** | `chatgpt.com` | 旧版 `webpage-citation-pill`、新版 `max-w-[15ch]` 芯片及哈希类名 `Badge-*/Pill-*` 徽标（保留站点 Favicon，隐藏 `+N` 与副标题域名） |
| **Claude** | `claude.ai` / `*.claude.ai` | 仅处理来源 pill（`rounded-full` + `h-[18px]`），替换站名为 `🔗`、保留悬停外链箭头并隐藏 `+N`；附加中文正文字重对比增强 CSS |
| **Gemini** | `gemini.google.com/app/*` | `source-inline-chip`（含 `shadowRoot`）与悬停预览卡 `inline-source-card` 域名文本节点替换（保留 Angular 注释锚点），隐藏 `source-count` |
| **Qwen** | `chat.qwen.ai` | `.qwen-markdown-citation` 内域名替换 `🔗`，支持 React 重建后自动恢复 |
| **DeepSeek** | `chat.deepseek.com` | `.ds-markdown-cite` 引用序号替换为 `🔗` |
| **知乎直答** | `zhida.zhihu.com` | 隐藏来源文字，只保留图标 |
| **智谱清言 ChatGLM** | `chatglm.cn` | `.source-item-num-name` 替换为 `🔗` 并隐藏计数 |
| **Longcat** | `longcat.chat` | `.citation-custom-annotation` 角标替换为 `🔗` |
| **小米 AIStudio** | `aistudio.xiaomimimo.com` | 纯数字引用角标替换为 `🔗` |

---

## 🧪 本地测试 / Local Tests

仓库内置零依赖 DOM 单元测试与真实 Chromium 浏览器自检（均基于本仓库 [ai-citation-emoji.user.js](./ai-citation-emoji.user.js) 直接加载运行）：

```bash
# 1. 零依赖 DOM 桩测试（覆盖 ChatGPT / Perplexity / Claude 各通道及幂等验证）
node tests/citation.test.mjs

# 2. Chromium 浏览器真实渲染自检（需 Python 与 playwright，验证 ChatGPT Badge 与 Qwen 重渲染）
python tests/playwright_smoke.py
```

---

## ☕ 打赏支持 / Support

**中文**

如果这个脚本改善了你的日常AI阅读体验，欢迎请作者喝杯咖啡支持持续适配各平台改版：

| 微信赞赏码 (WeChat) | 支付宝收款码 (Alipay) |
| :---: | :---: |
| <img src="./assets/wechat-reward.png" alt="微信赞赏码" width="220"> | <img src="./assets/alipay-reward.jpg" alt="支付宝收款码" width="220"> |

**English**

If this script makes your everyday AI reading cleaner, you can buy me a coffee — pay any amount you like with a card, Apple Pay, or your PayPal balance.

| PayPal (international) |
| :---: |
| <img src="./assets/Buy Me a Coffe-qrcode.png" alt="PayPal QR code" width="220"> |

💳 **PayPal payment link**: <https://www.paypal.com/ncp/payment/VF6N5778N4J6J>

---

## 📄 开源协议 / License

本项目基于 [MIT License](./LICENSE) 开源。欢迎提交 Issue 或 Pull Request 补充更多AI平台适配或修复前端改版选择器。
