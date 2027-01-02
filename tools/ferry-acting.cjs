// BASE=http://127.0.0.1:8203 node tools/ferry-acting.cjs
// Resume the first visit to the ferry, then answer through the actual buttons.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {join}=require('node:path');

async function pose(page,t){
  await page.waitForFunction(t=>document.querySelector('#forestScene')?.visibleTime>=t,t);
  return page.evaluate(()=>{
    const {T,camera,chars}=__r3;
    const keeper=[...chars].find(([a])=>a.name==='Elias')[1].ch;
    const world=part=>keeper.bones['DEF-'+part].getWorldPosition(new T.Vector3());
    const scene=document.querySelector('#forestScene');
    return {hand:world('handR').toArray(),head:world('head').project(camera).toArray(),
      subtitle:scene.querySelector('p').textContent,voice:scene.voiceLine?.actionTime,
      shot:scene.coverage,listen:__game.G3.child.shoreListen};
  });
}
async function test(browser,beat,i,width,pick){
  const page=await browser.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[],save=tag=>process.env.SHOTS && page.screenshot({path:join(process.env.SHOTS,width+'-'+tag+'.jpg')});
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',r=>r.abort());
  await page.addInitScript(({beat,i,pick})=>{
    if(localStorage.getItem('pocketrealms.save.v2'))return;
    const child={beat,i,v:6,intro:1,horse:1,cut7:1,said:{cricket:'Pip',mare:'mine'},dialogue:{beat,part:'shore',line:0}};
    const lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',child};
    if(pick)localStorage.setItem('pocketrealms.dialogue','text');
    localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:444*16,y:205.6*16,
      hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
  },{beat,i,pick});
  await page.goto(process.env.BASE+'/play.html');
  await page.tap('#start.ready #tapGo');
  const sip=await pose(page,1.7);
  assert.ok(sip.shot.taste>0);
  await save('sip');
  const point=await pose(page,8);
  await save('beams');
  assert.match(point.subtitle,/burned beams/);
  if(pick)assert.equal(point.voice,undefined);
  else assert.ok(point.voice>=8);
  assert.ok(point.head.slice(0,2).every(n=>Math.abs(n)<.85));
  assert.ok(point.hand[1]>sip.hand[1]+.06 && point.hand[0]>sip.hand[0]+.07);
  const options=page.locator('#forestScene footer button');
  if(!pick){
    // Suspend during the point, return in the other orientation. Start at
    // the top of the line with the arm lowered and the question unanswered.
    await page.setViewportSize({width:435,height:640});
    await page.reload();
    await page.tap('#start.ready #tapGo');
    const reset=await pose(page,1.5);
    assert.equal(reset.shot.beams,0);
    assert.ok(reset.hand[1]<point.hand[1]-.06);
    await page.setViewportSize({width,height:1075-width});
    await page.waitForFunction(()=>document.querySelector('#forestScene')?.shoreWide);
    assert.equal(await options.count(),2);
    assert.ok(await options.first().isDisabled());
  }
  await page.waitForSelector('#forestScene footer button:enabled');
  assert.equal(await page.locator('#forestScene').evaluate(d=>d.coverage.beams),0,'a quick answer must not cut off the point');
  await options.nth(pick).tap();
  await page.waitForFunction(()=>document.querySelector('#forestScene')?.shoreAct==='boat'||document.querySelector('#forestScene')?.shoreAct==='ears');
  const reply=await pose(page,7.7);
  await save('reply');
  if(pick)assert.ok(reply.listen);
  else{
    assert.match(reply.subtitle,/tar/);
    assert.ok(reply.hand[1]>sip.hand[1]+.11);
  }
  await options.first().tap();
  await page.waitForFunction(i=>__game.P.stats.lostForest.child.i===i+1,i);
  assert.deepEqual(await page.evaluate(()=>[__game.P.stats.lostForest.child.said.shore,!!__game.G3.child.shoreListen]),[pick?'ears':'boat',false]);
  assert.deepEqual(errors,[]);
  console.log('Ferry',width,pick?'chain, captions only':'beams and tar, voiced','passed');
  await page.close();
}
(async()=>{
  const {CHILD}=await import(pathToFileURL(join(__dirname,'../js/eclipse/childhood.js')));
  const beat=CHILD.findIndex(b=>b.ride);
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    await test(browser,beat,CHILD[beat].shore.at,640,0);
    await test(browser,beat,CHILD[beat].shore.at,435,1);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
