/* PocketRealms: service worker. Code (pages, scripts, styles) is network first with the cache as the fallback: online you
   always get the newest build, offline the last one you loaded still plays. The heavy files that never change under the same
   name (character models, sounds, textures, icons, the 3D library) are cache first and kept across updates, so they are
   downloaded once and an update no longer fetches 20 MB of models again. */
const ASSETS = 'pocketrealms-assets-v1', HEAVY = /^\/[^?]*\/(models|sounds|textures|icons|js\/vendor)\//;
// The rebuilt cast and story props use versioned cache keys. Bump with a model or
// portrait refresh. Keep the previous asset until its replacement is stored.
const CAST = /\/(?:models\/eclipse\/knight\.glb|icons\/eclipse\/(?:age-(?:12|15|16|17|18)-[1-6](?:-face)?|speaker-[a-z]+)\.webp)$/;
const CAST_REVISION = 'mantle-51';
const WAYSIDE = /\/models\/eclipse\/(?:beacon|post)\.glb$/;
const HEARTH = /\/models\/eclipse\/(?:cottage|oath)\.glb$/;
const WARD = /\/models\/eclipse\/(?:arlen|college|infirmary)\.glb$/;
// Story stills were reshot in the game. Their names did not change, so they carry a revision too.
const STILLS = /\/icons\/eclipse\/(?!age-|speaker-|regalia-)[a-z-]+\.webp$/, STILLS_REVISION = '390';
const CACHE = 'pocketrealms-v469';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k.startsWith('pocketrealms-v') && k !== CACHE).map(k => caches.delete(k)));
      // Preserve unrelated scenery and sound files on phones with warm caches.
      const heavy = await caches.open(ASSETS);
      const retired = /\/(?:models\/eclipse\/cast\.glb|icons\/eclipse\/order-[1-6]\.webp|models\/(?:avatars\/a[1-6]\.vrm|(?:player|body)\.glb)|icons\/hero-[1-6]\.webp|js\/vendor\/three-vrm\.module\.min\.js)$/;
      // These names held the wrong performance. The corrected clips use distinct URLs.
      const retiredVoice = /\/sounds\/voice\/cast\/trail(?:[16]-(?:[0-9]|10)|-h6-[03])\.mp3$/;
      const files = await heavy.keys();
      await Promise.all(files.filter(req => {
        const path = new URL(req.url).pathname;
        return retired.test(path) || retiredVoice.test(path);
      }).map(req => heavy.delete(req)));
    } catch { /* Storage can be unavailable in a restricted browsing session. */ }
    await self.clients.claim();
  })());
});
const OURS = u => u.origin === self.location.origin || /^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);

// Keep writes alive after returning a response. A full or blocked cache
// must never turn a successful download into a failed model or script.
function remember(event, response, existing, key=event.request, previous) {
  const copy = response.clone();
  event.waitUntil((async () => {
    try {
      const cache = existing || await caches.open(CACHE);
      await cache.put(key, copy);
      if (previous) await cache.delete(previous);
    } catch { /* Still usable online. */ }
  })());
}

// A transient gateway error on a single imported module breaks the whole graph.
// Retry only same-origin code, once, before the browser records a failed import.
async function fetchCode(req, download) {
  let response = await download();
  const transient = r => [502,503,504].includes(r.status);
  if (!transient(response) || !/\.(js|css|woff2)$/.test(new URL(req.url).pathname)) return response;
  if (!response.headers.has('Retry-After')) {
    await new Promise(resolve => setTimeout(resolve, 300));
    if (!req.signal.aborted) response = await download();
  }
  if (transient(response)) {
    try { return await caches.match(req) || response; } catch { /* storage blocked */ }
  }
  return response;
}

