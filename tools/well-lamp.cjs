// Exercise the real HUD button, voice route and interrupted checkpoint in
// disposable mobile saves. BASE must point at the local game server.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
async function check(browser,answer,wide){
  const page=await browser.newPage({viewport:wide?{width:640,height:450}:{width:435,height:640},
    hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[],voices=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{
    if(r.ok()&&r.url().includes('/voice/elias/'))voices.push(r.url().split('/').pop());
  });
  await page.route('https://**',r=>r.abort());
  await page.addInitScript(answer=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const lostForest={campaign:true,edition:1,age:18,step:19,mode:'standard',dawn:{intro:1,road:1},
      publicExam:true,seasons:true,seen:{board:'two',cart:'wait'},defeated:true,
      ...(answer==='why'?{line:1,interlude:true,dialogueStop:'watch'}:{}),
      ...(answer?{child:{done:true,said:{lamp:answer}}}:{})};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:416.2*16,y:205.9*16,
      hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.8,day:1,stats:{lostForest}}));
  },answer);
  async function start(){
    await page.tap('#start.ready #tapGo',{timeout:90000});
    await page.waitForSelector('body.playing');
  }
  const frame=label=>process.env.SHOTS&&page.screenshot({path:process.env.SHOTS+'/'+(answer||'late')+'-'+label+'.jpg'});
  await page.goto(base+'/play.html');
  await start();
  const button=page.locator('#bUse,#useMore button').filter({hasText:'Well lamp'});
  if(answer==='why'){
    await page.waitForSelector('#forestScene[open] p');
    assert.match(await page.locator('#forestScene p').innerText(),/Sen snaps/);
    await page.locator('#forestScene footer button').filter({hasText:'Carry'}).tap();
    await page.waitForSelector('#forestScene[open]',{state:'detached'});
  }
  await button.tap();
  if(answer){
    const line=page.locator('#subs .wellQuestion');
    assert.match(await line.innerText(),answer==='far'?/Nobody ever/:/monsters see/);
    await page.waitForTimeout(350);
    await frame('question');
    await page.waitForFunction(()=>document.querySelector('#subs .roadMemory')?.clip?.time>.25);
    assert.deepEqual(voices,[answer==='far'?'someone.mp3':'inside.mp3']);
    assert.match(await page.locator('#subs .roadMemory').innerText(),answer==='far'?/Someone did/:/They do/);
  }else{
    await page.waitForTimeout(650);
    assert.equal(await page.locator('#subs .roadMemory').count(),0);
    assert.deepEqual(voices,[]);
  }
  await frame('answer');
  const count=voices.length;
  await page.reload();
  await start();
  await page.waitForFunction(()=>__r3.scene.getObjectByName('Well flame')?.visible);
  const state=await page.evaluate(()=>__game.P.stats.lostForest);
  assert.equal(state.seen.wellLamp,true);
  assert.equal(state.seen.cart,'wait');
  if(answer==='why')assert.equal(state.seen.watch,'lamp');
  assert.equal(state.step,19);
  assert.equal(await button.count(),0);
  assert.equal(voices.length,count);
  assert.equal(await page.locator('#subs .roadMemory').count(),0);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(answer||'late start','passed');
}
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    await check(browser,'far',true);
    await check(browser,'why',false);
    await check(browser,null,false);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
