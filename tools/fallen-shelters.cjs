// Legacy ward inventory, college bed, and permadeath. Each case owns a fresh browser context.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const mode of ['ward','college','hardcore','interrupted']){
   if(process.argv[2]&&mode!==process.argv[2])continue;
   const p=await b.newPage({viewport:mode==='ward'?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   p.setDefaultTimeout(22000);
   const errors=[];
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   p.on('console',m=>{if(/frame failed|checkpoint failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
   await p.route('https://**',r=>r.abort());
   await p.addInitScript(mode=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const ward=mode==='ward',college=mode==='college';
    const lostForest={campaign:true,edition:1,age:college?18:15,step:college?21:11,awakened:true,
     mode:mode==='hardcore'?'hardcore':'standard',runId:'isolated-ward-test',away:!college,
     seen:{farewell:'wrist'},college,done:college,rescue:'straps'};
    if(mode==='interrupted')Object.assign(lostForest,{age:12,step:5,away:false,cuts:3,fallen:true});
    const stats={lostForest,got:{wood:9},festDay:new Date().toDateString()};
    if(mode==='interrupted')stats.marks='damaged';
    const floor=ward?{grave:[7038,3400,{wood:'4',stone:'3',hide:-1}]}:{bed:[440.5*16,203*16]};
    if(ward)stats.marks={1:{field:'grave',x:2,y:3,label:'Recover materials'}};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,floors:{1:floor},x:440.5*16,y:214*16,hp:48,maxHp:108,
      food:94,warm:97,name:'Ash',lvl:8,xp:1,day:4,t:.25,inv:{wood:5,coin:98},stats}));
   },mode);
   const start=async()=>{
     await p.tap('#start.ready #tapGo');
     await p.waitForSelector('#boot',{state:'hidden'});
     await p.waitForFunction(()=>window.__game&&document.body.classList.contains('playing')&&!__game.paused);
   };
   await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');await start();
   if(mode==='interrupted'){
     const resumed=await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
     assert.ok(!resumed.stats.lostForest.fallen);
     // This legacy slot has a solid bed directly on the cottage spawn.
     // The hero must wake beside it, on clear ground, without losing the bag.
     assert.equal(resumed.inv.wood,0);
     assert.ok(Math.hypot(resumed.x/16-440.5,resumed.y/16-203)<1.5);
     assert.deepEqual(await p.evaluate(({x,y})=>[__game.blk(440.5,203),__game.blk(x/16,y/16)],resumed),[true,false]);
     assert.equal(resumed.stats.marks[1].field,'grave');
     assert.equal(resumed.floors[1].grave[2].wood,5);
     assert.deepEqual(errors,[]);await p.close();console.log(mode,'passed');continue;
   }
   await p.evaluate(()=>{
     const {P,hurt}=__game;
     Object.assign(P,{hp:2,iT:0,ward:0,breathCd:48,rollT:0,dashT:0});
     hurt(40,P.x,P.y-10,'Monster attack');
   });
   await p.waitForSelector('#dead.on');
   const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
   const before=await saved();
   if(mode==='hardcore'){
     assert.equal(before.memorial.cause,'Monster attack');
     assert.ok(!before.inv&&!before.stats.lostForest.fallen);
     await p.tap('#respawn');await p.waitForSelector('#start.ready');
     assert.deepEqual((await saved()).memorial,before.memorial);
   }else{
     assert.equal(before.stats.lostForest.fallen,true);
     const ward=mode==='ward';
     assert.equal(await p.textContent('#respawn'),ward?'Wake at the washhouse':'Wake in your bed');
     if(ward)await p.tap('#respawn');
     await p.reload();await start();
     const after=await saved();
     assert.ok(!after.stats.lostForest.fallen);
     assert.equal(after.stats.lostForest.rescue,'straps');
     assert.deepEqual(after.floors[1].grave[2],ward?{wood:9,stone:3}:{wood:5});
     assert.equal(after.stats.marks[1].x,after.floors[1].grave[0]/16);
     assert.equal(after.inv.wood,0);
     assert.equal(after.hp,after.maxHp);
     assert.deepEqual([after.x/16,after.y/16],ward?[416.5,198]:[440.5,203+20/16]);
     if(ward){
       await p.evaluate(()=>{const {P}=__game; Object.assign(P,P.stats.lostForest.storyPlace)});
       await p.tap('#bUse:has-text("Resume story")');await p.waitForTimeout(600);
       assert.match(await p.innerText('#quest'),/water/i);
       assert.doesNotMatch(await p.innerText('#quest'),/recover materials/i);
       assert.equal((await saved()).stats.marks[1].field,'grave');
     }
   }
   assert.deepEqual(errors,[]);await p.close();console.log(mode,'passed');
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
