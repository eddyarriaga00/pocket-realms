const { chromium } = require('playwright');
const assert = require('node:assert/strict');
async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 568, height: 320 }, hasTouch: true });
    page.setDefaultTimeout(150000);
    const errors = [];
    page.on('pageerror', error => { errors.push(error.message); console.error(error.message); });
    await page.addInitScript(() => {
      Object.defineProperty(window, 'game', { get: () => window.__game });
      window.addEventListener('webglcontextlost', () => { window.lostContext = true; }, true);
    });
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
    // Compress sustained frame timing sequences into individual rendered steps.
    await page.route('**/world3d.js', async route => {
      const response = await route.fetch();
      const body = (await response.text())
        .replace('now - startedAt > 6000 && sampleQuality(raw, prK, tier)', `(() => {
          const dt = window.testSeconds;
          if (!dt) return;
          window.testSeconds = 0;
          for (let i = 0; i < 400; i++) {
            const change = sampleQuality(dt, prK, tier);
            if (change) return change;
          }
        })()`)
        .replace('api.perf = () => ({', 'api.perf = () => ({ shadows: sun.castShadow,');
      await route.fulfill({ response, body });
    });
    await page.goto('http://localhost:8100/play.html?nodive&floor=1');
    await resume();
    for (const [scale, tier, seconds] of [
      [1, 0, 0], [0.9, 0, 0.125], [0.8, 0, 0.125], [0.7, 0, 0.125],
      [0.6, 0, 0.125], [0.6, 1, 0.125], [0.6, 2, 0.125], [0.6, 3, 0.125],
      [0.6, 2, 0.016], [0.6, 1, 0.016], [0.6, 0, 0.016], [0.7, 0, 0.016],
    ]) {
      const result = await page.evaluate(async seconds => {
        window.testSeconds = seconds;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const { prK, tier, post, shadows } = window.__r3.perf();
        return [prK, tier, post, shadows, document.querySelector('#gl').width];
      }, seconds);
      console.log(result);
      assert.deepEqual(result, [scale, tier, tier === 0, tier < 3, Math.floor(568 * scale)]);
    }
    assert.equal(await page.evaluate(() => !!window.lostContext), false);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
