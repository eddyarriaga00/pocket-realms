// Reload in another region, walk away from the gate, return to the giver.
// Only the starting slots, encounter counters and approach coordinates are staged.
const readTalk=require('./read-talk.cjs');
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const id of ['s2','s5']){
   const camp=id==='s2';
   const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block',
     viewport:camp?{width:435,height:640}:{width:640,height:435}});
   p.setDefaultTimeout(24000);
   const errors=[];
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
   p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
   await p.route('https://**',r=>r.abort());
   await p.route('**/game.js*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:await response.text()+`
     window.termLog={
       read(){
         const q=storyNow();
         return [FLOOR,q.id,nqProg(q),questTarget()?.type,document.querySelector('#quest').innerText];
       },
       kill(){
         P.stats.k.wolf=(P.stats.k.wolf||0)+1;
         localEvent('wolf');save(true);
       },
       gate(){
         const g=world.objects.find(o=>o.type==='gate');
         Object.assign(P,{x:g.x,y:g.y+16});
         openGate();
       }
     };`});
   });
   await p.addInitScript(id=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const lostForest={campaign:true,edition:1,done:true,college:true,step:21,age:18,entry:'lamp',seen:{dispatch:'sound'}};
    const trailBonds={cat:{name:'Moss',adopted:true,order:'home',level:2,affection:4}};
    const stats={lostForest,trailBonds,nq:{on:{[id]:{base:'4'}},done:{s1:1}},k:{wolf:'5'}};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:2,maxFloor:2,name:'Aster',x:2984,y:2942,hp:100,maxHp:100,food:80,warm:80,lvl:8,day:4,t:.3,
     floors:{1:{fires:[[3080,3016,55]],bed:[3120,3016]}},inv:{wood:7},stats}));
   },id);
   const read=()=>p.evaluate(()=>termLog.read());
   const start=async()=>{
    await p.tap('#start.ready #tapGo');
    await p.waitForSelector('body.playing #boot.out',{state:'attached'}).catch(async e=>{console.error((await p.innerText('body')).slice(0,450));throw e});
   };
   await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
   await start();
   const expected=camp?2:1;
   console.log('away',await read());
   assert.deepEqual((await read()).slice(0,4),[2,id,expected,'gate']);
   assert.match((await read())[4],/Floor 1/);
   const pets=async()=>{
     await p.tap('#bPhone');await p.tap('#phone [data-app=pets]');
     assert.equal(await p.inputValue('.petBook input'),'Moss');
   };
   await pets();
   assert.match(await p.innerText('.petBook article'),/Return to Floor 1/);
   assert.equal(await p.locator('.petBook [data-act=follow]').count(),0);
   await p.tap('.petBook [data-act=close]');
   const pos=await p.evaluate(()=>[__game.P.x,__game.P.y]);
   for(const key of ['s','d','w','a']){
    await p.keyboard.down(key);await p.waitForTimeout(520);await p.keyboard.up(key);
    if(await p.evaluate(([x,y])=>Math.hypot(__game.P.x-x,__game.P.y-y)>12,pos))break;
   }
   assert.ok(await p.evaluate(([x,y])=>Math.hypot(__game.P.x-x,__game.P.y-y)>12,pos));
   if(!camp)await p.evaluate(()=>termLog.kill());
   await p.reload();await start();
   assert.deepEqual((await read()).slice(0,4),[2,id,expected,'gate']);
   await p.tap('#quest');
   await p.waitForSelector('#jBody:has-text("Ascent Gate")');
   if(process.env.SHOTS)await p.waitForTimeout(500);
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/away-'+id+'.png'});
   await p.evaluate(()=>{__game.closeJournal();termLog.gate()});
   await p.tap('#gatebox [data-f="1"]');
   await p.waitForFunction(()=>__game.FLOOR===1);
   await p.waitForSelector('body.playing #boot.out',{state:'attached'}).catch(async e=>{console.error((await p.innerText('body')).slice(0,450));throw e});
   assert.deepEqual((await read()).slice(0,3),[1,id,expected]);
   await pets();await p.tap('.petBook [data-act=follow]');
   await p.waitForFunction(()=>__r3.nearbyPets.cat);
   if(!camp){
     await p.evaluate(()=>termLog.kill());
     assert.equal((await read())[2],2);
     await p.reload();await start();
     assert.equal((await read())[2],2);
     await p.evaluate(()=>termLog.kill());
   }
   await p.waitForSelector('#quest:has-text("Return to")');
   await p.evaluate(actor=>{
     const n=__game.npcs().find(n=>n.id===actor);
     Object.assign(__game.P,{x:n.x+16,y:n.y+15});
     __game.openTalk(n);
   },camp?'bram':'ilsa');
   await readTalk(p);
   await p.tap('#talkBtns [data-talk=done]');
   await p.reload();await start();
   assert.equal((await read())[1],camp?'s3':'s6');
   assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.entry),'lamp');
   assert.equal(await p.evaluate(()=>__game.P.stats.trailBonds.cat.order),'follow');
   assert.deepEqual(errors,[]);
   console.log(id,'walk, reload and return passed');
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
