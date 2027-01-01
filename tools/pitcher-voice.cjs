// Resume with the pitcher already in both hands. Only the question is on the take.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const question='“When Dad can walk again, do you have to go back to the forest?”';
const action=' You tell Leo you don’t know. He takes the heavy side of the pitcher.';
async function test(browser,mode,dialogue,wide){
  const viewport=wide?{width:640,height:435}:{width:435,height:640};
  const p=await browser.newPage({viewport,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
  const files=[];
  p.on('response',r=>{if(r.url().includes('/sounds/voice/'))files.push(r.url().split('/').pop())});
  await p.route('https://**',r=>r.abort());
  await p.addInitScript(({mode,dialogue})=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    localStorage.setItem('pocketrealms.dialogue',dialogue);
    const lostForest={campaign:true,edition:1,age:12,mode,dawn:{intro:1,road:1,trust:{}},
      keepsake:'thread',awakened:true,step:12,line:1,rescue:'bridge',defeated:true,
      seen:{railHome:true,rest:'shoulder',safeRoad:true,boundary:'promise',shelter:'drip',linen:'bridge'}};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:415*16,y:205.5*16,hp:100,maxHp:100,
      food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
  },{mode,dialogue});
  await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
  await p.tap('#start.ready #tapGo');
  const panel=p.locator('#forestScene[open]');
  await panel.waitFor();
  assert.equal(await panel.locator('h2').textContent(),'Leo');
  assert.equal(await panel.locator('p').textContent(),question+action);
  if(dialogue==='text'){
    assert.equal(await panel.evaluate(d=>!!d.voiceLine),false);
    assert.equal(await panel.locator('.voiceSpoken').count(),0);
  }else{
    await p.waitForFunction(()=>{
      const c=document.querySelector('#forestScene')?.voiceLine;
      if(!c?.live||c.time<.2||!c.motion()?.level)return false;
      window.take=c;return true;
    },null,{timeout:12000});
    assert(files.includes('meadow-225.mp3'));
    assert.equal(await panel.locator('p .voiceSpoken').textContent(),question);
    assert.equal(await panel.locator('p').evaluate(el=>el.lastChild.textContent),action);
    assert.equal(await panel.locator('p').evaluate(el=>getComputedStyle(el.firstChild).display==='none'),dialogue==='voice');
    assert.equal(await panel.locator('p').evaluate(el=>getComputedStyle(el).color==='rgba(0, 0, 0, 0)'),false);
    const b=await panel.locator('footer button').boundingBox();
    await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
    assert(await panel.evaluate(d=>d.voiceLine===take&&take.live),'continued during the question');
  }
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+mode+'-'+dialogue+'.jpg'});
  if(dialogue!=='text'){
    await p.waitForFunction(()=>!take.live);
    assert(await p.evaluate(()=>take.time>=take.duration-.05&&take.duration>0));
  }
  await panel.locator('footer button').tap();
  await p.waitForFunction(()=>__r3.scene.getObjectByName('Water for the infirmary')?.visible);
  assert.deepEqual(await p.evaluate(()=>[__game.P.stats.lostForest.seen.linen,__game.P.inv.wood]),['bridge',7]);
  assert.deepEqual(errors,[]);
  console.log(mode,dialogue,viewport.width,'ok');
  await p.close();
}
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const mode of ['standard','hardcore'])for(const dialogue of ['both','voice','text'])
      await test(browser,mode,dialogue,(mode==='standard')===(dialogue==='voice'));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
