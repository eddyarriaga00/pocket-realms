const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(120000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  p.on('console',m=>{if(m.text().includes('Game frame failed')){errors.push(m.text());console.error(m.text())}});
  await p.route('https://**',r=>r.abort());
  await p.goto('http://127.0.0.1:8175/play.html?canon');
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
    try {await el.tap({timeout:6000});await wait(360);}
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
  const next=async(index=0)=>p.locator('#forestScene footer button').nth(index).tap({timeout:6000});
  const ride=async()=>{
    await p.tap('#bRide',{timeout:5000});
    await p.waitForFunction(()=>!__game.P.mount,null,{timeout:6000});
    await wait(260);
  };
  if(process.argv.includes('--years')){
    await p.evaluate(()=>Object.assign(__game.P.stats.lostForest,{
      step:13,age:12,seen:{safeRoad:true,shelter:'raise'},defeated:true
    }));
    for(const [x,z,label,age] of [[414.5,196.5,'Fit',13],[418.2,196.5,'Mend',14],
      [415,205.5,'Trace',15],[416.6,199.7,'Unfold',15]]){
      await spot(x,z);
      await tap(label);
      await p.evaluate(()=>window.renderShot());
      await next();await next();
      if(label==='Unfold')await next();
      assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.age),age);
    }
    await spot(414.5,196.5);
    await tap('Talk');
    assert.equal(await p.locator('#forestScene footer button').count(),3);
    await next(1);
    assert.match(await p.locator('#forestScene p').textContent(),/form away/);
    await next();await next();
    assert.deepEqual(await p.evaluate(()=>{
      const f=__game.P.stats.lostForest;
      return [f.family,f.age,f.step];
    }),['time',16,14]);
    assert.deepEqual(errors,[]);
    console.log('Foster choice passed');
    return;
  }
  await spot(443.4,212,5);
  await tap('Fill');await next();await next();
  await spot(444,205.6);
  await tap('Tend');await next();await next();
  await ride();
  assert.ok(await p.evaluate(()=>__game.P.riding));
  await spot(461.6,210.2);await ride();
  await tap('Track');await next();
  await ride();await spot(472.2,217.2);await ride();
  await tap('Survey');
  const shot=async name=>{
    if(process.env.LOGIC_ONLY)return;
    for(let i=0;i<4;i++)await p.evaluate(()=>window.renderShot());
    await p.screenshot({path:'/tmp/'+name+'.jpg'});
  };
  await shot('wreck');
  await next();await next();
  await ride();await spot(444.7,205.1);await ride();
  await tap('Groom');await next();
  await spot(440.5,202.6);await tap('Pack');
  await next(1);await next();await next();await next();await next();
  await p.locator('#precisionCut input').fill('36',{timeout:6000});
  await p.tap('#precisionCut button');await p.tap('#precisionCut button');
  await next();await next();
  assert.deepEqual(await p.evaluate(()=>[__game.P.stats.lostForest.age,__game.P.stats.lostForest.step]),[12,6]);
  // The crossing fight is tested separately. Start the return with Daniel.
  await spot(440.4,210.5,8);
  await tap('Steady');await next();
  await spot(440.5,208.5);await tap('Lead');await next();
  for(let i=0;i<5;i++)await next();
  await spot(415,205.5);await tap('Listen');await next();await next(1);
  await spot(418.2,196.5);await tap('Untie');await next();
  await spot(413.8,200.8);await tap('Build');await next(1);
  await shot('shelter');
  const f=await p.evaluate(()=>__game.P.stats.lostForest);
  assert.equal(f.age,12);
  assert.equal(f.step,9);
  assert.equal(f.seen.shelter,'raise');
  assert.equal(f.dawn.trust.Kasumi,1);
  assert.equal(f.dawn.trust.Lily,2);
  assert.equal(f.dawn.trust.Elena,1);
  assert.equal(f.dawn.trust.Amelia,1);
  await spot(414.5,196.5);await tap('Inside');
  assert.equal(await p.evaluate(()=>__game.room.chapter),'washHome');
  assert.deepEqual(errors,[]);
  console.log('Settlement passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
