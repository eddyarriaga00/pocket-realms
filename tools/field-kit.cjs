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
   await r.fulfill({response,body:await response.text()+'\nwindow.fixture={collectGround,findQuantity,markOf,setMark,streetItems,toggleBag,setTab,placeItem,leaveLoot,saveKey:()=>SAVE_KEY,reachableCargo,nearbyStacks,updateSurvival,clock,die,grave:()=>grave,LIFE,enterCar};'});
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
 const tap=key=>p.tap('[data-field="'+key+'"]');
 const open=async()=>{
   await p.evaluate(()=>{fixture.toggleBag(true);fixture.setTab('items')});
   await p.tap('[data-view=items][data-value=field]');
 };
 const read=()=>p.evaluate(()=>{
   const {P}=__game;
   return {berry:P.inv.berry,wood:P.inv.wood,gel:P.inv.gel,got:P.stats.got.berry||0,trunk:P.stats.cargo?.['car/sedan'],notes:P.stats.fieldNotes};
 });
 await p.evaluate(()=>{
   const {P}=__game;
   P.inv.berry=12; P.inv.wood=51; P.inv.gel=0;
   fixture.placeItem('berry');
   fixture.leaveLoot({kind:'slime',x:P.x+10,y:P.y});
 });
 await open();
 await p.screenshot({path:'/tmp/kit-nearby.png'});
 await tap('sweep');
 const loot=await read();
 assert.equal(loot.berry,12);assert.equal(loot.got,0);assert.equal(loot.gel,1);
 await p.evaluate(()=>fixture.setMark(null));
 await tap('route/iron');
 const pos=await p.evaluate(()=>{
    const {P}=__game, m=fixture.markOf(), old=[P.x,P.y];
    if(!m || m.field!=='streetFind')throw Error('Missing street pin');
    P.x=m.x*16;P.y=m.y*16;
    return old;
 });
 await open();
 await p.screenshot({path:'/tmp/kit-search.png'});
 const initialIron=await p.evaluate(()=>{
   window.testFind=fixture.nearbyStacks()[0].q;
   return __game.P.inv.iron||0;
 });
 await tap('scrap/0');
 assert.equal(await p.evaluate(()=>__game.P.inv.iron),initialIron+1);
 assert.equal(await p.evaluate(()=>fixture.markOf()),null);
 assert.ok(await p.evaluate(()=>{
   const {P}=__game, k=testFind.item, n=P.inv[k];
   fixture.collectGround(testFind);
   return P.inv[k]===n && !fixture.nearbyStacks().some(v=>v.q===testFind);
 }));
 await p.evaluate(([x,y])=>{__game.P.x=x;__game.P.y=y},pos);
 await p.tap('[data-view=items][data-value=held]');
 await p.tap('[data-item=berry]'); await tap('star/berry');
 await p.evaluate(()=>{
   const {P}=__game;
   fixture.toggleBag(false);
   fixture.enterCar({model:'sedan',mine:true,mods:{},x:P.x,y:P.y,yaw:0,hp:100});
 });
 assert.ok(await p.evaluate(()=>{
   const c=__game.P.car;
   c.v=30;const moving=fixture.reachableCargo();
   c.v=0;c.mine=false;const unowned=fixture.reachableCargo();
   c.mine=true;return !moving && !unowned && fixture.reachableCargo().limit===320;
 }));
 await open(); await tap('page/trunk');
 await tap('amount/half');await tap('store/berry');
 assert.equal((await read()).trunk.berry,6);
 await tap('amount/all');await tap('store/wood');
 assert.equal((await read()).trunk.wood,39);
 await tap('take/wood');await tap('sort');
 assert.equal((await read()).trunk.berry,6);
 await p.screenshot({path:'/tmp/kit-cargo.png'});
 await tap('page/journal');await tap('trait/light');await tap('record/wood');
 await p.screenshot({path:'/tmp/kit-journal.png'});
 for(const width of [320,390,440]){
   await p.setViewportSize({width,height:width===320?568:844});
   assert.ok(await p.evaluate(()=>{const el=document.getElementById('tabbody');return el.scrollWidth<=el.clientWidth+1}),'horizontal overflow at '+width);
 }
 await p.reload();
 await p.waitForSelector('#start.ready'); await p.tap('#tapGo');
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).started && !JSON.parse(render_game_to_text()).paused);
 const loaded=await read();
 assert.equal(loaded.trunk.berry,6);assert.equal(loaded.notes.protected,'wood');assert.equal(loaded.notes.trait,'light');
 const result=await p.evaluate(()=>{
   const {P}=__game;
   P.food=80;fixture.updateSurvival(1);
   const food=P.food;
   P.stats.life.hyg=15;
   fixture.LIFE.tick(1,{rain:true});
   const clean=P.stats.life.hyg;
   fixture.die('Fixture');document.getElementById('respawn').click();
   return {food,clean,wood:P.inv.wood,left:fixture.grave()?.items.wood,entry:P.stats.fieldNotes.protected};
 });
 console.log(result);
 assert.ok(Math.abs(result.food-79.82)<.001 && result.clean>15);
 assert.equal(result.wood,5);assert.equal(result.left,46);assert.equal(result.entry,undefined);
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})();
