// BASE=http://127.0.0.1:8203 node tools/flint-lesson.cjs [lamp|fold|partial|old|bridge|later|mute] [wide]
// Real recordings, isolated WebKit saves. In landscape, delay first loads.
// Use fold to exercise the split display with Chromium's device emulation.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const {CHILD}=await import('../js/eclipse/childhood.js'),test=process.argv[2]||'lamp',wide=!!process.argv[3],partial=test==='partial',fold=test==='fold';
 const [width,height]=fold?[1114,705]:partial?(wide?[594,368]:[320,568]):(wide?[640,435]:[435,640]);
 assert(['lamp','fold','partial','old','bridge','later','mute'].includes(test));
 const {CAST_CUES}=await import('../js/eclipse/cast-cues.js');
 const {NARRATOR_CUES}=await import('../js/eclipse/narrator-cues.js');
 const browser=fold?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch({executablePath:process.env.WEBKIT});
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const errors=[],requests=[];
 const bridge=test==='bridge',later=test==='later';
 const beat=CHILD.findIndex(b=>bridge?b.mid==='mark':later?b.homeTrail:b.game==='flint'),b=CHILD[beat];
 const at=bridge?b.look[2]:later?b.pts[1]:b.to, suffix=test+width;
 let cdp;
 const shot=async tag=>{
  if(!process.env.SHOTS)return;
  const path=process.env.SHOTS+'/'+suffix+'-'+tag+'.jpg';
  if(!cdp)return p.screenshot({path});
  // A normal Playwright screenshot can reset the emulated display feature.
  const frame=await cdp.send('Page.captureScreenshot',{format:'jpeg'});
  require('node:fs').writeFileSync(path,Buffer.from(frame.data,'base64'));
 };
 const splitLayout=async(speaking=true)=>{
  if(!fold)return;
  const ok=await p.evaluate(speaking=>{
   const left=document.querySelector('#subs .line.speaking')?.getBoundingClientRect();
   const controls=[...document.querySelectorAll('#flintStrike,#flintHint')].map(e=>e.getBoundingClientRect());
   return matchMedia('(horizontal-viewport-segments: 2)').matches&&(!speaking||(left?.width&&left.left>=0&&left.right<=540))&&
     controls.length===2&&controls.every(r=>!r.width||(r.left>=574&&r.right<=innerWidth));
  },speaking);
  assert(ok,'lesson crosses display seam');
 };
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('/sounds/voice/'))requests.push(r.url().split('/').at(-1))});
 p.setDefaultTimeout(18000);
 await p.route('https://**',r=>r.abort());
 if(wide)await p.route('**/sounds/voice/**',async r=>{await new Promise(t=>setTimeout(t,430));await r.continue().catch(()=>{})});
 await p.addInitScript(({at,beat,wide,bridge,later,test})=>{
  if(localStorage.getItem('pocketrealms.save.v2'))return;
  const child={v:6,beat,intro:1,i:later?1:0,horse:!bridge,said:{lamp:wide?'why':'far',cricket:wide?'Thimble':'Pip'}};
  if(test==='old')child.lit=true;
  if(test==='partial')child.practice={beat,stage:wide?2:1};
  const lostForest={campaign:true,edition:1,mode:'standard',step:0,age:later?12:7,child,boardBound:later,boundAge:7,cutterCrossed:wide};
  localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Robin',look:{avatar:wide?6:1},x:at[0]*16,y:at[1]*16,hp:100,maxHp:100,food:96,warm:96,inv:{wood:7},lvl:4,floor:1,t:.63,day:1,stats:{lostForest}}));
 },{beat,wide,at:at.slice(0,2),bridge,later,test});
 const ready=async()=>{await p.tap('#start.ready #tapGo');await p.waitForSelector('#boot',{state:'hidden'});await p.waitForFunction(()=>window.__game?.P.stats.lostForest.child)};
 const use=async()=>{await p.waitForSelector('#bUse.hot');console.log('use',await p.innerText('#bUse'));await p.tap('#bUse.hot')};
 const hear=async (key,who='Elias')=>{
  const e=await p.waitForFunction(()=>{const r=[...document.querySelectorAll('#subs .line')].find(r=>r.clip?.live&&r.clip.time>.04);if(!r)return; (window.checkedClips??=[]).push(r.clip);return [r.querySelector('b').textContent,r.querySelector('span').textContent,r.clip.time,r.getBoundingClientRect().bottom]});
  const row=await e.jsonValue();console.log(key,row);assert.equal(row[0],who);
  assert.equal(row[1],(who==='Elias'?CAST_CUES:NARRATOR_CUES)[key].text);
  assert.equal(requests.filter(file=>file===key+'.mp3').length,1,requests.join(', '));
  // In the lesson, keep the hands clear. On an already-lit reload
  // the walk HUD has returned and its subtitle belongs below the gear.
  if((partial||fold||test==='lamp')&&key!=='road-trail-47'){assert(row[3]<height*.37);await splitLayout()}
  else assert(row[3]<height*.6);
  await shot(key);return row[1]
 };
 const waitEnd=()=>p.waitForFunction(()=>![...document.querySelectorAll('#subs .line')].some(r=>r.clip?.live));
 // A line may disappear either because it finished or because a new line
 // cut it off. The audio clock returns null on interruption.
 const completed=async()=>{
   const rows=await p.evaluate(()=>window.checkedClips.map(c=>[c.time,c.duration]));
   for(const [elapsed,duration] of rows)assert(elapsed>0&&duration>0&&elapsed>=duration-.04,JSON.stringify(rows));
 };
 const strike=async()=>{await p.waitForFunction(()=>{const b=document.querySelector('#flintStrike');if(b&&!b.hidden&&b.classList.contains('ready')&&Number(b.style.getPropertyValue('--r')||1)<.22){b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return true}})};
 try{
  await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');await ready();
  if(fold){
   cdp=await p.context().newCDPSession(p);
   await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true,
     displayFeature:{orientation:'vertical',offset:540,maskLength:34}});
  }
  if(bridge||later){
   await use();
   const text=await hear(bridge?(wide?'bridge-thimble':'bridge-pip'):(wide?'path-bridge-crossing':'path-bridge-twine'),'Narrator');
   if(bridge)assert(text.includes(wide?'Thimble':'Pip'));
   await waitEnd();await completed();await p.reload();await ready();
   assert(await p.evaluate(later=>{let c=__game.P.stats.lostForest.child;return later?c.i===2:c.heardStream},later));
  }else if(test==='old'){
   await hear(wide?'road-stay':'road-trail-41');await waitEnd();await hear('road-trail-47');
  }else if(test==='mute'){
   await use();await hear('lamp-steady');
   await p.evaluate(async()=>(await import('./js/audio.js')).setMuted(true));
   await p.waitForSelector('#flintStrike:not(.waiting):visible');
   for(let i=0;i<3;i++)await strike();
   await p.waitForFunction(beat=>__game.P.stats.lostForest.child.beat===beat+1,beat);
   assert(await p.evaluate(()=>__game.P.stats.lostForest.child.lit));
   assert.equal(await p.locator('#flintHint').count(),0);
   assert(!requests.some(f=>/^lamp-(again|good|lit)/.test(f)));
  }else{
   if(!partial)await use();
   await hear('lamp-steady');
   if(partial)assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.child.practice.stage),wide?2:1);
   if(wide&&!partial){
    // Simulate backgrounding on the opening. The actual Web Audio clock
    // must stop and continue, without requesting the take a second time.
    await p.evaluate(()=>{
     Object.defineProperty(document,'hidden',{value:true,configurable:true});
     document.dispatchEvent(new Event('visibilitychange'));
    });
    await p.waitForTimeout(150);
    const at=()=>p.evaluate(()=>document.querySelector('#subs .line.speaking')?.clip?.time);
    const frozen=await at();await p.waitForTimeout(650);
    assert(frozen>0&&Math.abs(await at()-frozen)<.02);
    await p.evaluate(()=>{
     delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));
    });
   }
   await p.waitForSelector('#flintStrike:not(.waiting):visible');
   assert.equal(requests.filter(f=>f==='lamp-steady.mp3').length,1);
   const gap=await p.evaluate(()=>{
    const btn=document.querySelector('#flintStrike').getBoundingClientRect();
    const hint=document.querySelector('#flintHint').getBoundingClientRect();
    return [hint.top-btn.bottom-(btn.width+4)*.325-2,hint.left,innerWidth-hint.right,innerHeight-hint.bottom];
   });
   assert(gap.every(x=>x>=0),gap.join(', '));
   await splitLayout(false);await shot('aim');
   if(partial){
    assert.match(await p.innerText('#flintHint'),wide?/2\/3/:/1\/3/);
    if(!wide){await strike();await hear('lamp-again');await waitEnd()}
   }else{
    await p.waitForFunction(()=>Number(document.querySelector('#flintStrike').style.getPropertyValue('--r'))>.89);
    await p.tap('#flintStrike');await hear('lamp-slow');
    await p.evaluate(()=>{for(let i=0;i<6;i++)document.querySelector('#flintStrike').dispatchEvent(new PointerEvent('pointerdown'))});
    assert.match(await p.innerText('#flintHint'),/0\/3/);await waitEnd();
    await p.waitForFunction(()=>{
     const b=document.querySelector('#flintStrike'),r=Number(b.style.getPropertyValue('--r'));
     if(!b.classList.contains('waiting')&&r<.49&&r>.32){b.dispatchEvent(new PointerEvent('pointerdown'));return true}
    });
    await hear('lamp-time');await waitEnd();
    await strike();
    const contact=await p.waitForFunction(()=>{
     const k=__r3._flint;if(!k.pts.visible)return false;
     const pos=k.pts.geometry.attributes.position.array;
     const edge=k.steel.localToWorld(new __r3.T.Vector3(0,-.015,.072));
     return [edge.distanceTo(k.stone.position),Math.hypot(pos[0]-k.stone.position.x,pos[2]-k.stone.position.z)];
    });
    const [distance,offset]=await contact.jsonValue();
    console.log('contact',distance,offset);assert(distance<.075&&offset<.1);
    await hear('lamp-good');await waitEnd();
    await strike();await hear('lamp-again');await waitEnd();
   }
   await strike();await hear('lamp-lit');assert(await p.evaluate(()=>__game.P.stats.lostForest.child.lit));await waitEnd();
   await hear(wide?'road-stay':'road-trail-41');await waitEnd();
   await p.waitForFunction(beat=>__game.P.stats.lostForest.child.beat===beat+1,beat);
   assert.equal(await p.locator('#flintHint').count(),0);
   await hear('road-trail-47');
  }
  if(!bridge&&!later&&test!=='mute'){
   await p.waitForFunction(()=>!window.checkedClips.at(-1).live);
   await completed();
  }
  assert.deepEqual(errors,[]);console.log('PASS',suffix,requests)
 }catch(e){await shot('error');console.error(errors,requests,(await p.innerText('body')).slice(0,340));throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
