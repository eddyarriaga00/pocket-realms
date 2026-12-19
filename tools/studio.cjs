// Stages stills for the story cards with the game's own models and saves them
// over icons/eclipse/<id>.webp. Usage: node tools/studio.cjs [id ...]  (server on :48252)
// OUT=dir writes JPEG proofs there instead of replacing the art.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const SHOTS = require('./studio-shots.cjs');
(async () => {
  const want = process.argv.slice(2), list = SHOTS.filter(s => !want.length || want.includes(s.id));
  const out = process.env.OUT, root = path.join(__dirname, '..');
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 620, height: 620 }, deviceScaleFactor: out ? 1 : 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  p.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)));
  await p.addInitScript(() => localStorage.setItem('pocketrealms.save.v2', JSON.stringify({ v: 3, wv: 3, name: 'S', x: 440.5 * 16, y: 206 * 16, hp: 100, maxHp: 100, food: 90, warm: 100, inv: {}, lvl: 1, floor: 1, t: .46, day: 1, look: { avatar: 0 }, stats: { opening: { done: true }, lostForest: { campaign: true, edition: 1, step: 3, age: 12, seen: {}, household: {}, home: { x: 7048, y: 3432 } } } })));
  await p.goto('http://127.0.0.1:48252/play.html?nochild'); await p.tap('#start.ready #tapGo', { timeout: 180000 });
  await p.waitForFunction(() => document.body.classList.contains('forestPath'), null, { timeout: 180000 });
  await p.addStyleTag({ content: 'body>*:not(canvas),#ui,#dive{visibility:hidden!important} body>canvas:not(#ui):not(#dive){visibility:visible!important}' });
  for (const s of list) {
    await p.evaluate(s => { const g = window.__game; g.enemiesL.length = 0; g.studio = { hour: s.hour, hero: s.hero, cast: s.cast || [], cam: { id: s.id, k: 1, ...s.cam, at: { x: s.cam.at[0], y: s.cam.at[1] } } };
      for (const [k, x, y] of s.foes || []) { const e = g.mkEnemy(k, x * 16, y * 16, true); e.stun = 1e9; e.fade = 1; g.push(e); } }, s);
    await p.waitForTimeout(+(process.env.WAIT || 9000));
    if (out) await p.screenshot({ path: path.join(out, s.id + '.jpg'), type: 'jpeg', quality: 82 });
    else { const png = await p.screenshot({ type: 'png' }); fs.writeFileSync(path.join(root, 'icons/eclipse', s.id + '.png'), png); }
    console.log('shot', s.id);
  }
  await b.close();
})();
