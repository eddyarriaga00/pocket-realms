// The day two voice in the stone, its last narration and the start of the hunt.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const {join}=require('node:path');

async function play(browser,skip){
  const p=await browser.newPage({viewport:skip?{width:640,height:435}:{width:435,height:640},
    isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://**',r=>r.abort());
  await p.addInitScript(skip=>{
    if(localStorage.getItem('pocketrealms.save.v2'))return;
    if(skip)localStorage.setItem('pocketrealms.dialogue','text');
    const child={beat:13,i:1,v:6,intro:1,cut7:1,said:{cricket:'Pip'}};
    const lostForest={child,campaign:true,edition:1,mode:'standard',age:7,step:0};
    localStorage.setItem('pocketrealms.save.v2',JSON.stringify({
      v:3,wv:3,name:'Aster',x:439.65*16,y:230.04*16,hp:88,maxHp:100,food:90,warm:100,
      inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}
    }));
  },skip);
  await p.goto(process.env.BASE+'/play.html');
  await p.tap('#start.ready #tapGo');
  await p.waitForFunction(()=>window.__r3?.heroReady());
  await p.evaluate(()=>{Object.assign(__game.P,{x:439.65*16,y:230.04*16,swim:false,jT:0,jz:0,pk:null})});
  await p.locator('#bUse',{hasText:'Inspect'}).tap();
  const hand=p.locator('#handWork');
  await hand.waitFor();
  if(skip)await p.tap('#handSkip');
  else{
    const r=await hand.boundingBox();
    await p.mouse.move(r.x+r.width/2,r.y+r.height/2);
    await p.mouse.down();
    await p.waitForFunction(()=>document.querySelector('#handWork').textContent.includes('Ring'));
    await p.mouse.up();
    await hand.tap();
    await p.waitForFunction(()=>document.querySelector('#handWork').textContent.includes('1/2'));
    await hand.tap();
  }
  const last=p.locator('#subs .line',{hasText:'The brass falls silent'});
  await last.waitFor({state:'attached'});
  const narrator=await last.elementHandle();
  if(!skip)await p.waitForFunction(row=>row.clip?.time>2,narrator);
  else await p.waitForTimeout(1100);
  await p.keyboard.press('Enter');
  await p.touchscreen.tap(218,320);
  await p.touchscreen.tap(218,320);
  if(skip){
    await p.reload();
    await p.tap('#start.ready #tapGo');
    await last.waitFor({state:'attached'});
    assert.equal(await p.locator('#subs .line',{hasText:'Breathing, inside'}).count(),0);
  }
  assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.child.beat),13);
  assert.equal(await hand.isVisible(),false);
  assert.equal(await p.locator('#subs .chaseCall').count(),0);
  if(process.env.SHOTS)await p.screenshot({path:join(process.env.SHOTS,skip?'wide.jpg':'portrait.jpg')});
  const warning=p.locator('#subs .chaseCall',{hasText:'Hunter’s back'});
  await warning.waitFor({state:'attached'});
  if(!skip){
    assert.ok(await narrator.evaluate(row=>row.clip.time>6&&!row.clip.held()));
    await p.waitForFunction(()=>document.querySelector('#subs .chaseCall')?.clip?.time>.2);
  }
  assert.deepEqual(await p.evaluate(()=>{
    const c=__game.P.stats.lostForest.child;
    return [c.beat,c.said.cricket,!!document.querySelector('#handWork'),c.dialogue?.part==='stoneQuiet'];
  }),[14,'Pip',false,false]);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log('Milestone to chase passed',skip?'skipped action, text':'two rings, voiced');
}
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{await play(browser,false);await play(browser,true)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
