"""Build the UFLO iPad exhibition app (home-screen web app) into ../ipad/.

Input: ../../proto/work.html (the prototype HTML; same as the claude.ai artifact).
Media, fonts and the card page are already in ../ipad/ (copied from the artifact).
Usage: python3 build.py
"""
import hashlib, json, os, pathlib, re

import sys

# 12/07 自动统计：Apps Script 网页应用网址（部署后填入；空着就只在本机记录）
LOG = ''

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / 'ipad'
SRC = pathlib.Path('/home/claude/proto/work.html')


# ---- 12/07 自动统计（Dorian「我想要的是自动化的统计」「很多人没有到最后一步……怎么算」）----
FUNNEL_JS = """
/* 12/07 自动统计（Dorian「我想要的是自动化的统计」「很多人没有到最后一步……怎么算」）：
   每一轮一个 sid；记录走到的每一页（step 1–8）、卡片阶段（card 2＝写了名字、3＝出现 QR，带卡片编号），
   自动初始化重新载入前记 end（最深到第几页）。和原有 start/complete 走同一条上传队列（uflo-q），表那边按 id 去重。不发名字。 */
window.UFLO_FUN = (function () {
  let sid = '', maxI = -1;
  const ev = (event, x) => { if (!sid) return; const k = KST();
    const e = Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), time: `${stDay()} ${p2(k.h)}:${p2(k.mi)}:${p2(k.s)}`,
      date: stDay(), event, phase: stCurPh, sid, lang: typeof LANG !== 'undefined' ? LANG : '' }, x || {});
    const L = stArr('uflo-log'); L.push(e); stSet('uflo-log', L); const Q = stArr('uflo-q'); Q.push(e); stSet('uflo-q', Q); stSync(); };
  setInterval(() => { if (!sid) return; const sc = document.getElementById('scroller'); if (!sc) return; const i = Math.round(sc.scrollTop / 1032);
    if (i > maxI) { for (let n = maxI + 1; n <= i; n++) ev('step', { step: n + 1 }); maxI = i; } }, 500);
  return {
    start() { sid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); maxI = 0; ev('step', { step: 1 }); },
    end() { if (sid) ev('end', { step: maxI + 1 }); sid = ''; },
    card(n, tok) { ev('card', { step: n, card: tok ? String(tok).substr(18, 4) : '' }); } };
})();"""

CARD_JS = """<script data-uflo="funnel">
/* 12/07 自动统计：手机打开卡片页时记一次 scan（卡片编号、卡片日期、语言；不发名字）。同一部手机同一张卡只记一次。 */
window.UFLO_SCAN = function (D, EN) { try {
  const U = document.documentElement.dataset.log; if (!U || !D || document.body.classList.contains('nodata')) return;
  const key = 'uflo-scan-' + location.hash; if (localStorage.getItem(key)) return; localStorage.setItem(key, '1');
  const d = new Date(Date.now() + 9 * 3600e3), p = n => String(n).padStart(2, '0'), day = `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
  const W = { '2026-12-07': [10, 20], '2026-12-08': [10, 20], '2026-12-09': [10, 20], '2026-12-10': [10, 20], '2026-12-11': [10, 20], '2026-12-12': [10, 18] }[day];
  const h = d.getUTCHours(), ph = W && h >= W[0] && h < W[1] ? 'expo' : 'test';
  const e = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), time: `${day} ${p(h)}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`, date: day, phase: ph, event: 'scan', card: D.no, cardDate: D.dt, lang: EN ? 'en' : 'ko' };
  fetch(U, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ device: 'card', events: [e] }) }).catch(() => {});
} catch (e) {} };
</script>
</body>"""

def add_log_attr(h):
    h = re.sub(r' data-log="[^"]*"', '', h, count=1)
    return re.sub(r'<html lang="ko"', f'<html lang="ko" data-log="{LOG}"', h, count=1)

def funnel(h):
    h = add_log_attr(h)
    a = "const LOG_URL = new URLSearchParams(location.search).get('log') || '';"
    if a in h:
        h = h.replace(a, "const LOG_URL = new URLSearchParams(location.search).get('log') || document.documentElement.dataset.log || '';")
    if 'UFLO_FUN' not in h:
        def r(x, y):
            nonlocal h
            assert h.count(x) == 1, (x[:50], h.count(x))
            h = h.replace(x, y)
        r("setInterval(stSync, 30000); addEventListener('online', stSync); setTimeout(stSync, 3000);",
          "setInterval(stSync, 30000); addEventListener('online', stSync); setTimeout(stSync, 3000);" + FUNNEL_JS)
        r("stDone = false; stBump(); }", "stDone = false; stBump(); window.UFLO_FUN && UFLO_FUN.start(); }")
        r("function restart() { ", "function restart() { window.UFLO_FUN && UFLO_FUN.end(); ")
        r("CARD.st = 2;", "CARD.st = 2; window.UFLO_FUN && UFLO_FUN.card(2);")
        r("CARD.st = 3;", "CARD.st = 3; setTimeout(() => window.UFLO_FUN && UFLO_FUN.card(3, CARD.qr), 0);")
    return h

def card_funnel(h):
    h = add_log_attr(h)
    a = "let D = parse(location.hash.slice(1));"
    if 'UFLO_SCAN' not in h:
        assert h.count(a) == 1
        h = h.replace(a, a + " addEventListener('load', () => window.UFLO_SCAN && UFLO_SCAN(D, EN));")
    if 'data-uflo="funnel"' not in h:
        assert h.count('</body>') == 1
        h = h.replace('</body>', CARD_JS)
    return h

