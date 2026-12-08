const CACHE_NAME = 'mon-rythme-v1';
const APP_PREFIX = 'mon-rythme-';
const CORE_FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(CORE_FILES);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k.startsWith(APP_PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const key = req.mode === 'navigate' ? new URL('./index.html', self.registration.scope).href : req;
    try {
      const response = await fetch(req, {cache:'no-store'});
      if (response.ok) await cache.put(key, response.clone());
      return response;
    } catch (err) {
      return (await cache.match(key)) || (req.mode === 'navigate' ? await cache.match('./index.html') : Response.error());
    }
  })());
});
