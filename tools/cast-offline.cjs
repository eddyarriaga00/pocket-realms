// BASE=http://127.0.0.1:8000 node tools/cast-offline.cjs
// Full-length, silent audio check. Discard the decoded buffers before
// replaying from a fresh WebKit context's asset cache with networking off.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
const times=new Map();
async function check(){
 const browser=process.env.CHROME?await chromium.launch({executablePath:process.env.CHROME}):await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 const ctx=await browser.newContext({viewport:{width:435,height:640},hasTouch:true,isMobile:true});
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const html=(process.env.BASE||'http://127.0.0.1:8000')+'/review-playback.html';
 await p.route(html,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><button style="width:180px;height:88px;margin:44px">Start</button><h2></h2><p></p>'}));
 await p.goto(html);
 console.log(await p.evaluate(async()=>{
  if(!navigator.serviceWorker)throw Error('ServiceWorker unsupported');
  const reg=await navigator.serviceWorker.register('./sw.js');
  await navigator.serviceWorker.ready;
  return reg.scope;
 }));
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:10000});
 await p.evaluate(async()=>{
  const {createVoice,VOICE_LINES}=await import('./js/eclipse/voice.js');
  const {ELIAS_CUES}=await import('./js/eclipse/elias-cues.js');
  const {CAST_CUES}=await import('./js/eclipse/cast-cues.js');
  const {NARRATOR_CUES}=await import('./js/eclipse/narrator-cues.js');
  const narration=Object.fromEntries(Object.entries(NARRATOR_CUES).map(([k,c])=>[k,{speaker:'Narrator',text:c.text}]));
  window.takes={...narration,...CAST_CUES,...Object.fromEntries(Object.entries(VOICE_LINES).map(([k,text])=>[k,{speaker:'Elias',text,breaks:ELIAS_CUES[k]?.breaks}]))};
  document.querySelector('button').onclick=()=>{
    window.a=new AudioContext();
    a.resume();
    const bus=a.createGain();bus.gain.value=0;bus.connect(a.destination);
    window.resetVoice=()=>window.voice=createVoice(()=>({bus,ctx:a}),undefined,{hero:()=>window.portrait});resetVoice();
  };
 });
 await p.tap('button',{timeout:5000});await p.waitForFunction(()=>a.state==='running');
 const available=await p.evaluate(()=>Object.keys(takes));
 const keys=process.argv.length>2?process.argv.slice(2):available;
 for(const key of keys)assert(available.includes(key),key);
 assert(keys.length>6,'Must exceed the decoded buffer cache');
 for(const offline of [false,true]){
   if(offline){
     const size=await p.evaluate(async()=>{
       const cache=await caches.open('pocketrealms-assets-v1');
       return (await cache.keys()).filter(x=>x.url.includes('/sounds/voice/')).length;
     });
     console.log('cached',size);assert.equal(size,keys.length);
     await p.setViewportSize({width:640,height:435});await ctx.setOffline(true);await p.evaluate(()=>{resetVoice()});
   }
   for(const k of offline?[...keys].reverse():keys){
     const {time,opening,peak,lag,tail}=await p.evaluate(async k=>{
      const c=takes[k],h=document.querySelector('h2'),node=document.querySelector('p');
      h.textContent=c.speaker;node.textContent=c.text;window.portrait=c.avatar;
      const started=performance.now();
      const clip=voice.play(c.speaker,c.text,node,h);
      if(!clip)throw Error('Missing '+k);
      let peak=0,opening,lag=0,index=0;
      while(clip.held()){
        if(clip.time>0)opening??=performance.now()-started;
        const frame=voice.motion();
        peak=Math.max(peak,frame?.level||0);
        while(c.breaks?.[index]&&clip.actionTime>=c.breaks[index][0]+.012){
          const [t,words,who]=c.breaks[index++];
          if(!node.innerText.includes(words)||who&&(h.textContent!==who||frame.speaker!==who))throw Error(k+' failed switch to '+words);
          lag=Math.max(lag,clip.actionTime-t);
        }
        await new Promise(requestAnimationFrame);
      }
      if(index!==(c.breaks?.length||0)||node.textContent!==c.text||voice.motion())throw Error('changed caption or leaked '+k);
      return {time:clip.time,opening,peak,lag,tail:node.innerText.slice(-4)};
     },k);
     console.log(offline?'cached':'online',k,time,Math.round(opening),peak.toFixed(2),lag.toFixed(3),tail);
     assert(time>0&&peak>.02,k);
     if(offline)assert(Math.abs(time-times.get(k))<.04,k);
     else times.set(k,time);
   }
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
