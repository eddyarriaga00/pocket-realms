const {chromium,webkit} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({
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
    page.on('requestfailed',r=>{
      if(r.resourceType()==='script'&&new URL(r.url()).origin===new URL(page.url()).origin)
        console.warn('Script request failed',new URL(r.url()).pathname,r.failure()?.errorText);
    });
    await page.route('https://**', r => r.abort());
    const style=process.env.STYLE||'full';
    assert.ok(['fast','mixed','full'].includes(style));
    const cottage=!!process.env.COTTAGE;
    if(cottage)await page.route('**/js/game.js*',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:await response.text()+`
        window.lastWinter=()=>{
          chapterCardEnd();
          const c=P.stats.lostForest.child;
          c.beat=CHILD.findIndex(b=>b.homeTrail);
          c.said={firstBridge:'mine',banner:'loose'};
          childEnter();
          for(let i=0;i<4;i++){
            const goal=childGoalPx();
            forestPlace(goal.x,goal.y);
            if(!childReady())throw Error('Missing home landmark '+i);
            childUse();
          }
        };`});
    });
    await page.goto((process.argv[2] || 'http://127.0.0.1:8175') + (process.env.PICK || cottage ? '/play.html' : '/play.html?canon'));
    await page.tap('#start.ready #tapGo');
    if(process.env.PICK){
      assert.equal(await page.inputValue('#storyStart'),'child');
      await page.selectOption('#storyStart','canon');
    }
    await page.tap('#enter');
    console.log('Launch',style,await page.evaluate(()=>document.querySelector('#start').className));
    // On software GPUs the scene can take several seconds per frame. Keep the simulation and input running.
    await page.waitForSelector('#chronicle.in');
    if (process.env.LOGIC_ONLY) await page.evaluate(() => { __r3.render = () => {}; });
    if(style==='mixed'){
      await page.tap('.ch-next');await page.tap('.ch-next');
    }
    await require('./read-intro.cjs')(page);
    await page.waitForSelector('#chronicle', {state:'detached'});
    if(cottage){
      await page.waitForSelector('body.meadowHunt');
      await page.evaluate(()=>lastWinter());
      const next=page.locator('#forestScene[open] footer button').first();
      await next.tap();await next.tap();
      for(let i=0;i<2;i++){
        await page.locator('.teaLive:not(.reading) .mk-hold').dispatchEvent('pointerdown',{pointerId:81});
        await page.waitForFunction(i=>__tea.lv[i]>.75,i,{timeout:12000});
        await page.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerup',{pointerId:81})));
      }
      const foot=page.locator('.teaLive:not(.reading) .cg-foot button');
      if(style!=='fast'){
        await foot.first().tap();await foot.first().tap();
        if(style==='full')await page.waitForFunction(()=>__game.P.stats.lostForest.child.threadAge===12);
      }
      await foot.last().tap();
      await page.waitForSelector('#forestScene.choice');
      const side=style==='fast'?0:1;
      await page.locator('#forestScene footer button').nth(side).tap();
      await next.tap();
      await page.waitForFunction(()=>__game.P.stats.lostForest.child.done);
      const f=await page.evaluate(()=>__game.P.stats.lostForest);
      assert.equal(f.child.said.lastSupper,side?'stool':'rag');
      console.log('Supper to rain',style,f.child.said.lastSupper);
      assert.ok(f.child.done&&f.dawn.intro&&f.dawn.firstBridge==='mine'&&f.line==null);
    }
    // The long road: each piece of evidence, the climb, the attack (missed once
    // on purpose), the run and the banners. Then the lamp, on foot.
    const longRoad = async () => {
      const until = async (label, fn, arg, ms = 30000) => {
        const limit = Date.now() + ms;
        while (!await page.evaluate(fn, arg)) {
          if(Date.now() >= limit)assert.fail('Timed out: ' + label + ' ' + await page.evaluate(() => JSON.stringify([__game.P.x/16, __game.P.y/16, __game.P.stats.lostForest.seen, __game.hunt.state.ph, __game.paused, document.querySelector('#bUse').className, document.querySelector('#bUse').textContent])));
          await page.waitForTimeout(60);
        }
      };
      for (const [id, x, y] of [['lantern',442.6,276.4],['berries',442.4,266.2],['tags',441.2,255.4],['trunk',441.6,246.4]]) {
        if(style==='fast'||style==='mixed'&&id!=='berries'&&id!=='trunk')continue;
        await page.evaluate(([x, y]) => { __game.P.x = x*16; __game.P.y = y*16; }, [x, y]);
        await until(id+' prompt',verb=>document.querySelector('#bUse').textContent.includes(verb),{lantern:'Look',berries:'Pick',tags:'Listen',trunk:'Climb'}[id]);
        await page.keyboard.press('e');
        if(id==='trunk'&&style==='mixed'){
          await until('in flight',()=>__game.hunt.state.vault>.25);
          await page.reload();
          await page.tap('#start.ready #tapGo');
          await until('resume cedar',()=>window.__game?.hunt?.state.on&&document.querySelector('#bUse').textContent.includes('Climb'));
          if(process.env.LOGIC_ONLY)await page.evaluate(()=>{__r3.render=()=>{}});
          assert.equal(await page.evaluate(()=>__game.P.y/16),246.4);
          await page.tap('#bUse');
          console.log('Mid-climb reload passed');
        }
        await until(id, i => __game.P.stats.lostForest.seen[i] === true, id);
      }
      if(style==='fast')await page.evaluate(()=>{__game.P.y=243*16;__game.P.x=441.6*16});
      await until('climb', () => !__game.hunt.climbing());
      const landed = await page.evaluate(() => [__game.P.x/16, __game.P.y/16]);
      assert.ok(Math.abs(landed[0]-441.6) < .6 && landed[1] < 244.4, 'Landed off the road: ' + landed);
      await page.evaluate(() => {
        window.__misses = 1; __game.P.y = 237*16;
        window.__answer = setInterval(() => {
          const h = __game.hunt.state, cue = document.querySelector('#huntCue');
          if (!cue || h.answered) return;
          const k = +cue.style.getPropertyValue('--k') || 0;
          if (__misses ? k > .3 && k < .5 : k > .75) { if (__misses) __misses = 0; __game.hunt.press(cue.dataset.kind); }
        }, 8);
      });
      await until('first cut', () => __game.P.stats.lostForest.seen.reach);
      assert.ok(await page.evaluate(() => __misses === 0 && __game.P.hp > 0 && !__game.P.dead), 'A miss must hurt, never kill');
      await page.evaluate(() => { clearInterval(__answer); __game.P.y = 225.8*16; __game.P.x = 440.5*16; });
      await page.waitForSelector('#sceneCue',{timeout:10000});
      if(process.env.ONE_KNOCK_RELOAD){
        await page.tap('#sceneCue');
        assert.equal(await page.innerText('#sceneCue b').then(t=>t.toLowerCase()),'again');
        await page.reload({waitUntil:'domcontentloaded'});
        await page.tap('#start.ready #tapGo');
        await page.waitForFunction(()=>window.__game?.hunt?.state.ph==='run');
        if(process.env.LOGIC_ONLY)await page.evaluate(()=>{__r3.render=()=>{}});
        assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.dawn.bridgeReply),undefined);
        await page.evaluate(()=>Object.assign(__game.P,{x:440.5*16,y:225.8*16}));
        await page.waitForSelector('#sceneCue',{timeout:10000});
        assert.equal(await page.innerText('#sceneCue b').then(t=>t.toLowerCase()),'knock');
        console.log('Unfinished signal retried');
      }
      if(process.env.KNOCK){
        await page.tap('#sceneCue');
        await page.tap('#sceneCue');
        assert.ok(await page.evaluate(()=>__game.P.stats.lostForest.dawn.bridgeReply));
      }
      if(!process.env.KNOCK)await until('bridge release',()=>__game.hunt.state.ph==='run');
      if(process.env.RELOAD_BRIDGE){
        // Interrupt the answered shot immediately, or leave after the silent timeout.
        const replied=!!process.env.KNOCK;
        assert.ok(await page.evaluate(reply=>Object.values(localStorage).some(raw=>{
          try{return JSON.parse(raw)?.stats?.lostForest?.dawn?.bridgeReply===reply}catch{return false}
        }),replied),'bridge decision missing from save');
        await page.reload({waitUntil:'domcontentloaded'});
        await page.tap('#start.ready #tapGo');
        await page.waitForFunction(()=>window.__game?.hunt?.state.ph==='run');
        if(process.env.LOGIC_ONLY)await page.evaluate(()=>{__r3.render=()=>{}});
        assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.dawn.bridgeReply),replied);
        await page.evaluate(()=>Object.assign(__game.P,{x:440.5*16,y:225.8*16}));
        await until('bridge crossing',()=>__game.hunt.state.bridge);
        assert.equal(await page.evaluate(()=>__game.hunt.state.ph),'run','bridge repeated on reload');
        console.log('Bridge reload passed',replied);
      }
      await until('bridge release',()=>__game.hunt.state.ph==='run');
      assert.equal(await page.locator('#sceneCue').count(),0);
      await page.evaluate(() => { __game.P.y = 216*16; });

      await until('banners', () => __game.P.stats.lostForest.seen.banners);
      assert.equal(await page.locator('#bRide:visible').count(), 0, 'No horse before the settlement');
      const seen=await page.evaluate(()=>__game.P.stats.lostForest.seen);
      assert.deepEqual(['lantern','berries','tags','trunk'].map(k=>seen[k]),style==='fast'?Array(4).fill('passed'):style==='mixed'?['passed',true,'passed',true]:Array(4).fill(true));
      console.log('Long road passed',style);
    };
    for (const [verb, count] of [['Look', 2], ['Light', 4]]) {
      if (verb === 'Light') {
        await longRoad();
        if(process.env.ROAD_ONLY){assert.deepEqual(errors,[]);return}
      }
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
          assert.deepEqual(errors,[]);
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
      if(style==='fast'){
        await page.evaluate(n=>{
          for(let i=0;i<n;i++){
            const b=document.querySelector('#forestScene[open] footer button');
            b.click();b.click();
          }
        },count);
      }else for (let i = 0; i < count; i++) {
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
    if(process.env.BREACH){
      assert.ok(process.env.LOGIC_ONLY,'Use LOGIC_ONLY for linked checkpoint runs');
      await require('./cellar-touch.cjs')(page,style);
    }
    assert.deepEqual(errors, []);
    console.log('Age twelve trail passed');
  } finally {
    await browser.close();
  }
})();
