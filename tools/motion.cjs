const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
 const compact=process.env.COMPACT_ACCESS==='1';
 const viewport=compact ? {width:320,height:568} : {width:390,height:844};
 const p=await b.newPage({viewport,deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(/shader error|context lost/i.test(m.text()))errors.push(m.text())});
 p.setDefaultTimeout(120000);
 if(compact)await p.addInitScript(()=>localStorage.setItem('pocketrealms.settings',
   JSON.stringify({largeText:true,reduceMotion:true})));
 await p.goto('http://127.0.0.1:8175/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
 await p.waitForSelector('#talk.open');
 if(await p.isVisible('#cineSkip'))await p.tap('#cineSkip');
 await p.tap('[data-talk=accept]');
 // The city intro starts after 1.2 simulation seconds of uninterrupted play.
 await p.waitForSelector('body.cut #cutSkip',{timeout:15000});
 await p.tap('#cutSkip');
 await p.waitForSelector('body.cut',{state:'detached'});
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 // Face away from the shrine NPC, then start a normal touch conversation.
 await p.evaluate(()=>{__game.P.angle=-Math.PI/2;});
 await p.waitForFunction(()=>document.querySelector('#bUse b').textContent==='Talk');
 await p.tap('#bUse');
 if(compact){
   await p.waitForSelector('#talk.open [data-talk=bye]');
   await p.waitForTimeout(1800);
   const view=await p.evaluate(()=>{
     const sheet=document.querySelector('#talk'), bounds=sheet.getBoundingClientRect();
     const choices=[...sheet.querySelectorAll('#talkBtns button')].filter(b=>b.offsetWidth);
     return {
       gentle:__game.G3.gentle, listening:!!__r3.chars.get(__game.P).ch.listenWeight,
       size:parseFloat(getComputedStyle(document.querySelector('#talkText')).fontSize),
       fits:sheet.scrollWidth<=sheet.clientWidth && choices.length>0 && choices.every(b=>{
         const rect=b.getBoundingClientRect();
         return rect.top>=bounds.top && rect.bottom<=bounds.bottom && rect.height>=42;
       })
     };
   });
   const goal=await p.textContent('#talkQuest > span');
   assert.match(goal,/\s·\s\d+\/\d+$/, 'Quest count needs a visible separator from its objective');
   console.log('Compact dialogue',view);
   await p.screenshot({path:'/tmp/compact-dialogue.png'});
   assert.ok(view.gentle && !view.listening && view.size>=19 && view.fits);
 }else{
   await p.waitForFunction(()=>__r3.chars.get(__game.P).ch.listenWeight>.95,null,{timeout:6000});
   const chat=await p.evaluate(()=>{
     const {P,G3}=__game,n=G3.talkNpc,hero=__r3.chars.get(P);
     const delta=hero.yaw-Math.atan2(n.x-P.x,n.y-P.y);
     const head=__r3.chars.get(n).ch.root.position.clone();
     head.y+=1;
     head.project(__r3.camera);
     const faceY=(1-head.y)*innerHeight/2;
     return {clearance:document.querySelector('#talk').getBoundingClientRect().top-faceY,alignment:Math.cos(delta),angle:P.angle,speaking:__r3.chars.get(n).ch.w.Idle_Talking_Loop};
   });
   console.log('Listening',chat);
   assert.ok(chat.clearance>30);
   assert.ok(chat.alignment>.99 && chat.angle===-Math.PI/2 && chat.speaking>.9);
 }
 await p.tap('[data-talk=bye]');
 await p.waitForFunction(()=>!__r3.chars.get(__game.P).ch.listenWeight,null,{timeout:6000});
 async function jump(){
  await p.evaluate(()=>{
   window.jumpReport=new Promise(resolve=>{
     document.querySelector('#bJump').addEventListener('touchstart',()=>{
       const {P}=__game, ch=__r3.chars.get(P).ch;
       const x=P.x,y=P.y,fx=P.fx,fy=P.fy;
       let marks=0;
       let height=0,weight=0,frames=0;
       function sample(){
         const pose=ch.w.Jump_Loop||0;
         if(P.jT>0 && (P.fx!==fx || P.fy!==fy))marks++;
         height=Math.max(height,P.jz);
         weight=Math.max(weight,pose);
         if(++frames<90 && (P.jT>0 || pose>.001))requestAnimationFrame(sample);
         else resolve({marks,height,weight,end:[P.jz,pose],drift:Math.hypot(x-P.x,y-P.y)});
       }
       requestAnimationFrame(sample);
     },{once:true});
   });
  });
  await p.tap('#bJump');
  return p.evaluate(()=>window.jumpReport);
 }
 const hop=await jump();
 console.log('Standing jump',hop);
 assert.ok(hop.height>1 && hop.weight>.85 && hop.end[0]===0 && hop.end[1]<.002 && hop.drift<.01);
 await p.keyboard.down("ArrowRight");
 await p.waitForFunction(()=>__r3.chars.get(__game.P).ch.w.Jog_Fwd_Loop>.1 || __r3.chars.get(__game.P).ch.w.Sprint_Loop>.1);
 const leap=await jump();
 console.log('Running jump',leap);
 assert.ok(leap.height>1 && leap.weight>.85 && leap.end[0]===0 && leap.drift>3);
 assert.equal(leap.marks,0);
 await p.screenshot({path:'/tmp/motion234-run.png'});
 await p.keyboard.up('ArrowRight');
 await p.waitForFunction(()=>__r3.chars.get(__game.P).ch.w.Idle_Loop===1);
 await p.screenshot({path:'/tmp/motion234-idle.png'});
 const check=await p.evaluate(async()=>{
   const {P,enterCar,blocked}=__game;
   const frame=()=>new Promise(requestAnimationFrame);
   const rig=()=>__r3.chars.get(P);
   const x=P.x,y=P.y;
   const dest=[80,-80,112,-112].find(d=>!blocked(x+d,y,6));
   if(!dest) throw Error('No clear destination');
   P.x+=dest;
   await frame();
   const warped=rig().sp;
   const road=__game.roadSpot(9,14);
   enterCar({model:'sedan',x:road.x*16,y:road.y*16,yaw:0,hue:0});
   await frame();
   if(!P.car)throw Error('Car entry failed');
   for(let i=0;i<4;i++){P.x+=4;await frame();}
   const seated=rig().sp;
   dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e'}));
   dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE',key:'e'}));
   await frame();
   if(P.car)throw Error('Car exit failed');
   return {warped,seated,exited:rig().sp};
 });
 console.log(check);
 assert.deepEqual(check,{warped:0,seated:0,exited:0});
 // A parked sedan beside the conversation should disappear for both
 // speakers, even after the renderer updates chunk visibility.
 await p.waitForFunction(()=>__r3.scene.children.some(m=>m.userData.o?.type==='car' &&
   Math.hypot(m.userData.o.x-__game.P.x,m.userData.o.y-__game.P.y)<32));
 const visibility=await p.evaluate(async()=>{
   const {P,G3}=__game;
   const frame=()=>new Promise(requestAnimationFrame);
   const near=()=>__r3.scene.children.filter(m=>m.userData.o?.type==='car' &&
     Math.hypot(m.userData.o.x-P.x,m.userData.o.y-P.y)<32);
   const descriptor=Object.getOwnPropertyDescriptor(G3,'cine');
   const speaker={x:P.x+20,y:P.y};
   let hidden;
   try{
     Object.defineProperty(G3,'cine',{configurable:true,value:speaker});
     await frame();await frame();
     hidden=near().length>0 && near().every(m=>!m.visible);
   } finally {Object.defineProperty(G3,'cine',descriptor);}
   await frame();await frame();
   return {hidden,restored:near().some(m=>m.visible)};
 });
 console.log('Conversation car',visibility);
 assert.deepEqual(visibility,{hidden:true,restored:true});
 assert.deepEqual(errors,[]);
 const [weights,failures]=await p.evaluate(()=>[__r3.chars.get(__game.P).ch.w,JSON.parse(render_game_to_text()).failures]);
 assert.equal(failures,0);
 assert.ok(!weights.Walk_Loop && !weights.Jog_Fwd_Loop && !weights.Sprint_Loop);
 console.log('Returned to idle',weights);
 } finally {await b.close()}
})();
