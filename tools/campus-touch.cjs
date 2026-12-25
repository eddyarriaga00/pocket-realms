const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(120000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  p.on('console',m=>{if(m.text().includes('Game frame failed')){errors.push(m.text());console.error(m.text())}});
  await p.route('https://**',r=>r.abort());
  await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html?canon');
  await p.tap('#start.ready #tapGo');
  await p.tap('#enter');
  await p.waitForSelector('#chronicle.in');
  // Limit redraws on software GPUs. Exercise the real renderer for every new camera setup.
  await p.evaluate(()=>{
    const render=__r3.render;
    window.renderShot=render;
    __r3.render=()=>{};
  });
  await p.tap('.ch-skip');
  await p.waitForSelector('#chronicle',{state:'detached'});
  // Place the player at each station. Exercise real prompts and touch handlers.
  const wait=ms=>p.waitForTimeout(ms);
  const tap=async text=>{
    const el=p.locator('#bUse,#useMore button').filter({hasText:text}).first();
    try {await el.tap({timeout:30000});await wait(360);}
    catch(e){console.error(await p.locator('#quest,#bUse,#useMore').allTextContents());throw e}
    console.log(text);
  };
  const spot=async(x,z,step)=>{
    await p.evaluate(([x,z,step])=>{
      const P=__game.P,f=P.stats.lostForest;
      if(step)Object.assign(f,{step,age:12,cuts:3,keepsake:'thread',seen:f.seen||{}});
      Object.assign(P,{x:x*16,y:z*16,vx:0,vy:0});
    },[x,z,step]);
    await wait(550);
  };
  const next=async(index=0)=>p.locator('#forestScene footer button').nth(index).tap({timeout:30000});
    await p.evaluate(()=>Object.assign(__game.P.stats.lostForest,{
      step:20,age:18,seasons:true,publicExam:true,score:99,awakened:true,defeated:true,
      seen:{award:true,walk:true,lastMeal:'draw',promiseHome:'letters',debate:'fear',place:true,safeRoad:true}
    }));
    const local=async(x,z)=>{
      const room=await p.evaluate(()=>{const r=__game.room.view();return [r.x,r.y]});
      await spot(room[0]+x,room[1]+z);
    };
    await spot(416.5,193);await tap('Enter');
    await p.evaluate(()=>window.renderShot());
    await p.waitForSelector('#forestScene footer button');
    if(process.env.SHOTS){
      await p.evaluate(()=>{
        document.getElementById('forestScene').pageStart=performance.now()-2200;
        window.renderShot();
      });
      await p.screenshot({path:'/tmp/college-goodbye.jpg'});
    }
    for(let i=0;i<4;i++)await next();
    await p.locator('#precisionCut input').fill('48',{timeout:30000});
    await p.tap('#precisionCut button');
    assert.equal(await p.locator('#precisionCut button').innerText().then(text=>text.toLowerCase()),'step inside');
    await p.tap('#precisionCut button');
    await wait(700);
    const checkJournal=async pattern=>{
      await p.evaluate(()=>document.querySelector('#quest').click());
      const card=await p.locator('#journal .jnow').first().textContent({timeout:4000});
      assert.match(card,pattern);
      assert.doesNotMatch(card,/Choose Inside|north doors/);
      await p.tap('#jClose');
    };
    assert.equal(await p.evaluate(()=>__game.room.chapter),'starHall');
    await checkJournal(/First roll/i);
  if(!process.env.FIELD_RETURN)for(const [key,x,z,steps] of [
    ['wardLab',1.47,5.91,[0,0,1,1,2,2,3,3]],
    ['inkRoom',12.53,5.91,[0,0,0]],
    ['nightRoom',4.54,8.8,[2,1,2,2,1]]
  ]){
    await local(x,z);await tap('Enter');
    assert.equal(await p.evaluate(()=>__game.room.chapter),key);
    await checkJournal(/centre table/);
    await p.evaluate(()=>window.renderShot());
    await p.evaluate(()=>document.getElementById("mini").click());
    await p.locator("#survey").getByRole("button",{name:"Bench"}).tap();
    await p.locator("#survey").getByRole("button",{name:"Resume"}).tap();
    const pos=await p.evaluate(()=>__game.room.view().L.house.people[0].z);
    await local(4.86,pos);await tap('Talk');
    await p.evaluate(()=>window.renderShot());
    const answer=key==='nightRoom'?'listen':'help';
    await next(answer==='listen'?1:0);
    const stored=async(id,value)=>p.evaluate(([id,value])=>Object.values(localStorage).some(data=>{
      try{return JSON.parse(data)?.stats?.lostForest?.hall?.[id]===value}catch{return false}
    }),[id,value]);
    assert.ok(await stored('meet_'+key,answer),'Classmate choice missing while reading the reply');
    assert.equal(await stored(key,true),false);
    if(key==='wardLab'&&process.argv.includes('--reload-peer')){
      await p.reload({waitUntil:'domcontentloaded'});
      await p.tap('#start.ready #tapGo');
      await p.waitForFunction(()=>document.querySelector('#boot.out')&&window.__game?.P.stats.lostForest?.hall&&!!window.__r3);
      await p.evaluate(()=>{window.renderShot=__r3.render;__r3.render=()=>{}});
      assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.hall.meet_wardLab),answer);
      console.log('Restored classmate choice',await p.evaluate(()=>__game.room.chapter));
      await spot(416.5,193);await tap('Inside');
      await local(x,z);await tap('Enter');
      await local(4.86,await p.evaluate(()=>__game.room.view().L.house.people[0].z));
      await tap('Talk');
      await p.waitForSelector("#forestScene footer button",{timeout:6000});
      assert.equal(await p.locator('#forestScene footer button').count(),1);
      assert.match(await p.innerText('#forestScene'),/little slack/);
    }
    await next();
    await local(7,6.1);await tap('Practice');
    await next();
    if(key==="nightRoom"){await next(0);await wait(2300)}
    if(process.env.SHOTS)await p.screenshot({path:'/tmp/'+key+'.jpg'});
    for(const i of steps)await next(i);
    assert.equal(await p.locator('#forestScene .solved').count(),1);
    await next();
    if(key==='wardLab'){
      await p.locator('#precisionCut input').fill('63');
      await p.tap('#precisionCut button');
      await p.tap('#precisionCut button');
    }
    assert.ok(await stored(key,true),'Practical missing on its result page');
    await next();
    const h=await p.evaluate(()=>__game.P.stats.lostForest.hall);
    assert.equal(h['meet_'+key],answer);assert.equal(h[key],true);
    await local(7,9.28);await tap('Leave');
    assert.equal(await p.evaluate(()=>__game.room.chapter),'starHall');
  }
  if(process.env.FIELD_RETURN){
    await local(7,9.28);await tap('Leave');
    for(const [flag,expected] of [['soundPost',/well/i],['wellTest',/Chalk lane/i],['echo',/Report/i],['archive',/Ilsa/i]]){
      await p.evaluate(flag=>{
        const f=__game.P.stats.lostForest;
        Object.assign(f.hall,{register:'child',notes:true,aligned:true,oath:'people'});
        f.seen[flag]=flag==='archive'?'paper':flag==='wellTest'?'shade':true;
      },flag);
      await spot(416.5,193);
      await tap('Inside');
      assert.match(await p.innerText('#quest'),expected);
      await checkJournal(expected);
      await local(7,9.28);await tap('Leave');
    }
    assert.deepEqual(errors,[]);
    console.log('All four field returns passed');
    return;
  }
  await local(2.4,2.24);await tap('Read');
  assert.match(await p.locator('#forestScene article p').innerText(),/six little bowls/i);
  assert.deepEqual(errors,[]);
  console.log('All wings, classmates, practicals and return to Sen passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
