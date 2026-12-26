// Run against a local game server with fresh browser storage. Sample every
// painted frame, since checking the last screenshot alone misses a font swap.
const assert = require('node:assert/strict');
const engine = process.env.BROWSER || 'webkit';
const { [engine]: browserType } = require('playwright');
const base = process.argv[2] || 'http://127.0.0.1:8203';

async function exercise(browser, width, height, delay) {
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: true, hasTouch: true, serviceWorkers: 'block',
  });
  const errors = [], requests = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => {
    if (r.resourceType() === 'font' || /fonts\.(googleapis|gstatic)/.test(r.url())) requests.push(r.url());
  });
  await page.route('https://**', route => route.abort());
  await page.route('**/*.woff2', async route => {
    if (!delay) return route.abort();
    await new Promise(resolve => setTimeout(resolve, delay));
    await route.continue();
  });
  await page.addInitScript(() => {
    const samples = window.typeSamples = [];
    function sample() {
      const title = document.querySelector('#start.ready #landing header h1');
      if (title?.offsetWidth) {
        const range = document.createRange();
        range.selectNodeContents(title);
        const width = range.getBoundingClientRect().width;
        samples.push([width, document.querySelector('#tapTxt').offsetWidth, document.fonts.size]);
      }
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  await page.goto(base + '/play.html', { waitUntil:'domcontentloaded' });
  await page.waitForSelector('#start.ready #tapGo', { timeout:6000 });
  await page.waitForTimeout(350);
  const loaded = delay > 0 && delay < 1600;
  if (loaded) {
    for (const [open, heading, back] of [
      ['#bSaves','#saves h2','#saves [data-back]'],
      ['[data-options="access"]','#optionsTitle','#options header button'],
      ['#tapGo','#creator #optAvatar [aria-pressed=true] b','#pickBack'],
      ['#bSaves','#saves h2','#saves [data-back]'],
    ]) {
      await page.tap(open);
      await page.waitForSelector(heading);
      assert.match(await page.locator(heading).evaluate(el => getComputedStyle(el).fontFamily), /^"?Cinzel/);
      await page.tap(back);
    }
    // Check computed styles while the game switches HUD modes, including
    // the frame between clearing the old class and applying the next one.
    const styles = await page.evaluate(() => {
      const old = document.body.className;
      const family = sel => getComputedStyle(document.querySelector(sel)).fontFamily;
      const results = ['forestPath','','eclipseRoam','termHud'].map(mode => {
        document.body.className = 'r3d ' + mode;
        return ['#mTitle','#jTitle','#bag','#journal'].map(family);
      });
      document.body.className = old;
      return results;
    });
    for (const [bag, journal, body, entries] of styles) {
      for (const title of [bag,journal]) assert.match(title, /^"?Cinzel/);
      for (const copy of [body,entries]) assert.match(copy, /^"?EB Garamond/);
    }
  } else {
    await page.tap('#bSaves');
    await page.tap('#saves [data-back]');
    await page.waitForTimeout(800);
  }
  const frames = await page.evaluate(() => window.typeSamples);
  assert.ok(frames.length > 1);
  assert.equal(new Set(frames.map(f => f.join())).size, 1, 'title or CTA changed after first paint');
  assert.equal(frames[0][2], loaded ? 5 : 0);
  assert.equal(new Set(requests).size, 5);
  assert.ok(requests.every(url => url.startsWith(base + '/fonts/')));
  assert.deepEqual(errors, []);
  console.log(engine, width, height, delay + 'ms', frames.length, 'stable frames', frames[0]);
  await page.close();
}

(async () => {
  const browser = await browserType.launch({ executablePath:process.env[engine.toUpperCase()] });
  try {
    await exercise(browser,435,640,800);
    await exercise(browser,640,435,450);
    await exercise(browser,435,640,2100);
    await exercise(browser,640,435,0);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
