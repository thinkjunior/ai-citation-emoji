// 零依赖测试：用最小 DOM 桩复刻用户提供的 ChatGPT 新版来源芯片结构，
// 加载《来源标签表情化.user.js》本体执行，验证「来源名→🔗」且「+2 被隐藏」。
// 运行：node 来源标签表情化.测试.mjs
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const 脚本 = path.join(path.dirname(url.fileURLToPath(import.meta.url)), '..', 'ai-citation-emoji.user.js');
const 源 = fs.readFileSync(脚本, 'utf8').replace(/^\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==/, '');

class El {
    constructor(tag, opts = {}) {
        this.tagName = tag.toUpperCase();
        this.classes = opts.cls || [];
        this.attrs = Object.assign({}, opts.attrs);
        this.children = [];
        this.parentElement = null;
        this._text = opts.text || '';
        this.style = {};
        this.dataset = {};
    }
    add(...子) { 子.forEach(c => { c.parentElement = this; this.children.push(c); }); return this; }
    get classList() {
        const self = this;
        return {
            contains: c => self.classes.includes(c),
            add: c => { if (!self.classes.includes(c)) self.classes.push(c); },
            remove: c => { self.classes = self.classes.filter(x => x !== c); },
        };
    }
    get className() { return this.classes.join(' '); }
    set className(v) { this.classes = String(v).split(/\s+/).filter(Boolean); }
    get textContent() {
        return this._text + this.children.map(c => c.textContent).join('');
    }
    set textContent(v) { this._text = v; this.children.forEach(c => c.parentElement = null); this.children = []; }
    get innerText() { return this.textContent; }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    get matches() { const self = this; return sel => test(sel, self); }
    closest(sel) { let n = this; while (n) { if (test(sel, n)) return n; n = n.parentElement; } return null; }
    querySelectorAll(sel) { const 出 = []; walk(this, n => { if (n !== this && test(sel, n)) 出.push(n); }); return 出; }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    contains(other) { let n = other; while (n) { if (n === this) return true; n = n.parentElement; } return false; }
}
function walk(n, f) { f(n); n.children.forEach(c => walk(c, f)); }
function 单(sel, n) {
    if (!(n instanceof El)) return false;
    sel = sel.trim();
    let m;
    if ((m = /^\[data-testid="([^"]+)"\]$/.exec(sel))) return n.attrs['data-testid'] === m[1];
    if ((m = /^span\[class\*="([^"]+)"\]$/.exec(sel))) return n.tagName === 'SPAN' && n.classes.join(' ').includes(m[1]);
    if ((m = /^([a-z]*)\[class\*="([^"]+)"\]$/i.exec(sel)))
        return (!m[1] || n.tagName === m[1].toUpperCase()) && n.classes.join(' ').includes(m[2]);
    if ((m = /^\[([a-z-]+)\]$/i.exec(sel))) return m[1] in n.attrs;   // 裸属性存在，如 [data-pplx-citation]
    if ((m = /^span\[(.+)\]$/i.exec(sel))) return n.tagName === 'SPAN';
    if (sel.startsWith('.')) return n.classes.includes(sel.slice(1));
    if (/^[a-z]+$/i.test(sel)) return n.tagName === sel.toUpperCase();
    return false;
}
function test(sel, n) {
    if (!(n instanceof El)) return false;
    if (sel.includes(',')) return sel.split(',').map(s => s.trim()).some(s => test(s, n));
    sel = sel.trim();
    const 段 = sel.split(/\s+/);                                          // 后代组合器
    if (段.length > 1) {
        if (!单(段[段.length - 1], n)) return false;
        let p = n.parentElement, i = 段.length - 2;
        while (p && i >= 0) { if (单(段[i], p)) i--; p = p.parentElement; }
        return i < 0;
    }
    return 单(sel, n);
}

function 跑(站点, body) {
    const document = {
        body,
        querySelectorAll: sel => body.querySelectorAll(sel),
        // claude 分支先查 #claude-font-contrast，返回真值即跳过字体样式注入
        getElementById: () => ({}),
    };
    const window = { location: { hostname: 站点 } };
    new Function('window', 'document', 'MutationObserver', 'setInterval', 源)(
        window, document, class { observe() {} }, () => 0);
}
let 败 = 0;
const 断 = (条, 说) => { if (!条) { 败++; console.error('❌ 失败：' + 说); } else console.log('✅ ' + 说); };

// ========== 场景一：ChatGPT ==========
{
    const 名span = new El('span', { cls: ['max-w-[15ch]', 'min-w-0', 'grow', 'truncate'], text: '香港历史法在线' });
    const 图标 = new El('span', { cls: ['Favicon-xZwQNw', 'shrink-0'] }).add(new El('img'));
    const 内flex = new El('span', { cls: ['flex', 'min-w-0', 'flex-1'] }).add(图标, 名span);
    const 计数 = new El('span', { cls: ['text-inherit', '-me-1', 'flex'], attrs: { 'aria-hidden': 'true' }, text: '+2' });
    const 芯片根 = new El('span', { cls: ['relative', 'flex', 'h-full'] }).add(内flex, 计数);

    const 旧名 = new El('span', { cls: ['max-w-[15ch]'], text: '百度' });
    const 旧计数 = new El('span', { text: '+3' });
    const 旧链接 = new El('a').add(旧名, 旧计数);
    const 旧pill = new El('span', { cls: ['rounded-badge'], attrs: { 'data-testid': 'webpage-citation-pill' } }).add(旧链接);

    跑('chatgpt.com', new El('body').add(芯片根, 旧pill));

    断(名span.textContent === '🔗', `【GPT】来源名替换为 🔗（实际 "${名span.textContent}"）`);
    断(计数.style.display === 'none', `【GPT】"+2" 已隐藏（display=${计数.style.display}）`);
    断(图标.children.length === 1, '【GPT】favicon 未被误删');
    断(芯片根.getAttribute('title') === '香港历史法在线', '【GPT】原标题保留为 title');
    断(!芯片根.textContent.includes('香港历史法在线'), '【GPT】芯片内已无"香港历史法在线"');
    断(旧名.textContent === '🔗', '【GPT·回归】旧版 pill 来源名仍替换');
    断(旧计数.style.display === 'none', '【GPT·回归】旧版 pill "+3" 仍隐藏');
    断(旧pill.dataset.chatgptFixed === 'true', '【GPT·回归】旧版走原 processChatGPT 分支');
}

// ========== 场景二：Perplexity ==========
{
    // 用户新贴的 rounded-md 芯片
    const p名 = new El('span', { cls: ['inline-block', 'relative', 'max-w-[25ch]', 'overflow-hidden'], text: 'epaper.gmw' });
    const p内 = new El('span', { cls: ['opacity-50'], text: '+1' });
    const p包 = new El('span', { cls: ['inline-block', 'ml-1', 'mr-px'] }).add(p内);
    const p芯片 = new El('span', {
        cls: ['text-3xs', 'rounded-md', 'group', 'inline-flex', 'items-center', 'cursor-pointer']
    }).add(p名, p包);

    // 旧版 .citation .rounded-badge（回归）
    const c名 = new El('span', { cls: ['max-w-[25ch]'], text: '163' });
    const c计数 = new El('span', { text: '+2' });
    const cbadge = new El('span', { cls: ['rounded-badge'] }).add(c名, c计数);
    const c容器 = new El('div', { cls: ['citation'] }).add(cbadge);

    // 干扰项：正文里一个 25ch 文本，但无 +N，不该被动
    const 正文 = new El('span', { cls: ['max-w-[25ch]'], text: '普通正文片段' });

    跑('www.perplexity.ai', new El('body').add(p芯片, c容器, 正文));

    断(p名.textContent === '🔗', `【PPLX】新版芯片来源名替换为 🔗（实际 "${p名.textContent}"）`);
    断(p内.style.display === 'none', `【PPLX】"+1" 已隐藏（display=${p内.style.display}）`);
    断(p芯片.getAttribute('title') === 'epaper.gmw', '【PPLX】原标题保留为 title');
    断(!p芯片.textContent.includes('epaper.gmw'), '【PPLX】芯片内已无 "epaper.gmw"');
    断(c名.textContent === '🔗', '【PPLX·回归】旧版 .citation .rounded-badge 仍替换');
    断(c计数.style.display === 'none', '【PPLX·回归】旧版 "+2" 仍隐藏');
    断(正文.textContent === '普通正文片段', '【PPLX】无 +N 的正文 25ch 文本未被误改');
}

// ========== 场景三：Perplexity 无 +N 的两种新样本 ==========
{
    const 芯片类 = ['text-3xs', 'rounded-md', 'group', 'min-w-4', 'max-w-full', 'inline-flex', 'items-center'];

    // A. 单来源、无 +N、无图标（modernchina）
    const 名A = new El('span', { cls: ['inline-block', 'relative', 'max-w-[25ch]', 'overflow-hidden'], text: 'modernchina' });
    const 芯片A = new El('span', { cls: 芯片类 }).add(名A);
    const 链A = new El('a', { attrs: { href: 'https://modernchina.org/article/2868.html' } }).add(
        new El('span', { cls: ['relative', 'whitespace-nowrap'] }).add(芯片A));
    const citationA = new El('span', {
        cls: ['citation', 'inline'],
        attrs: { 'data-pplx-citation': '', 'data-pplx-citation-url': 'https://modernchina.org/article/2868.html' }
    }).add(new El('span', { cls: ['inline-flex'], attrs: { 'aria-label': '尚小明：“宋教仁案”研究的方法问题 - 近代中國網' } }).add(
        new El('span', { cls: ['citation', 'inline'] }).add(链A)));

    // B. 无 +N、但含"可信域名"盾牌 svg（zqb.cyol）
    const 盾牌 = new El('span', { cls: ['inline-flex', 'shrink-0', 'items-center'], attrs: { 'data-testid': 'trusted-citation-check' } }).add(
        new El('svg', { cls: ['inline-flex', 'fill-current'] }));
    const 盾牌包 = new El('span', { cls: ['inline-flex', 'shrink-0', 'items-center', 'mr-1'] }).add(盾牌);
    const 名B = new El('span', { cls: ['inline-block', 'relative', 'max-w-[25ch]', 'overflow-hidden'], text: 'zqb.cyol' });
    const 芯片B = new El('span', { cls: 芯片类 }).add(盾牌包, 名B);
    const 链B = new El('a', { attrs: { href: 'https://zqb.cyol.com/html/2018-07/03/nw.D110000zgqnb_20180703_1-04.htm' } }).add(
        new El('span', { cls: ['relative', 'whitespace-nowrap'] }).add(芯片B));
    const citationB = new El('span', {
        cls: ['citation', 'inline'],
        attrs: { 'data-pplx-citation': '', 'data-pplx-citation-url': 'https://zqb.cyol.com/x.htm' }
    }).add(new El('span', { cls: ['inline-flex'], attrs: { 'aria-label': '旁听“宋案重审” - 中国青年报' } }).add(
        new El('span', { cls: ['citation', 'inline'] }).add(链B)));

    跑('www.perplexity.ai', new El('body').add(citationA, citationB));

    断(名A.textContent === '🔗', `【PPLX-A 无+N】来源名替换为 🔗（实际 "${名A.textContent}"）`);
    断(链A.getAttribute('title') === 'modernchina', '【PPLX-A 无+N】原标题保留为 a 的 title');
    断(盾牌.children.length === 1, '【PPLX-B 盾牌svg】可信域名图标未被删');
    断(名B.style.display === 'none' || 名B.textContent === '🔗',
        `【PPLX-B 盾牌svg】站名已处理（display=${名B.style.display}, text="${名B.textContent}"）`);
    断(芯片B.getAttribute('title') === 'zqb.cyol', '【PPLX-B 盾牌svg】原标题保留为 title');
}
// ========== 场景四：Claude ==========
{
    // 复刻用户贴出的 claude.ai 来源 pill（两个来源并排 + 中间的间距 span）
    function claudePill(站名, 链接) {
        const 名span = new El('span', {
            cls: ['text-nowrap', 'text-text-300', 'break-all', 'truncate', 'font-normal', 'group-hover/tag:text-text-200'],
            text: 站名
        });
        const 芯片 = new El('span', {
            cls: ['relative', 'transition-colors', 'h-full', 'max-w-[180px]', 'overflow-hidden', 'px-1.5',
                  'inline-flex', 'items-center', 'font-small', 'rounded-full', 'border-0.5', 'border-border-300',
                  'bg-bg-200', 'group-hover/tag:bg-accent-900']
        }).add(名span);
        const 箭头 = new El('svg', { cls: ['transition-[opacity,scale,transform]'] });
        const 箭头包 = new El('span', {
            cls: ['transition-opacity', 'opacity-[0%]', 'group-hover/tag:opacity-[100%]', 'h-[17px]', 'absolute',
                  'right-[0.5px]', 'rounded-r-full', 'flex', 'items-center', 'px-1.5']
        }).add(箭头);
        const a = new El('a', {
            cls: ['group/tag', 'relative', 'h-[18px]', 'rounded-full', 'inline-flex', 'items-center',
                  'overflow-hidden', '-translate-y-px', 'cursor-pointer'],
            attrs: { href: 链接, target: '_blank', rel: 'noopener noreferrer' }
        }).add(芯片, 箭头包);
        return { a, 名span, 箭头, 箭头包 };
    }

    const 一 = claudePill('24topnews', 'https://24topnews.com/en/news/company/google-to-restrict-free-gemini-access');
    const 二 = claudePill('androidheadlines', 'https://www.androidheadlines.com/2026/10/google-cuts-gemini-ai-model-access.html');
    const 容器 = new El('span', { attrs: { 'data-not-prose': '' } }).add(
        new El('span', { cls: ['inline-flex'] }).add(一.a),
        new El('span', { cls: ['inline-flex', 'w-1'] }),
        new El('span', { cls: ['inline-flex'] }).add(二.a));

    // 干扰项：同样带 group/tag 与 truncate，但 a 缺 rounded-full/h-[18px] —— 不是来源 pill
    const 干扰名 = new El('span', { cls: ['truncate'], text: '某个附件文件名' });
    const 干扰a = new El('a', { cls: ['group/tag', 'flex'], attrs: { href: '#' } }).add(干扰名);

    跑('claude.ai', new El('body').add(容器, 干扰a));

    断(一.名span.textContent === '🔗', `【Claude】首个来源名替换为 🔗（实际 "${一.名span.textContent}"）`);
    断(二.名span.textContent === '🔗', `【Claude】次个来源名替换为 🔗（实际 "${二.名span.textContent}"）`);
    断(一.a.getAttribute('title') === '24topnews', '【Claude】站名保留为 a 的 title');
    断(二.a.getAttribute('title') === 'androidheadlines', '【Claude】第二个站名保留为 title');
    断(一.箭头.parentElement === 一.箭头包 && 一.箭头包.children.length === 1, '【Claude】悬停外链箭头未被删');
    断(一.a.textContent === '🔗', `【Claude】pill 内已无 "24topnews"（实际 "${一.a.textContent}"）`);
    断(干扰名.textContent === '某个附件文件名', `【Claude】非来源 pill 的 truncate 文本未被误改（实际 "${干扰名.textContent}"）`);
    断(干扰名.dataset.claudeFixed === 'true', '【Claude】非来源 pill 已标记，避免每轮复查');

    // 幂等：再跑一遍，title 不得被 🔗 覆盖
    跑('claude.ai', new El('body').add(容器, 干扰a));
    断(一.a.getAttribute('title') === '24topnews', '【Claude·幂等】复跑后 title 仍是原站名');
    断(一.名span.textContent === '🔗', '【Claude·幂等】复跑后仍为 🔗');
}

console.log(败 ? `\n${败} 项失败` : '\n全部通过');
process.exitCode = 败 ? 1 : 0;
