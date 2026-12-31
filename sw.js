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

function versionFor(pathname) {
  return /\/sounds\/voice\/(?:cast\/(?:tin|kept-lit|brass-bell|go-north|at-the-door|lower-bridge|hearth-(?:46|75|146)|meadow-1379|jar-[a-z]+|trail[1-6]-0(?:-v2)?|h[1-6]-(?:paper|brick|bolts|heel|ferry|door|latch)|lesson-h[1-6]-(?:law|count|span|banners)|hero[1-6]-1505)|elias\/(?:lace|flat|tall|why|squeak|ed2608f1d|e1946590c))\.mp3$/.test(pathname) ? '?speech=235' :
    /\/sounds\/voice\/narrator\/[a-z0-9-]+\.mp3$/.test(pathname) ? '?reading=228' :
    /\/sounds\/voice\/(?:cast|elias)\/[a-z0-9_-]+\.mp3$/.test(pathname) ? '?speech=233' :
    /\/models\/(?:nature|city|townprops|village)\.glb$/.test(pathname) ? '?bake=358' :
    /\/models\/eclipse\/(?:loom|spring|chimes|still)\.glb$/.test(pathname) ? '?craft=358' :
    pathname.endsWith('/models/eclipse/resin.glb') ? '?larch=357' :
    pathname.endsWith('/models/eclipse/keeper-supper.glb') ? '?supper=356' :
    pathname.endsWith('/models/eclipse/woodland.glb') ? '?woodland=357' :
    pathname.endsWith('/models/eclipse/street-loot.glb') ? '?satchel=1' :
    pathname.endsWith('/models/eclipse/footway.glb') ? '?footway=353' :
    pathname.endsWith('/models/eclipse/snowhare.glb') ? '?keepers=351' :
    /\/models\/eclipse\/(?:quill|iven|belfry|bound|rime|measure|lanework|font)\.glb$/.test(pathname) ? '?bake=359' :
    WARD.test(pathname) ? '?ward=359' :
    pathname.endsWith('/models/eclipse/cottage.glb') ? '?hearth=386' :
    HEARTH.test(pathname) ? '?hearth=359' :
    WAYSIDE.test(pathname) ? '?wayside=359' :
    // Refresh only the sculpt and the two adult Shibu portraits.
    /\/(?:models\/eclipse\/knight\.glb|icons\/eclipse\/age-18-1(?:-face)?\.webp)$/.test(pathname) ? '?cast=shibu-52' :
    CAST.test(pathname) ? '?cast=' + CAST_REVISION :
    STILLS.test(pathname) ? '?stills=' + STILLS_REVISION : '';
}
// null for code, which the offline pack keeps in its own versioned bucket.
function packKey(pathname) { return HEAVY.test('/x' + pathname) ? versionFor(pathname) : null; }

// The complete offline copy. js/offline-pack.js writes it; the worker only reads it.
// The pointer changes only after a new copy is whole, so the old one keeps working.
const PACK_META = 'pocketrealms-pack-meta';
async function packPointer() {
  try {
    const saved = await caches.match(new URL('pack-active.json', self.location.href).href, {cacheName:PACK_META});
    return saved ? await saved.json() : null;
  } catch { return null; }
}
async function packed(req, bucket) {
  try {
    const cacheName = bucket || (await packPointer())?.bucket;
    if (!cacheName) return null;
    const url = new URL(req.url);
    url.search = '';
    if (url.pathname.endsWith('/')) url.pathname += 'index.html';
    return await caches.match(url.href, {cacheName}) || null;
  } catch { return null; }
}
// A page opened from the offline copy keeps loading that copy, even if the signal returns.
// Browsers stop idle workers, so the choice is stored as well as remembered.
const pinned = new Map();
const pinKey = id => new URL('pin-' + id, self.location.href).href;
async function pin(id, bucket) {
  pinned.set(id, bucket);
  try { await (await caches.open(PACK_META)).put(pinKey(id), new Response(bucket)); }
  catch { /* Still pinned until this worker stops. */ }
}
async function pinOf(id) {
  if (!id) return null;
  if (!pinned.has(id)) {
    let bucket = null;
    try { bucket = await (await caches.match(pinKey(id), {cacheName:PACK_META}))?.text() || null; }
    catch { /* Storage blocked. */ }
    pinned.set(id, bucket);
  }
  return pinned.get(id);
}

