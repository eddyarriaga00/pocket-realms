// node tools/offline-pack.cjs   (BROWSER=webkit, or CHROME=/path/to/browser)
// The real worker and pack engine over a small private game under /pocket-realms/.
const {createServer} = require('node:http');
const {mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join, dirname, extname} = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const engines = require('playwright');

(async () => {
  const {buildManifest, buildMarker} = await import(pathToFileURL(join(__dirname, 'offline-manifest.mjs')));
  const root = mkdtempSync(join(tmpdir(), 'pack-'));
  const put = (path, body) => {
    mkdirSync(dirname(join(root, path)), {recursive:true});
    writeFileSync(join(root, path), body);
  };
  const publish = () => {
    const manifest = buildManifest(root);
    put('offline-files.json', manifest);
    put('offline-version.json', buildMarker(manifest));
  };
  for (const path of ['sw.js', 'js/offline-pack.js']) put(path, readFileSync(join(__dirname, '..', path)));
  put('index.html', '<!doctype html><title>Home</title>');
  put('play.html', '<!doctype html><title>Play</title><link rel="stylesheet" href="css/game.css">');
  put('css/game.css', 'body{color:red}');
  put('js/chapter.js', 'export default "one"');
  put('models/car.glb', 'car-one');
  put('sounds/step0.mp3', '0123456789');
  put('sounds/voice/cast/leo.mp3', 'voice-one');
  publish();

  const types = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json'};
  const net = {offline:false, broken:'', wrong:'', slow:'', seen:[], meta:[]};
  const server = createServer((req, res) => {
    if (net.offline) return req.socket.destroy();
    const url = new URL(req.url, 'http://x');
    let path = url.pathname.replace('/pocket-realms/', '') || 'index.html';
    if (url.searchParams.has('pack')) net.seen.push(path);
    if (/^offline-(files|version)\.json$/.test(path)) net.meta.push(path);
    if (path === net.broken) { res.writeHead(503); return res.end(); }
    let body;
    try { body = readFileSync(join(root, path)); }
    catch { res.writeHead(404); return res.end(); }
    res.writeHead(200, {'Content-Type':types[extname(path)] || 'application/octet-stream', 'Cache-Control':'no-store'});
    if (path === net.wrong) return res.end('captive portal');
    if (path === net.slow) return setTimeout(() => res.end(body), 3000);
    res.end(body);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://localhost:' + server.address().port + '/pocket-realms/';
  const browser = await engines[process.env.BROWSER || 'chromium'].launch(
    process.env.CHROME ? {executablePath:process.env.CHROME} : {});
  try {
    const context = await browser.newContext();
    let page = await context.newPage();
    await page.goto(base + 'index.html');
    const call = (name, options) => page.evaluate(async ([name, options]) => {
      window.pack ||= (await import('./js/offline-pack.js')).createOfflinePack();
      const controller = new AbortController(), progress = [];
      if (options?.cancel) setTimeout(() => controller.abort(), options.cancel);
      try {
        const status = name === 'status' ? await pack.status()
          : await pack[name]({signal:controller.signal, onProgress:p => progress.push(p)});
        return {...status, progress};
      } catch (error) { return {error:error.code, file:error.file}; }
    }, [name, options]);
    const get = (path, range) => page.evaluate(async ([path, range]) => {
      try {
        const r = await fetch(path, range ? {headers:{Range:range}} : {});
        return [r.status, await r.text()];
      } catch { return 'failed'; }
    }, [path, range]);
    const stored = () => page.evaluate(async () => {
      const result = {};
      for (const name of await caches.keys())
        result[name] = (await (await caches.open(name)).keys()).map(r => r.url.split('/pocket-realms/')[1]);
      return result;
    });
    const offlineGame = async (chapter, car, voice) => {
      net.offline = true;
      await page.goto(base + 'play.html?resume=1#camp');
      assert.equal(await page.title(), 'Play');
      assert.equal(await page.evaluate(async () => (await import('./js/chapter.js')).default), chapter);
      assert.deepEqual(await get('models/car.glb'), [200, car]);
      assert.deepEqual(await get('sounds/voice/cast/leo.mp3'), [200, voice]);
    };

    assert.equal((await call('status')).state, 'none');

    // A WebKit profile can silently discard writes. Stop before fetching any assets.
    await page.evaluate(() => {
      window.putBeforeProbe = Cache.prototype.put;
      Cache.prototype.put = async function () {};
    });
    net.seen = [];
    assert.equal((await call('download')).error, 'storage');
    assert.deepEqual(net.seen, ['offline-files.json']);
    await page.evaluate(() => { Cache.prototype.put = putBeforeProbe; });
    console.log('silent storage failure caught before download');

    // Interrupted first download, then resume without fetching finished files again.
    net.broken = 'sounds/step0.mp3';
    assert.deepEqual(await call('download'), {error:'server', file:net.broken});
    let status = await call('status');
    assert.equal(status.state, 'partial');
    assert.equal(status.offlineReady, false);
    net.broken = '';
    net.wrong = 'sounds/step0.mp3';
    assert.equal((await call('download')).error, 'changed');
    net.wrong = '';
    net.seen = [];
    status = await call('download');
    assert.equal(status.state, 'ready');
    assert.equal(status.offlineReady, true);
    assert.deepEqual(net.seen.filter(p => p !== 'offline-files.json'), ['sounds/step0.mp3']);
    const last = status.progress.at(-1);
    assert.equal(last.phase, 'done');
    assert.equal(last.doneFiles, last.totalFiles);
    assert.equal(last.doneBytes, last.totalBytes);
    console.log('resume passed');

    // Connected to a router that only returns a gateway error.
    net.broken = 'play.html';
    await page.goto(base + 'play.html?launch=home');
    assert.equal(await page.title(), 'Play');
    net.broken = '';
    await offlineGame('one', 'car-one', 'voice-one');
    assert.deepEqual(await get('sounds/step0.mp3', 'bytes=2-4'), [206, '234']);
    assert.deepEqual(await get('sounds/step0.mp3', 'bytes=7-'), [206, '789']);
    assert.deepEqual(await get('sounds/step0.mp3', 'bytes=-2'), [206, '89']);
    assert.equal((await get('sounds/step0.mp3', 'bytes=20-'))[0], 416);
    await page.goto(base + '?from=home');
    assert.equal(await page.title(), 'Home');
    status = await call('status');
    assert.equal(status.state, 'ready');
    console.log('offline reopen, query, directory and ranges passed');

    // A failed update leaves the old copy whole, including a file that kept its name.
    net.offline = false;
    put('js/chapter.js', 'export default "two"');
    put('models/car.glb', 'car-two');
    put('sounds/voice/cast/leo.mp3', 'voice-two');
    put('sounds/step0.mp3', 'abcdefghij');
    publish();
    await page.goto(base + 'index.html');
    assert.equal((await call('status')).state, 'update');
    net.broken = 'sounds/voice/cast/leo.mp3';
    assert.equal((await call('download')).error, 'server');
    await offlineGame('one', 'car-one', 'voice-one');
    assert.deepEqual(await get('sounds/step0.mp3'), [200, '0123456789']);
    console.log('interrupted update kept the old copy');

    // Browsers stop idle workers. A restarted one must remember which build the page runs.
    const restart = async target => {
      if ((process.env.BROWSER || 'chromium') !== 'chromium') return;
      const cdp = await context.newCDPSession(target);
      await cdp.send('ServiceWorker.enable');
      await cdp.send('ServiceWorker.stopAllWorkers');
      await cdp.detach();
    };

    // The signal returns: the page opened offline keeps one build.
    net.offline = false;
    net.broken = '';
    assert.deepEqual(await get('css/game.css'), [200, 'body{color:red}']);
    assert.deepEqual(await get('js/chapter.js'), [200, 'export default "one"']);
    await restart(page);
    assert.deepEqual(await get('js/chapter.js'), [200, 'export default "one"']);

    // Another tab finishes the update while the old page is still mid-session.
    const old = page;
    page = await context.newPage();
    await page.goto(base + 'index.html');
    status = await call('download');
    assert.equal(status.state, 'ready');
    net.offline = true;
    await restart(old);
    assert.equal(await old.evaluate(async () => (await import('./js/chapter.js')).default), 'one');
    await old.close();
    console.log('worker restart kept the old page on its build');
    await offlineGame('two', 'car-two', 'voice-two');
    assert.deepEqual(await get('sounds/step0.mp3'), [200, 'abcdefghij']);
    let saved = await stored();
    const buckets = Object.keys(saved).filter(n => /^pocketrealms-pack-(?!meta)/.test(n));
    assert.equal(buckets.length, 2, 'the new copy and the one an open page may still use');
    for (const name of buckets)
      assert.ok(!saved[name].some(p => /^(models|sounds)\//.test(p)), 'large files stored twice');
    const large = saved['pocketrealms-assets-v1'].map(p => p.split('?')[0]);
    assert.equal(large.length, new Set(large).size, 'superseded versions left behind');
    assert.ok(!Object.values(saved).flat().some(p => p.includes('pack=')));
    console.log('update swapped cleanly');

    // Eviction is noticed and repaired.
    net.offline = false;
    await page.goto(base + 'index.html');
    await page.evaluate(async () => {
      await (await caches.open('pocketrealms-assets-v1')).delete('models/car.glb', {ignoreSearch:true});
    });
    status = await call('status');
    assert.equal(status.state, 'partial');
    assert.equal(status.offlineReady, false);
    net.seen = [];
    assert.equal((await call('download')).state, 'ready');
    assert.deepEqual(net.seen.filter(p => p !== 'offline-files.json'), ['models/car.glb']);

    put('models/car.glb', 'car-three');
    publish();
    net.slow = 'models/car.glb';
    assert.equal((await call('download', {cancel:1000})).error, 'cancelled');
    assert.equal((await call('status')).offlineReady, true);
    net.slow = '';
    await page.evaluate(() => {
      window.realPut = Cache.prototype.put;
      Cache.prototype.put = async function(key, value) {
        if (String(key).includes('car.glb')) throw new DOMException('full', 'QuotaExceededError');
        return realPut.call(this, key, value);
      };
    });
    assert.equal((await call('download')).error, 'quota');
    await page.evaluate(() => { Cache.prototype.put = realPut; });
    assert.equal((await call('download')).state, 'ready');
    saved = await stored();
    assert.equal(Object.keys(saved).filter(n => /^pocketrealms-pack-(?!meta)/.test(n)).length, 2, 'older copies pile up');
    console.log('eviction, cancel and quota passed');

    // Automatic updates of an installed copy, in a clean profile.
    const fresh = await browser.newContext();
    page = await fresh.newPage();
    Object.assign(net, {offline:false, broken:'', wrong:'', slow:''});
    await page.goto(base + 'index.html');
    const update = async options => {
      net.seen = [];
      net.meta = [];
      const result = await call('update', options);
      return {...result, meta:net.meta, seen:net.seen.filter(p => p !== 'js/offline-pack.js')};
    };
    const MARKER = 'offline-version.json', LIST = 'offline-files.json';
    const release = changes => {
      for (const [path, body] of Object.entries(changes)) put(path, body);
      publish();
    };
    const assets = async () => ((await stored())['pocketrealms-assets-v1'] || []).sort();
    const packs = async () => Object.keys(await stored()).filter(n => /^pocketrealms-pack-(?!meta)/.test(n));

    let result = await update();
    assert.deepEqual([result.result, result.seen, result.meta], ['none', [], []]);
    assert.deepEqual(await packs(), []);
    release({'sounds/gone.mp3':'retired later'});
    net.broken = 'sounds/step0.mp3';
    assert.equal((await call('download')).error, 'server');
    net.broken = '';
    result = await update();
    assert.deepEqual([result.result, result.seen], ['none', []], 'an unfinished first download is not installed');
    assert.equal((await call('download')).state, 'ready');
    result = await update();
    assert.deepEqual([result.result, result.state, result.seen, result.progress], ['current', 'ready', [MARKER], []]);
    assert.deepEqual(result.meta, [MARKER]);
    console.log('no-op and current passed');

    // One changed file. Unchanged large files are neither fetched nor read back.
    release({'sounds/voice/cast/leo.mp3':'voice-three'});
    await page.evaluate(() => {
      window.read = [];
      window.realMatch = Cache.prototype.match;
      Cache.prototype.match = function(key, options) {
        read.push(String(key.url || key));
        return realMatch.call(this, key, options);
      };
    });
    result = await update();
    assert.deepEqual([result.result, result.seen], ['updated', [MARKER, LIST, 'sounds/voice/cast/leo.mp3']]);
    assert.deepEqual([result.progress.at(-1).fetchedFiles, result.progress.at(-1).fetchedBytes], [1, 11]);
    assert.deepEqual(await page.evaluate(() => {
      Cache.prototype.match = realMatch;
      return read.filter(url => /\/(models|sounds\/(step0|gone))/.test(url));
    }), []);
    console.log('changed-only update passed');

    // Interrupted, then resumed: the saved list and finished files are not fetched again.
    release({'models/car.glb':'car-four', 'sounds/voice/cast/leo.mp3':'voice-four'});
    net.broken = 'sounds/voice/cast/leo.mp3';
    result = await update();
    assert.deepEqual([result.error, result.seen.filter(p => p === 'models/car.glb').length], ['server', 1]);
    await offlineGame('two', 'car-three', 'voice-three');
    net.offline = false;
    net.broken = '';
    await page.goto(base + 'index.html');
    result = await update();
    assert.deepEqual([result.result, result.seen], ['updated', [MARKER, 'sounds/voice/cast/leo.mp3']]);
    console.log('resumed update passed');

    // A new cache key over the same bytes costs no file request and no second copy.
    const worker = readFileSync(join(root, 'sw.js'), 'utf8');
    release({'sw.js':worker.replace("'?speech=233'", "'?speech=999'")});
    result = await update();
    assert.deepEqual([result.result, result.seen], ['updated', [MARKER, LIST]]);
    assert.deepEqual((await assets()).filter(p => p.includes('leo')), ['sounds/voice/cast/leo.mp3?speech=999']);
    console.log('cache key change reused bytes');

    // Removed files stay for one more update, then go.
    rmSync(join(root, 'sounds/gone.mp3'));
    release({'js/chapter.js':'export default "five"'});
    assert.equal((await update()).result, 'updated');
    assert.ok((await assets()).includes('sounds/gone.mp3'));
    release({'js/chapter.js':'export default "six"'});
    assert.equal((await update()).result, 'updated');
    assert.ok(!(await assets()).includes('sounds/gone.mp3'));
    console.log('removed files cleared');

    // A partial update superseded by a newer release leaves no bucket or orphan behind.
    release({'models/extra.glb':'short lived', 'models/car.glb':'car-seven', 'sounds/voice/cast/leo.mp3':'voice-seven'});
    net.broken = 'sounds/voice/cast/leo.mp3';
    assert.equal((await update()).error, 'server');
    net.broken = '';
    assert.equal((await packs()).length, 3);
    rmSync(join(root, 'models/extra.glb'));
    release({'sounds/voice/cast/leo.mp3':'voice-eight'});
    result = await update();
    assert.deepEqual([result.result, result.seen], ['updated', [MARKER, LIST, 'sounds/voice/cast/leo.mp3']]);
    assert.equal((await packs()).length, 2);
    assert.ok(!(await assets()).some(p => p.includes('extra')));
    console.log('abandoned update reclaimed');

    // Eviction is repaired from the saved list.
    await page.evaluate(async () => {
      await (await caches.open('pocketrealms-assets-v1')).delete('models/car.glb', {ignoreSearch:true});
    });
    result = await update();
    assert.deepEqual([result.result, result.seen], ['updated', [MARKER, 'models/car.glb']]);
    // Evicted code is repaired too, although the marker has not moved.
    await page.evaluate(async () => {
      for (const name of await caches.keys()) if (name.startsWith('pocketrealms-pack-'))
        await (await caches.open(name)).delete('css/game.css');
    });
    result = await update();
    assert.deepEqual([result.result, result.offlineReady, result.meta], ['updated', true, [MARKER]]);

    release({'models/car.glb':'car-nine'});
    net.slow = 'models/car.glb';
    const began = Date.now();
    assert.equal((await update({cancel:500})).error, 'cancelled');
    assert.ok(Date.now() - began < 2000, 'abort was slow');
    assert.equal((await call('status')).offlineReady, true);
    net.slow = '';
    await page.evaluate(() => {
      window.realPut = Cache.prototype.put;
      Cache.prototype.put = async function(key, value) {
        if (String(key).includes('car.glb')) throw new DOMException('full', 'QuotaExceededError');
        return realPut.call(this, key, value);
      };
    });
    assert.equal((await update()).error, 'quota');
    assert.equal((await call('status')).offlineReady, true);
    await page.evaluate(() => { Cache.prototype.put = realPut; });

    // Another tab holding the lock, then the player taking over an automatic update.
    await page.evaluate(() => new Promise(held => navigator.locks.request('pocketrealms-pack',
      () => new Promise(release => { window.unlock = release; held(); }))));
    result = await update();
    assert.deepEqual([result.result, result.seen], ['busy', []]);
    await page.evaluate(() => unlock());
    net.slow = 'models/car.glb';
    assert.deepEqual(await page.evaluate(async () => {
      const automatic = new AbortController();
      const first = pack.update({signal:automatic.signal}), manual = pack.download();
      const during = (await pack.update()).result;
      automatic.abort();
      return [during, (await manual).state, (await first).result];
    }), ['busy', 'ready', 'updated']);
    net.slow = '';
    console.log('repair, abort, quota and locks passed');

    // An offline tab keeps its copy through later releases; the second update waits for it.
    const long = await browser.newContext();
    page = await long.newPage();
    await page.goto(base + 'index.html');
    release({'js/chapter.js':'export default "A"', 'sounds/old.mp3':'kept for A'});
    assert.equal((await call('download')).state, 'ready');
    const tab = await long.newPage();
    net.offline = true;
    await tab.goto(base + 'play.html');
    net.offline = false;
    rmSync(join(root, 'sounds/old.mp3'));
    release({'js/chapter.js':'export default "B"'});
    assert.equal((await update()).result, 'updated');
    release({'js/chapter.js':'export default "C"'});
    result = await update();
    assert.deepEqual([result.result, result.deferred, result.offlineReady, result.meta],
      ['busy', true, true, [MARKER, LIST]]);
    result = await update();
    assert.deepEqual([result.deferred, result.meta], [true, [MARKER]]);
    net.offline = true;
    assert.equal(await tab.evaluate(async () => (await import('./js/chapter.js')).default), 'A');
    assert.equal(await tab.evaluate(async () => (await fetch('sounds/old.mp3')).text()), 'kept for A');
    net.offline = false;
    await tab.close();
    result = await update();
    assert.deepEqual([result.result, result.meta], ['updated', [MARKER]]);
    console.log('open offline tab deferred the second update');
  } finally {
    await browser.close();
    server.close();
    rmSync(root, {recursive:true, force:true});
  }
})().catch(error => { console.error(error); process.exit(1); });
