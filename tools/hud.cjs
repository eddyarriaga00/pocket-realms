const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const stubRenderer = require('./stub-renderer.cjs');

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage({ viewport: { width: 568, height: 320 }, hasTouch: true });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await stubRenderer(page);
    await page.addInitScript(() => {
      const key = 'pocketrealms.save.v2';
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        name: 'Camper', x: 0, y: 0, hp: 95, food: 45, warm: 60, t: 0.2, day: 1,
        inv: { wood: 12, stone: 8, berry: 10, gel: 10, coin: 100 },
        stats: { cutCity: 1, nq: { on: {}, done: { s1: 1 } } },
      }));
    });
    const resume = async () => {
      await page.locator('#start.ready #tapGo').tap();
      await page.locator('body.playing').waitFor();
    };
    await page.goto('http://localhost:8100/play.html?nodive');
    await resume();
    await page.evaluate(() => {
      const { P, world } = game;
      const gate = world.objects.find(o => o.type === 'gate');
      P.x = gate.x;
      P.y = gate.y + 16;
    });
    await page.waitForTimeout(900);
    const misses = [];
    for (const [width, height] of [[568, 320], [667, 375], [844, 390], [915, 412]]) {
      await page.setViewportSize({ width, height });
      for (const lefty of [false, true]) {
        for (const scale of [0.85, 1, 1.15, 1.3]) {
          const blocked = await page.evaluate(({ lefty, scale }) => {
            document.body.classList.toggle('lefty', lefty);
            document.documentElement.style.setProperty('--ui', scale);
            const selectors = '#heroes button, #mini, #bPhone, #zoomPill button, #hotbar button, #btns button, #quest';
            return [...document.querySelectorAll(selectors)].flatMap(el => {
              const r = el.getBoundingClientRect();
              if (!r.width || !r.height) return [];
              const target = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
              if (r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && el.contains(target)) return [];
              return [el.id || el.getAttribute('aria-label') || el.className];
            });
          }, { lefty, scale });
          if (blocked.length) misses.push({ width, lefty, scale, blocked });
        }
      }
    }
    assert.deepEqual(misses, []);
    // Force every character onto the same pixel and inspect the text actually drawn.
    const tags = await page.evaluate(async () => {
      const ctx = document.querySelector('#ui').getContext('2d');
      const names = new Set([...game.npcs, ...game.bots].map(actor => actor.name));
      const labels = [];
      for (const actor of [game.P, ...game.bots]) actor.sayT = 0;
      const original = ctx.strokeText;
      ctx.strokeText = function(text, x, y, ...args) {
        if (names.has(text.replace(/^★ /, ''))) labels.push(y);
        return original.call(this, text, x, y, ...args);
      };
      window.__r3.inView = () => true;
      window.__r3.toS = () => [455, 275, 8];
      await new Promise(resolve => requestAnimationFrame(resolve));
      return labels;
    });

    assert(tags.length > 1 && tags.length <= 3);
    assert.equal(new Set(tags).size, tags.length);
    const speech = await page.evaluate(async () => {
      const ctx = document.querySelector('#ui').getContext('2d');
      const original = ctx.fillText;
      const lines = [];
      ctx.fillText = function(text, x, y, ...args) {
        if (String(text).startsWith('Test line')) lines.push(y);
        return original.call(this, text, x, y, ...args);
      };
      for (const [index, actor] of [game.P, ...game.bots].entries()) {
        actor.say = 'Test line ' + index;
        actor.sayT = 3;
      }
      await new Promise(resolve => requestAnimationFrame(resolve));
      return lines;
    });
    assert.equal(speech.length, 3);
    assert.equal(new Set(speech).size, speech.length);
    assert.deepEqual(errors, []);
    console.log('32 landscape layouts and stacked name tags and speech passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
