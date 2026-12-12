// Network first. Only manage PocketRealms caches on this shared origin.
const CACHE = 'pocketrealms-v222';
const FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const stale = keys.filter(key => /^pocketrealms-v\d+$/.test(key) && key !== CACHE);
    await Promise.all(stale.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  const local = url.href.startsWith(self.registration.scope);
  if (request.method !== 'GET' || (!local && !FONT_HOSTS.has(url.hostname))) return;

  const network = local ? fetch(request, { cache: 'no-cache' }) : fetch(request);
  event.waitUntil(network.then(response => {
    if (response.status !== 200 && response.type !== 'opaque') return;
    const copy = response.clone();
    return caches.open(CACHE).then(cache => cache.put(request, copy));
  }).catch(() => {}));

  event.respondWith(network.catch(async () => {
    const cache = await caches.open(CACHE);
    return await cache.match(request, { ignoreSearch: local }) || Response.error();
  }));
});
