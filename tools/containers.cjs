const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try {
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:Number(process.env.WIDTH||440),height:Number(process.env.HEIGHT||956)},deviceScaleFactor:3,serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(60000);
 await p.route('**/game.js*',async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:await response.text()+'\nwindow.fixture={HOME,ROOM,roomBuildings,useAction,useMore,saveKey:()=>SAVE_KEY,clock,exitCar,blocked};'});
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
 p.setDefaultTimeout(6000);
 const wait=()=>p.waitForTimeout(800);
 const snap=async name=>{
   await wait();
   assert.deepEqual(errors,[]);
   await p.screenshot({path:'/tmp/'+name+'.png',scale:'css'});
 };
 const visit=async i=>p.evaluate(i=>{
   const {P}=__game,{ROOM,roomBuildings}=fixture;
   const houses=roomBuildings().filter(o=>o.type==='bldg' && o.ham!==undefined && !o.shop);
   const d=ROOM.doorOf(houses[i]);P.x=d.x;P.y=d.y;
   const a=ROOM.near(roomBuildings());
   if(a.room.kind!=='cottage')throw Error(a.room.kind);
   const main=fixture.useAction();
   if(![main,...fixture.useMore(main)].some(a=>a.room?.o===houses[i]))throw Error('Missing entry action');
   ROOM.enter(a.room);
   return houses.length;
 },i);
 const walk=(x,y)=>p.evaluate(([x,y])=>{
   const v=fixture.ROOM.view()||fixture.HOME.view(),{P}=__game;
   P.x=(v.x+x)*16;P.y=(v.y+y)*16;P.angle=-Math.PI/2;
 },[x,y]);
 const blockedDoors=await p.evaluate(()=>{
   const {ROOM,roomBuildings,blocked}=fixture;
   return roomBuildings().filter(o=>o.ham!==undefined && !o.shop).filter(o=>{
     const d=ROOM.doorOf(o);
     for(let x=-18;x<=18;x+=3)for(let y=-18;y<=18;y+=3){
       if(x*x+y*y<22*22 && !blocked(d.x+x,d.y+y,5))return false;
     }
     return true;
   }).map(o=>o.door);
 });
 assert.deepEqual(blockedDoors,[]);
 console.log('cottages',await visit(0));
 await walk(1.35,1.95);await snap('fridge');
 const markerCount=()=>p.evaluate(()=>{
   let n=0;
   __game.G3.storageLoot.markers(()=>n++);
   return n;
 });
 assert.equal(await markerCount(),6);
 assert.equal(await p.locator('#quest .gps b').innerText(),'Exit');
 const count=kind=>p.evaluate(kind=>__r3.scene.getObjectByName('Ground items').children.find(m=>m.name===kind)?.count||0,kind);
 const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(fixture.saveKey())).stats.searchedStorage);
 const {item,n,id,before}=await p.evaluate(()=>{
   const f=fixture.useAction().fixture,q=f.slots[0];
   return {item:q.item,n:q.n,id:f.id,before:__game.P.inv[q.item]||0};
 });
 const onShelf=await count(item);
 assert.ok(onShelf>0);
 await p.tap('#bUse');await snap('storage');
 assert.equal(await p.locator('#findBox[open] .findSlot').count(),2);
 assert.ok(await p.locator('#findBox').evaluate(e=>e.scrollWidth<=e.clientWidth));
 await p.tap('#findBox [data-bit="1"]');await snap('half');
 assert.equal(await count(item),onShelf-1);
 assert.equal(await markerCount(),6);
 assert.equal(await p.evaluate(k=>__game.P.inv[k],item),before+n);
 assert.equal((await saved()).taken[id],1);
 await p.tap('#findBox [data-done]');
 await walk(3.5,1.95);await snap('cabinet');
 await p.tap('#bUse');await p.tap('#findBox [data-bit="3"]');
 assert.deepEqual(Object.values((await saved()).taken).sort(),[1,3]);
 assert.equal(await markerCount(),5);
 await p.evaluate(()=>fixture.ROOM.leave());
 await visit(1);await walk(1.35,1.95);await wait();
 assert.notEqual(await p.evaluate(()=>fixture.useAction().fixture.id),id);
 await p.tap('#bUse');await p.waitForSelector('#findBox[open]');
 assert.equal(await p.locator('#findBox .findSlot').count(),2);
 await p.keyboard.press('Escape');await p.waitForSelector('#findBox',{state:'hidden'});
 await p.evaluate(()=>{fixture.ROOM.leave();fixture.HOME.enter(__game.world.town.houses.find(h=>h.kind==='home'),0);});
 await walk(4.47,7.4);await snap('tour');
 assert.equal(await markerCount(),5);
 assert.equal(await p.locator('#quest .gps b').innerText(),'Exit');
 assert.equal(await p.evaluate(()=>fixture.useAction().fixture.kind),'fridge');
 assert.equal(await p.evaluate(()=>fixture.useMore(fixture.useAction())[0]?.k),'Buy home');
 await p.evaluate(()=>__game.P.stats.home.n=0);
 await wait();
 assert.equal(await p.evaluate(()=>fixture.useAction().k),'Fridge');
 await p.tap('#useMore button:has-text("Search")');
 await p.tap('#findBox [data-done]');
 await p.evaluate(()=>{__game.P.stats.home.n=-1;fixture.HOME.leave();});
 await p.evaluate(()=>{
   const {P,world}=__game;
   const c=world.objects.find(o=>o.type==='car' && !o.gone && o.lootId && !fixture.blocked(o.x+Math.cos(o.yaw)*18,o.y-Math.sin(o.yaw)*18,4));
   P.x=c.x+Math.cos(c.yaw)*18;P.y=c.y-Math.sin(c.yaw)*18;
 });
 await snap('parked');
 await p.tap('#useMore button:has-text("Search")');await snap('cargo');
 assert.equal(await count('cargoTray'),1);
 await p.tap('#findBox [data-bit="3"]');await wait();
 assert.equal(await count('cargoTray'),0);
 const log=await saved();
 assert.deepEqual(Object.values(log.taken).sort(),[1,3,3]);
 assert.equal(await p.evaluate(()=>fixture.useAction().k),'Drive');
 await p.tap('#bUse');await wait();
 assert.ok(log.taken[await p.evaluate(()=>__game.P.car.lootId)]);
 await p.evaluate(()=>fixture.exitCar());
 p.setDefaultTimeout(60000);
 await p.reload();await p.waitForSelector('#start.ready');await p.tap('#tapGo');
 await p.waitForFunction(()=>window.__r3?.heroReady() && JSON.parse(render_game_to_text()).started && !JSON.parse(render_game_to_text()).paused);
 assert.deepEqual(await p.evaluate(()=>__game.P.stats.searchedStorage),log);
 await visit(0);await walk(1.35,1.95);await wait();await p.tap('#bUse');
 await p.waitForSelector('#findBox[open]');
 assert.equal(await p.locator('#findBox .findSlot').count(),1);
 await p.tap('#findBox [data-done]');
 await p.evaluate(()=>fixture.clock.day++);await wait();await p.tap('#bUse');
 await p.waitForSelector('#findBox[open]');
 assert.equal(await p.locator('#findBox .findSlot').count(),2);
 await p.tap('#findBox [data-bit="3"]');
 assert.deepEqual((await saved()).taken,{[id]:3});
 assert.deepEqual(errors,[]);
 console.log('Portrait WebKit storage checks passed');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
