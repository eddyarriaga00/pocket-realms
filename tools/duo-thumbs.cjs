// Isolated WebKit. Synthetic simultaneous contacts, browser taps for the actual story action.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||process.env.BASE||'http://localhost:8175';
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const errors=[];
  for(const left of [false,true]){
   const p=await b.newPage({viewport:{width:669,height:951},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   await p.route('**/js/game.js*',async r=>{
     const a=await r.fetch();
     await r.fulfill({response:a,body:(await a.text())
       .replace('child={beat:0}','child={beat:CHILD.findIndex(b=>b.mid==="mark"),i:0,v:6,intro:1,said:{cricket:"Pip"}}')
       .replace('function tapPerson(cx, cy) {','function tapPerson(cx, cy) {window.tries++;')
       .replace('function use(a0) {','function use(a0) {window.used++;')+
         ';window.tries=window.used=0;window.flipHand=left=>{SET.lefty=left;applyUi()}'});
   });
   await p.goto(base+'/play.html');
   await p.tap('#start.ready #tapGo');
   await p.tap('#enter');
   await p.waitForFunction(()=>window.__game?.childDbg()?.kind==='walk'&&window.__r3?.camera);
   await p.waitForTimeout(4800);
   await p.evaluate(left=>{
     flipHand(left);
     const held=new Map(),cam=__r3.cam,stick=__game.G3.input,sprint=document.querySelector('#bSprint');
     function check(ok,msg){if(!ok)throw Error(msg+' at '+innerWidth+'x'+innerHeight)}
     function finger(type,id,x,y){
       const clientX=innerWidth*(left?1-x:x),clientY=innerHeight*y;
       const target=held.get(id)?.target||document.elementFromPoint(clientX,clientY);
       check(target===__r3.canvas,'blocked by '+target?.id+' at '+x+','+y);
       const pt={identifier:id,clientX,clientY,target};
       if(type==='end'||type==='cancel')held.delete(id);else held.set(id,pt);
       target.dispatchEvent(Object.assign(new Event('touch'+type,{bubbles:true,cancelable:true}),{touches:[...held.values()],changedTouches:[pt]}));
     }
     window.press=(button,type,pointerId)=>button.dispatchEvent(new PointerEvent('pointer'+type,{pointerId,pointerType:'touch',bubbles:true,cancelable:true}));
     window.steer=()=>{
       finger('start',1,.21,.74);finger('move',1,.21,.36);
       finger('start',2,.57,.49);finger('move',2,.66,.49);
       check(!cam.pinch&&cam.tid===2&&cam.pY&&stick.y<-.7,'steering triggered zoom or lost movement');
     };
     window.exercise=()=>{
       const count=tries;
       steer();
       const initial=cam.distT;
       finger('start',3,.38,.40);
       finger('move',3,initial>6?.14:.54,.40);
       check(cam.pinch&&cam.distT!==initial,'pinch failed');
       finger('end',3,.14,.40);
       check(!cam.pinch&&cam.tid===2&&!cam.pY,'pinch handoff');
       finger('move',2,.34,.60);
       check(cam.pY&&stick.y<-.7,'lost turn');
       finger('cancel',2,.34,.60);
       check(!cam.spin&&cam.tid===null&&stick.y<-.7,'cancel leaked spin or killed movement');
       finger('end',1,.21,.36);
       finger('start',1,.21,.74);finger('start',2,.57,.49);
       finger('end',1,.21,.74);finger('end',2,.57,.49);
       finger('start',2,.57,.49);finger('move',2,.67,.49);finger('move',2,.57,.49);finger('end',2,.57,.49);
       check(tries===count,'ghost interaction');
       finger('start',2,.57,.49);finger('end',2,.57,.49);
       check(tries===count+1,'single tap lost');
       steer();
       press(sprint,'down',9);press(sprint,'down',10);press(sprint,'up',10);
       check(sprint.classList.contains('down')&&sprint.getAttribute('aria-pressed')==='true','second pointer stole sprint');
     };
     window.interrupt=()=>{
       finger('cancel',2,.66,.49);
       finger('cancel',1,.21,.36);
       press(sprint,'cancel',9);
       check(!stick.y&&!cam.spin&&!sprint.classList.contains('on'),'sprint left armed');
     };
     window.active=()=>check(stick.y<-.7&&cam.tid===2,'toolbar ended movement');
     window.released=()=>{
       check(!stick.x&&!stick.y&&!cam.spin&&cam.tid===null&&!cam.pinch&&!document.querySelector('#pad.on,#btns .down,#bSprint.on'),'stuck control');
       finger('end',1,.21,.36);finger('end',2,.66,.49);press(sprint,'up',9);
       check(!stick.y&&!cam.spin,'stale release');
     };
   },left);
   for(const [width,height,short] of [[669,951,867],[951,669,585]]){
     await p.setViewportSize({width,height});await p.waitForTimeout(400);
     await p.evaluate(()=>exercise());
     await p.setViewportSize({width,height:short});await p.waitForTimeout(420);
     await p.evaluate(()=>active());
     if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/hold-'+width+'-'+left+'.jpg'});
     await p.evaluate(()=>{
       interrupt();exercise();dispatchEvent(new Event('blur'));released();
       exercise();Object.defineProperty(document,'hidden',{value:true,configurable:true});
       document.dispatchEvent(new Event('visibilitychange'));released();
       delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));
       exercise();
     });
     await p.setViewportSize({width:height,height:width});await p.waitForTimeout(400);
     await p.evaluate(()=>released());
     console.log('Gestures passed',width,height,left);
   }
   if(left)await p.setViewportSize({width:951,height:585});
   await p.evaluate(()=>Object.assign(__game.P,{x:441.5*16,y:206.7*16}));
   await p.waitForFunction(()=>document.querySelector('#bUse').innerText.includes('Stand straight'));
   assert.equal(await p.evaluate(()=>{
     const {P}=__game,x=P.x,button=document.querySelector('#bUse');
     P.x+=200;press(button,'down',20);press(button,'up',20);P.x=x;
     return used;
   }),0);
   await p.waitForFunction(()=>document.querySelector('#bUse').innerText.includes('Stand straight'));
   // Elias may still be calling from the post. The prompt stays in
   // place but ignores presses until he has finished the line.
   await p.waitForFunction(()=>{
     const use=document.querySelector('#bUse');
     return __game.P.stats.lostForest.child.calledHome&&use.innerText.includes('Stand straight')&&!use.hasAttribute('data-wait');
   });
   // Sample the target after its entrance animation. Waiting on locator
   // stability after starting to run can take us all the way past the post.
   await p.waitForTimeout(480);
   const button=await p.locator('#bUse').boundingBox();
   await p.evaluate(()=>steer());
   await p.touchscreen.tap(button.x+button.width/2,button.y+button.height/2);
   await p.waitForSelector('#forestScene[open]',{timeout:4500});
   assert.equal(await p.textContent('#forestScene h2'),'Elias');
   assert.equal(await p.evaluate(()=>{released();return used}),1);
   await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Both hands, both orientations, interruptions, stale prompt and single story interaction passed.');
 }finally{await b.close()}
})();
