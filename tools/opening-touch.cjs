// Native touch drag through Chromium's device protocol. WebKit campaign runs
// use keyboard travel plus touch combat, interactions, choices and controls.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({args:process.platform==='darwin'?['--use-gl=angle','--use-angle=metal']:['--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage({viewport:{width:440,height:956},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',error=>{console.error(error.message);errors.push(error.message)});
    p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,250))});
    p.on('requestfailed',r=>console.log(r.url(),r.failure()));
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#forestScene[open]',{timeout:80000});
    console.log('Opening ready');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>window.__game&&!__game.paused);
    const cdp=await p.context().newCDPSession(p);
    const send=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:100,y,id:0}]:[]});
    const start=await p.evaluate(()=>__game.P.y);
    await send('touchStart',711);await send('touchMove',660);
    try{
      await p.waitForFunction(()=>document.querySelector('#bUse').ariaLabel?.includes('Eclipse'));
    }finally{await send('touchEnd')}
    assert.ok(await p.evaluate(y=>__game.P.y<y-5,start));
    await p.tap('#bUse');
    await p.waitForSelector('#forestScene[open]');
    assert.match(await p.innerText('#forestScene h2'),/copper/);
    await p.locator('#forestScene button').first().tap();
    await p.waitForFunction(()=>__game.P.stats.lostForest.seen?.snare==='free');
    await p.waitForSelector('#quest[aria-describedby="storyHint"]');
    assert.match(await p.getAttribute('#quest','aria-label'),/Light the wayside lamp/);
    await p.waitForSelector('#quest.adaptive:not(.brief) #storyHint');
    assert.match(await p.innerText('#storyHint'),/hare bolted west.*hunting path to the dark lamp/);
    assert.ok(await p.locator('#storyHint').evaluate(el=>el.scrollHeight<=el.clientHeight+1));
    await p.tap('#quest');
    await p.tap('#jBody details.jentry summary');
    assert.match(await p.innerText('#jBody'),/hare/);
    await p.tap('#jClose');
    assert.deepEqual(errors,[]);
    console.log('Native touch movement, use, choice and notebook passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