async function partial(response, header) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!range || !(range[1] || range[2])) return response;
  const bytes = await response.arrayBuffer(), size = bytes.byteLength;
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start >= size || start > end) return new Response(null, {status:416, headers:{'Content-Range':'bytes */' + size}});
  return new Response(bytes.slice(start, end + 1), {status:206, headers:{
    'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream',
    'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
    'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes'
  }});
}
// Online seeks still go to the server. Offline, cut the range from the saved file.
async function ranged(event, heavy) {
  try { return await fetch(event.request); }
  catch {
    const plain = {request:new Request(event.request.url), clientId:event.clientId, waitUntil:p => event.waitUntil(p)};
    const full = await (heavy ? asset(plain) : networkFirst(plain, true));
    return full.status === 200 ? partial(full, event.request.headers.get('range')) : full;
  }
}

async function asset(event) {
  const req = event.request;
  const url = new URL(req.url);
  const version = versionFor(url.pathname);
  if (version) url.search = version;
  const key = version ? url.href : req;
  // A file that changed under an unchanged name stays with its pack until the swap is done.
  const pack = await packPointer();
  const stored = url.origin + url.pathname + version;
  if (pack?.overrides?.includes(stored)) {
    try {
      const hit = await caches.match(stored, {cacheName:pack.bucket});
      if (hit) return hit;
    } catch { /* Fall through. */ }
  }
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
  const opening = own && req.mode === 'navigate';
  const build = own && !opening && await pinOf(event.clientId);
  if (build) {
    const saved = await packed(req, build);
    if (saved) return saved;
  }
  // A phone can still be joined to Wi-Fi after the connection goes away.
  // Only bound navigation time if we already have the requested page.
  const installed = opening && (await packPointer())?.bucket;
  const backup = installed && await packed(req, installed);
  const openSaved = async () => {
    if (event.resultingClientId) await pin(event.resultingClientId, installed);
    return backup;
  };
  if (backup && self.navigator.onLine === false) return openSaved();
  const controller = backup && new AbortController();
  const timer = controller && setTimeout(() => controller.abort(), 4000);
  let response;
  try {
    response = own && !req.headers.has('range')
      ? await fetchCode(req, () => fetch(req.url, {cache:'no-cache', credentials:'same-origin', signal:controller?.signal}))
      : await fetch(req);
    if (backup && response.status >= 500) return openSaved();
  } catch {
    if (backup) return openSaved();
    const saved = own && await packed(req);
    if (saved) return saved;
    // Prefer this worker's own copy over files from an unfinished pack.
    try {
      return await caches.match(req, {ignoreSearch:true, cacheName:CACHE}) ||
        await caches.match(req, {ignoreSearch:true}) || Response.error();
    } catch { return Response.error(); }
  } finally {
    if (timer) clearTimeout(timer);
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
  // The pack downloader verifies and stores these itself.
  if (own && url.searchParams.has('pack')) return;
  const heavy = own && HEAVY.test('/x' + url.pathname);
  if (own && req.headers.has('range')) event.respondWith(ranged(event, heavy));
  else event.respondWith(heavy ? asset(event) : networkFirst(event, own));
});
self.addEventListener('message', event => {
  if (event.data?.type === 'pack-protocol') event.ports[0]?.postMessage({protocol:1, verify:true});
  // Exercise both stores from the worker before the page can close. In
  // ephemeral WebKit a page-only cache can disappear with its last tab.
  if (event.data?.type === 'pack-verify') event.waitUntil((async () => {
    let id = null;
    try {
      const pending = await caches.match(new URL('pack-pending.json', self.location.href), {cacheName:PACK_META});
      const expected = (await pending.json()).id;
      const files = await caches.match(new URL('pack-files.json', self.location.href),
        {cacheName:'pocketrealms-pack-' + expected});
      if ((await files.json()).id === expected) id = expected;
    } catch { /* Storage unavailable. Leave the old copy active. */ }
    event.ports[0]?.postMessage({id});
  })());
  // Which saved copies open pages are still running from.
  if (event.data?.type === 'pack-pins') event.waitUntil((async () => {
    const pages = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    event.ports[0]?.postMessage({buckets:await Promise.all(pages.map(page => pinOf(page.id)))});
  })());
});
