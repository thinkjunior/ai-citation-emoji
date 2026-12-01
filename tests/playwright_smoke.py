# -*- coding: utf-8 -*-
"""自检：来源标签表情化.user.js —— ChatGPT Badge 通道 + Qwen 引用链接通道。

用真实 Chromium 加载示例 DOM 并注入用户脚本（把 hostname 固定为对应站点），
断言：
  ChatGPT 站点
    1. 只显示 favicon 的来源标签（Badge/Pill）→ 站名换成 🔗，favicon 保留，原名进 title
    2. 带副标题的标签 → 主标题换 🔗，副标题隐藏
    3. 无 favicon 的普通 badge → 不被误伤
    4. 带 favicon 但不是 badge 的普通 div → 不被误伤
    5. 旧版 webpage-citation-pill 通道 → 仍然正常（回归）
  Qwen 站点
    6. .qwen-markdown-citation 内的域名 → 换成 🔗，域名进 title
    7. 多个引用同时生效
    8. React 重渲染把域名写回后 → 自动重新表情化
    9. 正文里的普通域名文本 → 不被误伤
   10. Qwen 站点上的 ChatGPT badge → 不被误伤（站点分发隔离）

运行：python 自检来源标签表情化.py
"""
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent.parent
JS_PATH = HERE / "ai-citation-emoji.user.js"

CHATGPT_HTML = """
<!doctype html><html><head><meta charset="utf-8"></head><body>

<!-- 1. 用户提供的真实结构：favicon + 被截断的站名 -->
<div id="badge1" class="Badge-_iijmO Pill-yeX30z" data-color="secondary" data-size="sm"
     data-pill="" data-variant="soft" data-d-component="badge" data-d-hoverable=""
     style="background: var(--gray-75);">
  <span class="Favicon-o5UEVT"><div class="Box-qIMv6G FaviconBox-a4uDs_" data-d-component="favicon"
       role="presentation" style="flex-shrink:0;height:12px;width:12px;">
    <img class="Image-LDLXtM Image-Tq_How" draggable="false"
         src="https://www.google.com/s2/favicons?domain=https://disc.static.szse.cn&amp;sz=32" data-loaded="">
  </div></span>
  <span class="Label-DKjNJb"><span class="TextBase-hXhSqg Text-lIMP0_" data-d-text-flow=""
        data-d-component="text" data-d-size="3xs" data-d-inline="" data-d-truncate="true"
        data-d-clamp-lines="true" style="color: var(--color-text-secondary); -webkit-line-clamp: 1;">深圳证券交易所</span></span>
</div>

<!-- 2. 带副标题的来源标签 -->
<div id="badge2" class="Badge-x Pill-y" data-d-component="badge" data-pill="" data-variant="soft">
  <span class="Favicon-z"><div data-d-component="favicon"><img
       src="https://www.google.com/s2/favicons?domain=https://zhuanlan.zhihu.com&amp;sz=32"></div></span>
  <span class="Label-q"><span class="TextBase-a" data-d-component="text" data-d-truncate="true">知乎专栏</span><span class="TextBase-b" data-d-component="text">zhuanlan.zhihu.com</span></span>
</div>

<!-- 3. 无 favicon 的普通 badge（不能被误伤） -->
<div id="badge3" class="Badge-x Pill-y" data-d-component="badge" data-pill="">
  <span class="Favicon-z"><svg width="12" height="12" viewBox="0 0 12 12"><rect width="12" height="12" fill="#ccc"></rect></svg></span>
  <span class="Label-q"><span class="TextBase-a" data-d-component="text" data-d-truncate="true">普通徽标</span></span>
</div>

<!-- 4. 带 favicon 但不是 badge 的普通 div（不能被误伤） -->
<div id="plain"><div data-d-component="favicon"><img
     src="https://www.google.com/s2/favicons?domain=https://example.com&amp;sz=32"></div>
  <span class="TextBase-a" data-d-component="text">不该动</span></div>

<!-- 5. 旧版来源 pill（回归检查） -->
<div id="pill" data-testid="webpage-citation-pill"><a href="#"><span class="max-w-[15ch] truncate">示例网页</span><span>+3</span></a></div>

</body></html>
"""

QWEN_HTML = """
<!doctype html><html><head><meta charset="utf-8"></head><body>

<!-- 9. 正文里的普通域名文本（不在引用标记内，不能被误伤） -->
<p id="normal">参考 www.example.com 这个站点</p>

<!-- 10. Qwen 页面上的 ChatGPT badge（站点分发隔离，不能被误伤） -->
<div id="gptbadge" class="Badge-_iijmO Pill-yeX30z" data-d-component="badge" data-pill="">
  <span class="Favicon-o5UEVT"><div data-d-component="favicon"><img src="x.png"></div></span>
  <span class="Label-DKjNJb"><span class="TextBase-hXhSqg" data-d-component="text">别的平台标签</span></span>
</div>

</body></html>
"""

