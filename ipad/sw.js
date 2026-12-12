/* UFLO iPad 展览 App · Service Worker
   全部文件预先缓存，断网也能完整走完 01→08。版本号变了才会重新下载。 */
const VER = '9bb23f87';
const CACHE = 'uflo-ipad-' + VER;
const FILES = ["./", "card/card/A_12.webp", "card/card/A_27.webp", "card/card/A_29.webp", "card/card/A_32.webp", "card/card/A_33.webp", "card/card/A_42.webp", "card/index.html", "fonts/GeistVF.woff2", "fonts/PretendardVariable.woff2", "fonts/archivo-latin-wdth-normal.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "media/body_F.webp", "media/body_F_blur.webp", "media/body_M.webp", "media/body_M_blur.webp", "media/card/A_12.webp", "media/card/A_12_foil.png", "media/card/A_27.webp", "media/card/A_29.webp", "media/card/A_32.webp", "media/card/A_33.webp", "media/card/A_42.webp", "media/card/B_echo.mp4", "media/card/L_12.png", "media/card/L_27.png", "media/card/L_29.png", "media/card/L_32.png", "media/card/L_33.png", "media/card/L_42.png", "media/card/t_12.webp", "media/card/t_27.webp", "media/card/t_29.webp", "media/card/t_32.webp", "media/card/t_33.webp", "media/card/t_42.webp", "media/hero.mp4", "media/oneline.json", "media/vid/minjae_00.png", "media/vid/minjae_01.png", "media/vid/minjae_02.png", "media/vid/minjae_03.png", "media/vid/minjae_04.png", "media/vid/minjae_05.png", "media/vid/minjae_06.png", "media/vid/minjae_07.png", "media/vid/minjae_08.png", "media/vid/minjae_09.png", "media/vid/minjae_10.png", "media/vid/minjae_11.png", "media/vid/minjae_12.png", "media/vid/minjae_13.png", "media/vid/minjae_14.png", "media/vid/minjae_15.png", "media/vid/minjae_16.png", "media/vid/minjae_17.png", "media/vid/minjae_18.png", "media/vid/minjae_19.png", "media/vid/minjae_20.png", "media/vid/minjae_21.png", "media/vid/seoyeon_00.png", "media/vid/seoyeon_01.png", "media/vid/seoyeon_02.png", "media/vid/seoyeon_03.png", "media/vid/seoyeon_04.png", "media/vid/seoyeon_05.png", "media/vid/seoyeon_06.png", "media/vid/seoyeon_07.png", "media/vid/seoyeon_08.png", "media/vid/seoyeon_09.png", "media/vid/seoyeon_10.png", "media/vid/seoyeon_11.png", "media/vid/seoyeon_12.png", "media/vid/seoyeon_13.png", "media/vid/seoyeon_14.png", "media/vid/youngsu_00.png", "media/vid/youngsu_01.png", "media/vid/youngsu_02.png", "media/vid/youngsu_03.png", "media/vid/youngsu_04.png", "media/vid/youngsu_05.png", "media/vid/youngsu_06.png", "media/vid/youngsu_07.png", "media/vid/youngsu_08.png", "media/vid/youngsu_09.png", "media/vid/youngsu_10.png", "media/vid/youngsu_11.png", "media/vid/youngsu_12.png", "media/vid/youngsu_13.png", "media/vid/youngsu_14.png", "media/vid/youngsu_15.png", "media/vid/youngsu_16.png", "media/vid/youngsu_17.png", "media/vid/youngsu_18.png", "media/vid/youngsu_19.png", "media/vid/youngsu_20.png", "media/vid/youngsu_21.png", "media/vid/youngsu_22.png", "media/vid/youngsu_23.png", "media/vid/youngsu_24.png", "media/vid/youngsu_25.png", "media/vid/youngsu_26.png", "media/vid/youngsu_27.png", "media/vid/youngsu_28.png", "media/vid/yunseo_00.png", "media/vid/yunseo_01.png", "media/vid/yunseo_02.png", "media/vid/yunseo_03.png", "media/vid/yunseo_04.png", "media/vid/yunseo_05.png", "media/vid/yunseo_06.png", "media/vid/yunseo_07.png", "media/vid/yunseo_08.png", "media/vid/yunseo_09.png", "media/vid/yunseo_10.png", "media/vid/yunseo_11.png", "media/vid/yunseo_12.png", "media/vid/yunseo_13.png", "media/vid/yunseo_14.png", "media/vid/yunseo_15.png", "media/vid/yunseo_16.png", "media/vid/yunseo_17.png", "media/vid/yunseo_18.png", "media/vid/yunseo_19.png", "media/vid/yunseo_20.png", "media/vid/yunseo_21.png", "media/vid/yunseo_22.png", "media/vid/yunseo_23.png", "media/vid/yunseo_24.png", "media/vid/yunseo_25.png", "media/vid/yunseo_26.png", "media/voice/en/lines_en.json", "media/voice/en/v01.mp3", "media/voice/en/v02.mp3", "media/voice/en/v03.mp3", "media/voice/en/v04.mp3", "media/voice/en/v05.mp3", "media/voice/en/v05a.mp3", "media/voice/en/v05b.mp3", "media/voice/en/v05c.mp3", "media/voice/en/v05d.mp3", "media/voice/en/v05e.mp3", "media/voice/en/v06.mp3", "media/voice/en/v06a.mp3", "media/voice/en/v07.mp3", "media/voice/en/v07a.mp3", "media/voice/en/v09.mp3", "media/voice/en/v10.mp3", "media/voice/en/v11.mp3", "media/voice/en/v12.mp3", "media/voice/en/v13a.mp3", "media/voice/en/v13b.mp3", "media/voice/en/v16.mp3", "media/voice/en/v19.mp3", "media/voice/en/v19b.mp3", "media/voice/en/v19r.mp3", "media/voice/en/v20a.mp3", "media/voice/en/v20b.mp3", "media/voice/en/v20c.mp3", "media/voice/en/v21.mp3", "media/voice/en/v21b.mp3", "media/voice/en/v21c.mp3", "media/voice/en/v21d.mp3", "media/voice/en/v21e.mp3", "media/voice/lines.json", "media/voice/o05a.mp3", "media/voice/o05b.mp3", "media/voice/o05c.mp3", "media/voice/o05d.mp3", "media/voice/v01.mp3", "media/voice/v02.mp3", "media/voice/v03.mp3", "media/voice/v04.mp3", "media/voice/v05.mp3", "media/voice/v05a.mp3", "media/voice/v05b.mp3", "media/voice/v05c.mp3", "media/voice/v05d.mp3", "media/voice/v05e.mp3", "media/voice/v06.mp3", "media/voice/v06a.mp3", "media/voice/v07.mp3", "media/voice/v07a.mp3", "media/voice/v09.mp3", "media/voice/v10.mp3", "media/voice/v11.mp3", "media/voice/v12.mp3", "media/voice/v13.mp3", "media/voice/v13a.mp3", "media/voice/v13b.mp3", "media/voice/v15.mp3", "media/voice/v16.mp3", "media/voice/v19.mp3", "media/voice/v19b.mp3", "media/voice/v19r.mp3", "media/voice/v20a.mp3", "media/voice/v20b.mp3", "media/voice/v20c.mp3", "media/voice/v21.mp3", "media/voice/v21b.mp3", "media/voice/v21c.mp3", "media/voice/v21d.mp3", "media/voice/v21e.mp3", "media/worn_F1_rt00.webp", "media/worn_F1_rt01.webp", "media/worn_F1_rt02.webp", "media/worn_F1_rt03.webp", "media/worn_F1_rt04.webp", "media/worn_F1_rt05.webp", "media/worn_F1_rt06.webp", "media/worn_F1_rt07.webp", "media/worn_F1_rt08.webp", "media/worn_F1_rt09.webp", "media/worn_F1_rt10.webp", "media/worn_F1_rt11.webp", "media/worn_F1_rt12.webp", "media/worn_F1_rt13.webp", "media/worn_F1_rt14.webp", "media/worn_F1_rt15.webp", "media/worn_F1_rt16.webp", "media/worn_F1_rt17.webp", "media/worn_F1_rt18.webp", "media/worn_F1_rt19.webp", "media/worn_F1_rt20.webp", "media/worn_F1_rt21.webp", "media/worn_F1_rt22.webp", "media/worn_F1_rt23.webp", "media/worn_F1_st00.webp", "media/worn_F1_wk01.webp", "media/worn_F1_wk02.webp", "media/worn_F1_wk03.webp", "media/worn_F1_wk04.webp", "media/worn_F1_wk05.webp", "media/worn_F1_wk06.webp", "media/worn_F1_wk07.webp", "media/worn_F1_wk08.webp", "media/worn_F2_ra00.webp", "media/worn_F2_ra01.webp", "media/worn_F2_ra02.webp", "media/worn_F2_ra03.webp", "media/worn_F2_ra04.webp", "media/worn_F2_ra05.webp", "media/worn_F2_rt00.webp", "media/worn_F2_rt01.webp", "media/worn_F2_rt02.webp", "media/worn_F2_rt03.webp", "media/worn_F2_rt04.webp", "media/worn_F2_rt05.webp", "media/worn_F2_rt06.webp", "media/worn_F2_rt07.webp", "media/worn_F2_rt08.webp", "media/worn_F2_rt09.webp", "media/worn_F2_rt10.webp", "media/worn_F2_rt11.webp", "media/worn_F2_rt12.webp", "media/worn_F2_rt13.webp", "media/worn_F2_rt14.webp", "media/worn_F2_rt15.webp", "media/worn_F2_rt16.webp", "media/worn_F2_rt17.webp", "media/worn_F2_rt18.webp", "media/worn_F2_rt19.webp", "media/worn_F2_rt20.webp", "media/worn_F2_rt21.webp", "media/worn_F2_rt22.webp", "media/worn_F2_rt23.webp", "media/worn_F2_sd01.webp", "media/worn_F2_sd02.webp", "media/worn_F2_sd03.webp", "media/worn_F2_sd04.webp", "media/worn_F2_sd05.webp", "media/worn_F2_sd06.webp", "media/worn_F2_sd07.webp", "media/worn_F2_sd08.webp", "media/worn_F2_si00.webp", "media/worn_F2_st00.webp", "media/worn_F2_st01.webp", "media/worn_F2_wk01.webp", "media/worn_F2_wk02.webp", "media/worn_F2_wk03.webp", "media/worn_F2_wk04.webp", "media/worn_F2_wk05.webp", "media/worn_F2_wk06.webp", "media/worn_F2_wk07.webp", "media/worn_F2_wk08.webp", "media/worn_F3_rt00.webp", "media/worn_F3_rt01.webp", "media/worn_F3_rt02.webp", "media/worn_F3_rt03.webp", "media/worn_F3_rt04.webp", "media/worn_F3_rt05.webp", "media/worn_F3_rt06.webp", "media/worn_F3_rt07.webp", "media/worn_F3_rt08.webp", "media/worn_F3_rt09.webp", "media/worn_F3_rt10.webp", "media/worn_F3_rt11.webp", "media/worn_F3_rt12.webp", "media/worn_F3_rt13.webp", "media/worn_F3_rt14.webp", "media/worn_F3_rt15.webp", "media/worn_F3_rt16.webp", "media/worn_F3_rt17.webp", "media/worn_F3_rt18.webp", "media/worn_F3_rt19.webp", "media/worn_F3_rt20.webp", "media/worn_F3_rt21.webp", "media/worn_F3_rt22.webp", "media/worn_F3_rt23.webp", "media/worn_F3_st00.webp", "media/worn_F3_wk01.webp", "media/worn_F3_wk02.webp", "media/worn_F3_wk03.webp", "media/worn_F3_wk04.webp", "media/worn_F3_wk05.webp", "media/worn_F3_wk06.webp", "media/worn_F3_wk07.webp", "media/worn_F3_wk08.webp", "media/worn_M1_rt00.webp", "media/worn_M1_rt01.webp", "media/worn_M1_rt02.webp", "media/worn_M1_rt03.webp", "media/worn_M1_rt04.webp", "media/worn_M1_rt05.webp", "media/worn_M1_rt06.webp", "media/worn_M1_rt07.webp", "media/worn_M1_rt08.webp", "media/worn_M1_rt09.webp", "media/worn_M1_rt10.webp", "media/worn_M1_rt11.webp", "media/worn_M1_rt12.webp", "media/worn_M1_rt13.webp", "media/worn_M1_rt14.webp", "media/worn_M1_rt15.webp", "media/worn_M1_rt16.webp", "media/worn_M1_rt17.webp", "media/worn_M1_rt18.webp", "media/worn_M1_rt19.webp", "media/worn_M1_rt20.webp", "media/worn_M1_rt21.webp", "media/worn_M1_rt22.webp", "media/worn_M1_rt23.webp", "media/worn_M1_st00.webp", "media/worn_M1_wk01.webp", "media/worn_M1_wk02.webp", "media/worn_M1_wk03.webp", "media/worn_M1_wk04.webp", "media/worn_M1_wk05.webp", "media/worn_M1_wk06.webp", "media/worn_M1_wk07.webp", "media/worn_M1_wk08.webp", "media/worn_M2_ra00.webp", "media/worn_M2_ra01.webp", "media/worn_M2_ra02.webp", "media/worn_M2_ra03.webp", "media/worn_M2_ra04.webp", "media/worn_M2_ra05.webp", "media/worn_M2_rt00.webp", "media/worn_M2_rt01.webp", "media/worn_M2_rt02.webp", "media/worn_M2_rt03.webp", "media/worn_M2_rt04.webp", "media/worn_M2_rt05.webp", "media/worn_M2_rt06.webp", "media/worn_M2_rt07.webp", "media/worn_M2_rt08.webp", "media/worn_M2_rt09.webp", "media/worn_M2_rt10.webp", "media/worn_M2_rt11.webp", "media/worn_M2_rt12.webp", "media/worn_M2_rt13.webp", "media/worn_M2_rt14.webp", "media/worn_M2_rt15.webp", "media/worn_M2_rt16.webp", "media/worn_M2_rt17.webp", "media/worn_M2_rt18.webp", "media/worn_M2_rt19.webp", "media/worn_M2_rt20.webp", "media/worn_M2_rt21.webp", "media/worn_M2_rt22.webp", "media/worn_M2_rt23.webp", "media/worn_M2_sd01.webp", "media/worn_M2_sd02.webp", "media/worn_M2_sd03.webp", "media/worn_M2_sd04.webp", "media/worn_M2_sd05.webp", "media/worn_M2_sd06.webp", "media/worn_M2_sd07.webp", "media/worn_M2_sd08.webp", "media/worn_M2_si00.webp", "media/worn_M2_st00.webp", "media/worn_M2_st01.webp", "media/worn_M2_wk01.webp", "media/worn_M2_wk02.webp", "media/worn_M2_wk03.webp", "media/worn_M2_wk04.webp", "media/worn_M2_wk05.webp", "media/worn_M2_wk06.webp", "media/worn_M2_wk07.webp", "media/worn_M2_wk08.webp", "media/worn_M3_rt00.webp", "media/worn_M3_rt01.webp", "media/worn_M3_rt02.webp", "media/worn_M3_rt03.webp", "media/worn_M3_rt04.webp", "media/worn_M3_rt05.webp", "media/worn_M3_rt06.webp", "media/worn_M3_rt07.webp", "media/worn_M3_rt08.webp", "media/worn_M3_rt09.webp", "media/worn_M3_rt10.webp", "media/worn_M3_rt11.webp", "media/worn_M3_rt12.webp", "media/worn_M3_rt13.webp", "media/worn_M3_rt14.webp", "media/worn_M3_rt15.webp", "media/worn_M3_rt16.webp", "media/worn_M3_rt17.webp", "media/worn_M3_rt18.webp", "media/worn_M3_rt19.webp", "media/worn_M3_rt20.webp", "media/worn_M3_rt21.webp", "media/worn_M3_rt22.webp", "media/worn_M3_rt23.webp", "media/worn_M3_st00.webp", "media/worn_M3_wk01.webp", "media/worn_M3_wk02.webp", "media/worn_M3_wk03.webp", "media/worn_M3_wk04.webp", "media/worn_M3_wk05.webp", "media/worn_M3_wk06.webp", "media/worn_M3_wk07.webp", "media/worn_M3_wk08.webp"];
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
