// Disclose the rescue to one keeper. Reopen the slot before dismissing their reply.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  p.setDefaultTimeout(14000);
  await p.addInitScript(()=>{
    if(localStorage.getItem('pocketrealms.save.v2'))return;
    localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:214.4*16,hp:118,maxHp:118,
      food:92,warm:99,name:'Ash',lvl:4,xp:1,day:6,t:.25,inv:{wood:7},stats:{festDay:new Date().toDateString(),
      lostForest:{campaign:true,edition:1,age:15,step:13,awakened:true,mode:'standard',done:false,away:true,rescue:'bridge',dawn:{road:1,trust:{}},seen:{safeRoad:true,shelter:'raise'}},
      wep:{cur:'blade',own:['blade','fist','bow','twin','charm']}}}));
  });
  const start=async()=>{
    await p.goto(base+'/play.html',{waitUntil:'domcontentloaded'});
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__r3?.camera&&window.__game&&!__game.paused,null,{timeout:60000});
    await p.waitForSelector('#boot',{state:'hidden',timeout:60000});
  };
  const click=t=>p.locator('#fireside button').filter({hasText:t}).first().tap();
  const chat=async id=>{
    await p.evaluate(id=>{
      const g=__game,n=g.npcs().find(q=>q.id===id);
      Object.assign(g.P,{x:n.x+4,y:n.y,iT:80});
      g.openTalk(n);
    },id);
    await p.tap('[data-talk=chat]');
    await p.waitForSelector('#fireside');
    await p.waitForSelector('#fireside');
  };
  const shot=async id=>{if(!process.env.SHOTS)return;await p.waitForTimeout(350);await p.screenshot({path:process.env.SHOTS+'/'+id+'.jpg'})};
  try{
    await start();await chat('bram');await click('The old crossing');await shot('stranger');
    await click('I cut the ropes');await shot('answering');
    // Only a completed reply tells Bram. First interrupt the player, then the listener.
    assert.equal(await p.innerText('#fireside strong'),'You');
    await start();await chat('bram');assert.doesNotMatch(await p.innerText('#fireside p'),/I remember you/);
    await click('The old crossing');await click('I cut the ropes');
    await p.waitForSelector('#fireside p:has-text("I’ll remember")');await shot('told');await p.setViewportSize({width:640,height:435});
    await start();await chat('bram');await shot('remembers');assert.match(await p.innerText('#fireside p'),/I remember you/);
    await click('Leave');await p.waitForFunction(()=>!__game.paused);
    await chat('ilsa');await shot('unaware');assert.doesNotMatch(await p.innerText('#fireside p'),/I remember you/);
    await click('The old crossing');await p.waitForSelector('#fireside button:has-text("I cut the ropes")');
    assert.deepEqual(errors,[]); console.log('Listener isolation passed');
  }catch(e){await shot('road-error');console.log(errors);throw e}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
