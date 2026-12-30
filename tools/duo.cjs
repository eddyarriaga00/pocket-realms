const { webkit, chromium } = require('playwright');
const assert = require('node:assert/strict');

async function main() {
  const browser = process.env.CHROMIUM
    ? await chromium.launch({ executablePath: process.env.CHROMIUM })
    : await webkit.launch({executablePath:process.env.WEBKIT});
  try {
    const sizes = [[382,580],[594,368],[669,867],[951,585],[385,571],[669,951],[951,669]];
    const page = await browser.newPage({ isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('https://**', route => route.abort());
    await page.route('**/js/launch.js', route => route.fulfill({contentType:'text/javascript',body:'export const choice = new Promise(() => {});'}));
    await page.goto((process.argv[2] || 'http://127.0.0.1:8175') + '/play.html');
    await page.evaluate(async canon => {
      const { openIntro } = await import('./js/eclipse/intro.js');
      document.querySelector('#boot').style.display = 'none';
      document.querySelector('#start').style.display = 'none';
      document.body.classList.add('r3d');
      window.finished = 0;
      window.openIntro = openIntro;
      openIntro(() => window.finished++, {canon});
      window.leaks = [];
      window.addEventListener('keydown', e => leaks.push(e.key));
      await document.fonts.ready;
    }, !!process.env.CANON);
    for (let i = 1; i <= 6; i++) {
      for (const [width,height] of sizes) {
        await page.setViewportSize({width,height});
        const issue = await page.evaluate(async () => {
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const d = document.querySelector('#chronicle');
          const box = s => d.querySelector(s).getBoundingClientRect();
          const top = box('.ch-when').top - box('header').bottom;
          const bottom = box('footer').top - box('p').bottom;
          const prev=box('.ch-back'), next=box('.ch-next');
          const gap=next.left-(prev.width?prev.right:box('footer').left);
          if(next.right>innerWidth || prev.width && prev.height<44)return {gap,prev,next};
          if (Math.min(top,bottom,gap) < 0 || box('footer').bottom > innerHeight)
            return { top, bottom, gap };
        });
        if (issue) errors.push({i,width,...issue});
      }
      await page.waitForSelector('#chronicle.read .ch-next[aria-disabled="false"]',{timeout:60000});
      await page.evaluate(i => {
        const d = document.querySelector('#chronicle');
        if (!d.querySelector('header small').textContent.includes(i + ' / 6')) throw Error('Skipped page');
        if (d.querySelector('p span:not(.on)')) d.querySelector('.ch-next').click();
        d.querySelector('.ch-next').click();
        if (d.querySelectorAll('.ch-svg:not(.out)').length !== 1) throw Error('Stacked illustrations');
        if (!d.querySelector('.ch-svg:not(.out) img') && d.querySelectorAll('.ch-svg:not(.out) .ink-plane').length !== 3) throw Error('Missing depth plane');
      }, i);
    }
    await page.waitForFunction(() => window.finished === 1);
    await page.evaluate(() => openIntro(() => window.finished++, { replay: true }));
    await page.locator('#chronicle.in').waitFor();
    await page.locator('.ch-skip').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.finished === 2, null, {timeout:3000});
    assert.deepEqual(await page.evaluate(() => leaks), []);
    await page.setViewportSize({ width: 594, height: 368 });
    await page.evaluate(() => openIntro(() => window.finished++));
    await require('./read-intro.cjs')(page);
    await page.waitForFunction(() => window.finished === 3, null, {timeout:3000});
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(()=>openIntro(()=>window.finished++));
    await page.locator('#chronicle.in').waitFor();
    assert.equal(await page.locator('#chronicle p span:not(.on)').count(),0);
    await page.waitForSelector('.ch-next[aria-disabled="false"]',{timeout:60000});
    await page.keyboard.press('ArrowRight');
    await page.locator('.ch-back').tap();
    assert.equal(await page.locator('#chronicle h2').innerText(),'The silver mountains');
    await page.waitForSelector('.ch-next[aria-disabled="false"]',{timeout:60000});
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('.ch-back').isVisible(),false);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#chronicle').count(),1);
    await require('./read-intro.cjs')(page);
    await page.waitForFunction(()=>window.finished===4,null,{timeout:3000});
    assert.deepEqual(await page.evaluate(()=>leaks),[]);
    assert.deepEqual(errors, []);
    console.log('Six Chronicle pages across seven Duo layouts passed');
  } finally {
    await browser.close();
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