async function asset(event) {
  const req = event.request;
  const url = new URL(req.url);
  const version = /\/sounds\/voice\/(?:cast\/(?:meadow-1379|jar-[a-z]+|trail[1-6]-0(?:-v2)?|h[1-6]-(?:paper|brick|bolts|heel|ferry|door|latch)|lesson-h[1-6]-(?:law|count|span|banners)|hero[1-6]-1505)|elias\/(?:lace|flat|tall|why|squeak))\.mp3$/.test(url.pathname) ? '?speech=235' :
    /\/sounds\/voice\/narrator\/[a-z0-9-]+\.mp3$/.test(url.pathname) ? '?reading=228' :
    /\/sounds\/voice\/(?:cast|elias)\/[a-z0-9_-]+\.mp3$/.test(url.pathname) ? '?speech=233' :
    /\/models\/(?:nature|city|townprops|village)\.glb$/.test(url.pathname) ? '?bake=358' :
    /\/models\/eclipse\/(?:loom|spring|chimes|still)\.glb$/.test(url.pathname) ? '?craft=358' :
    url.pathname.endsWith('/models/eclipse/resin.glb') ? '?larch=357' :
    url.pathname.endsWith('/models/eclipse/keeper-supper.glb') ? '?supper=356' :
    url.pathname.endsWith('/models/eclipse/woodland.glb') ? '?woodland=357' :
    url.pathname.endsWith('/models/eclipse/street-loot.glb') ? '?satchel=1' :
    url.pathname.endsWith('/models/eclipse/footway.glb') ? '?footway=353' :
    url.pathname.endsWith('/models/eclipse/snowhare.glb') ? '?keepers=351' :
    /\/models\/eclipse\/(?:quill|iven|belfry|bound|rime|measure|lanework|font)\.glb$/.test(url.pathname) ? '?bake=359' :
    WARD.test(url.pathname) ? '?ward=359' :
    url.pathname.endsWith('/models/eclipse/cottage.glb') ? '?hearth=386' :
    HEARTH.test(url.pathname) ? '?hearth=359' :
    WAYSIDE.test(url.pathname) ? '?wayside=359' :
    // Refresh only the sculpt and the two adult Shibu portraits.
    /\/(?:models\/eclipse\/knight\.glb|icons\/eclipse\/age-18-1(?:-face)?\.webp)$/.test(url.pathname) ? '?cast=shibu-52' :
    CAST.test(url.pathname) ? '?cast=' + CAST_REVISION :
    STILLS.test(url.pathname) ? '?stills=' + STILLS_REVISION : '';
  if (version) url.search = version;
  const key = version ? url.href : req;
  let cache, previous;
  try {
    cache = await caches.open(ASSETS);
    const hit = await cache.match(key, {ignoreSearch:!version});
    if (hit) return hit;
    if (version) [previous] = await cache.keys(req, {ignoreSearch:true});
  } catch { /* Fall through to the network. */ }
  let response;
  try {
    response = await fetchCode(req, () => fetch(req, version ? {cache:'no-cache'} : undefined));
  } catch (error) {
    if (previous && version !== '?speech=235') {
      const saved = await cache.match(previous);
      // Offline during the tempo update. Old recordings still use studio time.
      if (saved?.ok && version === '?speech=233' && !new URL(previous.url).search)
        return new Response(saved.body, {headers:{'Content-Type':'audio/mpeg','X-Voice-Tempo':'1'}});
      return saved || Response.error();
    }
    throw error;
  }
  if (cache && response.status === 200) remember(event, response, cache, key, previous);
  return response;
}

async function networkFirst(event, own) {
  const req = event.request;
  // Local font filenames are immutable. Reuse the existing offline copy
  // before going to the network, even on the first load after this update.
  if (own && /\/fonts\/[^/]+\.woff2$/.test(new URL(req.url).pathname) && !req.headers.has('range')) {
    try {
      const hit = await caches.match(req);
      if (hit?.ok) return hit;
    } catch { /* Storage blocked. */ }
  }
  let response;
  try {
    // A media seek must carry its original Range header to the server.
    response = own && !req.headers.has('range')
      ? await fetchCode(req, () => fetch(req.url, {cache:'no-cache', credentials:'same-origin'}))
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
  // Reuse only the pinned, integrity-checked SDK code on a cold offline
  // launch. Provider pages, credentials and identity API calls bypass this.
  if (req.destination === 'script' && req.mode === 'cors' &&
      /^https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/firebase\/13\.3\.0\/firebase-(app|auth)-compat\.min\.js$/.test(req.url)) {
    event.respondWith(asset(event));
    return;
  }
  if (!OURS(url)) return;
  const own = url.origin === self.location.origin;
  const heavy = own && HEAVY.test('/x' + url.pathname) && !req.headers.has('range');
  event.respondWith(heavy ? asset(event) : networkFirst(event, own));
});
