/* PocketRealms: service worker. Code (pages, scripts, styles) is network first with the cache as the fallback: online you
   always get the newest build, offline the last one you loaded still plays. The heavy files that never change under the same
   name (character models, sounds, textures, icons, the 3D library) are cache first and kept across updates, so they are
   downloaded once and an update no longer fetches 20 MB of models again. */
const ASSETS = 'pocketrealms-assets-v1', HEAVY = /^\/[^?]*\/(models|sounds|textures|icons|js\/vendor)\//;
const CACHE = 'pocketrealms-v266';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k.startsWith('pocketrealms-v') && k !== CACHE).map(k => caches.delete(k)));
      // Preserve unrelated scenery and sound files on phones with warm caches.
      const heavy = await caches.open(ASSETS);
      const retired = /\/(?:models\/eclipse\/cast\.glb|icons\/eclipse\/order-[1-6]\.webp|models\/(?:avatars\/a[1-6]\.vrm|(?:player|body)\.glb)|icons\/hero-[1-6]\.webp|js\/vendor\/three-vrm\.module\.min\.js)$/;
      const files = await heavy.keys();
      await Promise.all(files.filter(req => retired.test(new URL(req.url).pathname)).map(req => heavy.delete(req)));
    } catch { /* Storage can be unavailable in a restricted browsing session. */ }
    await self.clients.claim();
  })());
});
const OURS = u => u.origin === self.location.origin || /^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);

// Keep writes alive after returning a response. A full or blocked cache
// must never turn a successful download into a failed model or script.
function remember(event, response, existing) {
  const copy = response.clone();
  event.waitUntil((async () => {
    try {
      const cache = existing || await caches.open(CACHE);
      await cache.put(event.request, copy);
    } catch { /* Still usable online. */ }
  })());
}

async function asset(event) {
  const req = event.request;
  let cache;
  try {
    cache = await caches.open(ASSETS);
    const hit = await cache.match(req, {ignoreSearch:true});
    if (hit) return hit;
  } catch { /* Fall through to the network. */ }
  const response = await fetch(req);
  if (cache && response.status === 200) remember(event, response, cache);
  return response;
}

async function networkFirst(event, own) {
  const req = event.request;
  let response;
  try {
    // A media seek must carry its original Range header to the server.
    response = own && !req.headers.has('range')
      ? await fetch(req.url, {cache:'no-cache', credentials:'same-origin'})
      : await fetch(req);
  } catch {
    try { return await caches.match(req, {ignoreSearch:true}) || Response.error(); }
    catch { return Response.error(); }
  }
  if ((response.ok || response.type === 'opaque') && response.status !== 206 && !req.headers.has('range')) {
    remember(event, response);
  }
  return response;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !/^https?:/.test(req.url)) return;
  const url = new URL(req.url);
  if (!OURS(url)) return;
  const own = url.origin === self.location.origin;
  const heavy = own && HEAVY.test('/x' + url.pathname) && !req.headers.has('range');
  event.respondWith(heavy ? asset(event) : networkFirst(event, own));
});
