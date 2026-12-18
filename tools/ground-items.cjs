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
   await r.fulfill({response,body:await response.text()+'\nwindow.fixture={toggleBag,setTab,blocked,move,placeItem,leaveLoot,collectGround,groundAction,saveKey:()=>SAVE_KEY,finds:()=>Array.from(streetCells.values()).flat()};'});
 });
 await require('./legacy-slot.cjs')(p);
 await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');
 await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
 await p.waitForSelector('body.scene');
 assert.equal(await p.isVisible('body.cut #cutTap'),false,'City cutscene intercepts dialogue');
 await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
 await p.waitForFunction(()=>__game.P.stats.cutCity || document.body.classList.contains('cut'),null,{timeout:12000});
 if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 await p.waitForFunction(()=>!JSON.parse(render_game_to_text()).paused);
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 const inspect=()=>p.evaluate(()=>{
   const {P,G3}=__game;
   return {held:P.inv.berry,got:P.stats.got.berry||0,near:G3.streetItems().length,total:fixture.finds().length,
     piles:G3.deposits().length,search:(fixture.groundAction()||fixture.groundAction(true))?.sub,
     models:__r3.scene.getObjectByName('Ground items').children.filter(m=>m.name && m.count).map(m=>[m.name,m.count])};
 });
 const before=await inspect();
 console.log(before);
 await p.evaluate(()=>{fixture.toggleBag(true);fixture.setTab('items')});
 await p.tap('[data-item=berry]');
 await p.tap('[data-placeitem=berry]');
 await p.waitForTimeout(800);
 await p.waitForFunction(()=>__r3.scene.getObjectByName('Ground items').getObjectByName('berry')?.geometry.name==='trail-berry');
 const placed=await inspect();
 console.log(placed);
 assert.equal(placed.piles,1);
 assert.equal(placed.held,before.held-1);
 assert.ok(placed.models.some(([k])=>k==='berry'));
 await p.screenshot({path:'/tmp/dropberry.png'});
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(fixture.saveKey())).stats.deposits[1].length),1);
 await p.reload();
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).started && !JSON.parse(render_game_to_text()).paused);
 await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Pick up'));
 assert.equal((await inspect()).piles,1);
 await p.tap('#bUse');
 await p.waitForTimeout(200);
 const recovered=await inspect();
 assert.deepEqual([recovered.piles,recovered.held,recovered.got],[0,before.held,before.got]);
 await p.evaluate(()=>{
   const {P,G3}=__game;
   fixture.leaveLoot({kind:'slime',x:P.x+13,y:P.y});
 });
 await p.waitForTimeout(750);
 assert.ok((await inspect()).models.some(([k])=>k==='gel'));
 await p.tap('#bUse');
 assert.equal(await p.evaluate(()=>__game.G3.remains.length),0);
 assert.ok(before.total>10);
 await p.evaluate(()=>{
   const q=fixture.finds()[0],{P}=__game;
   P.x=q.x;P.y=q.y+6;
 });
 await p.waitForTimeout(800);
 console.log(await inspect());
 await p.screenshot({path:'/tmp/dropstreet.png'});
 const q=await p.evaluate(()=>{
   const q=fixture.finds()[0];
   fixture.collectGround(q);
   const n=__game.P.inv[q.item];
   fixture.collectGround(q);
   return __game.G3.opened(q) && n===__game.P.inv[q.item];
 });
 assert.ok(q);
 await p.evaluate(()=>{
   const {G3,P}=__game;
   const kinds=['wood','stone','iron','berry','meat','cooked','hide','gel','essence','ember','cinder','pepper','fish','cfish','tonic','coin'];
   const items=[...kinds.map(item=>({item})),...new Map(fixture.finds().map(q=>[q.model,q])).values()];
   __r3.cam.yaw=0;__r3.cam.pitch=.85;__r3.cam.manualAt=performance.now();
   items.forEach((q,i)=>G3.remains.push({...q,x:P.x+(i%4-1.5)*13,y:P.y+(Math.floor(i/4)-3)*13,life:15,n:1}));
 });
 await p.waitForTimeout(950);
 const gallery=await inspect();
 console.log('Gallery',gallery.models.length);
 assert.equal(gallery.models.length,24);
 const timings=await p.evaluate(async()=>{
   const frames=[];
   let prev;
   for(let i=0;i<64;i++){
     const now=await new Promise(requestAnimationFrame);
     if(i>=4)frames.push(now-prev);
     prev=now;
   }
   frames.sort((a,b)=>a-b);
   return {median:frames[30],p95:frames[56],max:frames.at(-1)};
 });
 console.log('Visible loot frame times (ms)',timings);
 const meshes=await p.evaluate(()=>{
   const goods=__r3.scene.getObjectByName('Ground items');
   return goods.children.filter(m=>m.count&&/^(street|trail)-/.test(m.geometry.name)).map(m=>{
     const g=m.geometry;g.computeBoundingBox();
     return [m.name,g.boundingBox.min.y,g.index.count/3,g.attributes.color.count===g.attributes.position.count];
   });
 });
 assert.equal(meshes.length,24);
 for(const [id,base,tris,paint] of meshes)assert.ok(Math.abs(base)<.0001&&tris<1100&&paint,id);
 await p.screenshot({path:'/tmp/dropgallery.png'});
 assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})();
