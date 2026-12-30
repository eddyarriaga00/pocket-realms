// A reduced-motion opening renders only once per page. Force the page turn
// to happen in a hidden tab and observe the renderer when it comes back.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,
      reducedMotion:'reduce',serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://**',r=>r.abort());
    await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html?canon');
    await p.tap('#start.ready #tapGo');
    await p.tap('#enter');
    await p.waitForSelector('#chronicle.read .projecting #gl');
    await p.waitForTimeout(450);
    await p.waitForSelector('.ch-next[aria-disabled="false"]',{timeout:60000});
    const counts=await p.evaluate(async()=>{
      const R=__r3.R,frame=()=>R.info.render.frame,wait=()=>new Promise(resolve=>setTimeout(resolve,200));
      const start=frame();
      await wait();
      const idle=frame();
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      document.querySelector('.ch-next').click();
      await wait();
      const hidden=frame();
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
      await wait();
      const resumed=frame();
      await wait();
      return {start,idle,hidden,resumed,settled:frame()};
    });
    console.log(counts);
    assert.equal(counts.start,counts.idle);
    assert.equal(counts.hidden,counts.idle);
    assert.ok(counts.resumed>counts.hidden);
    assert.equal(counts.settled,counts.resumed);
    assert.match(await p.innerText('#chronicle header small'),/2 \/ 6/);
    await p.setViewportSize({width:640,height:435});
    await p.waitForTimeout(500);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/still.jpg'});
    await require('./read-intro.cjs')(p);
    await p.waitForSelector('#chronicle',{state:'detached'});
    await p.waitForFunction(()=>window.__r3&&!__game.paused&&__game.G3.storm);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