# 真实页面里引用标记由 React 用 DOM API 构建（span 内直接放 div），
# 用 HTML 字符串写会被解析器拆散（span 是 phrasing content，容不下 div），
# 因此这里用 createElement 还原真实结构。
QWEN_BUILD_JS = """
(function () {
  function mkCitation(host, attrs) {
    const span = document.createElement('span');
    span.className = 'qwen-markdown-citation';
    const tok = document.createElement('div');
    tok.className = 'qwen-chat-markdown-tokens ant-popover-open';
    tok.setAttribute('aria-describedby', '_r_4r_');
    const name = document.createElement('div');
    name.className = 'qwen-chat-markdown-tokens-hostname ';
    name.setAttribute('data-spm-anchor-id', attrs.spm);
    name.textContent = host;
    tok.appendChild(name);
    span.appendChild(tok);
    return span;
  }
  const p1 = document.createElement('p');
  p1.appendChild(document.createTextNode('看这个来源'));
  p1.appendChild(mkCitation('zhuanlan.zhihu.com', 'a2ty_o01.29997173.0.i17.3605c9214msi6F'));
  p1.appendChild(document.createTextNode('很有用。'));
  document.body.appendChild(p1);

  const p2 = document.createElement('p');
  p2.appendChild(document.createTextNode('另一个'));
  p2.appendChild(mkCitation('www.deepseek.com', 'b2ty_o01.29997173.0.i18.3605c9214msi6F'));
  document.body.appendChild(p2);
})();
"""


def load_js(hostname: str) -> str:
    js = JS_PATH.read_text(encoding="utf-8")
    marker = "const hostname = window.location.hostname;"
    assert marker in js, "未找到 hostname 赋值行，脚本结构可能已变，需同步更新本自检"
    return js.replace(marker, f"const hostname = '{hostname}';")


def main() -> int:
    fails = []

    def check(name, got, want):
        if got != want:
            fails.append(f"{name}: 期望 {want!r}，实际 {got!r}")

    with sync_playwright() as p:
        # 用完整版 Chromium（headless shell 未安装时 channel="chromium" 才可用）
        browser = p.chromium.launch(channel="chromium")
        page = browser.new_page()

        # ---------- ChatGPT 场景 ----------
        page.set_content(CHATGPT_HTML, wait_until="load")
        page.add_script_tag(content=load_js("chatgpt.com"))
        page.wait_for_timeout(300)

        def text(sel):
            return page.eval_on_selector(sel, "e => e.textContent.trim()")

        def style(sel, prop):
            return page.eval_on_selector(sel, f"(e, p) => getComputedStyle(e)[p]", prop)

        def title(sel):
            return page.eval_on_selector(sel, "e => e.getAttribute('title') || ''")

        check("badge1 文字", text("#badge1 .TextBase-hXhSqg"), "🔗")
        check("badge1 favicon 保留", page.eval_on_selector(
            "#badge1 img", "e => e.getAttribute('src')").split("?")[0],
            "https://www.google.com/s2/favicons")
        check("badge1 title", title("#badge1"), "深圳证券交易所")
        check("badge2 主文本", text("#badge2 .TextBase-a"), "🔗")
        check("badge2 副标题隐藏", style("#badge2 .TextBase-b", "display"), "none")
        check("badge2 title", title("#badge2"), "知乎专栏 zhuanlan.zhihu.com")
        check("badge3 文字保持", text("#badge3 .TextBase-a"), "普通徽标")
        check("普通 div 文字保持", text("#plain .TextBase-a"), "不该动")
        check("旧 pill 文字", text("#pill .max-w-\\[15ch\\]"), "🔗")
        check("旧 pill 计数隐藏", style("#pill span:last-child", "display"), "none")

        # ---------- Qwen 场景 ----------
        page.set_content(QWEN_HTML, wait_until="load")
        page.add_script_tag(content=QWEN_BUILD_JS)
        page.add_script_tag(content=load_js("chat.qwen.ai"))
        page.wait_for_timeout(300)

        cite = ".qwen-markdown-citation [class*='qwen-chat-markdown-tokens-hostname']"
        check("引用域名 -> 🔗", text(f"{cite} >> nth=0"), "🔗")
        check("引用 title 保留域名", title(f"{cite} >> nth=0"), "zhuanlan.zhihu.com")
        check("第二个引用 -> 🔗", text(f"{cite} >> nth=1"), "🔗")
        check("第二个引用 title", title(f"{cite} >> nth=1"), "www.deepseek.com")
        check("正文普通域名保持", text("#normal"), "参考 www.example.com 这个站点")
        check("跨站点 badge 不被误伤", text("#gptbadge .TextBase-hXhSqg"), "别的平台标签")

        # 8. React 重渲染：把域名写回，应自动重新表情化
        page.eval_on_selector(
            f"{cite} >> nth=0",
            "e => { e.textContent = 'zhuanlan.zhihu.com'; }")
        page.wait_for_timeout(400)
        check("重渲染后自动重新表情化", text(f"{cite} >> nth=0"), "🔗")

        browser.close()

    if fails:
        print("自检未通过：")
        for f in fails:
            print("  ✗", f)
        return 1
    print("自检通过：15 项断言全部成立"
          "（ChatGPT Badge 通道回归 + Qwen 引用通道 + 重渲染自愈 + 跨站点隔离）")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
