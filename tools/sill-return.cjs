// Disposable old-format save at the open window. Exercise real touch controls
// and the live rigs through a reload, the climb and the landing.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8248';
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 const tall={width:435,height:640},wide={width:640,height:435};
 try{
  for(const n of [2,1,0]){
   if(process.argv.length>2&&!process.argv.slice(2).includes(String(n)))continue;
   const p=await browser.newPage({viewport:n===2?tall:wide,isMobile:true,hasTouch:true,serviceWorkers:'block'});
   const errors=[];
   p.setDefaultTimeout(18000);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
   await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   await p.addInitScript(n=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    if(n!==1)localStorage.setItem('pocketrealms.focusHud','1');
    if(!n)localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
    const f={campaign:true,edition:1,step:1,age:12,mode:'standard',promise:'home',
      seen:{measure:true,waking:true,reach:true,banners:true},dawn:{intro:1,road:1,bridgeReply:n===2,trust:{Daniel:1}},
      household:{response:'help',thread:3,held:true,escapeItem:'wedge',escape:'open'}};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:201.9*16,hp:91,maxHp:118,
     warm:98,food:95,day:3,t:.25,name:'Ash',inv:{wood:7},lvl:5,xp:4,stats:{lostForest:f}}));
   },n);
   const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'-'+name+'.jpg'})};
   const load=async size=>{
    if(size){await p.setViewportSize(size);await p.reload()}else await p.goto(base+'/play.html');
    await p.tap('#start.ready #tapGo');await p.waitForSelector('#boot',{state:'hidden'});
    await p.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
   };
   const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
   const climb=()=>p.locator('#bUse').filter({hasText:'Climb out'}).tap();
   const cue=p.locator('#sceneCue');
   try{
    await load();
    if(n===2){
      // Interrupt the approach from the left of the stacked wood. The
      // knock choice is still open when we come back in landscape.
      await p.evaluate(()=>{const{P,room}=__game,r=room.view();P.x=(r.x+8.91)*16;P.y=(r.y+1.39)*16;P.angle=1.57});
      await p.waitForTimeout(420);await climb();
      await p.waitForFunction(()=>{const{P,room}=__game,r=room.view();return P.moving&&P.x/16-r.x<9.85&&r.L.house.plantTime>0});
      const f0=(await saved()).stats.lostForest;
      assert.equal(f0.household.escape,'open');assert.equal(f0.step,1);
      assert.equal(f0.dawn.sillReply,undefined);
      await load(wide);
      assert.equal(await p.locator('.breachFarewell,#sceneCue').count(),0);
      console.log('interrupted mid-stride, resumed at open window');
    }
    await shot('start');
    await climb();await cue.waitFor();await p.waitForTimeout(340);await shot('ask');
    if(n){await cue.tap();await p.waitForTimeout(180);await shot('hand')}
    if(n===2){await cue.tap();await p.waitForTimeout(850);await shot('answer')}
    await cue.waitFor({state:'detached'});
    const at=(await saved()).stats.lostForest;
    if(n<2)assert.equal(at.dawn.sillKnocks,n);
    assert.equal(at.step,1);assert.equal(at.dawn.sillReply,n===2);
    await load(n===1?wide:tall);await climb();assert.equal(await cue.count(),0);
    await p.waitForFunction(()=>__game.room.house?.climb>.35);
    await shot('over');
    await p.waitForFunction(()=>__game.P.stats.lostForest.step===2);
    if(n){
     // A still after unlocking misses a one-frame jump to wall clearance.
     // Sample the two adjacent rendered frames across the actual handoff.
     await p.evaluate(()=>{
       const {camera,T}=__r3,prev=camera.position.clone(),dir=new T.Vector3(),last=camera.getWorldDirection(new T.Vector3());
       window.landingGap=null;
       const sample=()=>{
         camera.getWorldDirection(dir);
         if(!__game.G3.windowLanding){
           window.landingGap=[prev.distanceTo(camera.position),dir.angleTo(last)];return;
         }
         prev.copy(camera.position);last.copy(dir);requestAnimationFrame(sample);
       };
       sample();
     });
     await shot('drop');
     await p.waitForFunction(()=>__game.G3.windowLanding?.t>=.55);
     await shot('impact');await p.waitForTimeout(280);await shot('rise');
    }
    await p.waitForFunction(()=>!__game.G3.windowLanding);
    await p.waitForTimeout(450);await shot('outside');
    if(n){
     const [shift,angle]=await p.evaluate(()=>window.landingGap);
     assert.ok(shift<.25&&angle<.15,'camera jump on release '+[shift,angle]);
    }
    // The room transfer used to overwrite the landing yaw in the renderer.
    await p.waitForFunction(()=>{
     const {P,blocked}=__game,{camera,T}=__r3,d=camera.getWorldDirection(new T.Vector3());
     return !blocked(P.x,P.y,4)&&d.z>.55&&Math.abs(d.y)<.75&&d.x*Math.cos(P.angle)+d.z*Math.sin(P.angle)>.72;
    },null,{timeout:3000});
    const out=await saved(),f=out.stats.lostForest;
    if(n<2)assert.equal(f.dawn.sillKnocks,n);
    assert.equal(f.step,2);assert.equal(f.household.escape,'outside');
    assert.equal(f.dawn.sillReply,n===2);assert.equal(f.dawn.trust.Daniel,1);
    assert.equal(f.promise,'home');assert.equal(out.inv.wood,7);assert.equal(out.hp,91);
    assert.equal(await p.locator('.breachFarewell,#sceneCue,#recovery[open]').count(),0);
    if(n){
     // Keep moving past the post and the lamp. Checking only the release frame
     // misses a brief overhead view as the player brushes its margin.
     await p.keyboard.down('KeyW');
     const [z,tilt]=await p.evaluate(()=>new Promise(resolve=>{
      const {T,camera}=__r3,d=new T.Vector3(),start=performance.now();
      let worst=0;
      function sample(){
       worst=Math.max(worst,Math.abs(camera.getWorldDirection(d).y));
       const z=__game.P.y/16;
       if(z>211.2||performance.now()-start>4500)resolve([z,worst]);
       else requestAnimationFrame(sample);
      }
      sample();
     }));
     await p.keyboard.up('KeyW');
     assert.ok(z>211.2&&tilt<.8,'view past the post and lamp '+[z,tilt]);
    }
    assert.deepEqual(errors,[]);console.log(n,'passed',out.x/16,out.y/16);
   }catch(e){await shot('error');console.error(errors,await p.locator('#bUse,#quest').allTextContents());throw e}
   finally{await p.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
