const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
async function standalone(){
 const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:process.env.WIDE?{width:640,height:435}:process.env.DUO?{width:435,height:640}:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(120000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  p.on('console',m=>{if(m.text().includes('Game frame failed')){errors.push(m.text());console.error(m.text())}});
  await p.route('https://**',r=>r.abort());
  if(process.env.GENTLE)await p.addInitScript(()=>localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true})));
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
  await require('./read-intro.cjs')(p);
  await p.waitForSelector('#chronicle',{state:'detached'});
  await p.evaluate(supper=>{
    Object.assign(__game.P.stats.lostForest,{step:1,seen:{measure:!supper,waking:true,reach:true}});
    Object.assign(__game.P,{x:440.5*16,y:201.9*16});
  },!!(process.env.SUPPER||process.env.ROUTE));
  await p.waitForTimeout(600);
  await breach(p,process.env.SUPPER?'full':process.env.ROUTE);
  assert.deepEqual(errors,[]);
  console.log('Breach and escape passed');
 }finally{await browser.close()}
}
if(require.main===module)standalone().catch(e=>{console.error(e);process.exitCode=1});


module.exports=breach;
async function breach(p,style){
  const shots=!!process.env.SILL_SHOTS;
  const capture=async label=>{
    if(!shots)return;
    await p.evaluate(()=>window.renderShot());
    await p.screenshot({path:(process.env.SHOTS||'/tmp')+'/escape-'+(process.env.WIDE?'wide-':'')+label+'.png'});
  };
  const route=style||'isolated';
  const [response,person,item]={
    fast:['help','Daniel','wedge'],mixed:['freeze','Lily','mitten'],
    full:['warn','Elena','scarf'],isolated:['search','Amelia','pin']
  }[route];
  const restore=async()=>{
    await p.reload({waitUntil:'domcontentloaded'});
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>document.querySelector('#boot.out')&&window.__game?.P?.stats?.lostForest?.step>=1&&!!window.__r3);
    await p.evaluate(()=>{window.renderShot=__r3.render;__r3.render=()=>{}});
  };
  // Place the player at each station. Exercise real prompts and touch handlers.
  const wait=ms=>p.waitForTimeout(ms);
  const tap=async text=>{
    const el=p.locator('#bUse,#useMore button').filter({hasText:text}).first();
    try {await el.tap({timeout:6000});if(style!=='fast')await wait(360);}
    catch(e){console.error(await p.locator('#quest,#bUse,#useMore').allTextContents());throw e}
    console.log(text);
  };
  async function spot(x,z){
    await p.evaluate(([x,z])=>{
      const r=__game.room.view();
      Object.assign(__game.P,{x:((r?.x||0)+x)*16,y:((r?.y||0)+z)*16,vx:0,vy:0});
    },[x,z]);
    await wait(style==='fast'?120:500);
  }
  if(style==='full'){
    if(process.env.SUPPER){
      await spot(441.6,206);
      const outdoors=()=>p.evaluate(()=>{
        window.renderShot();
        return [...__r3.chars].some(([a,c])=>a.name==='Elias'&&c.ch.root.visible);
      });
      assert.equal(await outdoors(),false,'Elias is inside during the storm');
      await tap('Recall');
      assert.match(await p.innerText('#quest'),/Yesterday/);
      assert.equal(await outdoors(),true,'Elias walks home in the memory');
      await restore();
      await p.waitForSelector('#quest:has-text("Yesterday")',{timeout:5000});
    }
    await spot(440.5,201.9);
    assert.match(await p.innerText('#bUse'),/Yesterday/i);
    await tap('Recall supper');
    await spot(10.4,8.86);await tap('Field notes');
    await p.tap('#forestScene button');
    await spot(10,1.23);await tap('Practice');await tap('First pull');
    await spot(7.8,3.9);
    assert.ok(!await p.evaluate(()=>__game.P.stats.lostForest.household.practiced));
    await spot(10,1.23);await tap('Practice');await tap('First pull');await tap('Once more');
    await spot(7,9.2);await tap('Leave');
    assert.ok(await p.evaluate(()=>__game.P.stats.lostForest.household.practiced));
  }
  if(style){
    await spot(441.6,206);
    if(style==='full')assert.match(await p.innerText('#quest'),/Tonight/);
    await tap('Touch');
    const next=p.locator('#forestScene footer button');
    await next.tap();
    if(style==='mixed'){
      const text=await p.innerText('#forestScene p');
      await restore();
      assert.equal(await p.innerText('#forestScene p'),text);
    }
    await next.tap();
    assert.match(await p.innerText("#forestScene p"),/Stay outside/);
    await next.tap();
    assert.ok(await p.evaluate(()=>__game.P.stats.lostForest.seen.measure));
    await spot(440.5,201.9);
  }
  if((process.argv.includes('--memory')||style==='full')&&!await p.evaluate(()=>__game.P.stats.lostForest.dawn.firstBridge)){
    const board=p.locator('#storyInsert[open]');
    assert.match(await p.innerText('#bUse'),/Enter cottage/i);
    assert.equal(await p.locator('#bSeal').isVisible(),false);
    assert.match(await p.innerText('#useMore .storyMemory'),/Five years earlier/i);
    if(process.env.DOOR_SHOTS){
      for(const [width,height] of [[435,640],[640,435],[382,580]]){
        await p.setViewportSize({width,height});
        await wait(600);
        await p.evaluate(()=>window.renderShot());
        await p.screenshot({path:'/tmp/door-'+width+'.jpg'});
        const main=await p.locator('#bUse').boundingBox(),memory=await p.locator('#useMore .storyMemory').boundingBox();
        assert.ok(memory&&main&&memory.y>=0&&memory.y+memory.height<=main.y+1,JSON.stringify({memory,main}));
      }
    }
    await tap('Remember Elias');
    const press=label=>board.getByText(label,{exact:true}).tap({timeout:5000});
    const choice=process.env.HOUSE_FIRST?'home':'mine';
    await press('Skip');
    await press('Back to the storm');
    await wait(350);
    const read=()=>p.evaluate(()=>__game.P.stats.lostForest.dawn);
    assert.equal((await read()).firstBridge,undefined);
    assert.equal((await read()).mapStage,undefined);
    await tap('Remember Elias');
    await press('Skip');
    await press(choice==='mine'?'The mine bridge':'The bridge by home');
    assert.match(await board.innerText(),choice==='mine'?/miners knocking/:/dumplings/);
    await press('Skip');await press('“What changed?”');
    await press('Skip');
    await restore();
    await board.waitFor({timeout:5000});
    assert.match(await board.innerText(),/ferry/i);
    assert.equal((await read()).firstBridge,undefined);
    assert.equal((await read()).mapStage.first,choice);
    await press('“What about the people?”');
    await press('Skip');await press('Lift the bar');
    await press('Skip');await press('Back to the storm');
    await wait(500);
    assert.equal((await read()).firstBridge,choice);
    assert.equal((await read()).mapStage,undefined);
    await restore();
    assert.equal((await read()).firstBridge,choice);
    assert.equal(await board.count(),0);
    assert.equal(await p.locator('#useMore button').filter({hasText:'Remember Elias'}).count(),0);
  }
  if(!process.env.LOGIC_ONLY){
    await p.evaluate(()=>window.renderShot());
    assert.equal(await p.evaluate(()=>[...__r3.chars].some(([a,c])=>a.name==='Elias'&&c.ch.root.visible)),false);
  }
  await tap('Enter cottage');
  // The story now walks to the latch and across the mat before handing back control.
  await p.waitForFunction(()=>__game.room.chapter==='keeperHome'&&!__game.P.moving&&!document.querySelector('#bUse').textContent.includes('Entering'),null,{timeout:5000});
  assert.ok(await p.evaluate(()=>__game.room.view().L.house.people.some(a=>a.name==='Elias')));
  assert.equal(await p.evaluate(()=>__game.room.view().L.house.people.length),6);
  if(!process.env.LOGIC_ONLY){
    for(let i=0;i<3;i++)await p.evaluate(()=>window.renderShot());
    await p.screenshot({path:'/tmp/cellar.jpg'});
  }
  const guide=async label=>p.waitForFunction(want=>{
    const chip=document.querySelector('#quest .gps');
    return chip&&(want?(!chip.hidden&&chip.querySelector('b').textContent===want):chip.hidden);
  },label,{timeout:3000});
  await guide(null);
  if(response==='help'){await spot(7,4);await tap('Help')}
  if(response==='freeze'){await spot(7,8.4);await tap('Freeze')}
  if(response==='warn'){await spot(5.9,6.25);await tap('Warn')}
  if(response==='search'){await spot(10,6.7);await tap('Search')}
  if(response!=='help'){await spot(7,4);await tap('Talk')}
  await guide('Desk');
  await spot(10,6.7);await tap('Take cord');
  await guide('Elias');
  await spot(7,4);await tap('Bind');await tap('Hold');await tap('Answer');await tap(style==='fast'?'Keep lit':'Thank him');
  if(style==='mixed')await restore();
  await guide('Sill');
  await spot(10,1.3);await tap('Unlatch');await tap('Climb out');
  if(shots)await capture('keeper');
  const replied=!!process.env.KNOCK;
  if(replied){
    await p.tap('#sceneCue',{timeout:2000});
    assert.equal(await p.innerText('#sceneCue b'),'Again');
    await p.tap('#sceneCue',{timeout:2000});
    assert.ok(await p.evaluate(()=>__game.P.stats.lostForest.dawn.sillReply));
  }
  if(process.env.RELOAD_SILL){
    if(!replied)await p.waitForSelector('#sceneCue',{state:'detached',timeout:7500});
    assert.ok(await p.evaluate(value=>Object.values(localStorage).some(raw=>{
      try{
        const f=JSON.parse(raw)?.stats?.lostForest;
        return f?.dawn?.sillReply===value&&f?.household?.escape==='open'&&f.step===1;
      }catch{return false}
    }),replied),'Sill decision missing before vault');
    await restore();
    assert.equal(await p.evaluate(()=>__game.room.chapter),'keeperHome');
    await tap('Climb out');
    assert.equal(await p.locator('#sceneCue').count(),0);
    assert.equal(await p.locator('#subs .sillCall').count(),Number(replied));
    console.log('Sill restored',replied);
  }
  if(shots){
    await p.waitForFunction(()=>__game.room.view()?.L.house.climb>.41,null,{timeout:8000});
    await capture('sill');
  }
  await p.waitForFunction(()=>__game.P.stats.lostForest.step===2,null,{timeout:10000});
  if(shots&&!process.env.GENTLE){
    await capture('drop');
    await p.waitForFunction(()=>__game.G3.windowLanding?.t>=.5||!__game.G3.windowLanding);
    await capture('feet');
  }
  await p.waitForFunction(()=>!__game.G3.windowLanding);
  const ground=await p.evaluate(()=>{
    const {P,blk}=__game;
    return [P.x/16,P.y/16,P.jz,!!blk(P.x/16,P.y/16),!!document.querySelector('#siteBanner')];
  });
  console.log('Landed',ground);
  assert.deepEqual(ground,[442.15,202.94,0,false,false]);
  await capture('ground');
  await spot(440.4,210.5);
  if(!process.env.LOGIC_ONLY)await p.evaluate(()=>{__r3.render=window.renderShot});
  await tap('Tug');
  if(shots)await capture('tug');
  if(style==='mixed'){
    await restore();
    if(!process.env.LOGIC_ONLY)await p.evaluate(()=>{__r3.render=window.renderShot});
  }
  await tap('Tug');
  assert.equal(await p.evaluate(()=>__game.G3.birchSignal?.second),true);
  assert.equal(await p.locator('#forestScene').count(),0);
  if(shots)await capture('second');
  await p.waitForFunction(()=>!__game.G3.birchSignal);
  if(style!=='fast')await wait(2500);
  if(!process.env.LOGIC_ONLY)await p.screenshot({path:'/tmp/thread-outside.png'});
  assert.equal(await p.locator('#forestScene').count(),0);
  assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.household.slack),true);
  assert.equal(await p.evaluate(()=>document.body.classList.contains('threadWait')),true);
  assert.equal(await p.locator('.miniwrap').isVisible(),false);
  await spot(440.5,216);
  assert.equal(await p.evaluate(()=>document.body.classList.contains('threadWait')),false);
  await spot(440.4,210.5);
  await tap('Look back');
  assert.equal((await p.innerText('#forestScene p')).includes('Two knocks on the sill'),replied);
  assert.equal(await p.locator('#precisionCut').count(),0);
  assert.equal(await p.locator('#forestScene footer button').textContent(),'Skip');
  if(process.env.RELOAD_CLAW)await restore();
  if(shots){
    for(const [t,name] of [[.82,'wait'],[2.32,'claw'],[3.16,'slice'],[4.49,'free'],[5.42,'listen']]){
      await p.waitForFunction(time=>document.querySelector('#forestScene').farewellBeat?.t>=time,t,{timeout:12000});
      await capture(name);
    }
  }else if(style==='fast'||process.env.SKIP_CLAW)await p.tap('#forestScene footer button');
  else await p.tap('#forestScene p');
  await p.waitForFunction(()=>__game.room.view()?.L.house?.lastSeal,null,{timeout:16000});
  assert.equal(await p.evaluate(()=>__game.room.view()?.L.house?.lastSeal),true);
  if(process.env.RELOAD_SEAL){
    await restore();
    await p.waitForFunction(()=>__game.room.view()?.L.house?.lastSeal,null,{timeout:10000});
    assert.equal(await p.locator('#precisionCut').count(),0);
    console.log('Last seal restored');
  }
  if(shots){
    await capture('seal');
    await wait(2000);await capture('kneel');
    if(process.env.AUTO_SEAL){await wait(2120);await capture('still')}
  }
  if(process.env.AUTO_SEAL)await p.waitForFunction(()=>__game.G3.lampWitness&&!__game.room.inside,null,{timeout:20000});
  else await p.tap('#forestScene footer button');
  assert.equal(await p.evaluate(()=>__game.room.inside),false);
  await capture('return');
  assert.equal(await p.locator('#forestScene h2').textContent(),person);
  assert.equal(await p.evaluate(()=>__game.G3.lampWitness.name),person);
  if(shots){
    await wait(1910);await capture('witness');
    assert.ok(await p.evaluate(name=>[...__r3.chars].some(([a,c])=>a.name===name&&c.ch.root.visible),person));
  }
  if(style==='mixed'){
    await restore();
    await p.waitForFunction(name=>__game.G3.lampWitness?.name===name,person,{timeout:10000});
  }
  await p.locator('#forestScene footer button').nth(style==='fast'?1:0).tap();
  const f=await p.evaluate(()=>__game.P.stats.lostForest);
  assert.equal(f.dawn.lessons?.limb,undefined);
  assert.equal(f.dawn.trust[person],1);
  assert.equal(f.household.response,response);
  assert.equal(f.household.escapeItem,item);
  assert.equal(f.promise,style==='fast'?'light':'home');
  assert.equal(f.seen.farewell,style==='fast'?'wick':'wrist');
  if(!process.env.LOGIC_ONLY) await p.evaluate(()=>window.renderShot());
  console.log('Verified',route,f.household.response,f.promise,f.seen.farewell);
}
