// Test the title UI without waiting for WebGL. Keep portrait dimensions realistic.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce' });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/world3d.js', route => route.fulfill({
      contentType: 'text/javascript',
      body: 'export const createR3D = game => { window.player = game.P; return new Promise(() => {}); };',
    }));
    await page.route('https://**', route => route.abort());
    await page.addInitScript(() => {
      localStorage.setItem('pocketrealms.save.v2', JSON.stringify({
        name: 'Wanderer', inv: {}, x: 100, y: 100, hp: 90, food: 80, warm: 80, day: 24, t: 0.1,
      }));
    });
    await page.goto('http://localhost:8100/play.html?nodive');
    await page.evaluate(() => {
      document.querySelector('#boot').style.display = 'none';
      document.querySelector('#start').classList.add('ready');
      for (const button of document.querySelectorAll('#optAvatar button')) {
        button.innerHTML = `<canvas width="192" height="248"></canvas><b>${button.textContent}</b><small>Storm dancer · Electro</small>`;
      }
    });
    for (const [width, height] of [[568, 320], [667, 375], [844, 390], [320, 568], [360, 640], [1280, 720]]) {
      await page.setViewportSize({ width, height });
      const logo = await page.locator('.logo h1').boundingBox();
      const name = await page.locator('#contName').boundingBox();
      assert(logo.x + logo.width <= name.x || logo.y + logo.height <= name.y, 'overlap at ' + width);
      await page.locator('#bHelp').tap();
      assert(await page.locator('#helpPop').isVisible());
      await page.keyboard.press('Escape');
      assert(await page.locator('#helpPop').isHidden());
      await page.locator('#editLook').tap();
      assert(await page.locator('#optAvatar .on').evaluate(el => el === document.activeElement));
      for (const id of ['pickBack', 'shuffle', 'enter', 'name']) {
        const reachable = await page.locator('#' + id).evaluate(el => {
          const r = el.getBoundingClientRect();
          return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth &&
            document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === el;
        });
        assert(reachable, id + ' unreachable at ' + width);
      }
      await page.locator('#shuffle').tap();
      assert(await page.locator('#helpPop').isHidden());
      await page.locator('#name').focus();
      await page.keyboard.press('Escape');
      assert(await page.locator('#editLook').evaluate(el => el === document.activeElement));
      console.log(width, height, 'passed');
    }
    await page.locator('#bSnd').tap();
    assert.equal(await page.evaluate(() => localStorage.getItem('pocketrealms.muted')), '1');
    await page.locator('#tapGo').tap();
    await page.locator('body.playing').waitFor();
    const controls = await page.evaluate(() => {
      const press = code => {
        window.dispatchEvent(new KeyboardEvent('keydown', { code }));
        window.dispatchEvent(new KeyboardEvent('keyup', { code }));
      };
      press('KeyK');
      const mounted = !!window.player.board;
      press('KeyK');
      const dismountDash = window.player.dashCd > 0;
      press('KeyL');
      return { mounted, dismountDash, journal: document.querySelector('#journal').classList.contains('open') };
    });
    assert.deepEqual(controls, { mounted: true, dismountDash: false, journal: false });
    await page.keyboard.press('n');
    await page.locator('#journal.open').waitFor();
    await page.keyboard.press('n');
    await page.keyboard.press('b');
    await page.keyboard.press('6');
    await page.locator('[data-set="lefty"]').click();
    assert(await page.locator('body.lefty').count());
    await page.reload();
    assert(await page.locator('body.lefty').count());
    assert.match(await page.locator('#bSnd').textContent(), /off/);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
