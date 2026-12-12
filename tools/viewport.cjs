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
      if (!localStorage.getItem('pocketrealms.perf')) localStorage.setItem('pocketrealms.perf', JSON.stringify({ k: 0.6, t: 3 }));
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        name: 'Climber', lvl: 8, x: 0, y: 0, hp: 100, food: 80, warm: 95, day: 1, t: 0.2,
        inv: { wood: 12 }, stats: { cutCity: 1, nq: { on: {}, done: { s1: 1 } } },
      }));
    });
    const resume = async () => {
      await page.locator('#start.ready #tapGo').tap();
      await page.locator('body.playing').waitFor();
    };
    await page.goto('http://localhost:8100/play.html?nodive&floor=1');
    await resume();
    const issues = [];
    if (!webgl) {
      const elapsed = await page.evaluate(async () => {
        Object.defineProperty(document, 'hidden', { configurable: true, value: true });
        document.dispatchEvent(new Event('visibilitychange'));
        const start = game.time;
        await new Promise(resolve => setTimeout(resolve, 350));
        const delta = game.time - start;
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
        return delta;
      });
      if (elapsed) issues.push({ hiddenSimulationSeconds: elapsed });
      await page.evaluate(() => { window.beforeResume = game.time; });
      await page.waitForFunction(() => game.time > beforeResume);
    }
    if (webgl) {
      await page.reload();
      await resume();
      const { prK, tier } = await page.evaluate(() => window.__r3.perf());
      assert.deepEqual([prK, tier], [0.6, 3]);
    }
    await page.evaluate(() => {
      window.writes = {};
      const observer = new MutationObserver(records => {
        for (const { target } of records) writes[target.id] = (writes[target.id] || 0) + 1;
      });
      for (const el of document.querySelectorAll('#ui, #gl')) {
        observer.observe(el, { attributeFilter: ['width'] });
      }
    });
    for (const [width, height] of [[320, 568], [568, 320]]) {
      await page.evaluate(() => { window.writes = {}; });
      await page.setViewportSize({ width, height });
      await page.waitForFunction(w => document.querySelector('#ui').width === w, width);
      const result = await page.evaluate(async () => {
        dispatchEvent(new Event('resize'));
        await new Promise(resolve => requestAnimationFrame(resolve));
        const gl = document.querySelector('#gl');
        return { writes, buffer: gl && [gl.width, gl.height] };
      });
      if (webgl) assert.deepEqual(result.buffer, [Math.floor(width * 0.6), Math.floor(height * 0.6)]);
      if (result.writes.ui !== 1 || (webgl && result.writes.gl !== 1)) issues.push(result);
    }
    assert.equal(await page.evaluate(() => !!window.lostContext), false);
    assert.deepEqual(errors, []);
    assert.deepEqual(issues, []);
    console.log(webgl ? 'WebGL reload and rotation passed' : 'Visibility and rotation passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
