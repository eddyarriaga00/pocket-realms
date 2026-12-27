// Interrupt live scenes at the input boundary, before the camera finishes its move.
const assert=require('node:assert/strict'),{webkit}=require('playwright');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 const portrait={width:435,height:640},wide={width:640,height:435};
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:portrait,serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
 p.setDefaultTimeout(20000);
 const base=process.env.BASE||'http://127.0.0.1:8203';
 await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 const knocks=Number(process.env.SILL_KNOCKS??2);
 assert.ok([0,1,2].includes(knocks));
 await p.addInitScript(knocks=>{
   const key='pocketrealms.save.v2';
   if(localStorage.getItem(key))return;
   const f={campaign:true,edition:1,step:2,age:12,mode:'standard',promise:'light',
     seen:{waking:true,reach:true,banners:true,measure:true},
     dawn:{intro:1,road:1,bridgeReply:false,sillReply:knocks===2,...(knocks===2?{}:{sillKnocks:knocks}),trust:{Amelia:1}},
     household:{response:'search',thread:3,held:true,escapeItem:'pin',escape:'outside',tug:true}};
   localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.45*16,y:210.5*16,hp:118,maxHp:118,
     warm:98,food:95,day:3,t:.25,name:'Ash',inv:{wood:7},lvl:5,xp:4,stats:{lostForest:f}}));
 },knocks);
 const load=async size=>{
   if(size){await p.setViewportSize(size);await p.reload({waitUntil:'domcontentloaded'})}
   else await p.goto(base+'/play.html',{waitUntil:'domcontentloaded'});
   await p.tap('#start.ready #tapGo');
   await p.waitForSelector('#boot',{state:'hidden'});
   await p.waitForFunction(()=>window.__game?.P?.stats?.lostForest&&!!window.__r3);
 };
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest);
 const use=name=>p.locator('#bUse').filter({hasText:name}).tap({timeout:5000});
 const shot=async id=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'.jpg'})};
 const menu=p.locator('#forestScene footer button');
 const prompt=()=>p.innerText('#bUse');
 try{
   await load();await use('Tug');
   assert.equal(await p.evaluate(()=>__game.G3.birchSignal?.second),true);
   const pull=await read();
   await load(wide);
   await p.waitForTimeout(550);console.log('Second pull checkpoint',pull.household,'Returned to',await prompt());
   await shot('second-resume');
   assert.match(await prompt(),/Look back/);
   await use('Look back');
   await p.waitForSelector('#forestScene.atBirches');
   await p.tap('#forestScene p');
   assert.equal((await read()).line,0);
   await load(portrait);await p.waitForSelector('#forestScene.atBirches');
   assert.match(await p.innerText('#forestScene p'),[/couldn’t answer/,/only knocked once/,/Two knocks/][knocks]);
   await menu.first().tap();
   await p.waitForFunction(()=>__game.room.house?.lastSeal);
   assert.equal((await read()).line,1);
   await load(wide);
   await p.waitForFunction(()=>__game.room.house?.lastSeal);
   await p.waitForTimeout(850);await shot('seal-resume');
   // A visual cut takes us outside before the saved witness page. A
   // reload here must reconstruct Elias, not choose a reply on our behalf.
   if(process.env.ROOF){
     await p.waitForFunction(()=>__game.G3.directedView?.id==='falling-house');
     await p.setViewportSize(portrait);
     await p.waitForFunction(()=>__game.G3.directedView?.roofAge>=2.11);
     assert.equal(await p.evaluate(()=>__game.room.inside),false);
     assert.equal((await read()).line,1);
     await shot('roof');
     await load(wide);
     await p.waitForFunction(()=>__game.room.house?.lastSeal);
     await p.waitForFunction(()=>__game.G3.directedView?.quietCord!=null);
     assert.equal((await read()).line,1);
     await shot('waiting');
   }
   await menu.first().tap();
   assert.equal(await p.evaluate(()=>__game.room.inside),false);
   await load(portrait);
   await p.waitForFunction(()=>__game.G3.lampWitness?.name==='Amelia');
   await p.waitForTimeout(950);await shot('witness-resume');
   assert.equal(await menu.count(),2);
   for(const viewport of [portrait,wide,portrait]){
     await p.setViewportSize(viewport);
     const margin=await p.locator('#forestScene header span').evaluate(el=>
       innerWidth-el.getBoundingClientRect().right);
     assert.ok(margin>=72,'Keep the witness page count clear of the Duo clock');
   }
   await menu.last().tap();
   await load(wide);
   const saved=await read();
   assert.equal(saved.promise,'light');assert.equal(saved.seen.farewell,'wick');
   assert.equal(saved.household.response,'search');assert.equal(saved.household.escapeItem,'pin');
   assert.equal(saved.dawn.trust.Amelia,1);
   if(knocks<2)assert.equal(saved.dawn.sillKnocks,knocks);
   assert.equal(saved.dawn.sillReply,knocks===2);assert.equal(saved.dawn.bridgeReply,false);
   assert.equal(await p.locator('#forestScene,#sceneCue,#recovery[open]').count(),0);
   assert.deepEqual(errors,[]);
   console.log('Interrupted tugs, claw, seal, witness, promise and wick passed');
 }catch(e){console.error(errors);await shot('error');throw e}
 finally{await browser.close()}
})();
