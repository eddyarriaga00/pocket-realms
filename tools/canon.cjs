const {chromium} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({
      viewport: {width: 435, height: 640}, hasTouch: true, isMobile: true, serviceWorkers: 'block'
    });
    page.setDefaultTimeout(150000);
    const errors = [];
    page.on('pageerror', e => { errors.push(e.message); console.error(e.stack); });
    page.on('console', m => {
      if (/Game frame failed/.test(m.text())) { errors.push(m.text()); console.error(m.text()); }
    });
    await page.route('https://**', r => r.abort());
    const cottage=!!process.env.COTTAGE;
    if(cottage)await page.route('**/js/game.js*',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:await response.text()+`
        window.lastWinter=()=>{
          chapterCardEnd();
          const c=P.stats.lostForest.child;
          c.beat=CHILD.length-1;
          c.said={firstBridge:'mine'};
          childEnter();
        };`});
    });
    await page.goto((process.argv[2] || 'http://127.0.0.1:8175') + (process.env.PICK || cottage ? '/play.html' : '/play.html?canon'));
    await page.tap('#start.ready #tapGo');
    if(process.env.PICK){
      assert.equal(await page.inputValue('#storyStart'),'child');
      await page.selectOption('#storyStart','canon');
    }
    await page.tap('#enter');
    // On software GPUs the scene can take several seconds per frame. Keep the simulation and input running.
    await page.waitForSelector('#chronicle.in');
    if (process.env.LOGIC_ONLY) await page.evaluate(() => { __r3.render = () => {}; });
    await page.tap('#chronicle.in .ch-skip');
    await page.waitForSelector('#chronicle', {state:'detached'});
    if(cottage){
      await page.waitForSelector('body.meadowHunt');
      await page.evaluate(()=>lastWinter());
      await page.locator('#forestScene[open] button').first().tap();
      const f=await page.evaluate(()=>__game.P.stats.lostForest);
      assert.ok(f.child.done&&f.dawn.intro&&f.dawn.firstBridge==='mine'&&f.line==null);
    }
    for (const [verb, count] of [['Look', 2], ['Pull free', 1], ['Light', 3]]) {
      console.log(verb, await page.evaluate(() => [__game.P.y/16, document.querySelector('#bUse').textContent]));
      if (verb !== 'Look') {
        await page.evaluate(() => { __r3.cam.yaw = 0; });
        // Software GPU stalls can trigger the game's 2.5 s watchdog, which
        // releases held controls. Repeat the key as a physical keyboard would.
        await page.keyboard.down('w');
      }
      try {
        const limit = Date.now() + 240000;
        while (!await page.evaluate(v => document.querySelector('#bUse').textContent.includes(v), verb)) {
          assert.ok(Date.now() < limit, 'Missing action ' + verb);
          if (verb !== 'Look') await page.keyboard.down('w');
          await page.waitForTimeout(80);
        }
      } finally {
        await page.keyboard.up('w');
        console.log('Position',await page.evaluate(() => [__game.P.x/16,__game.P.y/16,__r3.cam.yaw]));
      }
      await page.tap('#bUse');
      console.log('Used',verb,await page.evaluate(() => [__game.paused, __game.P.stats.lostForest.line]));
      for (let i = 0; i < count; i++) {
        await page.locator('#forestScene[open] button').first().tap();
      }
      await page.waitForSelector('#forestScene', {state:'detached'});
    }
    const f = await page.evaluate(() => __game.P.stats.lostForest);
    assert.ok(f.dawn.intro && f.seen.waking && f.seen.reach);
    assert.equal(f.step, 1);
    assert.equal(f.age, 12);
    if(process.env.RESUME){
      await page.waitForFunction(()=>Object.values(localStorage).some(v=>v.includes('"reach"')&&v.includes('"dawn"')));
      await page.goto(new URL('play.html',page.url()).href);
      await page.tap('#start.ready #tapGo');
      await page.waitForFunction(()=>window.__game?.P?.stats?.lostForest?.dawn?.intro && document.querySelector('#bUse')?.textContent);
      const restored=await page.evaluate(()=>__game.P.stats.lostForest);
      assert.equal(restored.step,1);
      assert.ok(restored.seen.reach&&restored.seen.waking&&!!restored.child===cottage);
      assert.equal(await page.locator('#chronicle').count(),0);
      console.log('Restored age twelve on the unflagged URL');
    }
    assert.deepEqual(errors, []);
    console.log('Age twelve trail passed');
  } finally {
    await browser.close();
  }
})();
