const readTalk=require('./read-talk.cjs');
const watchInsert=require('./insert-helper.cjs');
// Jump to the register in an isolated browser, then use the real dialogue,
// acceptance and chapter progression code on both portrait sizes.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  for(const [entry,width,height] of [['lamp',320,568],['well',440,956]]){
   if(process.env.ENTRY&&process.env.ENTRY!==entry)continue;
   const archive=process.argv.includes('--archive')?(entry==='lamp'?'cuff':'paper'):null;
   const viewport=process.argv.includes('--landscape')?{width:640,height:435}:{width,height};
   const p=await b.newPage({viewport,isMobile:true,hasTouch:true,serviceWorkers:'block'});
   p.setDefaultTimeout(22000);
   const errors=[];
   p.on('pageerror',e=>console.error(e.message)||errors.push(e.message));
   await p.route('https://**',r=>r.abort());await p.route('**/game.js*',async route=>{
     const r=await route.fetch();
     await route.fulfill({response:r,body:await r.text()+`
       window.termTest={
         arrive(archive){
           closeTalk();
           const f=P.stats.lostForest={campaign:true,edition:1,done:true,college:true,age:18,step:21,score:100,signature:${width===320}?'name':'moon',seen:{archive,dispatch:${width===320}?'sound':'line',farewell:'wrist',straggler:true},rescue:'bridge'};
           applyForestArrival(f);
         },
         visit(id){
           closeTalk();
           const n=npcs.find(n=>n.id===id);
           Object.assign(P,{x:n.x+16,y:n.y+15});
           openTalk(n);
         },
         next(id){
           delete nq().on[id];nq().done[id]=1;
         },
         read(){return [P.stats.lostForest.entry,!!nq().on.s1,questById.get('s3').sys]}
       };`});
   });

   await p.addInitScript(()=>{
     const key='pocketrealms.save.v2';
     if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
       v:3,wv:3,name:'Aster',x:2984,y:2942,hp:100,maxHp:100,food:90,warm:100,
       inv:{wood:7},lvl:3,floor:1,t:.31,day:3,
       stats:{lostForest:{campaign:true,edition:1,mode:'standard',age:18,step:21,done:true,college:true,seen:{dispatch:'line'}}}
     }));
   });
   const base=process.argv.slice(2).find(arg=>arg.startsWith('http'))||process.env.BASE||'http://127.0.0.1:8203';
   await p.goto(base+'/play.html');
   await p.tap('#start.ready #tapGo');
   await p.waitForSelector('body.playing #boot.out',{state:'attached'});
   await p.evaluate(a=>{termTest.arrive(a);termTest.visit('ilsa')},archive);
   for(let i=0;i<7;i++){
     if(i)await p.evaluate(i=>{termTest.next('s'+i);termTest.visit(['ilsa','bram','pell','nettle','ilsa','bram','nettle'][i])},i);
     await readTalk(p);
     if(!i){
       await p.waitForFunction(()=>__r3.cineDbg().cineK>.9);
       assert.ok(await p.evaluate(()=>!!__r3.scene.getObjectByName('Aetheris register')&&
         !__r3.chars.get(__game.P).ch.mesh.layers.isEnabled(2)&&
         __r3.chars.get(__game.npcs().find(n=>n.id==='ilsa')).ch.mesh.layers.isEnabled(2)));
       await p.screenshot({path:(process.env.SHOTS||'/tmp')+'/witness-'+entry+'.png'});
     }
     await p.tap('#talkBtns '+(i?'[data-talk=accept]':'[data-entry='+entry+']'));
     await p.waitForSelector('#storyInsert[open]');
     assert.equal(await p.isVisible('#cineSkip'),false);
     assert.equal(await p.isVisible('#cineCount'),false);
     if(process.env.SHOTS&&[0,1,6].includes(i)){
       if(process.argv.includes('--watch')){
         await p.waitForTimeout(3650);
         await p.screenshot({path:process.env.SHOTS+'/'+entry+'-'+(i+1)+'-mid.jpg'});
       }
       // A spoken line can outlast the shot. Capture its final frame
       // without tapping the answer that replaces the disabled control.
       await p.waitForSelector('#storyInsert button:has-text("Skip")',{state:'detached',timeout:90000});
       await p.screenshot({path:process.env.SHOTS+'/'+entry+'-'+(i+1)+'.jpg'});
     }
     await watchInsert(p,i===5&&width!==320?1:0,i===1?(entry==='lamp'?/cottage lamp/:/well/):null);
     if(i===5)await watchInsert(p);
     await p.waitForSelector('#talk.open',{state:'detached',timeout:5000});
     if(i===5)assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.seen.postReply),width===320?'answer':'silence');
     if(!i&&process.argv.includes('--reload')){
       await p.reload();
       await p.tap('#start.ready #tapGo');
       await p.waitForSelector('body.playing');
     }
     if(!i&&archive)assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.seen.archive),archive);
     if(!i)assert.deepEqual((await p.evaluate(()=>termTest.read())).slice(0,2),[entry,true]);
     console.log(entry,i+1,'passed');
   }
   assert.deepEqual(errors,[]);
   await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
