// Run in a fresh storage context, never against a player's slot.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await b.newPage({viewport:{width:450,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    await p.route('https://**',r=>r.abort());
    await p.goto((process.argv[2]||'http://localhost:8198')+'/play.html?canon',{waitUntil:'domcontentloaded'});
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#chronicle.in');await require('./read-intro.cjs')(p);
    await p.waitForFunction(()=>window.__r3&&!__game.paused&&__game.G3.storm);
    await p.evaluate(()=>{
      const key='pocketrealms.save.v2';
      window.flushSlot=()=>{dispatchEvent(new Event('pagehide'));return localStorage.getItem(key)};
      window.good=flushSlot();
      if(!good)throw Error('Missing checkpoint');
      const draw=__r3.render;
      window.restoreDraw=()=>{__r3.render=draw};
      __r3.render=()=>{throw new TypeError('private test data')};
    });
    await p.waitForSelector('#retryFrame:visible');
    assert.match(await p.innerText('#recovery small'),/draw · TypeError/);
    assert.doesNotMatch(await p.innerText('#recovery'),/private/);
    assert.ok(await p.evaluate(()=>flushSlot()===good));
    await p.tap('#retryFrame');
    assert.match(await p.innerText('#recovery'),/Still unable/);
    assert.ok(await p.evaluate(()=>flushSlot()===good));
    await p.setViewportSize({width:640,height:450});
    await p.waitForTimeout(500);
    assert.equal(await p.locator('#recovery').evaluate(e=>e.getBoundingClientRect().bottom),450);
    await p.evaluate(()=>restoreDraw());
    await p.tap('#retryFrame');
    await p.waitForSelector('#recovery',{state:'hidden'});
    await p.waitForTimeout(800);
    assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
    assert.ok(await p.evaluate(()=>JSON.parse(flushSlot()).stats.lostForest.dawn.road));
    console.log('Rainy start, protected checkpoint, rotation, failed and successful redraw passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
