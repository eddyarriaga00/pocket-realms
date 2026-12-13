// A monkey test (after Pocket Basketball's tools/monkey.js): plays the game with seeded random touch input on a phone-size
// screen and reports anything that breaks: page errors, console errors, positions that stop being numbers, a frozen clock.
// Run from the repo root:  node tools/monkey.js [seed] [seconds]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), seed0 = +process.argv[2] || 1, SECS = +process.argv[3] || 90;
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/json', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); });
let sd = seed0 >>> 0; const R = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port, bad = [];
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  pg.on('pageerror', e => bad.push('PAGE ERROR ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon/.test(m.text())) bad.push('CONSOLE ' + m.text().slice(0, 200)); });
  await pg.goto(`http://127.0.0.1:${port}/play.html`); await pg.waitForFunction(() => window.__r3, null, { timeout: 150000 });
  await pg.waitForTimeout(2500); await pg.tap('#enter', { timeout: 150000 }); await pg.waitForTimeout(2500);
  const t0 = Date.now(), log = []; let lastClock = null, stuck = 0, n = 0;
  while (Date.now() - t0 < SECS * 1000) {
    const k = R(); n++;
    try {
      await pg.evaluate(() => { const a = document.querySelector('#cutSkip'), c = document.querySelector('#cineSkip'); if (a && document.body.classList.contains('cut')) a.click(); if (c && document.body.classList.contains('scene')) c.click(); const by = document.querySelector('#talkBtns [data-talk="bye"]') || (document.body.classList.contains('scene') && document.querySelector('#talkBtns button')); if (by) by.click(); });
      if (k < 0.5) { const a = R() * 6.283, r = 30 + R() * 25, x0 = 94, y0 = 660; await pg.touchscreen.tap(x0, y0).catch(() => {}); await pg.mouse.move(x0, y0); await pg.evaluate(([x0, y0, x1, y1, ms]) => new Promise(res => { const el = document.elementFromPoint(x0, y0); if (!el) return res(); const mk = (t, x, y) => el.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, isPrimary: true })); mk('pointerdown', x0, y0); mk('pointermove', x1, y1); setTimeout(() => { (document.elementFromPoint(x1, y1) || el).dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, pointerType: 'touch', clientX: x1, clientY: y1, bubbles: true })); mk('pointerup', x1, y1); res(); }, ms); }), [x0, y0, x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, 300 + R() * 1200]); }
      else if (k < 0.92) { const ids = ['#bAtk', '#bUse', '#bDash', '#bJump', '#bSprint', '#bSkill', '#bBurst']; const all = await pg.$$('#btns button'); const el = all.length ? all[(R() * all.length) | 0] : null; if (el && await el.isVisible().catch(() => false)) await el.tap({ timeout: 800, force: true }).catch(() => {}); }
      else await pg.touchscreen.tap(40 + R() * 310, 120 + R() * 600).catch(() => {});
    } catch (e) { bad.push('DRIVER ' + String(e).slice(0, 120)); }
    if (n % 8 === 0) { const st = await pg.evaluate(() => { const G = window.__game, P = G && G.P; return P ? { x: P.x, y: P.y, hp: P.hp, t: G.clock && G.clock.t, cls: document.body.className } : null; }).catch(() => null);
      if (st) { if (![st.x, st.y, st.hp].every(Number.isFinite)) bad.push('NaN STATE ' + JSON.stringify(st)); if (st.t === lastClock && !/scene|cut|menu|paused/.test(st.cls)) { if (++stuck === 12) bad.push('CLOCK STUCK at ' + st.t + ' body=' + st.cls); } else stuck = 0; lastClock = st.t; log.push(st.cls); } }
    await pg.waitForTimeout(120 + R() * 250);
  }
  const perf = await pg.evaluate(() => window.__r3.perf()).catch(() => null);
  await pg.screenshot({ path: path.join(process.env.MONKEY_OUT || '/tmp', 'monkey-' + seed0 + '.jpg'), type: 'jpeg', quality: 70 }).catch(() => {});
  const uniq = [...new Set(bad)]; console.log(JSON.stringify({ seed: seed0, secs: SECS, actions: n, problems: uniq.length, perf, states: [...new Set(log)].slice(0, 12) }, null, 1)); for (const x of uniq.slice(0, 25)) console.log(' - ' + x);
  await b.close(); srv.close(); process.exit(uniq.length ? 1 : 0);
})();
