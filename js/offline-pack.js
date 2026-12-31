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
  let job = null;

  async function read(path, cacheName) {
    const saved = await caches.match(at(path), {cacheName});
    return saved ? saved.json() : null;
  }
  async function write(cacheName, key, body, type = 'application/json') {
    const cache = await caches.open(cacheName);
    await cache.put(key, new Response(body, {headers:{'Content-Type':type}}));
  }
  const point = pointer => write(META, at('pack-active.json'), JSON.stringify(pointer));

  // Settles as soon as the caller gives up, whatever the browser is still doing.
  const abortable = (promise, signal) => new Promise((resolve, reject) => {
    const stop = () => reject(new PackError('cancelled'));
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', stop));
    if (signal.aborted) stop();
    else signal.addEventListener('abort', stop, {once:true});
  });

  async function ask(path, signal) {
    if (signal?.aborted) throw new PackError('cancelled');
    // A stalled connection must not leave the menu waiting.
    const stalled = new AbortController(), stop = () => stalled.abort();
    signal?.addEventListener('abort', stop, {once:true});
    const timer = setTimeout(stop, 20000);
    try {
      const response = await fetch(at(path) + '?pack=' + Date.now(),
        {cache:'no-store', credentials:'omit', signal:stalled.signal});
      return response.ok ? await response.json().catch(() => null) : null;
    } catch (error) {
      throw new PackError(signal?.aborted ? 'cancelled' : navigator.onLine === false ? 'offline' : 'network', path, error);
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', stop);
    }
  }
  async function latest(signal) {
    const manifest = await ask('offline-files.json', signal);
    // Anything else is a captive portal or a half-finished deploy.
    if (manifest?.version !== 1 || !manifest.files?.length) throw new PackError('server', 'offline-files.json');
    return manifest;
  }
  // The published release id, a few bytes instead of the whole file list.
  async function published(signal) {
    const marker = await ask('offline-version.json', signal);
    return marker?.version === 1 && typeof marker.id === 'string' ? marker.id : null;
  }
  // The list for the published release, from this device when it is already here.
  async function release(saved, signal) {
    const known = saved.filter(Boolean);
    const id = known.length ? await published(signal) : null;
    return known.find(m => m.id === id) || latest(signal);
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
      const pointer = await read('pack-active.json', META);
      pending = await read('pack-pending.json', META);
      if (pointer) active = await read('pack-files.json', pointer.bucket);
      result.offlineReady = !!active && await complete(active, pointer.bucket) &&
        !!await navigator.serviceWorker.getRegistration(base);
    } catch { /* Storage blocked: report what is known. */ }
    if (check && navigator.onLine !== false) newest = await release([active, pending]).catch(() => null);
    const known = newest || pending || active;
    result.id = active?.id || null;
    result.latestId = newest?.id || null;
    result.totalFiles = known?.files.length || 0;
    result.totalBytes = known?.bytes || 0;
    result.state = job ? 'downloading'
      : result.offlineReady ? (newest && newest.id !== active.id ? 'update' : 'ready')
      : active || pending ? 'partial' : 'none';
    if (result.state === 'update') {
      // The transfer can be smaller when a partial download or regular play
      // has already cached some of the new files.
      const hashes = new Set(active.files.map(f => f[1]));
      result.updateBytes = newest.files.reduce((n, f) => n + (hashes.has(f[1]) ? 0 : f[2]), 0);
    }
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
    if (!(await tell(registration, 'pack-protocol'))?.verify) throw new PackError('changed', 'sw.js');
    return registration;
  }
  const tell = (registration, type) => new Promise(resolve => {
    const channel = new MessageChannel(), timer = setTimeout(() => resolve(null), 10000);
    channel.port1.onmessage = e => { clearTimeout(timer); resolve(e.data); };
    registration.active.postMessage({type}, [channel.port2]);
  });

  // An offline page left open still reads its own copy. Would this update delete that?
  async function heldByPage(bucket, pointer, signal) {
    const keep = [META, bucket, pointer.bucket, pointer.bucket === bucket && pointer.previous];
    const doomed = (await caches.keys()).filter(n => n.startsWith(PREFIX) && !keep.includes(n));
    if (!doomed.length) return false;
    const pins = await abortable(worker().then(r => tell(r, 'pack-pins')), signal);
    return !pins?.buckets || pins.buckets.some(n => doomed.includes(n));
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
      if (attempt) await abortable(new Promise(resolve => setTimeout(resolve, 600 * attempt)), signal);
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

  // Large files that kept their name wait in the pack until the swap, then move to the shared cache.
  async function settle(pointer) {
    if (!pointer?.overrides?.length) return pointer;
    const own = await caches.open(pointer.bucket), shared = await caches.open(ASSETS);
    for (const key of pointer.overrides) {
      const saved = await own.match(key);
      if (saved) await shared.put(key, saved);
    }
    const settled = {...pointer, overrides:[]};
    await point(settled);
    for (const key of pointer.overrides) await own.delete(key);
    return settled;
  }

  // A download abandoned for a newer release: keep what still fits, free the rest first.
  async function adopt(manifest, bucket, keep, pending, signal) {
    const wanted = new Map(manifest.files.map(f => [keyOf(f), f]));
    const contents = new Map(manifest.files.map(f => [f[1], f]));
    const before = new Map(pending?.files.map(f => [keyOf(f), f[1]]));
    const own = await caches.open(bucket);
    for (const name of await caches.keys()) {
      if (!name.startsWith(PREFIX) || keep.includes(name)) continue;
      const left = await caches.open(name);
      for (const request of await left.keys()) {
        if (signal.aborted) throw new PackError('cancelled');
        const file = wanted.get(request.url) || contents.get(before.get(request.url));
        const found = file && await matching(await left.match(request), file);
        if (found) await save(own, keyOf(file), found);
        await left.delete(request);
      }
      await caches.delete(name);
    }
  }

  const save = (cache, key, found) => cache.put(key, new Response(found.bytes, {headers:{
    'Content-Type':found.type, 'Content-Length':String(found.bytes.byteLength)}}));

  // auto trusts unchanged large files without reading them; a manual download verifies everything.
  async function install(signal, report, {auto = false, manifest} = {}) {
    if (navigator.onLine === false) throw new PackError('offline');
    const registration = await abortable(worker(), signal);
    if (!auto) navigator.storage?.persist?.().catch(() => {});
    manifest ||= await latest(signal);
    const bucket = PREFIX + manifest.id;
    // An emptied WebKit cache can silently refuse to rewrite a disappeared
    // key. Recreate only empty stores, for both manual and automatic repairs.
    for (const name of [META, bucket]) {
      if (await caches.has(name) && !(await (await caches.open(name)).keys()).length)
        await caches.delete(name);
    }
    const pending = await read('pack-pending.json', META);
    await write(META, at('pack-pending.json'), JSON.stringify(manifest));
    // Some WebKit storage modes resolve put() but immediately lose the entry.
    // Check the first write before using a player's data for the full download.
    if ((await read('pack-pending.json', META))?.id !== manifest.id) throw new PackError('storage');
    const pointer = await settle(await read('pack-active.json', META));
    const active = pointer && await read('pack-files.json', pointer.bucket);
    const inUse = new Map(active?.files.map(f => [keyOf(f), f[1]]));
    // Where the same bytes may already be, under an older cache key or name.
    const elsewhere = new Map([...pending?.files || [], ...active?.files || []].map(f => [f[1], keyOf(f)]));
    const overrides = new Set();
    // Kept until the next update, for a page still running it.
    const previous = pointer?.bucket === bucket ? pointer.previous : pointer?.bucket;
    await adopt(manifest, bucket, [META, bucket, pointer?.bucket, pointer?.previous], pending, signal);
    const own = await caches.open(bucket), shared = await caches.open(ASSETS);
    const present = new Set(auto ? (await shared.keys()).map(r => r.url) : []);
    const todo = manifest.files.filter(f => !(heavy(f) && inUse.get(keyOf(f)) === f[1] && present.has(keyOf(f))));
    const progress = {phase:'checking', doneFiles:manifest.files.length - todo.length, totalFiles:manifest.files.length,
      doneBytes:manifest.bytes - todo.reduce((sum, f) => sum + f[2], 0), totalBytes:manifest.bytes,
      fetchedFiles:0, fetchedBytes:0};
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
      const old = elsewhere.get(file[1]);
      if (!found && old && old !== key) found = await matching(await caches.match(old), file);
      if (!found) {
        progress.phase = 'downloading';
        report({...progress});
        found = await fetchFile(file, stop);
        progress.fetchedFiles++;
        progress.fetchedBytes += file[2];
      }
      // Never overwrite bytes the installed copy still needs under the same key.
      const aside = heavy(file) && inUse.has(key) && inUse.get(key) !== file[1];
      await save(!heavy(file) || aside ? own : shared, key, found);
      if (aside) overrides.add(key);
    }

    const stopper = new AbortController(), stop = () => stopper.abort();
    if (signal.aborted) stop();
    signal.addEventListener('abort', stop, {once:true});
    let next = 0, failure = null;
    // An automatic update runs while the player is busy with the game.
    await Promise.all(Array.from({length:auto ? 2 : 4}, async () => {
      while (!failure && !signal.aborted && next < todo.length) {
        const file = todo[next++];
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
    const verified = await abortable(tell(registration, 'pack-verify'), signal);
    if (verified?.id !== manifest.id) throw new PackError('storage');
    // The swap: one write moves offline play to the new copy.
    const live = {id:manifest.id, bucket, previous, overrides:[...overrides]};
    await point(live);
    if ((await read('pack-active.json', META))?.bucket !== bucket) throw new PackError('storage');
    try { await tidy(manifest, live); }
    catch { /* The new copy is already live. Leftovers go next time. */ }
    report({...progress, phase:'done'});
  }

  async function tidy(manifest, pointer) {
    const {bucket, previous} = await settle(pointer);
    const shared = await caches.open(ASSETS);
    // Drop superseded versions of large files so they are not stored twice. Files the
    // release removed stay one more update, for a page still running the previous one.
    const current = new Map(manifest.files.filter(heavy).map(f => [at(f[0]), keyOf(f)]));
    const older = previous && await read('pack-files.json', previous);
    const recent = new Set(older?.files.map(f => at(f[0])));
    for (const request of await shared.keys()) {
      const path = bare(request.url), key = current.get(path);
      const removed = !key && path.startsWith(base) && (!previous || older && !recent.has(path));
      if (removed || key && key !== request.url) await shared.delete(request);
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

  // Bring an installed copy up to date. Never installs one.
  async function refresh(signal, report, previouslyInstalled) {
    const pointer = await read('pack-active.json', META);
    if (!pointer) {
      // Some older WebKit installs lost the page-only index on tab close.
      // A preference by itself must never trigger a new installation.
      if (!previouslyInstalled) return {result:'none'};
      const names = await caches.keys();
      if (!names.some(n => /^pocketrealms-pack-[0-9a-f]{12}$/.test(n)) || !names.includes(ASSETS) ||
          !(await (await caches.open(ASSETS)).keys()).length) return {result:'none'};
      await install(signal, report, {auto:true});
      return {result:'updated'};
    }
    if (navigator.onLine === false) throw new PackError('offline');
    const active = await read('pack-files.json', pointer.bucket);
    const pending = await read('pack-pending.json', META);
    const manifest = await release([active, pending], signal);
    if (manifest.id === active?.id && await complete(manifest, pointer.bucket) &&
        await navigator.serviceWorker.getRegistration(base)) {
      // Finish any tidying an earlier attempt left.
      if (pending || pointer.overrides?.length) await tidy(manifest, pointer).catch(() => {});
      return {result:'current', state:'ready', offlineReady:true, id:active.id, latestId:active.id,
        totalFiles:active.files.length, totalBytes:active.bytes};
    }
    if (await heldByPage(PREFIX + manifest.id, pointer, signal)) {
      // Remember the list so later launches ask only for the marker.
      await write(META, at('pack-pending.json'), JSON.stringify(manifest));
      return {result:'busy', deferred:true};
    }
    await install(signal, report, {auto:true, manifest});
    return {result:'updated'};
  }

  const report = progress => listeners.forEach(listen => {
    try { listen(progress); } catch { /* A UI error must not stop the download. */ }
  });

  // One job per page, and one across tabs: two must not tidy each other's files.
  function run(auto, work) {
    const controller = new AbortController(), {signal} = controller;
    const started = job = {auto, controller};
    started.promise = (async () => {
      try {
        if (!navigator.locks) return await work(signal);
        // An automatic update never queues behind another tab.
        return await navigator.locks.request('pocketrealms-pack', auto ? {ifAvailable:true} : {signal},
          lock => lock ? work(signal) : {result:'busy'});
      } catch (error) {
        if (signal.aborted) throw new PackError('cancelled', undefined, error);
        if (error instanceof PackError) throw error;
        throw new PackError(error?.name === 'QuotaExceededError' ? 'quota' : 'unsupported', undefined, error);
      } finally {
        job = null;
        listeners.clear();
      }
    })();
    return started;
  }
  function onAbort(signal, stop) {
    if (signal?.aborted) stop();
    else signal?.addEventListener('abort', stop, {once:true});
  }

  function download({signal, onProgress} = {}) {
    if (!supported()) return Promise.reject(new PackError('unsupported'));
    if (onProgress) listeners.add(onProgress);
    let current = job;
    if (!current) {
      current = run(false, stop => install(stop, report));
      current.outcome = current.promise.then(() => status({check:false}));
      onAbort(signal, () => current.controller.abort());
    } else if (current.auto) {
      // The player asked: their signal now controls the automatic update.
      current.auto = false;
      onAbort(signal, () => current.controller.abort());
      current.outcome = current.promise.then(({result}) =>
        result === 'updated' ? status({check:false}) : download({signal, onProgress}));
    }
    // A second call joins the download in progress; the first caller's signal controls it.
    return current.outcome;
  }

  async function summary({result, ...known}) {
    return {...known.state ? {} : await status({check:false}), ...known, result};
  }

  function update({signal, onProgress, previouslyInstalled = false} = {}) {
    if (!supported()) return Promise.resolve({result:'none', state:'unsupported', offlineReady:false});
    if (signal?.aborted) return Promise.reject(new PackError('cancelled'));
    if (job && !job.auto) return summary({result:'busy'});
    if (onProgress) listeners.add(onProgress);
    let current = job;
    if (!current) {
      current = run(true, stop => refresh(stop, report, previouslyInstalled));
      current.updated = current.promise.then(summary);
    }
    onAbort(signal, () => { if (current.auto) current.controller.abort(); });
    return current.updated;
  }

  return {status, download, update};
}
