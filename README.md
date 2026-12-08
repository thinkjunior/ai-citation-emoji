**English** | [简体中文](./README.zh-CN.md)

# AI Citation Emoji

> Replace verbose AI citation pills, source domain chips, and numeric footnotes with a clean `🔗` emoji while keeping the full source domain/name on hover (`title` tooltip).

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/Version-5.0.0-green.svg)](./ai-citation-emoji.user.js)

---

## ✨ Install

1. Make sure **Tampermonkey** or **Violentmonkey** is installed in your browser.
2. Click the direct link below to install the script:
   👉 **[Install `ai-citation-emoji.user.js`](https://raw.githubusercontent.com/thinkjunior/ai-citation-emoji/main/ai-citation-emoji.user.js)**

---

## 🎯 Features

- **Clean Reading Experience**: Collapses bulky website cards, source pills, and numeric citations inside AI responses into a uniform `🔗` emoji while keeping original favicons or verified domain shield icons (e.g., on ChatGPT and Perplexity).
- **Hide Redundant Counters**: Automatically hides aggregated source counts like `+1` or `+4` next to citation pills to reduce visual clutter.
- **Source Preserved on Hover**: Saves the original source name or domain into the element's `title` attribute before replacing it with `🔗`, so hovering shows the full source and clicking still opens the link normally.
- **Resilient Against Re-renders**: Combines `MutationObserver`, `Shadow DOM` observation (Gemini), and periodic fallback checks to re-apply changes idempotently after React/Angular re-renders.
- **Claude CJK Typography Enhancement (Windows Microsoft YaHei)**: Improves CJK font-weight contrast on `claude.ai` by adjusting Chinese body text to `Microsoft YaHei Light (300)` and headings/bold text to `700`, while keeping native `anthropic-serif` for English text.

---

## 🌐 Supported Platforms (10)

| Platform | Match URL Pattern | Handling Strategy |
|---|---|---|
| **Perplexity** | `www.perplexity.ai` | Replaces legacy `.citation .rounded-badge`, newer `rounded-md` chips (including single-source pills without `+N`), and inline numeric citations with `🔗`; preserves verified domain shield icons |
| **ChatGPT** | `chatgpt.com` | Handles legacy `webpage-citation-pill`, newer `max-w-[15ch]` chips, and hashed `Badge-*/Pill-*` badges (preserves site favicons while hiding `+N` and secondary domain labels) |
| **Claude** | `claude.ai` / `*.claude.ai` | Targets citation pills (`rounded-full` + `h-[18px]`), replaces site names with `🔗`, keeps the hover external-link arrow, and hides `+N`; applies Chinese font-weight contrast CSS |
| **Gemini** | `gemini.google.com/app/*` | Replaces domain text nodes inside `source-inline-chip` (including `shadowRoot`) and hover preview `inline-source-card` while preserving Angular comment anchors; hides `source-count` |
| **Qwen** | `chat.qwen.ai` | Replaces domain names inside `.qwen-markdown-citation` with `🔗`, recovering automatically after React re-renders |
| **DeepSeek** | `chat.deepseek.com` | Replaces `.ds-markdown-cite` citation numbers with `🔗` |
| **Zhihu Zhida** | `zhida.zhihu.com` | Hides source text labels while keeping icons |
| **ChatGLM** | `chatglm.cn` | Replaces `.source-item-num-name` with `🔗` and hides counters |
| **Longcat** | `longcat.chat` | Replaces `.citation-custom-annotation` citation badges with `🔗` |
| **Xiaomi AIStudio** | `aistudio.xiaomimimo.com` | Replaces numeric citation badges with `🔗` |

---

## 🧪 Local Tests

The repository includes zero-dependency DOM unit tests and a real Chromium browser smoke test (both load [ai-citation-emoji.user.js](./ai-citation-emoji.user.js) directly):

```bash
# 1. Zero-dependency DOM stub tests (ChatGPT / Perplexity / Claude handlers & idempotency)
node tests/citation.test.mjs

# 2. Chromium rendering smoke test (requires Python & playwright; verifies ChatGPT Badge & Qwen re-render)
python tests/playwright_smoke.py
```

---

## ☕ Support

If this script makes your everyday AI reading cleaner, you can buy me a coffee — pay any amount you like with a card, Apple Pay, or your PayPal balance.

| PayPal (international) |
| :---: |
| <img src="./assets/paypal-reward.png" alt="PayPal QR code" width="220"> |

💳 **PayPal payment link**: <https://www.paypal.com/ncp/payment/VF6N5778N4J6J>

---

## 📄 License

Licensed under the [MIT License](./LICENSE). Issues and Pull Requests are welcome to add support for more AI platforms or update selectors when platforms change their UI.
