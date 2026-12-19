const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try{
 const errors=[];
 const p=await browser.newPage({viewport:{width:440,height:956},isMobile:true,hasTouch:true,deviceScaleFactor:3,serviceWorkers:'block'});
 p.setDefaultTimeout(30000);
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 const snap=n=>p.screenshot({path:'/tmp/dive-'+n+'.png',scale:'css'});
 const tap=s=>p.tap('#opening '+s);
 const next=()=>tap('[data-next]');
 const pick=i=>tap('[data-pick="'+i+'"]');
 const read=()=>p.evaluate(()=>__game.P.stats.opening);
 const go=async fresh=>{
   await p.waitForSelector('#start.ready');
   await p.tap('#tapGo');if(fresh)await p.tap('#enter');
 };
 if(process.env.COMPACT){
   await p.setViewportSize({width:320,height:568});
   await p.addInitScript(()=>localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true,largeText:true,instant:true})));
 }
 await require('./legacy-slot.cjs')(p);
 await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
 await go(false);
 await p.waitForSelector('dialog#opening[open]');
 await snap('first');
 if(process.env.COMPACT){
   await p.keyboard.press('ArrowRight');
   await next();await next();await next();
   await snap('compact');
   await pick(0);
   await tap('[data-skip]');
   await p.waitForSelector('body.scene');
   assert.equal((await read()).skipped,true);
   assert.equal(await p.evaluate(()=>__game.P.stats.campKit.bandage),2);
   assert.deepEqual(errors,[]);
   console.log('Compact reduced motion, keyboard, skip and default parcel passed');
   return;
 }
 for(let i=0;i<4;i++)await next();
 await snap('memory');
 await pick(1);
 assert.match(await p.textContent('#opening p'),/tickets/);
 await tap('[data-prev]');await pick(2);
 await snap('keepsake');await next();await snap('ilsa');
 await next();await next();
 await pick(1);await next();
 assert.equal((await read()).asked,2);
 await next();
 await snap('parcel');
 await pick(1);
 const before=await p.evaluate(()=>__game.P.inv.wood||0);
 await p.reload();await go(false);
 await p.waitForSelector('#opening[open]');
 assert.equal((await read()).page,10);
 await next();await next();
 await p.waitForSelector('body.scene');
 assert.equal(await p.evaluate(()=>__game.P.inv.wood),before+6);
 assert.equal((await read()).memory,2);
 assert.equal((await read()).done,true);
 await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
 await p.reload();await go(false);
 await p.waitForFunction(()=>window.__game && JSON.parse(render_game_to_text()).started);
 assert.equal(await p.locator('#opening').count(),0);
 assert.equal(await p.evaluate(()=>__game.P.inv.wood),before+6);
 await p.evaluate(()=>__game.openJournal('story'));
 assert.match(await p.textContent('#jBody'),/piano lesson/);
 await p.evaluate(()=>{
   const {P,G3,openTalk,closeJournal}=__game;
   closeJournal();
   // The disposable profile jumps ahead one chapter to test the callback.
   delete P.stats.nq.on.s1;P.stats.nq.done.s1=1;
   openTalk(G3.npcs.find(n=>n.id==='bram'));
 });
 await p.waitForFunction(()=>document.querySelector('#talkText').textContent.includes('tune'),null,{timeout:5000});
 assert.deepEqual(errors,[]);
 console.log('Opening choices, backtracking, questions, reload, reward and Chapter 1 passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
