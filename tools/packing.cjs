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
   await r.fulfill({response,body:await response.text()+'\nwindow.fixture={SET,stick,openRecipe,packed,campTarget,buildTile,counts:()=>[fires.length,!!bed,walls.length],toggleBag,setTab,blocked,move,placeItem,leaveLoot,collectGround,groundAction,saveKey:()=>SAVE_KEY,finds:()=>Array.from(streetCells.values()).flat()};'});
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
 p.setDefaultTimeout(5000);
 const shot=name=>p.screenshot({path:'/tmp/pack-'+name+'.png'});
 const counts=()=>p.evaluate(()=>fixture.counts());
 const before=await counts();
 await shot('hud');
 await p.tap('#bFocus');
 await shot('focus');
 const gestures=await p.evaluate(()=>{
   const old=fixture.SET.lefty;
   const result=[false,true].map(left=>{
     fixture.SET.lefty=left;
     const x=left?320:120,y=370,target=document.elementFromPoint(x,y);
     const initial=__r3.cam.pY;
     for(const type of ['touchstart','touchmove','touchend']){
       const t={target,identifier:23,clientX:type==='touchstart'?x:x+42,clientY:y};
       const e=new Event(type,{bubbles:true,cancelable:true});
       Object.assign(e,{changedTouches:[t],touches:type==='touchend'?[]:[t]});
       target.dispatchEvent(e);
     }
     return target===__r3.canvas && initial!==__r3.cam.pY && fixture.stick.id===null;
   });
   fixture.SET.lefty=old;
   return result;
 });
 assert.deepEqual(gestures,[true,true]);
 await p.evaluate(()=>{
   const P=__game.P;
   Object.assign(P.inv,{wood:60,stone:20,berry:10,gel:10,hide:12});
   P.hp=P.maxHp-50;
 });
 for(const id of ['fire','bed','wall','bandage','fire']){
   await p.evaluate(id=>fixture.openRecipe(id),id);
   await p.tap('[data-craft="'+id+'"]'+(id==='bed'?'[data-n]':':not([data-n])'));
 }
 assert.deepEqual(await counts(),before);
 assert.deepEqual(await p.evaluate(()=>__game.P.stats.campKit),{fire:2,bed:4,wall:1,bandage:1});
 await p.tap('[data-openkit]');
 await shot('bag');
 const hp=await p.evaluate(()=>__game.P.hp);
 await p.tap('[data-kit=bandage]');
 assert.equal(await p.evaluate(()=>__game.P.hp),hp+40);
 await p.tap('[data-kit=fire]');
 await shot('plan');
 await p.tap('[data-done]');
 assert.equal(await p.evaluate(()=>fixture.packed('fire')),2);
 assert.deepEqual(await counts(),before);
 const open=async id=>{
   await p.evaluate(()=>{fixture.toggleBag(true);fixture.setTab('items')});
   await p.tap('[data-kit='+id+']');
 };
 await open('fire');
 await p.touchscreen.tap(210,200);
 await p.waitForSelector('[data-setkit]:disabled');
 assert.deepEqual(await counts(),before);
 const place=async()=>{
   const point=await p.evaluate(()=>{
     const P=__game.P;
     for(let y=350;y<790;y+=15)for(let x=50;x<=400;x+=20){
       const [a,b]=__r3.pick(x,y),X=Math.floor(a/16)*16+8,Y=Math.floor(b/16)*16+12;
       const d=Math.hypot(P.x-X,P.y-Y);
       if(d>13 && d<100 && fixture.campTarget({x:X,y:Y,tx:(X-8)/16,ty:(Y-12)/16}) && document.elementFromPoint(x,y)===__r3.canvas)return [x,y];
     }
   });
   assert.ok(point,'Expected a reachable spot');
   await p.touchscreen.tap(...point);
   await p.waitForSelector('[data-setkit]:enabled').catch(async e=>{
     console.error(point,await p.evaluate(()=>[fixture.buildTile(),document.querySelector('#kitHint').textContent]));
     throw e;
   });
   await p.tap('[data-setkit]');
   await p.waitForSelector('body:not(.kitPlan)');
 };
 await place();
 assert.equal((await counts())[0],before[0]+1);
 await open('wall');
 await place();
 assert.equal((await counts())[2],before[2]+1);
 await open('bed');
 await p.setViewportSize({width:320,height:568});
 await shot('small');
 await p.tap('[data-done]');
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem(fixture.saveKey())).stats.campKit);
 assert.deepEqual(saved,{fire:1,bed:4,wall:0,bandage:0});
 await p.reload();await p.waitForSelector('#start.ready');await p.tap('#tapGo');
 await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
 assert.deepEqual(await p.evaluate(()=>__game.P.stats.campKit),saved);
 assert.equal(await p.isVisible('body.hudFocus'),true);
 await p.tap('#bFocus');
 assert.equal(await p.isVisible('#quest'),true);
 assert.deepEqual(errors,[]);
 console.log('Craft, preview, cancel, placement, healing, reload and focus passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
