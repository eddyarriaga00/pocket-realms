const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try {
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:440,height:956},deviceScaleFactor:3,serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(60000);
 await p.route('**/game.js*',async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:await response.text()+'\nwindow.fixture={toggleBag,setTab,blocked,move};'});
 });
 await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
 await p.waitForSelector('body.scene');
 assert.equal(await p.isVisible('body.cut #cutTap'),false,'City cutscene intercepts dialogue');
 await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
 await p.waitForFunction(()=>__game.P.stats.cutCity || document.body.classList.contains('cut'),null,{timeout:12000});
 if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 await p.waitForFunction(()=>!JSON.parse(render_game_to_text()).paused);
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 assert.ok(await p.evaluate(()=>{
   const {G3,P}=__game;
   if (!G3.atms.length || !G3.busStops.length) return false;
   const a=G3.atms[0], x=a.x*16,y=a.y*16;
   if(!fixture.blocked(x,y,4)) return false;
   const before=[P.x,P.y];
   P.x=x-25;P.y=y;
   fixture.move(P,50,0,4);
   const stopped=P.x<x;
   [P.x,P.y]=before;
   return stopped;
 }),"ATM should stop a long move");
 const open=()=>p.evaluate(()=>{fixture.toggleBag(true);fixture.setTab('items')});
 await p.evaluate(()=>{
   const {P}=__game;
   P.stats.pets=['hare','shiba','cat','whelp','wisp'];
   P.stats.pet='hare';P.inv.berry=3;
 });
 for(const kind of ['hare','shiba','cat','whelp','wisp']){
   await open();
   await p.tap('[data-pet="'+kind+'"]');
   await p.tap('[data-tint="Lagoon"]');
   if(kind==='hare'){
     await p.locator('.pet-card').scrollIntoViewIfNeeded();
     await p.screenshot({path:'/tmp/pet-card.png'});
   }
   await p.tap('[data-care="play"]');
   await p.waitForFunction(kind=>{
     const pet=__game.G3.pet, c=__r3.beasts.get(pet);
     return pet?.kind===kind && c?.outer.visible && c.tint==='#53dccf';
   },kind,{timeout:5000});
   assert.ok(await p.evaluate(()=>{
     let good=true;
     __r3.beasts.get(__game.G3.pet).outer.traverse(m=>{if(!m.matrixWorld.elements.every(Number.isFinite))good=false});
     return good;
   }));
   console.log(kind,'visible, finite');
 }
 await open();await p.tap('[data-care="feed"]');
 await open();assert.ok(await p.isDisabled('[data-care="feed"]'));
 assert.deepEqual(await p.evaluate(()=>[__game.P.inv.berry,__game.P.stats.petXp.wisp]),[2,1]);
 await p.tap('[data-tint="Original"]');await p.tap('[data-care="pet"]');
 await p.waitForTimeout(400);
 await p.screenshot({path:'/tmp/pet-scene.png'});
 assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})();
