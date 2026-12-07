"""Build the UFLO iPad exhibition app (home-screen web app) into ../ipad/.

Input: ../../proto/work.html (the prototype HTML; same as the claude.ai artifact).
Media, fonts and the card page are already in ../ipad/ (copied from the artifact).
Usage: python3 build.py
"""
import hashlib, json, os, pathlib, re

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / 'ipad'
SRC = pathlib.Path('/home/claude/proto/work.html')

html = SRC.read_text(encoding='utf-8')

def rep(a, b):
    global html
    assert html.count(a) == 1, (a[:60], html.count(a))
    html = html.replace(a, b)

# 1. exhibition mode + same-origin card page
rep('<html lang="ko">', '<html lang="ko" data-exhibit="1" data-card="card/">')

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
  navigator.serviceWorker.register('sw.js').catch(() => {});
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
    if (pending && sc && sc.scrollTop < 5 && performance.now() - lastAct > 30000 && !(typeof INTRO !== 'undefined' && INTRO.on)) location.reload(); } catch (e) {} }, 5000);
}
</script>
</body>"""
assert html.count('</body>') == 1
html = html.replace('</body>', SW_JS)

(OUT / 'index.html').write_text(html, encoding='utf-8')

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
