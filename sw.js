// مُثبِّت — تثبيت نسخة واحدة متكاملة للعمل دون اتصال
const CACHE = 'muthabbit-v3-ar-reveal';
const FILES = ['./', './index.html', './warsh.json', './suras.json', './warsh.woff2',
  './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
const paths = new Set(FILES.map(f => new URL(f, self.registration.scope).pathname));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const appCache = await caches.open(CACHE);
    await appCache.addAll(FILES.map(f => new Request(f, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('muthabbit-v') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !paths.has(url.pathname)) return;
  event.respondWith((async () => {
    const appCache = await caches.open(CACHE);
    const cached = await appCache.match(req, {ignoreSearch:true});
    if (cached) return cached;
    try { return await fetch(req); }
    catch (err) {
      if (req.mode === 'navigate') return (await appCache.match('./index.html')) || Response.error();
      throw err;
    }
  })());
});
