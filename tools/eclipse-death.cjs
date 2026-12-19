const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try {
  for(const hard of [true,false]){
   const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   const errors=[];
   p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
   p.on('dialog',d=>d.accept());
   await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
   await p.tap('#start.ready #tapGo');
   if(hard)await p.tap('#difficulty');
   await p.fill('#name','Elan');await p.locator('#name').blur();
   await p.tap('#enter');
   for(let i=0;i<4;i++)await p.tap('#forestScene button');
   await p.waitForFunction(()=>window.__game&&!__game.paused);
   const mode=await p.evaluate(()=>{
     const {P,hurt}=__game;
     P.iT=P.dashT=0;P.inv.wood=7;hurt(1000,P.x,P.y-10,'Monster attack');
     return P.stats.lostForest.mode;
   });
   assert.equal(mode,hard?'hardcore':'standard');
   await p.waitForSelector('#dead.on');
   await p.screenshot({path:'/tmp/fallen-'+mode+'.png'});
   if(hard){
     const record=await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
     assert.ok(record.memorial);assert.ok(!record.inv);
     await p.tap('#respawn');await p.waitForSelector('#start.ready');
     assert.equal(await p.innerText('#tapTxt'),'View journeys');
     await p.tap('#tapGo');
     await p.tap('#memorialRoll summary');
     assert.match(await p.innerText('#memorialRoll'),/Elan/);
     await p.screenshot({path:'/tmp/remember.png'});
     await p.locator('#journeys button').filter({hasText:'Archive'}).tap();
     await p.reload();await p.tap('#start.ready #bSaves');
     await p.tap('#memorialRoll summary');
     assert.match(await p.innerText('#memorialRoll'),/Elan/);
     assert.match(await p.innerText('#journeys'),/Empty slot/);
   }else{
     await p.tap('#respawn');
     assert.deepEqual(await p.evaluate(()=>[__game.P.hp===__game.P.maxHp,__game.P.inv.wood,__game.P.y/16]),[true,0,203]);
     const pos=await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).floors[1].grave);
     assert.equal(pos[2].wood,7);
     await p.evaluate(([x,y])=>Object.assign(__game.P,{x,y}),pos);
     await p.waitForFunction(()=>__game.P.inv.wood===7);
     // Closing the app on the death panel cannot bypass the resource drop.
     await p.evaluate(()=>{
       const {P,hurt}=__game;
       P.iT=P.dashT=0;hurt(1000,P.x,P.y-10,'Monster attack');
     });
     await p.waitForSelector('#dead.on');await p.reload();await p.tap('#start.ready #tapGo');
     await p.waitForFunction(()=>window.__game&&JSON.parse(render_game_to_text()).started);
     assert.deepEqual(await p.evaluate(()=>[__game.P.y/16,__game.P.inv.wood,!!__game.P.stats.lostForest.fallen]),[203,0,false]);
     await p.evaluate(([x,y])=>Object.assign(__game.P,{x,y}),pos);
     await p.waitForFunction(()=>__game.P.inv.wood===7);
   }
   assert.deepEqual(errors,[]);await p.close();console.log(mode,'passed');
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
