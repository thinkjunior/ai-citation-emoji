// ==UserScript==
// @name         AI Citation Emoji · 来源标签表情化
// @name:zh-CN   来源标签表情化 (ChatGPT / Claude / Perplexity / Gemini / DeepSeek / Qwen 等)
// @name:en      AI Citation Emoji (Minimal 🔗 Citations for ChatGPT, Claude, Perplexity, Gemini, DeepSeek, Qwen)
// @namespace    https://github.com/thinkjunior/ai-citation-emoji
// @version      5.0.0
// @description  将主流AI搜索与对话回答中的冗长来源卡片、域名药丸与数字角标替换为小巧统一的 🔗 表情，悬停 tooltip 保留完整原来源名。支持 Perplexity / ChatGPT / Claude / Gemini / DeepSeek / Qwen / 知乎直答 / ChatGLM / Longcat / 小米AIStudio。
// @description:en Replace verbose AI citation pills, source domain chips, and numeric footnotes with a clean 🔗 emoji while keeping full source names on hover tooltip. Supports Perplexity, ChatGPT, Claude, Gemini, DeepSeek, Qwen, Zhihu Zhida, ChatGLM, Longcat, and Xiaomi AIStudio.
// @author       Junior (@thinkjunior)
// @license      MIT
// @homepageURL  https://github.com/thinkjunior/ai-citation-emoji
// @supportURL   https://github.com/thinkjunior/ai-citation-emoji/issues
// @updateURL    https://raw.githubusercontent.com/thinkjunior/ai-citation-emoji/main/ai-citation-emoji.user.js
// @downloadURL  https://raw.githubusercontent.com/thinkjunior/ai-citation-emoji/main/ai-citation-emoji.user.js
// @match        *://www.perplexity.ai/*
// @match        *://zhida.zhihu.com/*
// @match        *://chat.deepseek.com/*
// @match        *://longcat.chat/*
// @match        https://gemini.google.com/app/*
// @match        *://chatglm.cn/*
// @match        *://chatgpt.com/*
// @match        *://aistudio.xiaomimimo.com/*
// @match        *://claude.ai/*
// @match        *://*.claude.ai/*
// @match        https://chat.qwen.ai/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

    // --- Perplexity 配置 & 逻辑 ---
    const PERPLEXITY_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: '.citation .rounded-badge'
    };

    function processPerplexity(badge) {
        // 1. 防止重复处理
        if (badge.dataset.emojiFixed === "true") return;

        // --- A. 已经包含图标的情况 (如 YouTube, Twitter) ---
        // 特征: 内部存在 svg 元素
        const existingIcon = badge.querySelector('svg');
        if (existingIcon) {
            const children = Array.from(badge.children);
            let hasHiddenText = false;
            
            children.forEach(child => {
                // 如果是图标容器 (包含 svg)，去除右边距
                if (child.querySelector('svg') || child.tagName.toLowerCase() === 'svg') {
                    child.style.marginRight = '0';
                    child.classList.remove('mr-xs');
                }
                // 如果是文本 span (不含 svg)，且有内容，则隐藏
                else if (child.innerText.trim()) {
                    const text = child.innerText.trim();
                    
                    // 隐藏所有文本内容 (包括来源名称和 "+1" 计数)
                    child.style.display = 'none';
                    hasHiddenText = true;

                    // 如果不是纯数字计数，则将其作为 title 提示
                    if (!/^\+\d+$/.test(text)) {
                        if (!badge.getAttribute('title')) {
                            badge.setAttribute('title', text);
                        }
                    }
                }
            });

            if (hasHiddenText) {
                badge.dataset.emojiFixed = "true";
            }
            return;
        }

        // --- B. 纯文本来源 (如 163, 知乎, 网站名) ---
        const element = badge.querySelector('span[class*="max-w-[25ch]"]');
        if (!element) return;

        const originalText = element.innerText.trim();
        const REPLACEMENT_EMOJI = PERPLEXITY_CONFIG.REPLACEMENT_EMOJI;

        // 2. 基础过滤：排除空内容、已经是表情的内容、纯数字 (例外：163)
        if (originalText && originalText !== REPLACEMENT_EMOJI && (!/^\+?\d+$/.test(originalText) || originalText === '163')) {

            // --- A. 设置悬停提示 (Tooltip) ---
            // 尝试向上寻找 a 标签(如果有链接)或者外层的引用容器，把原标题设为 title
            const linkParent = badge.closest('a');
            const targetForTitle = linkParent || badge;

            if (targetForTitle && !targetForTitle.getAttribute('title')) {
                targetForTitle.setAttribute('title', originalText);
            }

            // --- B. 隐藏 "+1" / "+3" 计数 ---
            // 逻辑：找到共同的父级容器（那个灰色的圆角 badge），然后隐藏里面所有纯数字带加号的 span
            const siblings = badge.querySelectorAll('span');
            siblings.forEach(span => {
                // 只要文本也是以 + 开头接数字 (例如 "+1")，且不是我们要替换的主体，就隐藏
                if (span !== element && /^\+\d+$/.test(span.innerText.trim())) {
                    span.style.display = 'none';
                    // 同时也可能需要隐藏包裹它的父级 margin (修正间距)
                    if (span.parentElement && span.parentElement.classList.contains('ml-xs')) {
                        span.parentElement.style.display = 'none';
                    }
                }
            });

            // --- C. 替换为表情 ---
            element.textContent = REPLACEMENT_EMOJI;

            // --- D. 样式美化 ---
            element.style.fontStyle = "normal";
            element.style.opacity = "0.7"; // 稍微淡一点，不抢眼
            element.style.cursor = "pointer"; // 鼠标变手型

            // 标记已处理
            badge.dataset.emojiFixed = "true";
        }
    }

    // --- Perplexity 兜底：新版芯片（外层无 .citation .rounded-badge） ---
    // 结构：<span class="text-3xs rounded-md ... inline-flex"> <span class="... max-w-[25ch]">epaper.gmw</span>
    //        <span class="ml-1 ..."><span class="opacity-50">+1</span></span> </span>
    // 以来源名 span(max-w-[25ch]) 为锚点，取父级当 badge，复用原有 processPerplexity 分支B
    const PERPLEXITY_CHIP_CONFIG = {
        SELECTOR: 'span[class*="max-w-[25ch]"]'
    };

    function processPerplexityChip(nameSpan) {
        if (nameSpan.dataset.pplxChipFixed === "true") return;
        const badge = nameSpan.parentElement;
        if (!badge) { nameSpan.dataset.pplxChipFixed = "true"; return; }
        // 判定"这是来源芯片"：新版芯片父级带 rounded-md；或处于 citation 容器内；或含 +N 计数。
        // （三者皆无 = 正文里恰好用了 25ch 类的普通文本，不动它）
        const 是芯片 = badge.className.includes('rounded-md')
            || !!(nameSpan.closest && nameSpan.closest('[data-pplx-citation]'))
            || Array.from(badge.querySelectorAll('span')).some(s => /^\+\d+$/.test((s.textContent || '').trim()));
        if (!是芯片) { nameSpan.dataset.pplxChipFixed = "true"; return; }
        processPerplexity(badge);
        nameSpan.dataset.pplxChipFixed = "true";
    }

    // --- Perplexity 第三通道：正文数字引用角标 ---
    // 结构：<span class="citation inline"><span class="relative ... select-none">
    //        <span class="text-3xs rounded-md ... font-mono tabular-nums ..."><span class="inline-block ...">1034</span></span>
    //        </span></span>
    // 锚定 .citation 内含 tabular-nums 的芯片层：叶子文本为纯数字才表情化，序号转 title
    const PERPLEXITY_NUM_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: '.citation span[class*="tabular-nums"]'
    };

    function processPerplexityNumberCite(chip) {
        if (chip.dataset.pplxNumFixed === "true") return;

        const 叶子 = chip.querySelector('span') || chip;   // 数字挂在最内层 span
        const 原序号 = (叶子.textContent || '').trim();

        // 纯数字判定：非数字（站点名芯片等）不动，交给前两通道处理
        if (!/^\d+$/.test(原序号)) {
            chip.dataset.pplxNumFixed = "true";
            return;
        }

        const 提示载体 = chip.closest('a') || chip;
        if (!提示载体.getAttribute('title')) {
            提示载体.setAttribute('title', 原序号);
        }

        叶子.textContent = PERPLEXITY_NUM_CONFIG.REPLACEMENT_EMOJI;
        chip.style.fontStyle = "normal";
        chip.style.opacity = "0.7";
        chip.style.cursor = "pointer";

        chip.dataset.pplxNumFixed = "true";
    }

    // --- Zhihu Zhida 配置 & 逻辑 ---
    // 目标：隐藏 "维普" 等文字，只保留 SVG 图标
    // 结构：div[data-testid="Button:zhida_message_corner_mark_btn"] > svg + div[dir="auto"](text)
    const ZHIHU_CONFIG = {
        SELECTOR: '[data-testid="Button:zhida_message_corner_mark_btn"] div[dir="auto"]'
    };

    function processZhihu(element) {
        if (element.dataset.zhidaFixed === "true") return;

        // 直接隐藏文字元素
        element.style.display = 'none';
        
        // 标记已处理
        element.dataset.zhidaFixed = "true";
    }

    // --- DeepSeek 配置 & 逻辑 ---
    // 目标：将序号替换为链接表情
    // 结构：.ds-markdown-cite > span:last-child (序号)
    const DEEPSEEK_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: '.ds-markdown-cite span:last-child'
    };

    function processDeepSeek(element) {
        if (element.dataset.deepseekFixed === "true") return;

        const originalText = element.innerText.trim();
        const REPLACEMENT_EMOJI = DEEPSEEK_CONFIG.REPLACEMENT_EMOJI;

        // 基础过滤：排除空内容、已经是表情的内容
        if (originalText && originalText !== REPLACEMENT_EMOJI) {
            // 设置悬停提示 (Tooltip)
            const targetForTitle = element.closest('a') || element;
            if (targetForTitle && !targetForTitle.getAttribute('title')) {
                targetForTitle.setAttribute('title', originalText);
            }

            // 替换为表情
            element.textContent = REPLACEMENT_EMOJI;

            // 样式美化
            element.style.fontStyle = "normal";
            element.style.opacity = "0.7"; // 稍微淡一点，不抢眼
            element.style.cursor = "pointer"; // 鼠标变手型

            // 标记已处理
            element.dataset.deepseekFixed = "true";
        }
    }

    // --- Longcat 配置 & 逻辑 ---
    // 目标：将 citation-custom-annotation 序号替换为链接表情
    const LONGCAT_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: '.citation-custom-annotation'
    };

    function processLongcat(element) {
        if (element.dataset.longcatFixed === "true") return;

        const originalText = element.innerText.trim();
        const REPLACEMENT_EMOJI = LONGCAT_CONFIG.REPLACEMENT_EMOJI;

        if (originalText && originalText !== REPLACEMENT_EMOJI) {
            const targetForTitle = element.closest('a') || element;
            if (targetForTitle && !targetForTitle.getAttribute('title')) {
                targetForTitle.setAttribute('title', originalText);
            }

            element.textContent = REPLACEMENT_EMOJI;
            element.style.fontStyle = "normal";
            element.style.opacity = "0.7";
            element.style.cursor = "pointer";

            element.dataset.longcatFixed = "true";
        }
    }

    // --- Gemini 配置 & 逻辑 ---
    // 目标：将来源网站名替换为链接表情，隐藏 "+N" 计数
    // 结构：source-inline-chip > .source-inline-chip-container > button > .source-label-container > .source-title (来源名, 标签可能为 bdi 或 span) + span.source-count (+N)
    // v5.1: 新增"悬停来源卡片"通道——鼠标悬停 chip 时弹出的预览卡（inline-source-card）里，
    //      头部会显示来源域名/名称（span.path-text，如 "set.baidu.com"、"百度"），同样需表情化。
    //      该卡片是悬停时动态渲染的，靠 MutationObserver 兜住；文本节点前后有 Angular 注释锚点，
    //      直接改 textContent 会清掉锚点导致后续渲染错位，故只替换其中的文本节点。
    const GEMINI_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: 'source-inline-chip'
    };

    const GEMINI_CARD_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: 'inline-source-card span.path-text'
    };

    // 把 span.path-text 里的域名文本节点替换成 🔗，保留 Angular 注释锚点
    function processGeminiCard(pathText) {
        if (pathText.dataset.geminiCardFixed === "true") return;

        // 收集非空文本节点
        const textNodes = [];
        for (const node of pathText.childNodes) {
            if (node.nodeType === Node.TEXT_NODE && (node.nodeValue || "").trim()) {
                textNodes.push(node);
            }
        }
        if (!textNodes.length) return;   // 尚未渲染，留待下轮

        const originalText = textNodes.map(n => n.nodeValue.trim()).join(' ');
        const REPLACEMENT_EMOJI = GEMINI_CARD_CONFIG.REPLACEMENT_EMOJI;

        if (!originalText || originalText === REPLACEMENT_EMOJI) {
            pathText.dataset.geminiCardFixed = "true";
            return;
        }

        // 悬停提示：域名/来源名挂到最近的链接上，没有则挂自身
        const carrier = pathText.closest('a') || pathText;
        if (carrier && !carrier.getAttribute('title')) {
            carrier.setAttribute('title', originalText);
        }

        // 只把文本节点换成表情（保留注释锚点与前后空白）
        textNodes.forEach((node, i) => {
            const lead = node.nodeValue.match(/^\s*/)[0];
            const trail = node.nodeValue.match(/\s*$/)[0];
            node.nodeValue = i === 0
                ? lead + REPLACEMENT_EMOJI + trail
                : (lead || " ") + REPLACEMENT_EMOJI + (trail || " ");
        });

        pathText.style.fontStyle = "normal";
        pathText.style.opacity = "0.7";
        pathText.style.cursor = "pointer";

        pathText.dataset.geminiCardFixed = "true";
    }

    function processGemini(chipElement) {
        if (chipElement.dataset.geminiFixed === "true") return;

        const root = chipElement.shadowRoot || chipElement;
        const element = root.querySelector('.source-title');
        if (!element) {
            if (chipElement.shadowRoot && !chipElement.dataset.shadowObserved) {
                const shadowObs = new MutationObserver(() => runScanner());
                shadowObs.observe(chipElement.shadowRoot, { childList: true, subtree: true });
                chipElement.dataset.shadowObserved = "true";
            }
            return;
        }

        const originalText = element.innerText.trim();
        const REPLACEMENT_EMOJI = GEMINI_CONFIG.REPLACEMENT_EMOJI;

        if (originalText && originalText !== REPLACEMENT_EMOJI) {
            const countSpan = root.querySelector('span.source-count');
            if (countSpan) {
                countSpan.style.display = 'none';
            }

            const button = root.querySelector('button');
            const targetForTitle = button || element;
            if (targetForTitle && !targetForTitle.getAttribute('title')) {
                targetForTitle.setAttribute('title', originalText);
            }

            element.textContent = REPLACEMENT_EMOJI;

            element.style.fontStyle = "normal";
            element.style.opacity = "0.7";
            element.style.cursor = "pointer";

            chipElement.dataset.geminiFixed = "true";
        }
    }

    // --- ChatGLM 配置 & 逻辑 ---
    // 目标：将来源网站名替换为链接表情，隐藏计数
    // 结构：span.source-item > span.source-item-num > span.source-item-num-name (来源名) + span.source-item-num-count (计数)
    const CHATGLM_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: '.source-item-num-name'
    };

    function processChatGLM(element) {
        if (element.dataset.chatglmFixed === "true") return;

        const originalText = element.innerText.trim();
        const REPLACEMENT_EMOJI = CHATGLM_CONFIG.REPLACEMENT_EMOJI;

        if (originalText && originalText !== REPLACEMENT_EMOJI) {
            // 隐藏计数
            const countSpan = element.nextElementSibling;
            if (countSpan && countSpan.classList.contains('source-item-num-count')) {
                countSpan.style.display = 'none';
            }

            // 设置悬停提示
            const sourceItem = element.closest('.source-item') || element.closest('.source-item-num') || element;
            if (sourceItem && !sourceItem.getAttribute('title')) {
                sourceItem.setAttribute('title', originalText);
            }

            // 替换为表情
            element.textContent = REPLACEMENT_EMOJI;

            // 样式美化
            element.style.fontStyle = "normal";
            element.style.opacity = "0.7";
            element.style.cursor = "pointer";

            element.dataset.chatglmFixed = "true";
        }
    }

    // --- ChatGPT 配置 & 逻辑 ---
    // 目标：将来源网站名替换为链接表情，隐藏 "+N" 计数（保留站点 favicon）
    // 结构：[data-testid="webpage-citation-pill"] > a > ... > span.max-w-[15ch] (来源名) + span(+N)
    const CHATGPT_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: '[data-testid="webpage-citation-pill"]'
    };

    function processChatGPT(pillElement) {
        if (pillElement.dataset.chatgptFixed === "true") return;

        const REPLACEMENT_EMOJI = CHATGPT_CONFIG.REPLACEMENT_EMOJI;
        const link = pillElement.querySelector('a');
        let processed = false;

        // 处理所有来源名 span (class 含 max-w-[15ch]，包括轮播中不可见的)
        const nameSpans = pillElement.querySelectorAll('span[class*="max-w-[15ch]"]');
        nameSpans.forEach(nameSpan => {
            const originalText = nameSpan.innerText.trim();
            if (originalText && originalText !== REPLACEMENT_EMOJI) {
                // 设置 title (在 a 标签上，仅取首个来源名)
                if (link && !link.getAttribute('title')) {
                    link.setAttribute('title', originalText);
                }
                // 替换为表情
                nameSpan.textContent = REPLACEMENT_EMOJI;
                nameSpan.style.fontStyle = "normal";
                nameSpan.style.opacity = "0.7";
                nameSpan.style.cursor = "pointer";
                processed = true;
            }
        });

        // 隐藏 "+N" 计数 span
        const allSpans = pillElement.querySelectorAll('span');
        allSpans.forEach(span => {
            if (/^\+\d+$/.test(span.innerText.trim())) {
                span.style.display = 'none';
            }
        });

        if (processed) {
            pillElement.dataset.chatgptFixed = "true";
        }
    }

    // --- ChatGPT 兜底：新版来源芯片（外层已无 webpage-citation-pill testid） ---
    // 结构：<span class="relative ..."> <span class="flex min-w-0 ..."> <span Favicon-xxx><img></span>
    //        <span class="max-w-[15ch] ...">来源名</span> </span>
    //        <span class="... -me-1 ..." aria-hidden="true">+N</span> </span>
    // 以"来源名 span"为锚点，不依赖外层 testid；用 textContent（轮播未渲染时 innerText 为空会漏处理）
    const CHATGPT_CHIP_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: 'span[class*="max-w-[15ch]"]'
    };

    function processChatGPTChip(nameSpan) {
        if (nameSpan.dataset.chatgptChipFixed === "true") return;

        // 已由 pill 分支处理过的，跳过（避免重复设 title）
        const pill = nameSpan.closest('[data-testid="webpage-citation-pill"]');
        if (pill && pill.dataset.chatgptFixed === "true") {
            nameSpan.dataset.chatgptChipFixed = "true";
            return;
        }

        const originalText = (nameSpan.textContent || '').trim();
        if (!originalText || originalText === CHATGPT_CHIP_CONFIG.REPLACEMENT_EMOJI) return;

        // 芯片根：向上找同时包含 "+N" 兄弟节点的那层容器
        let 根 = nameSpan.parentElement;
        for (let i = 0; i < 4 && 根; i++) {
            const 有计数 = Array.from(根.children).some(s => /^\+\d+$/.test((s.textContent || '').trim()));
            if (有计数) break;
            根 = 根.parentElement;
        }

        // 悬停提示：优先挂在链接上
        const targetForTitle = nameSpan.closest('a') || 根 || nameSpan;
        if (targetForTitle && !targetForTitle.getAttribute('title')) {
            targetForTitle.setAttribute('title', originalText);
        }

        // 隐藏 "+N" 计数（在芯片根的直接子级里找）
        if (根) {
            Array.from(根.children).forEach(s => {
                if (s !== nameSpan && /^\+\d+$/.test((s.textContent || '').trim())) {
                    s.style.display = 'none';
                }
            });
        }

        // 替换为表情（保留 favicon）
        nameSpan.textContent = CHATGPT_CHIP_CONFIG.REPLACEMENT_EMOJI;
        nameSpan.style.fontStyle = "normal";
        nameSpan.style.opacity = "0.7";
        nameSpan.style.cursor = "pointer";

        nameSpan.dataset.chatgptChipFixed = "true";
    }

    // --- ChatGPT 第三通道：Badge/Pill 来源标签（favicon + 被截断的站名） ---
    // 结构：<div class="Badge-* Pill-*" data-d-component="badge" data-pill="" data-variant="soft">
    //        <span class="Favicon-*"><div data-d-component="favicon">
    //            <img src="https://www.google.com/s2/favicons?domain=..."></div></span>
    //        <span class="Label-*"><span class="TextBase-*" data-d-truncate="true"
    //            style="-webkit-line-clamp:1">深圳证券交易所</span></span></div>
    // 特征：类名是构建期哈希（Badge-/Pill-/TextBase-），无 testid、无 max-w-[15ch]，只能靠
    //      data-d-component="badge" + 内含 favicon 组件来锁定，避免误伤正文里的普通 badge。
    // 目标：只保留 favicon 图标，来源名换成 🔗 表情，原名写入 title 悬停提示。
    //      REPLACEMENT_EMOJI 置空字符串 = 彻底隐藏文字，只留 favicon 图标。
    const CHATGPT_BADGE_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: '[data-d-component="badge"]'
    };

    function processChatGPTBadge(badge) {
        // 必须是带 favicon 的徽标（favicon 组件 或 favicon 图片），否则视为普通 badge，不动
        const favicon = badge.querySelector('[data-d-component="favicon"]')
            || badge.querySelector('img[src*="favicon" i]');
        if (!favicon) return;

        // 收集文本元素（TextBase-* / data-d-component=text / 截断标记）
        const textEls = Array.from(badge.querySelectorAll(
            'span[class*="TextBase-"], [data-d-component="text"], [data-d-truncate="true"]'
        ));
        const 有字 = textEls.filter(el => (el.textContent || '').trim());
        if (!有字.length) return;   // 文字尚未渲染，留待下轮扫描

        const REPLACEMENT_EMOJI = CHATGPT_BADGE_CONFIG.REPLACEMENT_EMOJI;
        const 首 = 有字[0];

        // 已经是表情（处理过，或 React 已按上次状态渲染）→ 只补标记，不重复改 title
        if (首.textContent.trim() === REPLACEMENT_EMOJI) {
            首.dataset.chatgptBadgeFixed = "true";
            return;
        }

        // 悬停提示：完整来源名（多片段用空格连接，避免 DOM 原文直接粘连）
        const 原名 = 有字.map(el => el.textContent.trim()).join(' ');
        const 载体 = badge.closest('a') || badge;
        if (载体 && 原名 && !载体.getAttribute('title')) {
            载体.setAttribute('title', 原名);
        }

        if (REPLACEMENT_EMOJI) {
            首.textContent = REPLACEMENT_EMOJI;
            首.style.fontStyle = "normal";
            首.style.opacity = "0.7";
            首.style.cursor = "pointer";
        } else {
            首.style.display = "none";   // 配置为空：彻底隐藏文字，只留 favicon 图标
        }

        // 其余文本（如副标题、域名）一律隐藏
        有字.slice(1).forEach(el => { el.style.display = "none"; });

        首.dataset.chatgptBadgeFixed = "true";
    }

    // --- Xiaomi AIStudio 配置 & 逻辑 ---
    // 目标：将来源序号 (纯数字) 替换为链接表情
    // 结构：span[role="button"][tabindex="0"].h-4.w-4.rounded-full > 序号文本 (如 "12")
    const XIAOMI_AISTUDIO_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: 'span[role="button"][tabindex="0"].h-4.w-4.rounded-full'
    };

    function processXiaomiAIStudio(element) {
        const originalText = element.innerText.trim();
        const REPLACEMENT_EMOJI = XIAOMI_AISTUDIO_CONFIG.REPLACEMENT_EMOJI;

        // 仅处理纯数字序号
        if (!/^\d+$/.test(originalText)) return;

        // 如果已被标记且文本仍是表情，跳过（防止重复处理）
        if (element.dataset.xiaomiFixed === "true" && element.textContent === REPLACEMENT_EMOJI) return;

        // 设置悬停提示 (保留原序号)
        if (!element.getAttribute('title')) {
            element.setAttribute('title', originalText);
        }

        // 替换为表情
        element.textContent = REPLACEMENT_EMOJI;

        // 样式美化
        element.style.fontStyle = "normal";
        element.style.opacity = "0.7";
        element.style.cursor = "pointer";

        element.dataset.xiaomiFixed = "true";
    }

    // --- Claude 配置 & 逻辑 ---
    // 目标：将来源 pill 的站点名替换为链接表情，站名转 title 悬停提示；"+N" 计数一并隐藏
    // 结构：<a class="group/tag relative h-[18px] rounded-full inline-flex ..."><span class="... max-w-[180px] ...">
    //        <span class="text-nowrap text-text-300 ... flex min-w-0">
    //          <span class="break-all truncate">24topnews</span>
    //          <span class="relative shrink-0 whitespace-pre"> +4<span class="...hover箭头..."><svg/></span></span>
    //        </span></span></a>
    const CLAUDE_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: 'a[class*="group/tag"] span[class*="truncate"]'
    };

    function hideClaudeCount(nameSpan) {
        // "+N"（如 " +4"）在站名的同层兄弟 span（whitespace-pre）里，hover箭头嵌套其内，一并隐藏
        // 容错①：向上探两层父级（布局把计数挪到外层也能命中），跳过包含站名的节点
        // 容错②：计数尾部有 CDS 图标字体私用区字符（如 U+E015），trim 去不掉，正则须放行 [\s\uE000-\uF8FF]
        for (let wrap = nameSpan.parentElement, i = 0; wrap && i < 2; wrap = wrap.parentElement, i++) {
            Array.from(wrap.children).forEach(s => {
                if (s === nameSpan || s.contains(nameSpan)) return;
                if (/^\+\d+[\s\uE000-\uF8FF]*$/.test((s.textContent || '').trim())) {
                    s.style.display = 'none';
                }
            });
        }
    }

    function processClaude(nameSpan) {
        // v5.0: 已替换成 🔗 的存量节点也补一次计数隐藏（老版本处理过的 pill 不会再走下方逻辑）
        if (nameSpan.dataset.claudeFixed === "true") {
            if (nameSpan.textContent.trim() === CLAUDE_CONFIG.REPLACEMENT_EMOJI) {
                hideClaudeCount(nameSpan);
            }
            return;
        }

        // 判据：来源 pill 的 a 需同时具备 rounded-full 与 h-[18px]；否则视为正文链接，标记后不再复查
        const link = nameSpan.closest('a');
        const cls = (link && link.className) || '';
        if (!link || !cls.includes('rounded-full') || !cls.includes('h-[18px]')) {
            nameSpan.dataset.claudeFixed = "true";
            return;
        }

        const originalText = (nameSpan.textContent || '').trim();
        if (!originalText) return;                                  // pill 尚未渲染，留待下轮
        if (originalText === CLAUDE_CONFIG.REPLACEMENT_EMOJI) {     // React重建丢了dataset但文本已是🔗
            hideClaudeCount(nameSpan);                              // 计数节点是新建的，必须补隐藏
            nameSpan.dataset.claudeFixed = "true";
            return;
        }

        if (!link.getAttribute('title')) {
            link.setAttribute('title', originalText);
        }

        nameSpan.textContent = CLAUDE_CONFIG.REPLACEMENT_EMOJI;
        nameSpan.style.fontStyle = "normal";
        nameSpan.style.opacity = "0.7";
        nameSpan.style.cursor = "pointer";

        // v5.0: 隐藏 "+4" 这类计数
        hideClaudeCount(nameSpan);

        nameSpan.dataset.claudeFixed = "true";
    }

    // --- Claude 字体对比增强 ---
    // 回答正文与加粗同为 anthropic-serif（无中文字形），Windows 中文统一回退到微软雅黑常规字重，
    // 400/600 两档几乎看不出差别，读起来像满屏加粗。正文压到微软雅黑 Light(300)、加粗提到 Bold(700)，
    // 英文仍由 anthropic-serif 命中，不受影响。
    const CLAUDE_FONT_CSS = `
.standard-markdown,
.standard-markdown p,
.standard-markdown li,
.standard-markdown td,
.standard-markdown blockquote {
  font-family: anthropic-serif, "Anthropic Serif Fallback Georgia", Georgia, "Microsoft YaHei Light", "Microsoft YaHei", "Microsoft YaHei UI", sans-serif !important;
  font-weight: 300 !important;
  letter-spacing: 0.05em !important;
}
.standard-markdown strong,
.standard-markdown b {
  font-family: anthropic-serif, "Anthropic Serif Fallback Georgia", Georgia, "Microsoft YaHei", "Microsoft YaHei UI", sans-serif !important;
  font-weight: 700 !important;
  letter-spacing: 0.02em !important;
}
.standard-markdown h1, .standard-markdown h2, .standard-markdown h3,
.standard-markdown h4, .standard-markdown h5, .standard-markdown h6 {
  font-family: anthropic-serif, "Anthropic Serif Fallback Georgia", Georgia, "Microsoft YaHei", "Microsoft YaHei UI", sans-serif !important;
  font-weight: 700 !important;
  letter-spacing: 0.02em !important;
}
.standard-markdown pre,
.standard-markdown code {
  font-weight: 400 !important;
  letter-spacing: 0 !important;
}
`;

    function injectClaudeFontContrast() {
        if (document.getElementById('claude-font-contrast')) return;
        const style = document.createElement('style');
        style.id = 'claude-font-contrast';
        style.textContent = CLAUDE_FONT_CSS;
        (document.head || document.documentElement).appendChild(style);
    }

    // --- Qwen (chat.qwen.ai) 配置 & 逻辑 ---
    // 目标：把回答正文里的引用标记（显示来源域名）换成链接表情，域名转入 title 悬停提示
    // 结构：<span class="qwen-markdown-citation">
    //        <div class="qwen-chat-markdown-tokens ant-popover-open">
    //          <div class="qwen-chat-markdown-tokens-hostname">zhuanlan.zhihu.com</div>
    //        </div></span>
    // 注意：Qwen 每次渲染回答都会重建节点，故不能只靠 dataset 标记，需比对当前文本重新表情化
    // 选择器两条并列：真实页面由 React 构建 DOM，div 能留在 span 内（后代选择器命中）；
    // 若被 HTML 解析器拆散为平级结构，则由第二条兜住。该 class 为 qwen markdown 引用标记专用。
    const QWEN_CONFIG = {
        REPLACEMENT_EMOJI: "🔗",
        SELECTOR: '.qwen-markdown-citation [class*="qwen-chat-markdown-tokens-hostname"], ' +
                   '.qwen-chat-markdown-tokens-hostname'
    };

    function processQwen(hostnameEl) {
        const originalText = (hostnameEl.textContent || '').trim();
        if (!originalText || originalText === QWEN_CONFIG.REPLACEMENT_EMOJI) return;

        // 悬停提示：原域名（挂在最近的链接上，没有则挂在自身）
        const carrier = hostnameEl.closest('a') || hostnameEl;
        if (carrier && !carrier.getAttribute('title')) {
            carrier.setAttribute('title', originalText);
        }

        hostnameEl.textContent = QWEN_CONFIG.REPLACEMENT_EMOJI;
        hostnameEl.style.fontStyle = "normal";
        hostnameEl.style.opacity = "0.7";
        hostnameEl.style.cursor = "pointer";
        hostnameEl.dataset.qwenFixed = "true";
    }

    // --- 主调度 ---
    const hostname = window.location.hostname;
    let currentProcess = null;
    let currentSelector = null;

    if (hostname.includes('perplexity.ai')) {
        // 三条通道并存：旧版 .citation .rounded-badge、新版 rounded-md 芯片、正文数字角标
        currentSelector = PERPLEXITY_CONFIG.SELECTOR + ', ' + PERPLEXITY_CHIP_CONFIG.SELECTOR + ', ' + PERPLEXITY_NUM_CONFIG.SELECTOR;
        currentProcess = function (el) {
            if (el.matches && el.matches(PERPLEXITY_NUM_CONFIG.SELECTOR)) processPerplexityNumberCite(el);
            else if (el.matches && el.matches(PERPLEXITY_CONFIG.SELECTOR)) processPerplexity(el);
            else processPerplexityChip(el);
        };
    } else if (hostname.includes('zhida.zhihu.com')) {
        currentProcess = processZhihu;
        currentSelector = ZHIHU_CONFIG.SELECTOR;
    } else if (hostname.includes('chat.deepseek.com')) {
        currentProcess = processDeepSeek;
        currentSelector = DEEPSEEK_CONFIG.SELECTOR;
    } else if (hostname.includes('longcat.chat')) {
        currentProcess = processLongcat;
        currentSelector = LONGCAT_CONFIG.SELECTOR;
    } else if (hostname === 'gemini.google.com') {
        // 两条通道并存：正文/底部的来源芯片、悬停弹出的来源预览卡（显示域名）
        currentSelector = GEMINI_CONFIG.SELECTOR + ', ' + GEMINI_CARD_CONFIG.SELECTOR;
        currentProcess = function (el) {
            if (el.matches && el.matches(GEMINI_CARD_CONFIG.SELECTOR)) processGeminiCard(el);
            else processGemini(el);
        };
    } else if (hostname.includes('chatglm.cn')) {
        currentProcess = processChatGLM;
        currentSelector = CHATGLM_CONFIG.SELECTOR;
    } else if (hostname.includes('chatgpt.com')) {
        // 三条通道并存：旧版 pill（有 testid）、新版芯片（只有 max-w-[15ch] 名 span）、
        // Badge/Pill 来源标签（favicon + 被截断的站名）
        currentSelector = CHATGPT_CONFIG.SELECTOR + ', ' + CHATGPT_CHIP_CONFIG.SELECTOR
            + ', ' + CHATGPT_BADGE_CONFIG.SELECTOR;
        currentProcess = function (el) {
            if (el.matches && el.matches(CHATGPT_CONFIG.SELECTOR)) processChatGPT(el);
            else if (el.matches && el.matches(CHATGPT_BADGE_CONFIG.SELECTOR)) processChatGPTBadge(el);
            else processChatGPTChip(el);
        };
    } else if (hostname.includes('aistudio.xiaomimimo.com')) {
        currentProcess = processXiaomiAIStudio;
        currentSelector = XIAOMI_AISTUDIO_CONFIG.SELECTOR;
    } else if (hostname.includes('claude.ai')) {
        currentProcess = processClaude;
        currentSelector = CLAUDE_CONFIG.SELECTOR;
        injectClaudeFontContrast();
    } else if (hostname.includes('chat.qwen.ai')) {
        currentProcess = processQwen;
        currentSelector = QWEN_CONFIG.SELECTOR;
    }

    // 如果没有匹配的站点，直接退出
    if (!currentProcess) return;

    // 扫描执行器
    function runScanner() {
        const nodes = document.querySelectorAll(currentSelector);
        nodes.forEach(currentProcess);
    }

    // 监听 DOM 变化
    const observer = new MutationObserver((mutations) => {
        runScanner();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // 定时器兜底 (应对某些延迟加载)
    setInterval(runScanner, 1000);

    // 立即运行
    runScanner();

    console.log('来源标签优化已加载: ' + hostname);
})();
