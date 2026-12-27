// Real journal taps in isolated old slots. Only the walk between landmarks is staged.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 for(const scenario of ['post','winter','tea','water','lamp']){
  if(process.argv.length>2&&!process.argv.includes(scenario))continue;
  const p=await browser.newPage({viewport:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/Game frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
  p.setDefaultTimeout(16000);
  await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
  await p.addInitScript(scenario=>{
    const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
    const lostForest={campaign:true,edition:1,mode:'standard',age:12,away:true,dawn:{intro:1,road:1},step:5,seen:{farewell:'wick'}};
    if(scenario==='winter'){
      lostForest.cuts=3;
      lostForest.winter={index:2,active:true,step:1,beat:1,tea:'2'};
    }
    lostForest.cottagePage='moon';
    lostForest.roomNotes={'keeperHome:study':true,'keeperHome:brew':true};
    lostForest.household={peel:3,escape:'safe'};
    if(scenario==='tea')lostForest.line=1;
    if(scenario==='post')lostForest.cuts='2';
    if(scenario==='water')lostForest.seen.mareWater=true;
    if(scenario==='lamp')lostForest.step=4;
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Ren',x:441*16,y:227*16,hp:82,maxHp:100,
      food:88,warm:93,lvl:4,xp:10,floor:1,t:.4,day:2,inv:{wood:7},stats:{lostForest,marks:{1:{label:'My camp',x:402,y:243}}}}));
  },scenario);
  const start=async()=>{
   await p.tap('#start.ready #tapGo');
   await p.waitForSelector('body.playing.eclipseRoam #boot.out',{state:'attached'});
   await p.waitForTimeout(600);
  };
  const snap=async label=>{await p.waitForTimeout(380);if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+scenario+'-'+label+'.jpg'})};
  const read=()=>p.evaluate(()=>[__game.P.stats.marks?.[1],__game.P.stats.lostForest.storyPlace]);
  let accept=false;const prompts=[];
  p.on('dialog',d=>{prompts.push(d.message());return accept?d.accept():d.dismiss()});
  await p.goto((process.env.BASE||'http://127.0.0.1:8239')+'/play.html');await start();
  await p.tap('#quest');await snap('start');const body=p.locator('#jBody');
  const notes=async()=>{
   const text=await body.innerText();
   assert.ok(await body.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   assert.match(text,({tea:/lamp by the birches/,lamp:/lamp by the birches/,post:/between the lamp/,water:/rail east/,winter:/chimes/})[scenario]);
   assert.match(text,/Found indoors · 2/i);
   assert.match(text,/At home · 1/i);
   assert.equal(await body.locator('[data-winter=toggle]').count(),0);
   assert.equal(await body.locator('.winterSupplies').count(),scenario==='winter'?1:0);
   if(scenario==='winter')assert.match(text,/First winter · 2/i);
  };
  await notes();
  await p.tap('#jBody [data-story-road]');assert.equal((await read())[0].label,'My camp');
  accept=true;await p.tap('#jBody [data-story-road]');
  await p.waitForSelector('#journal.open',{state:'detached'});
  await p.setViewportSize({width:640,height:435});await p.reload();await start();
  await p.tap('#quest');await snap('after');await notes();
  const [pin,point]=await read();
  assert.equal(pin.field,'storyRoad');
  assert.deepEqual([pin.x,pin.y],[point.x/16,point.y/16]);
  assert.equal(await body.locator('[data-story-road]').count(),0);
  assert.match(await body.innerText(),/marked on your map/i);
  if(scenario==='winter'){
   await body.locator('summary').filter({hasText:'First winter'}).tap();
   assert.match(await body.innerText(),/A bitter cup/);
   assert.match(await body.innerText(),/brewed two doses/);
   await snap('winter');
   await body.locator('[data-winter=tea]').tap();
   assert.equal(await body.locator('details[open]').filter({hasText:'A bitter cup'}).count(),1);
   await p.reload();await start();await p.tap('#quest');
   await p.waitForSelector('#journal.open');
   assert.match(await body.innerText(),/100 \/ 100 HP/);
   assert.equal((await read())[0].field,'storyRoad');
  }
  await body.locator('summary').filter({hasText:'Found indoors'}).tap();
  assert.match(await body.innerText(),/Two pulls by the birches/);
  await snap('notes');
  assert.equal(prompts.length,2);
  await p.tap('#jClose');
  await p.tap('#bPhone');
  await p.tap('#ecPause [data-p=guide]');
  assert.doesNotMatch(await p.innerText('.trailHelp'),/Return on foot to “/);
  await snap('guide');
  await p.tap('.trailHelp [data-p=resume]');
  await p.evaluate(()=>{const {P}=__game;Object.assign(P,{x:P.stats.lostForest.storyPlace.x,y:P.stats.lostForest.storyPlace.y+6,swim:false})});
  await p.tap('#bUse:has-text("Resume story")');await snap('resumed');
  if(scenario==='tea'){
   await p.waitForSelector('#forestScene.morningTea');
   assert.match(await p.innerText('#forestScene p'),/medicine/);
   await p.tap('#forestScene footer button');
  }
  await p.waitForFunction(()=>!__game.P.stats.lostForest.away&&!__game.paused);
  const actual=await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
  const f=actual.stats.lostForest;
  assert.ok(!actual.stats.marks[1]);
  assert.equal(f.cottagePage,'moon');
  assert.equal(actual.inv.wood,7);
  if(scenario==='post')assert.equal(f.cuts,2);
  if(scenario==='winter')assert.deepEqual([f.winter.active,f.winter.tea,f.winter.beat],[true,1,1]);
  assert.deepEqual(errors,[]);
  console.log(scenario,'passed');
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
