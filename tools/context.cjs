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
      const key = 'pocketrealms.save.v2';
      localStorage.setItem('pocketrealms.perf', JSON.stringify({ k: 0.6, t: 3 }));
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        name: 'Climber', lvl: 8, x: 0, y: 0, hp: 100, food: 80, warm: 95, day: 1, t: 0.2,
        inv: { wood: 12 }, stats: { cutCity: 1, nq: { on: {}, done: { s1: 1 } } },
      }));
    });
    const resume = async () => {
      await page.locator('#start.ready #tapGo').tap();
      await page.locator('body.playing').waitFor();
    };
    await page.route('**/js/game.js', async route => {
      const response = await route.fetch();
      await route.fulfill({ response, body: await response.text() + '\nwindow.game = G3;' });
    });
    await page.goto('http://localhost:8100/play.html?nodive');
    await resume();
    const lost = await page.evaluate(async () => {
      const canvas = document.querySelector('#gl');
      const ext = canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
      window.testLoss = ext;
      const event = new Promise(resolve => canvas.addEventListener('webglcontextlost', () => resolve(), { once: true }));
      game.P.inv.wood = 123;
      ext.loseContext();
      await event;
      const start = game.time;
      dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyB' }));
      await new Promise(resolve => setTimeout(resolve, 600));
      return {
        delta: game.time - start,
        bag: document.querySelector('#bag').classList.contains('open'),
        wood: JSON.parse(localStorage.getItem('pocketrealms.save.v2')).inv.wood,
      };
    });
    console.log('During loss', lost);
    assert.deepEqual(lost, { delta: 0, bag: false, wood: 123 });
    assert(await page.locator('#graphicsRecovery').isVisible());
    await page.evaluate(() => {
      document.querySelector('#gl').addEventListener('webglcontextrestored', () => {
        window.restoredAt = game.time;
      }, { once: true });
      window.testLoss.restoreContext();
    });
    await page.waitForFunction(() => game.time > window.restoredAt);
    const visible = await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => {
      const gl = document.querySelector('#gl').getContext('webgl2');
      const pixels = new Uint8Array(4 * gl.drawingBufferWidth * gl.drawingBufferHeight);
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      resolve(new Set(new Uint32Array(pixels.buffer)).size > 30);
    })));
    assert(visible, 'Restored frame has no scene detail');
    await page.keyboard.press('b');
    await page.locator('#bag.open').waitFor();
    assert.equal(await page.evaluate(() => game.P.inv.wood), 123);
    assert.deepEqual(errors, []);
    assert.equal(await page.locator('#graphicsRecovery').count(), 0);
    console.log('WebGL loss, save, rendering and input recovery passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
