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
    p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,90))});
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
    await p.waitForSelector('#start.ready');
    await snap('home');
    await tap('#pocketLogin');
    await p.waitForSelector('#pocketAccount .main:enabled');
    await snap('login');
    assert.match(await p.textContent('#pocketAccount .main'),/Google/);
    // Exercise popup failures and retry without selecting a personal account.
    await p.evaluate(()=>{
      const auth=firebase.auth();
      window.popup=auth.signInWithPopup;
      auth.signInWithPopup=async provider=>{
        if(provider.providerId!=='google.com')throw Error('Wrong provider');
        throw {code:'auth/popup-blocked'};
      };
    });
    await tap('#pocketAccount .main');
    await p.waitForFunction(()=>document.querySelector('#pocketAccount [role=status]').textContent.includes('pop-ups'));
    assert.ok(await p.isEnabled('#pocketAccount .main'));
    await p.evaluate(()=>{firebase.auth().signInWithPopup=()=>new Promise((resolve,reject)=>window.cancelLogin=()=>reject({code:'auth/popup-closed-by-user'}))});
    await tap('#pocketAccount .main');
    assert.ok(await p.isDisabled('#pocketAccount .main'));
    await tap('#pocketAccount .dismiss');
    await tap('#pocketLogin');
    await p.waitForSelector('#pocketAccount .main:enabled');
    await p.evaluate(()=>{cancelLogin();firebase.auth().signInWithPopup=window.popup});
    assert.equal(await p.textContent('#pocketAccount [role=status]'),'Playing as a guest');
    await tap('#pocketAccount .dismiss');
    await tap('#tapGo');await tap('#enter');
    await p.waitForFunction(()=>JSON.parse(render_game_to_text()).started);
    if (real) {
      await p.waitForSelector('body.scene');
      await tap('#cineSkip');await tap('[data-talk=accept]');
      await p.waitForTimeout(700);
      if(await p.isVisible('body.cut #cutSkip'))await tap('#cutSkip');
    }
    await tap('#bPhone');await snap('apps');
    await tap('[data-app=lobby]');
    await p.waitForSelector('.lobby .main:enabled');
    await snap('join');
    await tap('.lobby .main');
    await p.waitForSelector('.joined');
    await p.waitForFunction(()=>document.querySelector('.joined small')?.textContent.includes('Live'));
    await snap('profile');
    await p.fill('.joined section input','Test alias');
    await tap('.joined .main');
    await p.fill('.joined form input','draft');
    assert.ok(await p.isEnabled('.joined form button'));
    await tap('#phBack');
    assert.equal(await p.locator('.joined').count(),0);
    await tap('[data-app=account]');await tap('#pocketAccount .dismiss');
    await tap('[data-app=lobby]');await tap('.lobby .main:enabled');
    await p.waitForFunction(()=>document.querySelector('.joined small')?.textContent.includes('Live'));
    assert.equal(await p.textContent('button.edit'),'Test alias');
    await tap('#phHomeBar');
    assert.deepEqual(errors,[]);
    console.log('Account, guest join, live read, nickname, room exit and reconnect passed');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
