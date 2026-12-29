const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 const avatar=Number(process.env.HERO||2),wide=process.env.WIDE==='1';
 try{
 const p=await b.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[],prefix=(process.env.SHOTS||'/tmp')+'/cricket-'+avatar+'-'+(wide?'wide':'tall')+'-';
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',e=>{if(/shader error|frame failed/i.test(e.text()))errors.push(e.text())});
 p.setDefaultTimeout(70000);
 await p.route('https://**',r=>r.abort());
 await p.route('**/js/game.js*',async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:(await response.text())+`
   window.measureCricket={
     spot(i){
       const g=childGoalPx(),a=[0,1.55,-1.4][i];
       if(!cricketClearing(g.x/T,g.y/T,trailBeds,T,roadStumps))throw Error("Obstructed catch "+i);
       forestPlace(g.x+T*Math.sin(a),g.y+T*Math.cos(a));
       P.stance=['crouch',null,'crawl'][i];renderUsePrompt();
     },
     get time(){return CH.catch?.t},
     get count(){return P.stats.lostForest.child.i}
   };`});
 });
 await p.addInitScript(avatar=>{
   const key='pocketrealms.save.v2';
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Tester',x:437.5*16,y:258.5*16,hp:91,maxHp:100,
     food:84,warm:92,lvl:5,xp:7,floor:1,t:.58,day:2,inv:{wood:7},look:{avatar},stats:{lostForest:{campaign:true,edition:1,age:12,step:0,mode:'standard',away:false,done:false,child:{v:6,intro:1,beat:1,i:0,done:false}}}}));
 },avatar);
 await p.goto((process.argv[2]||'http://127.0.0.1:8198')+'/play.html?nodive',{waitUntil:'domcontentloaded'});
 await p.tap('#start.ready #tapGo');
 await p.waitForSelector('#boot',{state:'hidden'});
 await p.waitForFunction(()=>window.__r3?.chars.get(__game.P)&&document.querySelector('#bUse').innerText.includes('Listen'));
 await p.evaluate(()=>{
   window.samples=[];
   let prev;
   const q=__r3.camera.quaternion.clone(),r=q.clone(),forward=__r3.camera.position.clone(),finger=forward.clone();
   function sample(){
     requestAnimationFrame(sample);
     const c=__r3.chars.get(__game.P),t=measureCricket.time;
     if(!c||t==null){prev=null;return}
     const ch=c.ch;
     ch.bones['DEF-head'].getWorldQuaternion(q);
     q.premultiply(ch.root.getWorldQuaternion(r).invert()).normalize();
     forward.set(0,0,1).applyQuaternion(q);
     const bone=n=>ch.bones['DEF-'+n].quaternion.toArray().map(x=>+x.toFixed(4));
     const jar=__r3._jar.userData;
     let reach=Infinity;
     if(t>3.25&&t<3.65){
       for(const bone of ['DEF-f_index02R','DEF-f_middle02R','DEF-f_index03R']){
         ch.bones[bone].getWorldPosition(finger);
         jar.jar.worldToLocal(finger);
         reach=Math.min(reach,Math.hypot(finger.x,finger.z,Math.max(0,Math.abs(finger.y)-.06)));
       }
     }
     const legs=jar.wild.userData.legs.filter(l=>l.visible).length;
     samples.push({reach,legs,free:jar.wild.visible,perch:jar.perch.visible,kept:jar.kept.visible,t:+t.toFixed(3),yaw:+Math.atan2(forward.x,forward.z).toFixed(3),step:prev?q.angleTo(prev):0,
       neck:bone('neck'),head:bone('head'),chest:bone('spine003'),root:c.yaw,look:ch.lookYaw});
     (prev??=q.clone()).copy(q);
   }
   sample();
 });
 assert.equal(await p.evaluate(()=>__game.P.look.avatar),avatar);
 for(let i=0;i<Number(process.env.CATCHES||3);i++){
   await p.evaluate(i=>{samples.length=0;measureCricket.spot(i)},i);
   await p.locator('#bUse').filter({hasText:'Catch'}).tap();
   await p.waitForSelector('#handWork');
   await p.waitForTimeout(180);
   assert.equal(await p.evaluate(()=>measureCricket.count||0),i);
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/jar-'+avatar+'-'+i+'-prompt.jpg'});
   if(i===1){
     await p.keyboard.down('Space');
     await p.waitForFunction(()=>measureCricket.time>3.83);
     await p.keyboard.up('Space');
     await p.waitForFunction(()=>measureCricket.time<3.57);
     await p.keyboard.down('Space');
     await p.waitForSelector('#workStage',{state:'detached'});
     await p.keyboard.up('Space');
   }else await p.tap('#handWork');
   await p.waitForFunction(t=>measureCricket.time>=t,i===0?3.43:i===1?4.7:4.61);
   await p.screenshot({path:prefix+i+'.png'});
   await p.waitForFunction(i=>measureCricket.count===i+1&&measureCricket.time==null,i);
   const rows=await p.evaluate(()=>samples);
   const turns=rows.filter(s=>s.t>=2.8);
   const travel=turns.reduce((n,r)=>n+r.step,0);
   console.log(avatar,wide?'landscape':'portrait',i+1,rows.length,'travel',travel.toFixed(3),'max',Math.max(...turns.map(r=>r.step)).toFixed(3));
   require('node:fs').writeFileSync(prefix+i+'.json',JSON.stringify(rows));
   assert.ok(turns.length>3);
   if(i===0){
     const near=turns.filter(s=>s.t>3.31&&s.t<3.59);
     const gap=Math.min(...near.map(row=>row.reach));
     console.log('Knuckle distance to axis in jar space',gap);
     assert.ok(gap<.09,'Knuckle missed jar');
   }else{
     const exit=turns.filter(s=>s.t>4.45&&s.t<4.95);
     assert.ok(exit.length&&exit.every(s=>s.kept&&s.free),'First cricket lost during release');
     assert.ok(exit.every(s=>s.perch===(i===1)&&s.legs===i),'Wrong release or leg count');
   }
   assert.ok(travel<2.5,'Uncontrolled head rotation while looking at jar');
   assert.ok(Math.max(...turns.map(s=>s.step))<.42,'Head snapped in close-up');
   assert.equal(await p.evaluate(()=>__game.P.stance),['crouch',null,'crawl'][i]);
 }
 if(Number(process.env.CATCHES||3)===3){
   const name=wide?'Pip':'Thimble';
   const button=p.locator('#forestScene footer button').filter({hasText:name});
   const resume=async()=>{
     await p.reload({waitUntil:'domcontentloaded'});
     await p.tap('#start.ready #tapGo');
     await p.waitForSelector('body.playing #boot.out',{state:'attached'});
     await p.waitForSelector('#boot',{state:'hidden'});
   };
   await button.waitFor();
   if(process.env.SHOTS){
     await p.waitForTimeout(3100);
     await p.screenshot({path:prefix+'name.png'});
   }
   const old=await p.evaluate(()=>__game.P.stats.lostForest.child.beat);
   await resume();
   await button.tap();
   await p.waitForFunction(b=>__game.P.stats.lostForest.child.beat>b,old);
   await resume();
   const c=await p.evaluate(()=>__game.P.stats.lostForest.child);
   assert.equal(c.beat,old+1);
   assert.equal(c.said.cricket,name);
   assert.equal(await p.locator('body.catching, #forestScene[open]').count(),0);
   console.log('Reload before and after naming passed',name);
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
