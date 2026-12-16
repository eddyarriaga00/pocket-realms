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
 let attempts=0,offline=true;
 await p.route('**/avatars/a6.vrm',route=>{
   attempts++;
   return offline ? route.abort('failed') : route.continue();
 });
 await p.goto('http://127.0.0.1:8175/play.html?nodive');
 await p.waitForSelector('#start.ready');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>window.__r3?.perf && JSON.parse(render_game_to_text()).started);
 await p.waitForSelector('#talk.open');
 if(await p.isVisible('#cineSkip'))await p.tap('#cineSkip');
 await p.tap('[data-talk=accept]');
 await p.waitForTimeout(750);if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __game.G3.footBeat.length && __r3.heroReady());
 await p.tap('#bUse');
 await p.waitForFunction(()=>__game.G3.talkNpc?.id==='bram',null,{timeout:6000});
 const start=attempts;
 await p.waitForTimeout(1200);
 const state=await p.evaluate(()=>{
   const n=__r3.chars.get(__game.G3.talkNpc);
   return {visible:n.ch.root.visible,skin:!!n.skin,talking:n.ch.w.Idle_Talking_Loop};
 });
 console.log({start,attempts,state});
 await p.screenshot({path:'/tmp/missing-avatar.png'});
 assert.ok(attempts>0 && attempts-start<=2 && state.visible && !state.skin && state.talking>.8);
 const portrait=()=>p.evaluate(()=>document.querySelector('#talkFace').toDataURL());
 const original=await portrait();
 offline=false;
 await p.waitForFunction(()=>__r3.chars.get(__game.G3.talkNpc)?.skin?.root.visible,null,{timeout:15000});
 await p.waitForFunction(old=>document.querySelector('#talkFace').toDataURL()!==old,original,{timeout:3000,polling:200});
 await p.screenshot({path:'/tmp/restored-avatar.png'});
 assert.deepEqual(errors,[]);
 console.log('Recovered',attempts);
 }finally{await b.close()}
})();
