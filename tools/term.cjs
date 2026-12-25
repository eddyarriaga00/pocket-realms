// Jump to the register in an isolated browser, then use the real dialogue,
// acceptance, storage and chapter progression code on both portrait sizes.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const [entry,width,height] of [['lamp',320,568],['well',440,956]]){
   const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   p.setDefaultTimeout(18000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/game.js*',async route=>{
     const r=await route.fetch();
     await route.fulfill({response:r,body:await r.text()+`
       window.termTest={
         arrive(){
           closeTalk();
           const f=P.stats.lostForest={campaign:true,edition:1,done:true,college:true,age:18,step:21,score:100,seen:{farewell:'wrist',straggler:true},rescue:'bridge'};
           applyForestArrival(f);
         },
         visit(id){
           closeTalk();
           const n=npcs.find(n=>n.id===id);
           Object.assign(P,{x:n.x+16,y:n.y+15});
           openTalk(n);
         },
         portrait(id='ilsa'){
           const n=npcs.find(n=>n.id===id);
           return r3.portrait(n.look,{bust:1,hi:true,extra:npcX(n)}).toDataURL();
         },
         next(id){
           delete nq().on[id];nq().done[id]=1;
         },
         read(){return [P.stats.lostForest.entry,!!nq().on.s1,questById.get('s3').sys]}
       };`});
   });
   await require('./legacy-slot.cjs')(p);
   await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nodive');
   await p.tap('#start.ready #tapGo');
   await p.waitForSelector('body.scene');
   await p.evaluate(()=>{termTest.arrive();termTest.visit('ilsa')});
   await p.tap('#cineSkip');
   await p.tap('#talkBtns [data-talk=bye]');
   await p.waitForSelector('#talk.open',{state:'detached'});
   assert.equal((await p.evaluate(()=>termTest.read()))[0],undefined);
   await p.evaluate(()=>termTest.visit('ilsa'));
   await p.tap('#cineSkip');
   await p.waitForFunction(()=>__r3.scene.getObjectByName('Aetheris register')&&__r3.cineDbg().cineK>.9);
   await p.waitForTimeout(400);
   const registrar=await p.evaluate(()=>{
     const ch=[...__r3.chars.values()].find(c=>c.ch.look.relation==='Ilsa')?.ch;
     const seal=ch?.root.getObjectByName('Register seal');
     return !!(ch?.mantle&&seal?.parent===ch.face&&seal.layers.isEnabled(2)&&ch.root.visible);
   });
   const portrait=await p.evaluate(()=>termTest.portrait());
   require('node:fs').writeFileSync('/tmp/term-registrar.png',Buffer.from(portrait.split(',')[1],'base64'));
   assert.ok(registrar,'Ilsa and her fitted hat must appear together');
   await p.screenshot({path:'/tmp/term-'+entry+'.png'});
   await p.tap('#talkBtns [data-entry='+entry+']');
   await p.waitForFunction(()=>termTest.read()[1]);
   await p.waitForFunction(()=>!__r3.chars.get(__game.P).ch.mesh.layers.isEnabled(2));
   const expected=[entry,true,entry==='lamp'?'Two little tugs. Safe.':'The boy made it home.'];
   assert.deepEqual(await p.evaluate(()=>termTest.read()),expected);
   await p.reload();await p.tap('#start.ready #tapGo');
   await p.waitForFunction(()=>window.__game&&JSON.parse(render_game_to_text()).started);
   assert.deepEqual(await p.evaluate(()=>termTest.read()),expected);
   await p.evaluate(()=>{termTest.next('s1');termTest.visit('bram')});
   await p.waitForSelector('body.scene');
   await p.tap('#cineSkip');
   await p.waitForFunction(()=>__r3.chars.get(__game.P).ch.mesh.layers.isEnabled(2)&&__r3.cineDbg().cineK>.9);
   await p.waitForTimeout(400);
   const smith=await p.evaluate(()=>{
     const ch=[...__r3.chars.values()].find(c=>c.ch.look.relation==='Bram')?.ch;
     const nail=ch?.root.getObjectByName('Twin nail');
     return !!(ch?.mantle&&nail?.parent===ch.face&&nail.layers.isEnabled(2)&&ch.root.visible);
   });
   assert.ok(smith,'Bram and his pin should be in the same shot');
   const pin=await p.evaluate(()=>termTest.portrait('bram'));
   require('node:fs').writeFileSync('/tmp/term-smith.png',Buffer.from(pin.split(',')[1],'base64'));
   await p.screenshot({path:'/tmp/term-bram-'+entry+'.png'});
   await p.tap('#talkBtns [data-talk=bye]');
   await p.waitForSelector('#talk.open',{state:'detached'});
   await p.waitForFunction(()=>!__r3.chars.get(__game.P).ch.mesh.layers.isEnabled(2));
   await p.evaluate(()=>{termTest.next('s2');termTest.visit('pell')});
   await p.tap('#cineSkip');
   await p.waitForFunction(()=>__r3.cineDbg().cineK>.9);
   await p.waitForTimeout(450);
   const stationer=await p.evaluate(()=>{
     const ch=[...__r3.chars.values()].find(c=>c.ch.look.relation==='Pell')?.ch;
     const frames=ch?.root.getObjectByName('Folding spectacles');
     return !!(ch?.mantle&&frames?.parent===ch.face&&frames.layers.isEnabled(2)&&ch.root.visible);
   });
   assert.ok(stationer,'Pell should wear his spectacles while reading the field book');
   const reader=await p.evaluate(()=>termTest.portrait('pell'));
   require('node:fs').writeFileSync('/tmp/term-stationer.png',Buffer.from(reader.split(',')[1],'base64'));
   await p.screenshot({path:'/tmp/term-pell-'+entry+'.png'});
   await p.tap('#talkBtns [data-talk=bye]');
   await p.waitForSelector('#talk.open',{state:'detached'});
   await p.waitForFunction(()=>!__r3.chars.get(__game.P).ch.mesh.layers.isEnabled(2));
   await p.evaluate(()=>{termTest.next('s3');termTest.visit('nettle')});
   await p.tap('#cineSkip');
   await p.waitForFunction(()=>__r3.cineDbg().cineK>.9);
   await p.waitForTimeout(450);
   const cook=await p.evaluate(()=>{
     const ch=[...__r3.chars.values()].find(c=>c.ch.look.relation==='Nettle')?.ch;
     const comb=ch?.root.getObjectByName('Rowan comb');
     return !!(ch?.mantle&&comb?.parent===ch.face&&comb.layers.isEnabled(2)&&ch.root.visible);
   });
   assert.ok(cook,'Nettle and the three berries must appear in the seal scene');
   const portraitCook=await p.evaluate(()=>termTest.portrait('nettle'));
   require('node:fs').writeFileSync('/tmp/term-cook.png',Buffer.from(portraitCook.split(',')[1],'base64'));
   await p.screenshot({path:'/tmp/term-nettle-'+entry+'.png'});
   await p.tap('#talkBtns [data-talk=shop]');
   await p.waitForSelector('#talkQuest.shop [data-buy]');
   assert.match(await p.innerText('#talkName'),/Hearth cook/i);
   await p.tap('#talkQuest [data-view="trade"][data-value="sell"]');
   await p.tap('#talkQuest [data-view="trade"][data-value="buy"]');
   await p.tap('#talkBtns [data-talk=back]');
   await p.tap('#cineSkip');
   await p.tap('#talkBtns [data-talk=bye]');
   await p.waitForSelector('#talk.open',{state:'detached'});
   await p.waitForFunction(()=>!__r3.chars.get(__game.P).ch.mesh.layers.isEnabled(2));
   await p.evaluate(()=>{termTest.next('s4');termTest.visit('ilsa')});
   await p.waitForFunction(()=>__game.cineS?.q==='s5'&&__r3.chars.get(__game.P).ch.mesh.layers.isEnabled(2)&&__r3.cineDbg().cineK>.9);
   await p.tap('#cineSkip');
   await p.waitForTimeout(500);
   await p.screenshot({path:'/tmp/term-vigil-'+entry+'.png'});
   await p.tap('#talkBtns [data-talk=bye]');
   await p.waitForFunction(()=>!__r3.chars.get(__game.P).ch.mesh.layers.isEnabled(2));
   await p.evaluate(()=>{termTest.next('s5');termTest.visit('bram')});
   await p.tap('#cineSkip');
   await p.waitForFunction(()=>__game.cineS?.q==='s6'&&__r3.cineDbg().cineK>.9&&__r3.scene.getObjectByName('EclipseNotch')?.visible===false);
   await p.screenshot({path:'/tmp/term-post-'+entry+'.png'});
   await p.tap('#talkBtns [data-talk=accept]');
   await p.waitForFunction(()=>!__r3.chars.get(__game.P).ch.mesh.layers.isEnabled(2));
   const sign=entry==='lamp'?'name':'moon';
   await p.evaluate(()=>{__game.P.blade=3;termTest.visit('bram')});
   await p.tap('#cineSkip');
   await p.waitForFunction(()=>{
     const slash=__r3.scene.getObjectByName('EclipseNotch');
     return __game.cineS?.st==='ready'&&slash?.visible&&slash.scale.x===1&&__r3.cineDbg().cineK>.9;
   });
   await p.screenshot({path:'/tmp/term-cut-'+entry+'.png'});
   await p.tap('[data-sign='+sign+']');
   await p.waitForFunction(id=>__r3.scene.getObjectByName('Signed '+id)?.visible,sign);
   await p.waitForFunction(id=>__r3.scene.getObjectByName('Signed '+id)?.children[0].material.opacity>.6,sign);
   await p.waitForFunction(()=>!document.querySelector('#talkBtns').hidden);
   await p.screenshot({path:'/tmp/term-signed-'+entry+'.png'});
   await p.reload();await p.tap('#start.ready #tapGo');
   await p.waitForFunction(()=>window.__game&&JSON.parse(render_game_to_text()).started);
   assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.signature),sign);
   await p.evaluate(()=>termTest.visit('nettle'));
   await p.waitForFunction(()=>__game.cineS?.q==='s7');
   await p.waitForFunction(text=>document.querySelector('#talkText').textContent.includes(text),sign==='name'?'your name':'crescent');
   await p.waitForFunction(()=>__r3.cineDbg().cineK>.95);
   await p.waitForTimeout(2300);
   await p.screenshot({path:'/tmp/term-witness-'+entry+'.png'});
   assert.deepEqual(errors,[]);
   await p.close();console.log(entry,'passed');
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
