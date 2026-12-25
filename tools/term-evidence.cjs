// Jump to the register in an isolated browser, then use the real dialogue,
// acceptance and chapter progression code on both portrait sizes.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  for(const [entry,width,height] of [['lamp',320,568],['well',440,956]]){
   const archive=process.argv.includes('--archive')?(entry==='lamp'?'cuff':'paper'):null;
   const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   p.setDefaultTimeout(110000);
   const errors=[];
   p.on('pageerror',e=>console.error(e.message)||errors.push(e.message));
   await p.route('https://**',r=>r.abort());await p.route('**/game.js*',async route=>{
     const r=await route.fetch();
     await route.fulfill({response:r,body:await r.text()+`
       window.termTest={
         arrive(archive){
           closeTalk();
           const f=P.stats.lostForest={campaign:true,edition:1,done:true,college:true,age:18,step:21,score:100,signature:innerWidth===320?'name':'moon',seen:{archive,dispatch:innerWidth===320?'sound':'line',farewell:'wrist',straggler:true},rescue:'bridge'};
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

   await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?canon');
   await p.tap('#start.ready #tapGo');
   await p.tap('#enter');
   await p.waitForSelector('#chronicle.in');
   await p.evaluate(()=>{window.shot=__r3.render;__r3.render=()=>{}});
   await p.tap('.ch-skip');await p.waitForSelector('#chronicle',{state:'detached'});
   await p.evaluate(a=>{termTest.arrive(a);termTest.visit('ilsa')},archive);
   for(const [i,seq] of [[0,width===320?[0,2,1]:[2,0,1]],[1,[2,2,1]],[2,[2,2,2,2,2,1]],[3,[1,0,2]],[4,[0,1]],[5,[0,0,0,0,0,0,1,width===320?0:1]],[6,[0,width===320?0:1]]]){
     if(i)await p.evaluate(i=>{termTest.next('s'+i);termTest.visit(['ilsa','bram','pell','nettle','ilsa','bram','nettle'][i])},i);
     await p.tap('#cineSkip',{timeout:30000});
     if(!i){
       for(let frame=0;frame<5;frame++)await p.evaluate(()=>window.shot());
       assert.ok(await p.evaluate(()=>!!__r3.scene.getObjectByName('Aetheris register')&&__r3.chars.get(__game.P).ch.mesh.layers.isEnabled(2)));
       await p.screenshot({path:'/tmp/witness-'+entry+'.png'});
     }
     await p.tap('#talkBtns '+(i?'[data-talk=accept]':'[data-entry='+entry+']'));
     const btn=p.locator('#forestScene footer button');
     await btn.first().waitFor({timeout:10000});

     for(const k of seq)await btn.nth(k).tap();
     if(!i&&archive){
       const copy=width===320?0:1;
       assert.equal(await btn.count(),2);
       await btn.nth(copy).tap();
       assert.equal(await p.evaluate(()=>termTest.read()[1]),false);
       assert.match(await p.locator('#forestScene p').innerText(),archive==='paper'?/drowned sun/:/black thread/);
       await btn.nth(1-copy).tap();
     }
     if(i===1)assert.match(await p.locator('#forestScene p').innerText(),entry==='lamp'?/cottage lamp/:/well/);
     assert.equal(await btn.count(),1);
     await btn.first().tap();
     await p.waitForSelector('#talk.open',{state:'detached',timeout:5000});
     if(i===5)assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.seen.postReply),width===320?'answer':'silence');
     if(!i&&process.argv.includes('--reload')){
       await p.reload();
       await p.tap('#start.ready #tapGo');
       await p.waitForSelector('body.playing');
       await p.evaluate(()=>{__r3.render=()=>{}});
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
