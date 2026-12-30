// Interrupted first-term saves, in disposable mobile WebKit contexts.
const {webkit}=require('playwright');
const readTalk=require('./read-talk.cjs');
const assert=require('node:assert/strict');
const watch=require('./insert-helper.cjs');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 const cases={
   later:{on:{s9:{base:0},s2:{base:1}},done:{s6:1}},
   book:{on:{s1:{}},forest:{entry:'lamp'}},
   tracks:{on:{s5:true},forest:{entry:'well'}},
   pin:{done:{s1:1}},
   ink:{done:{s2:1},forest:{hall:{record:'seal'}}},
   witness:{done:{s6:1},forest:{signature:true}},
   reply:{done:{s5:1}},
   moon:{on:{s6:{base:0}},forest:{seen:{dispatch:'line',postReply:'silence'}}}
 };
 try{
  for(const [id,state] of Object.entries(cases)){
   if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
   const landscape=['tracks','ink','witness','moon'].includes(id);
   const p=await browser.newPage({viewport:landscape?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   p.setDefaultTimeout(15000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(/shader error|frame failed|Save could not/i.test(m.text()))errors.push(m.text())});
   await p.route('https://**',r=>r.abort());
   await p.route('**/game.js*',async r=>{
     const response=await r.fetch();
     await r.fulfill({response,body:await response.text()+`
       window.termProbe={
        visit(id){
         closeTalk();
         const n=npcs.find(n=>n.id===id);
         Object.assign(P,{x:n.x+16,y:n.y+15});
         openTalk(n);
        },
        persist(){save(true)},
        check(){
         const q=storyNow();
         return [q.id,questState(q),nqProg(q),nq().on[q.id]?.base];
        },
        hunt(n){
         const key=storyNow().key;
         while(n--){P.stats.k[key]++;localEvent(key)}
         save(true);
        }
       };`});
   });
   await p.addInitScript(({on={},done={},forest})=>{
     const key='pocketrealms.save.v2';
     if(localStorage.getItem(key))return;
     const lostForest={campaign:true,edition:1,mode:'standard',age:18,step:21,done:true,college:true,
       seen:{dispatch:true},...forest};
     localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:2984,y:2942,hp:100,maxHp:100,
       food:90,warm:100,inv:{wood:7},lvl:3,floor:1,blade:3,t:.31,day:3,
       stats:{lostForest,k:{wolf:9,slime:4},nq:{on,done}}}));
   },state);
   const start=async()=>{await p.tap('#start.ready #tapGo');await p.waitForSelector('body.playing')};
   const reload=async()=>{await p.reload();await start()};
   const read=()=>p.evaluate(()=>termProbe.check());
   const story=()=>p.evaluate(()=>__game.P.stats.lostForest);
   const visit=async key=>{
     await p.evaluate(key=>termProbe.visit(key),key);
     await readTalk(p);
   };
   const accept=()=>p.tap('#talkBtns [data-talk=accept]');
   await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
   await start();
   console.log(id,await read());
   if(id==='later'){
     const inspect=()=>p.evaluate(()=>{
       const {stats,xp,lvl}=__game.P;
       return [termProbe.check()[0],Object.keys(stats.nq.done).length,Object.keys(stats.nq.on),xp,lvl];
     });
     const before=await inspect();
     assert.deepEqual(before.slice(0,3),['s9',8,['s9']]);
     assert.equal((await story()).signature,undefined);
     await p.evaluate(()=>termProbe.persist());
     await reload();
     assert.deepEqual(await inspect(),before);
   }else if(id==='book'||id==='tracks'){
     const q=id==='book'?'s1':'s5',base=id==='book'?4:9;
     assert.deepEqual(await read(),[q,'busy',0,base]);
     await p.evaluate(()=>termProbe.hunt(2));
     await reload();
     assert.deepEqual(await read(),[q,'busy',2,base]);
     await p.evaluate(()=>termProbe.hunt(1));
     assert.deepEqual(await read(),[q,'ready',3,base]);
     await visit('ilsa');await p.tap('#talkBtns [data-talk=done]');
     await readTalk(p);await p.tap('[data-talk=bye]');await reload();
     assert.equal((await read())[0],q==='s1'?'s2':'s6');
   }else if(id==='pin'||id==='ink'||id==='witness'){
     const [q,n,match]={pin:['s2','bram',/brass key/i],ink:['s3','pell',/ridge rises/],witness:['s7','nettle',/groove/i]}[id];
     assert.equal((await read())[0],q);
     await visit(n);
     if(id==='ink')assert.match(await p.evaluate(()=>__game.P.stats.lostForest.hall.record),/seal/);
     await accept();await watch(p,0,match);
     await reload();
     assert.deepEqual((await read()).slice(0,2),[q,'busy']);
   }else{
     if(id==='reply'){
       await visit('bram');await p.tap('#talkBtns [data-talk=bye]');
       // Bram can stand beside furniture. Walk away in a clear direction.
       const at=await p.evaluate(()=>[__game.P.x,__game.P.y]);
       let moved=false;
       for(const key of ['s','d','a','w']){
         await p.keyboard.down(key);
         try{
           moved=await p.waitForFunction(([x,y])=>Math.hypot(__game.P.x-x,__game.P.y-y)>35,at,{timeout:1800})
             .then(()=>true,e=>{if(e.name==='TimeoutError')return false;throw e});
         }finally{await p.keyboard.up(key)}
         if(moved)break;
       }
       assert.ok(moved,'could not walk away from Bram');
       await reload();
       await visit('bram');await accept();await watch(p,1);
       await p.waitForSelector('#storyInsert[open]');await reload();
       assert.equal((await story()).seen.postReply,undefined);
       assert.equal((await read())[1],'offer');
       await visit('bram');await accept();await watch(p,0);await watch(p,0,/two of us/);
       await reload();
       assert.equal((await story()).seen.postReply,'answer');
     }
     assert.deepEqual((await read()).slice(0,2),['s6','ready']);
     // Reading the engraving prompt cannot commit a reply or grant the gift.
     const before=await p.evaluate(()=>[__game.P.inv.iron,__game.P.inv.stone,__game.P.xp]);
     await visit('bram');await p.tap('#talkBtns [data-talk=bye]');
     await reload();
     assert.deepEqual((await read()).slice(0,2),['s6','ready']);
     assert.equal((await story()).signature,undefined);
     assert.deepEqual(await p.evaluate(()=>[__game.P.inv.iron,__game.P.inv.stone,__game.P.xp]),before);
     const sign=id==='moon'?'moon':'name';
     await visit('bram');await p.tap('#talkBtns [data-sign='+sign+']');await readTalk(p);
     await reload();assert.equal((await story()).signature,sign);
     await visit('nettle');await accept();
     await watch(p,0,id==='moon'?/crescent/:/your own hand/);
   }
   assert.equal(await p.evaluate(()=>__game.P.inv.wood),7);
   assert.deepEqual(errors,[]);
   console.log(id,'passed');await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
