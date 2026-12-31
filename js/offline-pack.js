// The complete offline copy. It downloads from the page, because a browser may stop a
// worker partway through 140 MB. sw.js reads what is written here.
const META = 'pocketrealms-pack-meta', ASSETS = 'pocketrealms-assets-v1', PREFIX = 'pocketrealms-pack-';
const MESSAGES = {
  unsupported: 'This browser cannot save the game for offline play.',
  offline: 'You are offline. Reconnect to finish the download.',
  network: 'The connection dropped. Try again to resume.',
  server: 'The game server did not respond properly. Try again shortly.',
  changed: 'The game was updated during the download. Reload and try again.',
  storage: 'This browser couldn’t keep the files. Allow site storage and check for free space.',
  quota: 'Not enough storage space. Free some space and try again.',
  cancelled: 'Download paused.'
};
export class PackError extends Error {
  constructor(code, file, cause) {
    super(MESSAGES[code], {cause});
    this.code = code;
    this.file = file;
  }
}

export function createOfflinePack({base = new URL('../', import.meta.url).href} = {}) {
  const at = path => new URL(path, base).href;
  const heavy = file => file.length > 3;
  const keyOf = file => at(file[0]) + (file[3] || '');
  const bare = href => href.split('?')[0];
  const supported = () => !!(globalThis.isSecureContext && globalThis.caches &&
    globalThis.navigator?.serviceWorker && globalThis.crypto?.subtle);
  const listeners = new Set();
  let running = null;

  async function read(path, cacheName) {
    const saved = await caches.match(at(path), {cacheName});
    return saved ? saved.json() : null;
  }
  async function write(cacheName, key, body, type = 'application/json') {
    const cache = await caches.open(cacheName);
    await cache.put(key, new Response(body, {headers:{'Content-Type':type}}));
  }
  const point = pointer => write(META, at('pack-active.json'), JSON.stringify(pointer));

  async function latest(signal) {
    // A stalled connection must not leave the menu waiting.
    const stalled = new AbortController(), stop = () => stalled.abort();
    signal?.addEventListener('abort', stop, {once:true});
    const timer = setTimeout(stop, 20000);
    let response, manifest;
    try {
      response = await fetch(at('offline-files.json') + '?pack=' + Date.now(),
        {cache:'no-store', credentials:'omit', signal:stalled.signal});
      if (response.ok) manifest = await response.json().catch(() => null);
    } catch (error) {
      throw new PackError(navigator.onLine === false ? 'offline' : 'network', 'offline-files.json', error);
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', stop);
    }
    // Anything else is a captive portal or a half-finished deploy.
    if (manifest?.version !== 1 || !manifest.files?.length) throw new PackError('server', 'offline-files.json');
    return manifest;
  }

  // Is every file of an installed list still here? Browsers can evict storage.
  async function complete(manifest, bucket) {
    const paths = async name => new Set((await (await caches.open(name)).keys()).map(r => r.url));
    const own = await paths(bucket), shared = await paths(ASSETS);
    return manifest.files.every(f => own.has(keyOf(f)) || heavy(f) && shared.has(keyOf(f)));
  }

  async function status({check = true} = {}) {
    const result = {state:'unsupported', offlineReady:false, id:null, latestId:null, totalFiles:0, totalBytes:0};
    if (!supported()) return result;
    let newest = null, active = null, pending = null;
    try {
      if (check && navigator.onLine !== false) newest = await latest().catch(() => null);
      const pointer = await read('pack-active.json', META);
      pending = await read('pack-pending.json', META);
      if (pointer) active = await read('pack-files.json', pointer.bucket);
      result.offlineReady = !!active && await complete(active, pointer.bucket) &&
        !!await navigator.serviceWorker.getRegistration(base);
    } catch { /* Storage blocked: report what is known. */ }
    const known = newest || pending || active;
    result.id = active?.id || null;
    result.latestId = newest?.id || null;
    result.totalFiles = known?.files.length || 0;
    result.totalBytes = known?.bytes || 0;
    result.state = running ? 'downloading'
      : result.offlineReady ? (newest && newest.id !== active.id ? 'update' : 'ready')
      : active || pending ? 'partial' : 'none';
    return result;
  }

  // The worker must be current: it decides the cache keys and lets pack requests pass.
  async function worker() {
    let registration;
    try {
      registration = await navigator.serviceWorker.register(at('sw.js'), {scope:base});
      await registration.update().catch(() => {});
    } catch (error) {
      registration = await navigator.serviceWorker.getRegistration(base);
      if (!registration) throw new PackError('unsupported', 'sw.js', error);
    }
    const next = registration.installing || registration.waiting;
    if (next && next.state !== 'activated') await new Promise(resolve => {
      const timer = setTimeout(resolve, 15000);
      next.addEventListener('statechange', () => {
        if (next.state === 'activated' || next.state === 'redundant') { clearTimeout(timer); resolve(); }
      });
    });
    await navigator.serviceWorker.ready;
    const speaks = await new Promise(resolve => {
      const channel = new MessageChannel(), timer = setTimeout(() => resolve(false), 10000);
      channel.port1.onmessage = e => { clearTimeout(timer); resolve(e.data?.protocol === 1); };
      registration.active.postMessage({type:'pack-protocol'}, [channel.port2]);
    });
    if (!speaks) throw new PackError('changed', 'sw.js');
  }

  async function hash(bytes) {
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest, 0, 8)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // A saved response is reused only if its bytes are the ones this release needs.
  async function matching(saved, file) {
    if (saved?.status !== 200) return null;
    const bytes = await saved.arrayBuffer();
    if (bytes.byteLength !== file[2] || await hash(bytes) !== file[1]) return null;
    return {bytes, type:saved.headers.get('Content-Type') || 'application/octet-stream'};
  }

  async function fetchFile(file, signal) {
    let failure;
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt) await new Promise(resolve => setTimeout(resolve, 600 * attempt));
      if (signal.aborted) throw new PackError('cancelled');
      const stalled = new AbortController(), stop = () => stalled.abort();
      signal.addEventListener('abort', stop, {once:true});
      const timer = setTimeout(stop, 120000);
      try {
        const response = await fetch(at(file[0]) + '?pack=' + file[1] + '.' + attempt,
          {cache:'no-store', credentials:'omit', signal:stalled.signal});
        if (response.status !== 200) {
          failure = new PackError('server', file[0]);
          continue;
        }
        const found = await matching(response, file);
        if (found) return found;
        failure = new PackError('changed', file[0]);
      } catch (error) {
        failure = new PackError(signal.aborted ? 'cancelled' : navigator.onLine === false ? 'offline' : 'network', file[0], error);
        if (signal.aborted) break;
      } finally {
        clearTimeout(timer);
        signal.removeEventListener('abort', stop);
      }
    }
    throw failure;
  }

  async function install(signal, report) {
    if (navigator.onLine === false) throw new PackError('offline');
    await worker();
    navigator.storage?.persist?.().catch(() => {});
    const manifest = await latest(signal);
    const bucket = PREFIX + manifest.id;
    await write(META, at('pack-pending.json'), JSON.stringify(manifest));
    // Some WebKit storage modes resolve put() but immediately lose the entry.
    // Check the first write before using a player's data for the full download.
    if ((await read('pack-pending.json', META))?.id !== manifest.id) throw new PackError('storage');
    const pointer = await read('pack-active.json', META);
    const active = pointer && await read('pack-files.json', pointer.bucket);
    const inUse = new Map(active?.files.map(f => [keyOf(f), f[1]]));
    const own = await caches.open(bucket), shared = await caches.open(ASSETS);
    const overrides = new Set();
    // Kept until the next update, for a page still running it.
    const previous = pointer?.bucket === bucket ? pointer.previous : pointer?.bucket;
    const progress = {phase:'checking', doneFiles:0, totalFiles:manifest.files.length, doneBytes:0, totalBytes:manifest.bytes};
    report({...progress});

    async function store(file, stop) {
      const key = keyOf(file);
      if (await matching(await own.match(key), file)) {
        if (heavy(file)) overrides.add(key);
        return;
      }
      if (heavy(file) && await matching(await shared.match(key), file)) return;
      let found = pointer && await matching(await caches.match(key, {cacheName:pointer.bucket}), file);
      found ||= await matching(await caches.match(key), file);
      if (!found) {
        progress.phase = 'downloading';
        found = await fetchFile(file, stop);
      }
      // Never overwrite bytes the installed copy still needs under the same key.
      const aside = heavy(file) && inUse.has(key) && inUse.get(key) !== file[1];
      const target = !heavy(file) || aside ? own : shared;
      await target.put(key, new Response(found.bytes, {headers:{
        'Content-Type':found.type, 'Content-Length':String(found.bytes.byteLength)}}));
      if (aside) overrides.add(key);
    }

    const stopper = new AbortController(), stop = () => stopper.abort();
    signal.addEventListener('abort', stop, {once:true});
    let next = 0, failure = null;
    await Promise.all(Array.from({length:4}, async () => {
      while (!failure && !signal.aborted && next < manifest.files.length) {
        const file = manifest.files[next++];
        try {
          await store(file, stopper.signal);
          progress.doneFiles++;
          progress.doneBytes += file[2];
          report({...progress});
        } catch (error) {
          failure ||= error;
          stop();
        }
      }
    }));
    signal.removeEventListener('abort', stop);
    if (signal.aborted) throw new PackError('cancelled');
    if (failure) throw failure;

    await write(bucket, at('pack-files.json'), JSON.stringify(manifest));
    if ((await read('pack-files.json', bucket))?.id !== manifest.id || !await complete(manifest, bucket))
      throw new PackError('storage');
    if (signal.aborted) throw new PackError('cancelled');
    // The swap: one write moves offline play to the new copy.
    await point({id:manifest.id, bucket, previous, overrides:[...overrides]});
    if ((await read('pack-active.json', META))?.bucket !== bucket) throw new PackError('storage');
    try { await tidy(manifest, bucket, previous, overrides); }
    catch { /* The new copy is already live. Leftovers go next time. */ }
    report({...progress, phase:'done'});
  }

  async function tidy(manifest, bucket, previous, overrides) {
    const own = await caches.open(bucket), shared = await caches.open(ASSETS);
    for (const key of overrides) await shared.put(key, await own.match(key));
    await point({id:manifest.id, bucket, previous, overrides:[]});
    for (const key of overrides) await own.delete(key);
    // Drop superseded versions of large files so they are not stored twice.
    const current = new Map(manifest.files.filter(heavy).map(f => [at(f[0]), keyOf(f)]));
    for (const request of await shared.keys()) {
      const key = current.get(bare(request.url));
      if (key && key !== request.url) await shared.delete(request);
    }
    const keep = [META, bucket, previous];
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && !keep.includes(name)) await caches.delete(name);
    }
    const meta = await caches.open(META);
    for (const request of await meta.keys()) {
      if (request.url.startsWith(at('pin-')) && !keep.includes(await (await meta.match(request)).text()))
        await meta.delete(request);
    }
    await meta.delete(at('pack-pending.json'));
  }

  function download({signal = new AbortController().signal, onProgress} = {}) {
    if (!supported()) return Promise.reject(new PackError('unsupported'));
    if (onProgress) listeners.add(onProgress);
    // A second call joins the download in progress; the first caller's signal controls it.
    running ||= (async () => {
      const report = progress => listeners.forEach(listen => {
        try { listen(progress); } catch { /* A UI error must not stop the download. */ }
      });
      try {
        const work = () => install(signal, report);
        // Two tabs must not tidy each other's files.
        if (navigator.locks) await navigator.locks.request('pocketrealms-pack', {signal}, work);
        else await work();
      } catch (error) {
        if (signal.aborted) throw new PackError('cancelled', undefined, error);
        if (error instanceof PackError) throw error;
        throw new PackError(error?.name === 'QuotaExceededError' ? 'quota' : 'unsupported', undefined, error);
      } finally {
        running = null;
        listeners.clear();
      }
      return status({check:false});
    })();
    return running;
  }

  return {status, download};
}
