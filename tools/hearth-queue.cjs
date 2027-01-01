// BASE=http://127.0.0.1:8203 node tools/hearth-queue.cjs
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const {WEBKIT,BASE,SHOTS}=process.env;
(async()=>{
const b=await webkit.launch({executablePath:WEBKIT});
try{
 const p=await b.newPage({viewport:{width:640,height:450},isMobile:true,hasTouch:true,serviceWorkers:'block'}),errors=[];
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 p.on('console',m=>{if(/frame failed|shader error|context lost/i.test(m.text()))errors.push(m.text())});
 p.setDefaultTimeout(24000);
 await p.route('https://**',r=>r.abort());
 await p.addInitScript(()=>{
   if(localStorage.getItem('pocketrealms.save.v2'))return;
   const lostForest={campaign:true,edition:1,age:12,step:5,mode:'standard',seen:{farewell:'wrist'},dawn:{intro:1,road:1},household:{slack:true,tug:true,goodBowl:true},sky:{key:5,season:'Winter',days:0,t:.76},winter:{index:8,step:1,beat:0,active:true}};
   localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Shibu',look:{avatar:1},x:440.5*16,y:201.9*16,hp:100,maxHp:100,food:90,warm:100,inv:{wood:7,tonic:2},lvl:9,xp:26,blade:1,floor:1,t:.76,day:2,stats:{lostForest}}));
 });
 // Stage two competing calls against the game’s HUD, visibility rules
 // and Web Audio. No runtime hooks are installed in the shipped client.
 await p.route('**/js/game.js*',async r=>{
   let response=await r.fetch(),body=await response.text();
   body=body.replace('renderHearthVoice(house);','renderHearthVoice(window.injectRoom||house);');
   await r.fulfill({response,body:body+'\nwindow.queueTest={chat,CH,get clip(){return hearthClip}}'});
 });
 await p.goto(BASE+'/play.html');await p.tap('#start.ready #tapGo');
 await p.waitForFunction(()=>window.queueTest?.CH.voice&&window.__game?.P?.stats?.lostForest);
 for(const width of [640,435]){
 await p.setViewportSize({width,height:width===640?450:640});await p.waitForTimeout(550);
 await p.evaluate(()=>{queueTest.chat('Pass courier','My bag’s lighter. My feet haven’t noticed yet.','',queueTest.CH.voice)});
 await p.waitForFunction(()=>document.querySelector('#subs .speaking')?.clip?.time>.05);
 await p.evaluate(()=>window.injectRoom={speaker:'Pass courier',text:'It stopped at every correct address.'});
 await p.waitForSelector('#hearthVoice.waiting',{state:'attached'});
 const state=()=>p.evaluate(()=>['#subs .speaking','#hearthVoice'].map(sel=>{const e=document.querySelector(sel);return !!(e&&e.getBoundingClientRect().height&&getComputedStyle(e).visibility==='visible')}));
 const wait=await state();console.log('queued',width,wait);
 if(SHOTS)await p.screenshot({path:SHOTS+'/wait'+width+'.jpg'});
 await p.waitForFunction(()=>queueTest.clip?.time>.1);
 const next=await state();console.log('speaking',next);
 if(SHOTS)await p.screenshot({path:SHOTS+'/say'+width+'.jpg'});
 await p.waitForFunction(()=>!queueTest.clip?.live);await p.evaluate(()=>delete window.injectRoom);
 assert.deepEqual(wait,[true,false]);assert.deepEqual(next,[false,true]);
 }
 assert.deepEqual(errors,[]);
} finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
