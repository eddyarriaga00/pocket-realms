const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const stubRenderer = require('./stub-renderer.cjs');

async function main() {
  const webgl = process.argv.includes('--webgl');
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 568, height: 320 }, hasTouch: true });
    page.setDefaultTimeout(webgl ? 150000 : 10000);
    const errors = [];
    page.on('pageerror', error => { errors.push(error.message); console.error(error.message); });
    if (webgl) {
      await page.addInitScript(() => {
        Object.defineProperty(window, 'game', { get: () => window.__game });
        window.addEventListener('webglcontextlost', () => { window.lostContext = true; }, true);
      });
    } else {
      await stubRenderer(page);
    }
    await page.addInitScript(() => {
      const key = 'pocketrealms.save.v2';
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        name: 'Climber', lvl: 8, x: 0, y: 0, hp: 100, food: 80, warm: 95, day: 1, t: 0.2,
        inv: { wood: 12 }, stats: { cutCity: 1, nq: { on: {}, done: { s1: 1 } } },
      }));
    });
    const resume = async () => {
      await page.locator('#start.ready #tapGo').tap();
      await page.locator('body.playing').waitFor();
    };
    // Instrument only the test page. Timings cover CPU calls, not GPU completion.
    await page.route('**/js/game.js', async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: await response.text() + `
        const profile = window.profile = { frames: 0, times: {}, writes: {} };
        function timed(key, fn) {
          return (...args) => {
            if (!profile.active) return fn(...args);
            const start = performance.now();
            const result = fn(...args);
            (profile.times[key] ||= []).push(performance.now() - start);
            if (key === 'draw') profile.frames++;
            return result;
          };
        }
        update = timed('update', update);
        draw = timed('draw', draw);
        hud = timed('hud', hud);
        drawMini = timed('mini', drawMini);
      ` });
    });
    await page.goto('http://localhost:8100/play.html?nodive&floor=1');
    await resume();
    const frames = webgl ? 12 : 90;
    const data = await page.evaluate(async frames => {
      const next = () => new Promise(resolve => requestAnimationFrame(resolve));
      for (let i = 0; i < 6; i++) await next();
      const p = window.profile;
      const observer = new MutationObserver(records => {
        for (const { target } of records) {
          const key = target.closest('[id]')?.id;
          if (key) p.writes[key] = (p.writes[key] || 0) + 1;
        }
      });
      observer.observe(document.body, { subtree: true, childList: true });
      p.active = true;
      const start = performance.now();
      while (p.frames < frames) await next();
      p.active = false;
      observer.disconnect();
      p.elapsed = performance.now() - start;
      return p;
    }, frames);
    console.log(webgl ? 'WebGL' : 'stub', data.frames, 'frames in', Math.round(data.elapsed), 'ms');
    for (const [name, times] of Object.entries(data.times)) {
      times.sort((a, b) => a - b);
      console.log(name, times.length, 'calls, median ms', times[Math.floor(times.length / 2)].toFixed(2));
    }
    console.log('Child list changes', Object.entries(data.writes).sort((a, b) => b[1] - a[1]).slice(0, 12));
    assert.equal(data.times.mini.length, frames);
    if (!webgl) {
      assert((data.writes.hpNum || 0) < frames / 2, 'Health text rewritten on idle frames');
      await page.evaluate(() => {
        game.P.hp = 41;
        document.querySelector('#mini').style.width = '64px';
      });
      await page.waitForFunction(() => {
        const map = document.querySelector('#mini');
        const hp = document.querySelector('#hpNum');
        return map.width === 64 && map.height === 64 && game.P.hp < 50 && hp.textContent === Math.ceil(game.P.hp) + '/' + game.P.maxHp;
      });
    }
    assert.equal(await page.evaluate(() => !!window.lostContext), false);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
