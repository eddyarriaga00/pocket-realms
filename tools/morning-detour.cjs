// Real journal taps in isolated old slots. Only the walk between landmarks is staged.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 for(const route of ['post','winter','signal','tea','water','lamp']){
  if(process.argv.length>2&&!process.argv.includes(route))continue;
  const scenario=route==='signal'?'winter':route;
  const p=await browser.newPage({viewport:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/Game frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
  p.setDefaultTimeout(16000);
  await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
  await p.addInitScript(({scenario,route})=>{
    const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
    const lostForest={campaign:true,edition:1,mode:'standard',age:12,away:true,dawn:{intro:1,road:1},step:5,seen:{farewell:'wick'}};
    if(scenario==='winter'){
      // An interrupted watch on the way back must settle once, without
      // hiding any of the three notes behind the report on a short screen.
      lostForest.roadWatch={day:2,last:'bram',open:{id:'bram',day:2,elapsed:8,wave:1,down:0,hit:false,warned:route==='signal'}};
      if(route==='signal')localStorage.setItem('pocketrealms.settings',JSON.stringify({largeText:true,contrast:true,longMessages:true}));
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
  },{scenario,route});
  const start=async(away=true)=>{
   await p.tap('#start.ready #tapGo');
   await p.waitForSelector(away?'body.playing.eclipseRoam #boot.out':'body.playing:not(.eclipseRoam) #boot.out',{state:'attached'});
   await p.waitForTimeout(600);
  };
  const snap=async label=>{await p.waitForTimeout(380);if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+route+'-'+label+'.jpg'})};
  const read=()=>p.evaluate(()=>[__game.P.stats.marks?.[1],__game.P.stats.lostForest.storyPlace]);
  let accept=false;const prompts=[];
  p.on('dialog',d=>{prompts.push(d.message());return accept?d.accept():d.dismiss()});
  await p.goto((process.env.BASE||'http://127.0.0.1:8239')+'/play.html');await start();
  await p.tap('#quest');await snap('start');const body=p.locator('#jBody');
  const notes=async()=>{
   const text=await body.innerText();
   assert.ok(await body.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   assert.match(text,({tea:/lamp by the birches/,lamp:/lamp by the birches/,post:/between the lamp/,water:/rail east/,winter:/chimes/})[scenario]);
   assert.match(text,/After you resume the story.*Choose Resume by Elias’s bed/);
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
  await p.evaluate(({scenario,route})=>{
    const {P}=__game,point=P.stats.lostForest.storyPlace;
    // One approach is directly against the carving. The other is
    // clear once facing the bells and must retain its original spot.
    const close=route==='winter';
    Object.assign(P,{x:point.x+(close?3.27:0),y:point.y+(close?30:scenario==='winter'?25:scenario==='post'?20:6),swim:false});
  },{scenario,route});
  await p.waitForSelector('#bUse:has-text("Resume story")');
  // The bell is across a region boundary. Let the separate discovery
  // award land before measuring XP for the watch.
  if(scenario==='winter')await p.waitForFunction(()=>__game.P.stats.disc?.[1]?.length===2);
  if(scenario==='tea'){
    await p.tap('#bCrouch');
    assert.equal(await p.evaluate(()=>__game.P.stance),'crouch');
  }
  const before=await p.evaluate(()=>__game.P.xp);
  await p.tap('#bUse:has-text("Resume story")');await snap('resumed');
  if(scenario==='tea'){
   await p.waitForSelector('#forestScene.morningTea');
   assert.deepEqual(await p.evaluate(()=>[__game.P.stance,document.body.classList.contains('crouched'),
     document.querySelector('#bCrouch').getAttribute('aria-pressed')]),['',false,'false']);
   assert.match(await p.innerText('#forestScene p'),/medicine/);
   await p.tap('#forestScene footer button');
  }
  await p.waitForFunction(()=>!__game.P.stats.lostForest.away&&!__game.paused);
  const actual=await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
  const f=actual.stats.lostForest;
  assert.ok(!actual.stats.marks[1]);
  assert.equal(f.cottagePage,'moon');
  assert.equal(actual.inv.wood,7);
  if(scenario==='post'){
   assert.equal(f.cuts,2);
   await p.tap('#bAtk');
   await p.waitForFunction(()=>__game.P.stats.lostForest.cuts===3);
   await p.reload();await start(false);await snap('finished');
   const after=await p.evaluate(()=>__game.P.stats.lostForest);
   assert.equal(after.cuts,3);
   assert.equal(after.cottagePage,'moon');
   assert.match(await p.innerText('#quest'),/Fill Kasumi/);
  }
  if(scenario==='winter')assert.deepEqual([f.winter.active,f.winter.tea,f.winter.beat],[true,1,1]);
  assert.deepEqual(errors,[]);
  if(scenario==='winter'){
   const book=f.roadWatch,helped=route==='signal';
   const checkReturn=async()=>{
     await p.waitForSelector('#quest .gps:has-text("Here")');
     await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('Kingfisher'));
     const frame=await p.evaluate(async()=>{
       const {P,blk}=__game,{camera,scene,chars}=__r3,{Raycaster}=await import('three');
       const pos=chars.get(P).ch.root.position.clone();
       pos.y+=.5;
       const ray=new Raycaster(camera.position,pos.sub(camera.position).normalize());
       return [P.x/16,P.y/16,blk(P.x/16,P.y/16),ray.intersectObject(scene.getObjectByName('Kingfisher')).length];
     });
     assert.deepEqual(frame,[443.1,218.6+(helped?25:24)/16,false,0]);
   };
   assert.equal(book.open,undefined);
   assert.equal(book.iron.last.result,helped?'warned':'missed');
   assert.match(actual.stats.log.at(-1).t,helped?/reached shelter/:/long way round/);
   const notice=(await p.innerText('#toast')).replace(/\s+/g,' ');
   if(helped){
    assert.match(actual.stats.log.at(-1).t,/Speak to Old Bram/);
    assert.ok(actual.xp>before);
    assert.ok(notice.includes('+'+(actual.xp-before)+' XP'),JSON.stringify({notice,before,after:actual.xp}));
   }else assert.equal(actual.xp,before);
   for(const [width,height] of [[640,435],[435,640],[568,320]]){
     await p.setViewportSize({width,height});await snap('watch-'+width);
     assert.ok(await p.isVisible('#toast.on'));
     assert.deepEqual(await p.evaluate(()=>{
       const t=document.querySelector('#toast').getBoundingClientRect();
       return [...document.querySelectorAll('.pframe,#quest,#bFocus,#bPhone,#bUse,#useMore button')].filter(el=>{
         const r=el.getBoundingClientRect();
         return Math.min(r.right,t.right)>Math.max(r.left,t.left)&&Math.min(r.bottom,t.bottom)>Math.max(r.top,t.top);
       }).map(el=>el.id||el.innerText);
     }),[],'Watch report overlaps a control at '+width);
   }
   await checkReturn();
   await p.tap('#bUse:has-text("Amber")');
   await p.waitForSelector('#quest:has-text("Next: Ice (3/3)")');
   // Start one cold reload at the perch as an older save with no camera.
   if(!helped)await p.addInitScript(()=>{
     const key='pocketrealms.save.v2',s=JSON.parse(localStorage.getItem(key));
     delete s.view;s.x=443.1*16+3.27;s.y=218.6*16+30;
     localStorage.setItem(key,JSON.stringify(s));
   });
   await p.reload();await p.tap('#start.ready #tapGo');
   await p.waitForSelector('body.forestPath #quest:has-text("Next: Ice (3/3)")');
   assert.deepEqual(await p.evaluate(()=>[__game.P.xp,__game.P.stats.lostForest.roadWatch]),[actual.xp,book]);
   await checkReturn();
   await p.tap('#useMore button:has-text("Ice")');
   await p.waitForSelector('#quest:has-text("Wait by the lamp")');
   await snap('welcome');
   await p.tap('#quest');
   await p.tap('#jTabs [data-j=notes]');
   const report=body.locator('.jlog').filter({hasText:helped?'reached shelter':'long way round'});
   assert.equal(await report.count(),1);
   if(helped)assert.match(await report.innerText(),/Old Bram/);
   await report.scrollIntoViewIfNeeded();await snap('report');
   assert.deepEqual(errors,[]);
  }
  console.log(route,'passed');
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
