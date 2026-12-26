// Isolated standard saves before the west road and the college arch.
// Recovery belongs to the completed scene, even when the last page is replayed.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const watch=require('./insert-helper.cjs');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const id of ['cart','arch','farewell','road']){
   if(process.argv[2]&&!process.argv.slice(2).includes(id))continue;
   const hall=id==='arch'||id==='farewell',wide=id==='arch'||id==='road';
   const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
    isMobile:true,hasTouch:true,serviceWorkers:'block'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(/Game frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
   p.setDefaultTimeout(18000);
   await p.route('https://**',r=>r.abort());
   await p.addInitScript(({hall,wide,id})=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const f={campaign:true,edition:1,age:hall?18:12,mode:'standard',step:hall?20:8,
     dawn:{intro:1,road:1},cuts:3,awakened:true,defeated:true,rescue:wide?'bridge':'straps',seen:{rest:wide?'song':'shoulder'}};
    if(hall)Object.assign(f,{seasons:true,publicExam:true,score:99,
     seen:{award:true,walk:true,lastMeal:'draw',promiseHome:'letters',debate:'fear',place:true,safeRoad:true}});
    if(id==='road'){f.step=9;f.line=1;f.seen.safeRoad=true}
    if(id==='farewell'){f.step=21;f.line=2}
    const pin=wide?{x:415,y:205,label:'Well'}:{x:440,y:218,field:'grave',label:'Recover materials'};
    const stats={lostForest:f,marks:{1:pin},got:{wood:33,stone:12},festDay:new Date().toDateString()};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',floor:1,x:(hall?416.5:440.5)*16,y:(hall?193:208.5)*16,
     hp:98,maxHp:103,food:95,warm:96,t:.35,lvl:7,xp:1,day:4,stats,
     inv:{wood:4,stone:7},floors:{1:{grave:[440*16,218*16,{wood:'5',stone:3}]}}}));
   },{hall,wide,id});
   const start=async()=>{
    await p.tap('#start.ready #tapGo');
    await p.waitForSelector('body.playing #boot.out',{state:'attached'});
   };
   const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
   const next=()=>p.locator('#forestScene footer button').first().tap();
   const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-'+name+'.jpg'})};
   // The first frames must already show the new room. A late screenshot
   // alone misses both the gate cut and the shorter glide from a side door.
   const watchEntry=chapter=>p.evaluate(chapter=>{
      window.entryFrames=[];
      const camera=__r3.camera,draw=__r3.render;
      __r3.render=function(...args){
       draw(...args);
       const room=__game.room.view();
       if(room?.L.chapter!==chapter||entryFrames.length>=24)return;
       const {P}=__game;
       const feet=camera.position.clone().set(P.x/16,__r3.gy(P.x,P.y),P.y/16).project(camera);
       entryFrames.push([feet.x,feet.y,feet.z]);
      };
   },chapter);
   const checkEntry=async()=>{
     await p.waitForFunction(()=>entryFrames.length>=3);
     const frames=await p.evaluate(()=>entryFrames);
     assert.ok(frames.every(([x,y,z])=>Math.abs(x)<.45&&Math.abs(y)<.83&&Math.abs(z)<1));
   };
   const state=()=>p.evaluate(()=>{
    const {P}=__game,f=P.stats.lostForest;
    return [f.step,f.line,!!f.hall,f.dialogueStop,P.inv.wood,P.x/16,P.y/16,
      ...['#quest','#bUse','#useMore','#forestScene','#storyInsert','#toast'].map(sel=>document.querySelector(sel)?.innerText?.slice(0,145))];
   });
   try{
    await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');await start();
    if(id==='arch'||id==='cart'){
     await p.tap(':is(#bUse,#useMore button):has-text("'+(hall?'Enter':'Lead')+'")');
     if(!hall)await next();
    }
    await p.waitForSelector('#forestScene[open]');
    await next();
    const line=await p.innerText('#forestScene p');
    await shot('before');
    const partial=await read();
    assert.equal(partial.inv.wood,4);
    assert.equal(partial.floors[1].grave[2].wood,5);
    await p.reload();await start();
    await p.waitForSelector('#forestScene[open]');
    assert.equal(await p.innerText('#forestScene p'),line);
    if(hall)await watchEntry('starHall');
    await p.evaluate(()=>{
      for(let i=0;i<8;i++)document.querySelector('#forestScene[open] footer button')?.click();
    });
    if(hall)await watch(p);
    await p.waitForSelector('#forestScene[open]',{state:'detached'});
    await p.waitForTimeout(500);
    await shot('returned');
    if(hall){
     await checkEntry();
     assert.equal(await p.innerText('#quest .gps b'),'Roll');
    }
    const check=async()=>{
      const slot=await read(),f=slot.stats.lostForest;
      assert.deepEqual([slot.inv.wood,slot.inv.stone,slot.stats.got.wood,slot.stats.got.stone],[9,10,33,12]);
      assert.ok(!slot.floors[1].grave);
      assert.equal(slot.stats.marks?.[1]?.label,wide?'Well':undefined);
      assert.equal(f.rescue,wide?'bridge':'straps');
      assert.equal(f.step,hall?21:9);
      assert.equal(!!f.hall,hall);
      assert.equal(f.line,undefined);
      assert.equal(slot.xp,1);
      if(hall)assert.equal(f.seen.lastMeal,'draw');
    };
    await check();
    await p.reload();await start();await p.waitForFunction(()=>!__game.paused);await check();
    if(hall){
     await p.tap(':is(#bUse,#useMore button):has-text("Inside")');
     await p.waitForFunction(()=>document.querySelector('#quest .gps b')?.innerText==='Roll');
     await p.evaluate(()=>{
      const room=__game.room.view();
      Object.assign(__game.P,{x:(room.x+1.47)*16,y:(room.y+5.91)*16,vx:0,vy:0});
     });
     await watchEntry('wardLab');
     await p.tap(':is(#bUse,#useMore button):has-text("Enter")');
     await p.waitForFunction(()=>document.querySelector('#quest .gps b')?.innerText==='Bench');
     assert.equal(await p.evaluate(()=>__game.room.chapter),'wardLab');
     await checkEntry();await shot('wing');await check();
    }else{
     await p.waitForSelector('#quest:has-text("Inside the boundary")');
     await p.evaluate(()=>Object.assign(__game.P,{x:415*16,y:206*16,vx:0,vy:0}));
     await p.tap(':is(#bUse,#useMore button):has-text("Listen")');
     await next();
     await p.locator('#forestScene footer button').nth(wide?1:0).tap();
     await p.waitForSelector('#forestScene[open]',{state:'detached'});
     const choice=wide?'teach':'promise';
     assert.equal((await read()).stats.lostForest.seen.boundary,choice);
     await p.reload();await start();await p.waitForFunction(()=>!__game.paused);
     await p.waitForSelector('#quest:has-text("Salvage a line"),#quest:has-text("A dry roof")');
     const after=await read();
     assert.equal(after.stats.lostForest.seen.boundary,choice);
     const trust=after.stats.lostForest.dawn.trust;
     assert.equal(trust[wide?'Elena':'Leo'],1);
     assert.equal(trust[wide?'Leo':'Elena'],undefined);
     assert.deepEqual([after.inv.wood,after.inv.stone],[9,10]);
     assert.ok(!after.floors[1].grave);
     await shot('well');
    }
    console.log(id,'passed');
    assert.deepEqual(errors,[]);
   }catch(e){
    console.log(id,errors,await state().catch(()=>null));await shot('failed');throw e;
   }finally{await p.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
