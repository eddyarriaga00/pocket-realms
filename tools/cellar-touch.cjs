const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(120000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  p.on('console',m=>{if(m.text().includes('Game frame failed')){errors.push(m.text());console.error(m.text())}});
  await p.route('https://**',r=>r.abort());
  await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html?canon');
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
  // Place the player at each station. Exercise real prompts and touch handlers.
  const wait=ms=>p.waitForTimeout(ms);
  const tap=async text=>{
    const el=p.locator('#bUse,#useMore button').filter({hasText:text}).first();
    try {await el.tap({timeout:6000});await wait(360);}
    catch(e){console.error(await p.locator('#quest,#bUse,#useMore').allTextContents());throw e}
    console.log(text);
  };
  async function spot(x,z){
    await p.evaluate(([x,z])=>{
      const r=__game.room.view();
      Object.assign(__game.P,{x:((r?.x||0)+x)*16,y:((r?.y||0)+z)*16,vx:0,vy:0});
    },[x,z]);
    await wait(500);
  }
  await p.evaluate(()=>{
    Object.assign(__game.P.stats.lostForest,{step:1,seen:{measure:true,waking:true,reach:true}});
    Object.assign(__game.P,{x:440.5*16,y:201.9*16});
  });
  await wait(600);
  if(process.argv.includes('--memory')){
    const board=p.locator('.flourBoard');
    await tap('Flour map');
    await p.tap('.fm-back');
    await wait(350);
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.dawn.firstBridge),undefined);
    await tap('Flour map');
    const next=()=>board.locator('.cg-foot button').tap({timeout:5000});
    await next();
    for(const key of ['mine','home'])await p.tap('.fm-b[data-b='+key+']');
    await next();await p.tap('.fm-b[data-b=mine]');
    for(let i=0;i<8;i++){
      const fit=await board.locator('.cg-card').evaluate(el=>el.scrollHeight<=el.clientHeight+1);
      assert.ok(fit,'memory card overflow '+i);
      await next();
    }
    await wait(500);
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.dawn.firstBridge),'mine');
    assert.ok(await p.evaluate(()=>Object.values(localStorage).some(v=>v.includes('"firstBridge":"mine"'))));
    assert.equal(await p.locator('#useMore button').filter({hasText:'Flour map'}).count(),0);
  }
  await tap('Inside');
  assert.equal(await p.evaluate(()=>__game.room.view().L.house.people.length),6);
  if(!process.env.LOGIC_ONLY){
    for(let i=0;i<3;i++)await p.evaluate(()=>window.renderShot());
    await p.screenshot({path:'/tmp/cellar.jpg'});
  }
  await spot(10,6.7);await tap('Search');
  await spot(7,4);await tap('Talk');
  await spot(10,6.7);await tap('Take cord');
  await spot(7,4);await tap('Bind');await tap('Hold');await tap('Answer');await tap('Thank him');
  await spot(10,1.3);await tap('Unlatch');await tap('Climb out');
  if(process.env.KNOCK){
    await p.tap('#sceneCue',{timeout:2000});
    assert.equal(await p.innerText('#sceneCue b'),'Again');
    await p.tap('#sceneCue',{timeout:2000});
    assert.ok(await p.evaluate(()=>__game.P.stats.lostForest.dawn.sillReply));
  }
  await p.waitForFunction(()=>__game.P.stats.lostForest.step===2,null,{timeout:10000});
  await spot(440.4,210.5);
  if(!process.env.LOGIC_ONLY)await p.evaluate(()=>{__r3.render=window.renderShot});
  await tap('Tug');await tap('Tug');
  assert.equal(await p.evaluate(()=>__game.G3.birchSignal?.second),true);
  assert.equal(await p.locator('#forestScene').count(),0);
  await p.waitForFunction(()=>!__game.G3.birchSignal);
  await wait(2500);
  if(!process.env.LOGIC_ONLY)await p.screenshot({path:'/tmp/thread-outside.png'});
  assert.equal(await p.locator('#forestScene').count(),0);
  assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.household.slack),true);
  assert.equal(await p.evaluate(()=>document.body.classList.contains('threadWait')),true);
  assert.equal(await p.locator('.miniwrap').isVisible(),false);
  await spot(440.5,216);
  assert.equal(await p.evaluate(()=>document.body.classList.contains('threadWait')),false);
  await spot(440.4,210.5);
  await tap('Look back');
  if(process.env.KNOCK)assert.match(await p.innerText('#forestScene p'),/Two knocks on the sill/);
  await p.tap('#forestScene footer button',{timeout:5000});
  await p.locator('#precisionCut input').fill('57',{timeout:5000});
  await p.tap('#precisionCut button');await p.tap('#precisionCut button');
  await p.tap('#forestScene footer button');
  assert.match(await p.locator('#forestScene p').innerText(),/Amelia/);
  await p.locator('#forestScene footer button').first().tap();
  const f=await p.evaluate(()=>__game.P.stats.lostForest);
  assert.equal(f.dawn.lessons.limb,1);
  assert.equal(f.dawn.trust.Amelia,1);
  assert.equal(f.seen.farewell,'wrist');
  if(!process.env.LOGIC_ONLY) await p.evaluate(()=>window.renderShot());
  assert.deepEqual(errors,[]);
  console.log('Breach and escape passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
