/* PocketRealms: service worker. Code (pages, scripts, styles) is network first with the cache as the fallback: online you
   always get the newest build, offline the last one you loaded still plays. The heavy files that never change under the same
   name (character models, sounds, textures, icons, the 3D library) are cache first and kept across updates, so they are
   downloaded once and an update no longer fetches 20 MB of models again. */
const ASSETS = 'pocketrealms-assets-v1', HEAVY = /^\/[^?]*\/(models|sounds|textures|icons|js\/vendor)\//;
const CACHE = 'pocketrealms-v257';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('pocketrealms-v') && k !== CACHE && k !== ASSETS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const OURS = u => u.origin === self.location.origin || /^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !/^https?:/.test(req.url) || !OURS(new URL(req.url))) return;
  const own = new URL(req.url).origin === self.location.origin;
  if (own && HEAVY.test('/x' + new URL(req.url).pathname) && !req.headers.has('range')) { // downloaded once, then always from the device
    e.respondWith(caches.open(ASSETS).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => { if (res && res.ok && res.status === 200) c.put(req, res.clone()).catch(() => {}); return res; }))));
    return; }
  e.respondWith(
    (own ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req)).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || Response.error()))
  );
});