POST_ONLY = '--post' in sys.argv   # 只给已打好的 ipad/ 加统计、重算 sw.js（没有原型源文件时用）
html = (OUT / 'index.html').read_text(encoding='utf-8') if POST_ONLY else SRC.read_text(encoding='utf-8')

def rep(a, b):
    global html
    if POST_ONLY: return   # 已打好的包里这些都改过了
    assert html.count(a) == 1, (a[:60], html.count(a))
    html = html.replace(a, b)

# 1. exhibition mode + same-origin card page
rep('<html lang="ko">', '<html lang="ko" data-log="" data-exhibit="1" data-card="card/">')   # data-log: 统计 Apps Script 网址（12/07 另一会话加入，填入后开始上传）

# 2. home-screen app metadata
rep('<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n'
    '<meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'   # 12/07 实机：画面铺到状态栏下面，1376×1032 满屏，不再缩小留黑边
    
    '<meta name="apple-mobile-web-app-title" content="UFLO">\n'
    '<meta name="theme-color" content="#121212">\n'
    '<link rel="apple-touch-icon" href="icon-180.png">\n'
    '<link rel="manifest" href="manifest.webmanifest">')

# 3. service worker + offline status for the staff menu
SW_JS = """<script>
/* 展览 App：注册离线缓存；运营菜单里显示「오프라인 준비」 */
if ('serviceWorker' in navigator) {
  /* 12/08 用户「把展厅 iPad 上面的先给换了」：原来只在打开 App 时查一次新版本，一直开着的 iPad 永远拿不到更新。
     改为每 5 分钟、以及画面重新亮起时各查一次；查到新版本后由下面的 pending 逻辑在空闲时重载 */
  navigator.serviceWorker.register('sw.js').then(reg => {
    const chk = () => { try { reg.update().catch(() => {}); } catch (e) {} };
    setInterval(chk, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) chk(); });
  }).catch(() => {});
  /* 真实触摸的时间（不受首屏把 lastAct 一直刷新的影响） */
  let lastTouch = performance.now();
  ['pointerdown', 'touchstart', 'keydown'].forEach(t => addEventListener(t, () => { lastTouch = performance.now(); }, { passive: true, capture: true }));
  let off = null;
  navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'count') { off = e.data; paint(); } });
  const ask = () => navigator.serviceWorker.controller && navigator.serviceWorker.controller.postMessage('count');
  const paint = () => { const r = document.getElementById('stOffR'), t = document.getElementById('stOff'); if (!r || !t) return; r.style.display = '';
    t.textContent = !off ? (navigator.serviceWorker.controller ? '확인 중…' : '준비 중… 와이파이를 켜 두세요') : off.n >= off.total - 1 ? `완료 · 파일 ${off.n}개 · ${off.ver}` : `받는 중 ${off.n} / ${off.total}`; };
  window.stOffRender = () => { paint(); ask(); };
  /* 新版本装好后：等画面回到 01 且 30 秒没人操作，自动重新载入（不打断正在体验的观众） */
  const hadCtl = !!navigator.serviceWorker.controller; let pending = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { ask(); if (hadCtl) pending = true; });
  setInterval(() => { try { const sc = document.getElementById('scroller');
    if (pending && sc && sc.scrollTop < 5 && performance.now() - lastTouch > 30000 && !(typeof INTRO !== 'undefined' && INTRO.on)) location.reload();   /* 12/08：原用 lastAct，首屏一直把它刷新成现在，30 秒条件永远不成立 */ } catch (e) {} }, 5000);
}
</script>
</body>"""
if not POST_ONLY:
    assert html.count('</body>') == 1
    html = html.replace('</body>', SW_JS)
html = funnel(html)   # 12/07 自动统计
(OUT / 'index.html').write_text(html, encoding='utf-8')
_cp = OUT / 'card' / 'index.html'
_cp.write_text(card_funnel(_cp.read_text(encoding='utf-8')), encoding='utf-8')

# 4. manifest
(OUT / 'manifest.webmanifest').write_text(json.dumps({
    'name': 'UFLO · 내 몸으로 입어 보기', 'short_name': 'UFLO',
    'start_url': './', 'scope': './', 'display': 'fullscreen', 'orientation': 'landscape',
    'background_color': '#121212', 'theme_color': '#121212', 'lang': 'ko',
    'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
              {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png'}]},
    ensure_ascii=False, indent=1), encoding='utf-8')

# 5. service worker with the full file list; version = hash of everything
files = sorted(str(p.relative_to(OUT)) for p in OUT.rglob('*')
               if p.is_file() and p.name not in ('sw.js', '.DS_Store') and not p.name.startswith('.'))
if 'media/hero.mp4' not in files:
    files.append('media/hero.mp4')   # optional in the worker
h = hashlib.sha256()
for f in files:
    p = OUT / f
    if p.exists():
        h.update(f.encode()); h.update(p.read_bytes())
h.update((HERE / 'sw.tmpl.js').read_bytes())   # SW 逻辑改了也换版本号
ver = h.hexdigest()[:8]
sw = (HERE / 'sw.tmpl.js').read_text(encoding='utf-8').replace('__VER__', ver).replace('__FILES__', json.dumps(['./'] + files))
(OUT / 'sw.js').write_text(sw, encoding='utf-8')
size = sum((OUT / f).stat().st_size for f in files if (OUT / f).exists())
print(f'version {ver}: {len(files)} files, {size/1e6:.1f} MB, hero present: {(OUT/"media/hero.mp4").exists()}')
