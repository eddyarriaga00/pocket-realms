// Use BROWSER=webkit for the Safari engine. Leave REAL=1 for full 3D startup.
const engine = require('playwright')[process.env.BROWSER || 'chromium'];
const assert = require('node:assert/strict');
(async () => {
  const browser = await engine.launch();
  try {
    const real = process.env.REAL==='1';
    const errors=[];
    const p = await browser.newPage({viewport:{width:real?390:320,height:real?844:568},hasTouch:true,isMobile:true,serviceWorkers:real?'allow':'block'});
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(real?120000:12000);
    if (!real) {
      await p.route('**/world3d.js*',r=>r.fulfill({contentType:'text/javascript',body:'export function createR3D(){return new Promise(()=>{})}'}));
      await p.route('**/game.js*', async r=>{
        const res=await r.fetch();
        await r.fulfill({response:res,body:await res.text()+'\nbeginJourney();$("#boot").style.display="none";nq().on.s1={base:0};window.sight=SIGHT;'});
      });
    }
    const snap=async name=>{
      if(process.env.SHOTS){await p.waitForTimeout(300);await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'});}
    };
    const tap=s=>p.locator(s+':visible').first().tap();
    const access='[data-options=access]',news='[data-options=news]',close='#options header button';
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild'+(real?'':'?nodive'));
    await p.waitForSelector('#start.ready');
    assert.ok(await p.isVisible(news+'.unread'));
    await tap(news);await p.waitForSelector('#options details');
    assert.equal(await p.locator('#options details').count(),5);
    const latest=await p.evaluate(async()=> (await (await fetch('updates.json')).json())[0]);
    assert.ok((await p.textContent('#options summary small')).startsWith('v'+latest.v));
    const cover=p.locator('#options details[open] img');
    if(await cover.count())await cover.evaluate(img=>img.decode());
    await snap('news');
    await tap('#options article button');
    assert.equal(await p.locator('#options details').count(),10);
    await tap(close);
    assert.equal(await p.locator(news+'.unread').count(),0);
    await tap(access);
    for(const k of ['largeText','contrast','instant','longMessages','quietHUD','reduceMotion','calm','steady','tapSight']){
      const el=p.locator('[name='+k+']');
      if(!await el.isChecked()) await el.tap();
      assert.ok(await el.isChecked());
    }
    await p.evaluate(()=>document.querySelector('#options article').scrollTop=0);
    await snap('reading');
    assert.ok(await p.evaluate(()=>parseFloat(getComputedStyle(document.querySelector('#options label small')).fontSize)>=17));
    await tap(close);
    await p.reload();
    await p.waitForSelector('#start.ready');
    assert.equal(await p.locator(news+'.unread').count(),0);
    assert.ok(await p.isVisible('body.contrast.reduceMotion.largeText #tapGo'));
    await tap('#tapGo');await tap('#enter');
    await p.waitForFunction(()=>JSON.parse(render_game_to_text()).started);
    await p.waitForSelector('#forestScene[open]');
    await snap('scene');
    for(let i=0;i<4;i++)await tap('#forestScene button');
    await p.waitForSelector('#forestScene',{state:'hidden'});
    await tap('#bSight');await p.waitForSelector('#bSight[aria-pressed=true]');
    if(!real)await p.waitForFunction(()=>window.sight.on);
    await snap('sight');
    await tap('#bSight');
    await tap('#bPhone');await p.waitForSelector('#bag.open');
    await snap('settings');
    await tap(access);await tap('[name=largeText]');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#options',{state:'hidden'});
    assert.ok(await p.isVisible('#bag.open'));
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.settings')).largeText),false);
    await tap(news);await p.waitForSelector('#options details');await tap(close);
    await tap('#bagClose');
    assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
    assert.deepEqual(errors,[]);
    console.log(real?'3D':'UI','release notes, access, persistence, Sight and Settings passed');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
