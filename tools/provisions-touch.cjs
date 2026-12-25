// Disposable age-twelve slot with the anatomy book bonus.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 const p=await b.newPage({viewport:{width:640,height:435},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000);
 await p.route('https://**',r=>r.abort());
 await p.addInitScript(()=>{
  const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
  const lostForest={campaign:true,edition:1,mode:'standard',age:12,step:5,cuts:3,dawn:{intro:1,road:1},seen:{railHome:true},keepsake:'book',winter:{index:9,tea:1,bread:1}};
  localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:444.7*16,y:205.1*16,hp:20,maxHp:100,food:70,warm:80,inv:{wood:7,tonic:3,cooked:2},lvl:6,floor:1,t:.31,day:2,stats:{lostForest}}));
 });
 const start=async()=>{await p.tap('#start.ready #tapGo');await p.waitForSelector('body.playing #boot.out',{state:'attached'})};
 await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');await start();
 await p.tap('#bPhone');await p.tap('[data-p=pack]');
 await p.evaluate(()=>{const P=__game.P;P.hp=P.maxHp-72;P.food=30});
 const state=()=>p.evaluate(()=>{const p=__game.P;return [document.querySelector('.idet .effect')?.innerText,p.maxHp-p.hp,p.food,p.inv.tonic,p.inv.cooked]});
 const pick=k=>p.tap('#tabbody [data-item='+k+']');
 const eat=k=>p.tap('#tabbody [data-eat='+k+']');
 await pick('tonic');
 assert.deepEqual(await state(),['+58 HP',72,30,3,2]);
 await eat('tonic');
 assert.deepEqual(await state(),['+14 HP',14,30,2,2]);
 await p.setViewportSize({width:435,height:640});
 await pick('cooked');
 assert.deepEqual(await state(),['+37 food · +7 HP',14,30,2,2]);
 await eat('cooked');
 assert.deepEqual(await state(),['+33 food · +7 HP',7,67,2,1]);
 await pick('tonic');await eat('tonic');
 assert.deepEqual(await state(),['Already full',0,67,1,1]);
 assert.ok(await p.isDisabled('[data-eat=tonic]'));
 await p.reload();await start();
 assert.deepEqual((await state()).slice(-2),[1,1]);
 await p.evaluate(()=>{__game.P.hp=10;__game.openJournal('story')});
 await p.tap('[data-winter=tea]:has-text("+29 HP")');
 await p.tap('[data-winter=bread]:has-text("+17 HP")');
 assert.equal(await p.evaluate(()=>__game.P.hp),56);
 await p.reload();await start();
 assert.deepEqual(await p.evaluate(()=>{
   const p=__game.P,{winter,keepsake}=p.stats.lostForest;
   return [winter.tea,winter.bread,keepsake,p.inv.tonic,p.inv.cooked];
 }),[0,0,'book',1,1]);
 assert.deepEqual(errors,[]);
 console.log('Both layouts, pack previews, capped recovery, journal supplies and reload passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
