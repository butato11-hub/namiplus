/* Service worker NamiPlus: lưu sẵn toàn bộ app để chạy offline.
   505dd5f28c75 do build.py thay bằng mã băm nội dung, đổi nội dung là đổi phiên bản. */
const CACHE = 'namiplus-505dd5f28c75';
const FILES = ['./', 'manifest.webmanifest', 'icons/apple-touch-icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

async function precache() {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })));
}

async function dropOldCaches() {
  const keys = await caches.keys();
  const old = keys.filter((key) => key.startsWith('namiplus-') && key !== CACHE);
  await Promise.all(old.map((key) => caches.delete(key)));
  await self.clients.claim();
}

async function respond(request) {
  const cache = await caches.open(CACHE);
  const key = request.mode === 'navigate' ? './' : request;
  return (await cache.match(key)) || fetch(request);
}

self.addEventListener('install', (event) => event.waitUntil(precache()));
self.addEventListener('activate', (event) => event.waitUntil(dropOldCaches()));
self.addEventListener('fetch', (event) => {
  const sameOrigin = new URL(event.request.url).origin === self.location.origin;
  if (event.request.method === 'GET' && sameOrigin) event.respondWith(respond(event.request));
});
