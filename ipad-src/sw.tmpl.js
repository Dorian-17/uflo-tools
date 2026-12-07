/* UFLO iPad 展览 App · Service Worker
   全部文件预先缓存，断网也能完整走完 01→08。版本号变了才会重新下载。 */
const VER = '__VER__';
const CACHE = 'uflo-ipad-' + VER;
const FILES = __FILES__;
const OPTIONAL = new Set(['media/hero.mp4']);   // 缺了也能用：首屏影像没加载时文字一直显示

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    let i = 0;
    const next = async () => {
      while (i < FILES.length) {
        const f = FILES[i++];
        try {
          const r = await fetch(f, { cache: 'reload' });
          if (r.ok) await c.put(f, r);
          else if (!OPTIONAL.has(f)) throw new Error(f + ' ' + r.status);
        } catch (err) { if (!OPTIONAL.has(f)) throw err; }
      }
    };
    await Promise.all(Array.from({ length: 6 }, next));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('uflo-ipad-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

/* Safari 播放视频会发 Range 请求，必须回 206 */
async function ranged(req, res) {
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m) return res;
  const buf = await res.arrayBuffer(), n = buf.byteLength;
  let a = m[1] === '' ? Math.max(0, n - +m[2]) : +m[1];
  let b = m[1] !== '' && m[2] !== '' ? Math.min(+m[2], n - 1) : n - 1;
  if (a >= n) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(buf.slice(a, b + 1), { status: 206, headers: {
    'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream',
    'Content-Range': `bytes ${a}-${b}/${n}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;            // 外部（日志、字体等）直接走网络
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const nav = req.mode === 'navigate';
    if (nav) {   /* 页面本身：有网先取最新版（4 秒内、内容确认是 UFLO 才用），没网或被拦截页挡住时用缓存 */
      try {
        const r = await Promise.race([fetch(req, { cache: 'no-store' }), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 4000))]);
        if (r.ok && (r.headers.get('content-type') || '').includes('text/html')) {
          const t = await r.clone().text();
          if (t.includes('UFLO') && (t.includes('data-exhibit') || url.pathname.includes('/card/'))) {
            if (!url.pathname.includes('/card/')) { await c.put('index.html', r.clone()); await c.put('./', r.clone()); }
            return r;
          }
        }
      } catch (err) {}
    }
    let hit = await c.match(req, { ignoreSearch: true, ignoreVary: true });
    if (!hit && nav) hit = await c.match(url.pathname.includes('/card/') ? 'card/index.html' : 'index.html');
    if (hit && req.headers.has('range')) {   /* 视频：有网直接走网络（WebKit 播放更稳），没网再用缓存切片 */
      try { const r = await Promise.race([fetch(req), new Promise((_, no) => setTimeout(() => no(new Error('t')), 3000))]); if (r.ok || r.status === 206) return r; } catch (err) {}
      return ranged(req, hit);
    }
    if (hit) return hit;
    try {
      const r = await fetch(req);
      if (r.ok && r.status === 200 && !req.headers.has('range')) c.put(req, r.clone());
      return r;
    } catch (err) {
      return new Response('offline', { status: 503 });
    }
  })());
});

self.addEventListener('message', async e => {
  if (e.data === 'count') {
    const c = await caches.open(CACHE), n = (await c.keys()).length;
    e.source.postMessage({ type: 'count', n, total: FILES.length, ver: VER });
  }
});
