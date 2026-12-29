// A disposable journey. Use the actual touch prompt, checkpoint and reload path.
const {chromium, webkit} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = process.env.WEBKIT
    ? await webkit.launch({executablePath: process.env.WEBKIT === '1' ? undefined : process.env.WEBKIT})
    : await chromium.launch({executablePath: process.env.CHROMIUM, args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({
      viewport:{width:435,height:640}, isMobile:true, hasTouch:true, serviceWorkers:'block'
    });
    page.setDefaultTimeout(180000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (/frame failed|shader error|context lost/i.test(m.text())) errors.push(m.text()); });
    const base = process.env.BASE || 'http://127.0.0.1:8175';
    await page.route('https://**', route =>
      route.request().url().startsWith(base+'/') ? route.continue() : route.abort());
    await page.addInitScript(() => {
      const key = 'pocketrealms.save.v2';
      if (sessionStorage.seeded) return;
      sessionStorage.seeded = 'yes';
      localStorage.setItem(key, JSON.stringify({
        v:3,wv:3,floor:1,x:434*16,y:209.45*16,hp:58,maxHp:118,
        food:92,warm:68,name:'Ash',lvl:4,xp:1,day:1,t:.8,inv:{wood:7},
        stats:{lostForest:{campaign:true,edition:1,age:15,step:11,awakened:true,
          mode:'standard',done:false,away:true,seen:{farewell:'wrist'}}}
      }));
    });
    async function enter() {
      await page.tap('#start.ready #tapGo');
      // Keep the live game loop, but skip further GPU draws for the save test.
      if (!process.env.SHOTS) await page.waitForFunction(() => {
        if (!window.__r3?.heroReady()) return false;
        __r3.render = () => {};
        return true;
      });
      await page.waitForSelector('body.playing #boot.out',{state:'attached'});
      await page.waitForFunction(() => !__game.paused);
      console.log(await page.evaluate(() => {
        const {P,clock} = __game;
        return [P.x/16,P.y/16,clock.day,clock.t,P.rested,document.querySelector('#bUse').innerText];
      }));
    }
    await page.goto(base+'/play.html');
    await enter();
    const sleep = page.locator('#bUse').filter({hasText:'Sleep'});
    await sleep.waitFor({timeout:60000});
    if (process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/cot.jpg'});
    const before=await page.evaluate(()=>[__game.P.x,__game.P.y,__game.P.wep]);
    await sleep.tap();
    await page.waitForSelector('body.resting #skipRest');
    assert.equal(await page.locator('#hud').isVisible(),false);
    for(const [width,height] of [[435,640],[640,435],[382,580]]){
      await page.setViewportSize({width,height});
      const skip=await page.locator('#skipRest').boundingBox();
      const phase=await page.locator('#sleepPhase').boundingBox();
      assert.ok(skip.height>=44 && skip.x+skip.width<=width && skip.y+skip.height<=height);
      assert.ok(phase.x+phase.width<skip.x);
    }
    if(process.env.SKIP)await page.tap('#skipRest');
    await page.waitForFunction(() => __game.P.rested > 0 && !__game.clock.night, null, {timeout:60000});
    await page.waitForSelector('#sleepfx',{state:'hidden',timeout:90000});
    assert.deepEqual(await page.evaluate(()=>[__game.P.x,__game.P.y,__game.P.wep]),before);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
    assert.equal(saved.day,2);
    assert.equal(saved.hp,saved.maxHp);
    assert.ok(saved.warm>99);
    assert.ok(saved.stats.restXP>0);
    assert.ok(saved.rested>0 && saved.rested<=150,'rest duration missing from dawn checkpoint');
    await page.reload();
    await enter();
    const state = await page.evaluate(() => {
      const {P,clock} = __game;
      return [clock.day,clock.night,P.rested,P.stats.lostForest.step,P.stats.lostForest.away];
    });
    assert.deepEqual(state.slice(0,2),[2,false]);
    assert.ok(state[2]>0 && state[2]<=saved.rested);
    assert.deepEqual(state.slice(3),[11,true]);
    assert.equal(await sleep.count(),0);
    assert.deepEqual(errors,[]);
    console.log('Woodpile cot, dawn, rested time, held story and reload passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
