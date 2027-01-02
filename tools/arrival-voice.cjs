// WebKit, isolated old saves. Run with BASE, WEBKIT, SHOTS and NODE_PATH.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
async function test(b,avatar,dialogue,wide,thaw=false){
 const p=await b.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 p.setDefaultTimeout(18000);
 const errors=[],files=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(r.url().includes('sounds/voice/cast/'))files.push(r.url().split('/').pop())});
 await p.route('https://**',r=>r.abort());
 await p.addInitScript(({avatar,dialogue,thaw})=>{
   const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
   localStorage.setItem('pocketrealms.dialogue',dialogue);
   const lostForest={campaign:true,edition:1,mode:avatar===3?'hardcore':'standard',cuts:3,awakened:true,defeated:true,
    dawn:{intro:1,road:1,trust:{Amelia:2},lessons:{shaving:2}},seen:{safeRoad:true,boundary:'listen',shelter:'raise',place:true,shaving:true},
    ...(thaw?{step:14,age:15,interlude:true,dialogueStop:'thaw',line:0,seasons:true,family:'time'}:
    {step:9,age:12,line:2,seen:{safeRoad:true},rescue:'bridge'})};
   localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',look:{avatar},x:415*16,y:205.5*16,hp:100,maxHp:100,
    food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
 },{avatar,dialogue,thaw});
 try{
  await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
  await p.tap('#start.ready #tapGo');
  const d=p.locator('#forestScene[open]');await d.waitFor();
  const speaker=thaw?'Amelia':'You',page=await d.locator('p').textContent();
  assert.equal(await d.locator('h2').textContent(),speaker,page);
  const original=avatar===2||avatar===3;
  assert(page.includes(thaw?'join':original?'I can take the floor':avatar===6?'I wanted to ask':'Can I ask something else?'),page);
  const heard=dialogue!=='text';
  if(heard){
   await p.waitForFunction(name=>{
    const v=document.querySelector('#forestScene').voiceLine,f=__game.G3.voiceFrame;
    if(!v?.live||v.time<.1||!(f?.level>0)||f.speaker!==name)return false;
    window.take=v;return true;
   },speaker);
   assert(files.includes(thaw?'meadow-305.mp3':original?'arrival-'+avatar+'-25.mp3':'reply-'+avatar+'-59.mp3'),files);
   const words=await d.locator('p .voiceSpoken').allTextContents();
   assert.deepEqual(words,page.match(/“[^”]+”/g));
   assert.equal(await d.locator('p .voiceSpoken').first().isVisible(),dialogue!=='voice');
   assert.equal(await d.locator('p.voiceSpoken').count(),0);
   if(dialogue==='voice')assert.equal((await d.locator('p').innerText()).trim(),
     thaw?'You can barely feel the join in the bench. You rinse off the pine dust.':original?'The question comes out small. You try again.':'Before you can offer to sleep on the floor, Elena answers.');
   const box=await d.locator('footer button').first().boundingBox();
   await p.touchscreen.tap(box.x+4,box.y+5);
   assert(await d.evaluate(e=>e.voiceLine===take&&take.live));
  }else{
   assert(!await d.evaluate(e=>!!e.voiceLine));assert.equal(await d.locator('p .voiceSpoken').count(),0);
  }
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+(thaw?'thaw':'sleep')+avatar+dialogue+'.jpg'});
  if(heard)await p.waitForFunction(()=>!take.live&&take.time>=take.duration-.08);
  assert.deepEqual(errors,[]);console.log(avatar,dialogue,wide,speaker,heard?'spoken':'readable', 'ok');
 }catch(e){console.log(errors,avatar,dialogue,thaw,files.slice(-6),await p.evaluate(()=>[document.querySelector('#forestScene p')?.textContent,window.__game?.P?.stats?.lostForest]));throw e}
 finally{await p.close()}
}
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const a of [2,3,1,4,5,6])await test(b,a,a===2?'both':'voice',a%2===1);
  await test(b,3,'text',false);
  await test(b,6,'both',true,true);await test(b,1,'voice',false,true);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
