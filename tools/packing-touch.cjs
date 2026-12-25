const {webkit}=require("playwright");
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT||undefined});
 try{
  const p=await browser.newPage({viewport:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(120000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  p.on('console',m=>{if(m.text().includes('Game frame failed')){errors.push(m.text());console.error(m.text())}});
  await p.route('https://**',r=>r.abort());
  await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html?canon');
  await p.tap('#start.ready #tapGo');
  await p.tap('#enter');
  await p.waitForSelector('#chronicle.in');
  // Limit redraws on software GPUs. Exercise the real renderer for every new camera setup.
  await p.evaluate(()=>{
    const render=__r3.render;
    window.renderShot=render;
    __r3.render=()=>{};
  });
  await p.tap('.ch-skip');
  await p.waitForSelector('#chronicle',{state:'detached'});
  // Only move to the doorstep. All choices and saves go through game controls.
  const restore=async()=>{
    const line=await p.innerText('#forestScene p');
    await p.reload({waitUntil:'domcontentloaded'});
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>document.querySelector('#boot.out')&&window.__game?.P.stats.lostForest?.step>=1&&window.__r3!=null);
    await p.evaluate(()=>{__r3.render=()=>{}});
    assert.equal(await p.locator('#forestScene p').innerText({timeout:5000}),line);
    console.log('Restored',line.slice(0,35));
  };
  const next=async(index=0)=>p.locator('#forestScene footer button').nth(index).tap({timeout:30000});

  assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.age),12);
  await p.evaluate(()=>Object.assign(__game.P.stats.lostForest,{step:5,age:12,cuts:3,winter:{index:10,step:0,beat:0,active:false},seen:{farewell:'wick',mareWater:true,mareCare:'hum',eastTrack:true,wreck:'steps',railHome:true}}));
  await p.evaluate(()=>Object.assign(__game.P,{x:440.5*16,y:202.6*16,vx:0,vy:0}));
  await p.locator('#bUse,#useMore button').filter({hasText:'Pack'}).first().tap();await next();
  await restore();
  assert.match(await p.innerText('#forestScene p'),/spare spool/);
  await next(1);
  assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.keepsake),'thread');
  assert.match(await p.innerText('#forestScene footer'),/Stay in the forest/i);
  await next();
  assert.equal(await p.locator('#journal.open,#forestScene:visible').count(),0);
  await p.locator('#bUse,#useMore button').filter({hasText:'Pack'}).first().tap({timeout:5000});
  assert.match(await p.innerText('#forestScene footer'),/Pack for the settlement/i);
  await next(1);await next();await restore();await next(1);await next();
  await restore();
  await next();
  await p.locator('#precisionCut input').fill('36',{timeout:6000});
  await p.tap('#precisionCut button');await p.tap('#precisionCut button');
  assert.match(await p.innerText('#forestScene p'),/anatomy notes/);
  assert.deepEqual(await p.evaluate(()=>{
    const {step,age,study,keepsake,dawn}=__game.P.stats.lostForest;
    return [step,age,study,keepsake,dawn.lessons.pear];
  }),[6,12,'healing','thread',1]);
  assert.deepEqual(errors,[]);
  console.log('Wick, spool and anatomy passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
