/* Bộ nhớ đệm offline: tải một lần khi có mạng, sau đó app chạy không cần internet. */
const CACHE = 'bando-v21';
const FILES = ["./","index.html","app.css","map.css","data.js","i18n.js","context.js","vi-lex.js","levels-data.js","levels.js","sermon.js","formula.js","xref.js","orig-verses.js","orig-lex.js","otnt.js","bible-vi.js","bible-en.js","analyze.js","scenes.js","render.js","samples.js","samples-full.js","app.js","manifest.webmanifest","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png",  "fonts/07ce562cfa.woff2",  "fonts/10b13f24d6.woff2",  "fonts/1721a3cf55.woff2",  "fonts/1c5928a859.woff2",  "fonts/22107b3b18.woff2",  "fonts/23bad69a39.woff2",  "fonts/380779d15b.woff2",  "fonts/38c37eef2d.woff2",  "fonts/4497d84a51.woff2",  "fonts/452d47dafa.woff2",  "fonts/48af6f097b.woff2",  "fonts/54797ea5d8.woff2",  "fonts/547cf24c99.woff2",  "fonts/582a90831d.woff2",  "fonts/69d9dcc52e.woff2",  "fonts/6d4ac4a96e.woff2",  "fonts/7a47fb1a23.woff2",  "fonts/7feb1dc66f.woff2",  "fonts/81335ffe0a.woff2",  "fonts/81c85b3d16.woff2",  "fonts/8700148397.woff2",  "fonts/871510e523.woff2",  "fonts/9ae3d209fa.woff2",  "fonts/a94aecf72f.woff2",  "fonts/af367be127.woff2",  "fonts/b39db42844.woff2",  "fonts/b650b4eb7b.woff2",  "fonts/bc5a8cfdd3.woff2",  "fonts/c955ba1b20.woff2",  "fonts/cdc31dd4f6.woff2",  "fonts/d1bf288f33.woff2",  "fonts/d68692246c.woff2",  "fonts/d75069f557.woff2",  "fonts/dc8e6f8bbf.woff2",  "fonts/e12d629982.woff2",  "fonts/e7f3e55243.woff2",  "fonts/ecda3beb1e.woff2",  "fonts/ff7542bdbf.woff2",  "fonts/fonts.css",  "fonts/noto-serif-hebrew.woff2"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Mã app (html/js/css) lấy bản mới trên mạng trước, không có mạng thì dùng bản đã lưu.
// Dữ liệu lớn (Kinh Thánh, nguyên ngữ, tham chiếu) lấy từ bộ nhớ trước cho nhanh.
const BIG = /(bible-|orig-|xref|otnt|fonts\/|icons\/)/;
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const save = res => { if(res && res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return res; };
  if (BIG.test(u.pathname)) { e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(save))); return; }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(save).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
