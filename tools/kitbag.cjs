const assert=require('node:assert/strict');
const engine=require('playwright')[process.env.BROWSER||'chromium'];
(async()=>{
 const b=await engine.launch();
 try{
 const real=!!process.env.REAL;
 const p=await b.newPage({viewport:{width:real?390:320,height:real?844:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[]; p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(real?120000:12000);
 if(!real){
   await p.route('**/world3d.js*',r=>r.fulfill({contentType:'text/javascript',body:'export function createR3D(){return new Promise(()=>{})}'}));
   await p.route('**/game.js*',async r=>{
     const res=await r.fetch();
     await r.fulfill({response:res,body:await res.text()+'\nbeginJourney();$("#boot").style.display="none";window.vehicle={drive,DASH,hud,closePhone,T,breed,mkEnemy,eVar};'});
   });
 }
 await require('./legacy-slot.cjs')(p);
 await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');
 await p.waitForFunction(()=>window.__game && JSON.parse(render_game_to_text()).started);
 if(real){
   await p.waitForSelector('body.scene');await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
   await p.waitForTimeout(750);if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 }
 const open=async()=>{await p.tap('#bPhone');await p.tap('[data-app="kitbag"]');await p.waitForSelector('.kitbag');};
 const tap=async k=>p.tap('[data-kit="'+k+'"]');
 console.log('ATMs',await p.evaluate(()=>__game.G3.atms.map(a=>a.name)));
 await p.evaluate(()=>{__game.P.inv.coin=100;});
 await open();
 await p.waitForTimeout(600);
 await p.screenshot({path:'/tmp/kit'+(real?'3d':'ui')+'.png'});
 await tap('tab1');
 for(const k of ['desk','paint','keyboard','mouse','charger','lights','pins','markers'])await tap(k);
 await p.screenshot({path:'/tmp/deskkit'+(real?'3d':'ui')+'.png'});
 await tap('tab2');
 for(const k of ['chain','watch','socks','makeup'])await tap(k);
 await tap('tab3');await tap('luna');await tap('nova');await tap('luna');
 const state=await p.evaluate(()=>{const {P}=__game;return [P.wep,P.inv.coin,P.stats.kitbag,document.querySelector('.kitbag').scrollWidth<=document.querySelector('#phApp').clientWidth]});
 console.log(state);assert.equal(state[0],'luna');assert.equal(state[1],0);assert.equal(state[2].ink,2);assert.ok(state[2].makeup && state[2].markers && state[3]);
 await tap('tab0');await tap('atm');
 assert.ok(await p.evaluate(()=>__game.P.stats.marks[1].label.startsWith('ATM')));
 if(real){
   for(const key of ['baseball','golf']){
     await open();await tap(key);
     await p.waitForFunction(()=>!JSON.parse(render_game_to_text()).phone);
     await p.waitForTimeout(550);
     assert.ok(await p.evaluate(key=>__r3.scene.getObjectByName('kit-'+key)?.visible,key));
     await p.screenshot({path:'/tmp/'+key+'227.png'});
   }
   assert.equal(await p.evaluate(()=>__r3.chars.get(__game.P).ch.wep),'luna');
   await p.evaluate(()=>{
     const {P,HOME,world}=__game;
     HOME.enter(world.town.houses.find(h=>h.kind==='home'),0);
     P.x=(8+2.7)*16;P.y=(498-32+5)*16;
   });
   await p.waitForFunction(()=>__r3.scene.getObjectByName('desk-markers')?.visible);
   await p.evaluate(()=>{
     const {P}=__game;
     P.stats.wep.own.push('bat','pistol','smg','shotgun','rifle');
     const me=__r3.chars.get(P);
     __r3.dbgCam={yaw:Math.PI/2-me.yaw,pitch:.46,dist:2.5,y:1.6};
   });
   await p.waitForTimeout(900);await p.screenshot({path:'/tmp/room227.png'});
   const bar=await p.evaluate(()=>{
     __r3.dbgCam=null;
     const hb=document.querySelector('#hbW'),b=document.querySelector('#hotbar').getBoundingClientRect();
     return [hb.children.length,hb.scrollWidth>hb.clientWidth,b.left,b.right,innerWidth];
   });
   console.log('Hotbar',bar);
   assert.ok(bar[0]===8 && bar[1] && bar[2]>=0 && bar[3]<=bar[4]);
   await p.evaluate(()=>{const h=document.querySelector('#hbW');h.scrollLeft=h.scrollWidth;});
   await p.tap('#hbW [data-wep=rifle]');
   assert.equal(await p.evaluate(()=>__game.P.wep),'rifle');
   await p.evaluate(()=>__game.HOME.leave());
 }else{
   assert.deepEqual(await p.evaluate(()=>{
     const {breed,mkEnemy,eVar}=vehicle;
     const orig=Math.random;Math.random=()=>.1;
     try{return ['slime','wolf','ember'].map(k=>eVar(breed(mkEnemy(k,16,16)))?.n)}finally{Math.random=orig}
   }),['Skip Jelly','Moonveil Wolf','Spiral Wisp']);
 }
 assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
 assert.deepEqual(errors,[]);
 console.log('Pocket Kit passed');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
