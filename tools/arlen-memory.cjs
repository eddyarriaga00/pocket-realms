// Isolated Duo-sized slots. Interrupt both the promise and its payoff before closing the panel.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 for(const name of ['Daniel','Amelia']){
  if(process.argv[2]&&process.argv[2]!==name)continue;
  const school=name==='Amelia';
  const p=await browser.newPage({viewport:school?{width:640,height:435}:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];
  p.setDefaultTimeout(17000);
  p.on('pageerror',e=>errors.push(e.stack));
  p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  if(school)await p.addInitScript(()=>{
    const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
    const lostForest={campaign:true,edition:1,mode:'standard',age:16,beganAt:16,step:15,cuts:3,
      dawn:{intro:1,road:1,trust:{Amelia:'2'},bonds:{Leo:{path:'lead'},Lily:{path:'flag'},Elena:{path:'pocket'}}},awakened:true,defeated:true,family:'elias',
      seasons:true,seen:{shelter:'raise',cuffs:'green',handle:'pair',shadowMark:'chalk',place:true,bench:'ask',shaving:true,thaw:true,homework:'six'}};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:415*16,y:205.5*16,hp:90,maxHp:100,
      food:70,warm:80,inv:{wood:7},lvl:6,floor:1,t:.31,day:1,stats:{lostForest}}));
  });
  const read=()=>p.evaluate(()=>__game.P.stats.lostForest);
  const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest);
  const start=async fresh=>{
    await p.tap('#start.ready #tapGo');
    if(fresh){await p.selectOption('#storyStart','age13');await p.tap('#enter')}
    await p.waitForFunction(()=>window.__r3?.camera&&window.__game&&!__game.paused,null,{timeout:60000});
    await p.waitForSelector('#boot',{state:'hidden'});
  };
  const go=async pos=>{
    await p.evaluate(([x,z])=>{__game.P.x=x*16;__game.P.y=z*16},pos);
    await p.waitForTimeout(450);
  };
  const use=text=>p.locator('#bUse,#useMore button').filter({hasText:text}).first().tap();
  const tap=text=>p.locator('#betweenBells button').filter({hasText:text}).first().tap();
  const shot=async id=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'-'+id+'.jpg'})};
  const check=async id=>{
    await p.waitForTimeout(280);await shot(id);
    assert.ok(await p.locator('#betweenBells').evaluate(d=>d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1),id+' overflows');
  };
  const post=[418.2,196.5],well=[415,205.5],title=school?/long measure/i:/little grip/i;
  try{
    await p.goto(base+'/play.html',{waitUntil:'domcontentloaded'});await start(!school);
    await go(school?well:post);
    if(!school){
      await use('Mend');
      await p.locator('#forestScene footer button').first().tap();
      await p.locator('#forestScene footer button').filter({hasText:/Carve/}).tap();
      await p.waitForFunction(()=>__game.P.stats.lostForest.age===14);
      await p.locator('#forestScene footer button').filter({hasText:/Next summer/i}).tap();
    }
    const before=await read(),trust=Number(before.dawn.trust?.[name]||0);
    assert.equal(before.seen.handle,school?true:'pair');
    if(school){assert.equal(before.seen.shadowMark,true);assert.equal(before.family,undefined);assert.equal(before.seen.homework,'six')}
    await use('Visit');await check('menu');await tap(title);await check('offer');
    assert.match(await p.innerText('#betweenBells p'),school?/new survey/:/grip for Leo/);
    await tap(school?/Race you/:/try the rasp/);
    const path=school?'race':'teach';
    assert.deepEqual((await stored()).dawn.bonds[name],{path});
    await p.reload({waitUntil:'domcontentloaded'});await start();
    await go([416.5,201.5]);await go(school?post:well);
    await use('Visit');await check('return');
    if(school){
      assert.equal(await p.locator('#betweenBells div button').count(),8);
      await p.setViewportSize({width:435,height:640});await check('full-portrait');
      await p.setViewportSize({width:640,height:435});await check('full-landscape');
    }
    await tap(title);
    await tap(school?/Compare/:/Set the pail/);await check('reply');
    const done=await stored();
    assert.equal(done.dawn.trust[name],trust+1);assert.deepEqual(done.dawn.bonds[name],{path,done:true});
    await p.reload({waitUntil:'domcontentloaded'});await start();
    const after=await read();
    assert.deepEqual(after.dawn.bonds,done.dawn.bonds);
    assert.equal(after.dawn.trust[name],trust+1);assert.equal(after.step,before.step);
    if(school){
      await go(post);await use('Visit');
      assert.doesNotMatch(await p.innerText('#betweenBells'),title);
      await tap(/race to the far bank/i);await check('rematch');
      assert.match(await p.innerText('#betweenBells strong'),/Six posts/);
      for(const n of ['20','16','12'])await tap(n);
      assert.equal((await stored()).dawn.visits.class.errors,0);
      assert.equal(await p.evaluate(()=>__game.P.inv.wood),7);
    }else{
      await p.tap('#bPhone');await p.tap('[data-p=journal]');
      await p.waitForSelector('#journal #jBody .jentry');
      await p.locator('#jBody summary').filter({hasText:/My notebook/i}).tap();
      assert.match(await p.innerText('#jBody'),/own rasp/);
    }
    assert.deepEqual(errors,[]);console.log(name,path,'passed',trust,'to',trust+1);
  }catch(e){
    console.error(name,e.message,errors,await p.evaluate(()=>['#quest','#bUse','#useMore','#betweenBells','#forestScene'].map(s=>document.querySelector(s)?.innerText?.slice(0,300))));
    await shot('failure');process.exitCode=1;
  }finally{await p.close()}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
