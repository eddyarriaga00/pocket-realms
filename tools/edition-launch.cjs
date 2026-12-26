// No routing on the main pass. Keep the browser cache enabled between
// launches and switch editions using the real Journeys menu.
const {webkit}=require('playwright'), assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const key='pocketrealms.save.v2';
const names='skate race golf relay watch wanted guide pass beat style wash hoops rampage mono wheel balloon bus taxi'.split(' ');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 p.setDefaultTimeout(35000);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 p.on('console',m=>{if(/frame failed|shader error|checkpoint failed|clearSites/.test(m.text())){console.error(m.text());errors.push(m.text())}});
 await p.addInitScript(key=>{
   performance.setResourceTimingBufferSize(2500);
   if(localStorage.getItem('seeded'))return;
   localStorage.setItem('seeded','1');
   const stats={festDay:new Date().toDateString(),skateBest:93,golf:{n:3,best:15,long:72},wep:{cur:'blade',own:['fist','blade','pistol'],mag:{pistol:6}}};
   const s={v:3,wv:3,floor:1,name:'Ash',lvl:5,day:4,t:.36,x:2824,y:3020,hp:100,maxHp:100,food:80,warm:80,inv:{wood:7,berry:2},stats};
   localStorage.setItem(key+'.s2',JSON.stringify(s));
   localStorage.setItem(key,JSON.stringify({...s,name:'Rowan',x:7048,y:3430.4,inv:{wood:3},stats:{...stats,lostForest:{campaign:true,edition:1,age:15,step:11,awakened:true,mode:'standard',done:false,away:true,seen:{farewell:'wrist'}}}}));
 },key);
 for(const [i,slot] of [1,1,2,1,2].entries()){
   if(i){await p.setViewportSize(i%2?{width:640,height:435}:{width:435,height:640});await p.reload()}else await p.goto(base+'/play.html?nogate');
   await p.waitForSelector('#start.ready');
   if(i>1){await p.tap('#bSaves');await p.tap('#journeys .saveEntry:nth-child('+slot+') button:first-child')}
   assert.equal(await p.locator('#golfUI,#hoopUI').count(),0);
   // A Classic board rolls forward on mounting. Compare to the checkpoint
   // actually written on exit rather than the original spawn point.
   const saved=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),slot===1?key:key+'.s2');
   const before=await p.evaluate(()=>performance.now());
   await p.tap('#tapGo');
   await p.waitForFunction(()=>window.__r3?.heroReady()&&window.__game&&!__game.paused&&JSON.parse(render_game_to_text()).started);
   const state=await p.evaluate(before=>{
     const {P,G3}=__game;
     const files=performance.getEntriesByType('resource').filter(r=>/\/js\/.*\.js$/.test(new URL(r.name).pathname));
     return {ms:Math.round(performance.now()-before),name:P.name,x:P.x,y:P.y,wood:P.inv.wood,best:P.stats.skateBest,campaign:G3.eclipseTerrain,
       golf:P.stats.golf?.best,ammo:P.stats.wep.mag.pistol,files:files.map(r=>new URL(r.name).pathname.split('/').pop())};
   },before);
   const {files}=state;
   const loaded=names.filter(s=>files.includes(s+'.js'));
   console.log('slot',slot,state.ms+'ms',files.length+' scripts',loaded.length+' Classic activities');
   assert.equal(files.includes('classic.js'),slot===2);
   assert.deepEqual(loaded,slot===1?[]:names);
   for(const name of loaded)assert.equal(files.filter(f=>f===name+'.js').length,1);
   for(const selector of ['#golfUI','#hoopUI'])assert.equal(await p.locator(selector).count(),slot===1?0:1);
   await p.waitForTimeout(750);
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+i+'.png'});
   assert.equal(state.name,slot===1?'Rowan':'Ash');
   assert.equal(state.wood,slot===1?3:7);
   assert.equal(state.campaign,slot===1);
   assert.equal(state.best,93);
   assert.deepEqual(errors,[]);
   assert.equal(state.golf,15);
   assert.equal(state.ammo,6);
   assert.deepEqual([state.x,state.y],[saved.x,saved.y]);
   assert.equal(await p.locator('#bBoard').isVisible(),slot===2);
   if(slot===2)await p.tap('#bBoard');
   assert.equal(await p.evaluate(()=>__game.SKATE.on),slot===2);
   if(slot===2){
     await p.keyboard.press('k');
     assert.deepEqual(await p.evaluate(()=>[__game.SKATE.on,__game.P.dashT>0||__game.P.dashBuf>0]),[false,false]);
   }
   if(i===3){
     await p.keyboard.press('k');
     assert.ok(await p.evaluate(()=>!__game.SKATE.on&&__game.P.dashCd>0));
   }
   assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
 }
 await p.close();
 // A v1 slot must use Classic, even without any primary v2 key. Force a
 // dependency failure and a competing write on separate launches.
 for(const fault of ['offline','replace','legacy']){
   const page=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   const saved=JSON.stringify({v:1,wv:3,floor:1,name:'Orin',lvl:5,x:2824,y:3020,hp:100,maxHp:100,food:80,warm:80,inv:{wood:19},stats:{skateBest:84}});
   const legacy='pocketrealms.save.v1';
   await page.addInitScript(({legacy,saved})=>localStorage.setItem(legacy,saved),{legacy,saved});
   let attempts=0;
   const changed=JSON.stringify({...JSON.parse(saved),name:'Newer',stats:{lostForest:{campaign:true,step:1,age:12}}});
   await page.route('**/js/classic.js*', async route=>{
     attempts++;
     if(fault==='offline')return route.abort();
     if(fault==='replace')await page.evaluate(([key,s])=>localStorage.setItem(key,s),[key,changed]);
     await route.continue();
   });
   await page.goto(base+'/play.html?nogate');
   await page.tap('#start.ready #tapGo');
   if(fault==='legacy'){
     await page.waitForFunction(()=>window.__game?.SKATE?.toggle&&window.__r3?.heroReady());
     assert.deepEqual(await page.evaluate(()=>[__game.P.name,__game.P.inv.wood,__game.P.stats.skateBest,__game.G3.eclipseTerrain]),['Orin',19,84,false]);
   }else{
     await page.waitForSelector('#boot.failed #bootRetry');
     if(fault==='replace')assert.match(await page.innerText('#bootMsg'),/save changed/i);
     assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),fault==='replace'?changed:null);
     assert.equal(await page.evaluate(legacy=>localStorage.getItem(legacy),legacy),saved);
     assert.equal(await page.evaluate(()=>!!window.__game),false);
   }
   assert.equal(attempts,1);
   console.log(fault,'passed');
   await page.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
