const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(45000);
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
  const open=async(x,z,title,step=13)=>{
    await p.evaluate(([x,z,step])=>{
      const P=__game.P,f=P.stats.lostForest;
      Object.assign(f,{step,age:step===20?18:step===15?16:12,seasons:step>=15,cuts:3,defeated:true,
        publicExam:step===20,score:99,seen:{shelter:'raise',safeRoad:true,shaving:true,railHome:true,award:step===20}});
      Object.assign(P,{x:x*16,y:z*16,vx:0,vy:0});
    },[x,z,step]);
    await wait(800);
    await tap('Visit');
    await p.locator('#betweenBells div button').filter({hasText:title}).tap({timeout:4000});
  };
  const choose=async(...order)=>{
    for(const i of order)await p.locator('#betweenBells > div > button').nth(i).tap({timeout:4000});
  };
  const leave=async()=>{
    assert.ok(await p.locator('#betweenBells').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
    await p.getByRole('button',{name:'Back to the road'}).tap({timeout:4000});
    assert.equal(await p.evaluate(()=>__game.paused),false);
  };
  await open(444.7,205.1,'burr',5);await choose(1,2,0);await leave();
  await open(440.5,201.9,'tea tin',5);await choose(1,2,0);await leave();
  await open(414.5,196.5,'green leaves');
  await p.locator('[aria-label="Flowering stem"]').first().tap();
  for(const b of await p.locator('[aria-label="Paired leaves"]').all())await b.tap();
  await choose(1,0,2);await leave();
  await open(418.2,196.5,'axe');await choose(0,2,1);await leave();
  await open(415,205.5,'Outside');
  await p.screenshot({path:'/tmp/watch.jpg'});
  for(let i=0;i<5;i++){
    const label=(await p.locator('#betweenBells strong').innerText()).split('·').at(-1).trim();
    await p.locator('#betweenBells > div button').filter({hasText:label}).tap({timeout:3000});
  }
  await leave();
  await p.setViewportSize({width:951,height:669});
  await open(418.2,196.5,'race',15);await choose(1,0,2);await leave();
  await open(418.2,196.5,'Eclipse practice',15);await choose(0);
  await p.locator('#precisionCut input').fill('36');
  await p.tap('#precisionCut button');await p.tap('#precisionCut button');await leave();
  await open(414.5,196.5,'Two cups',20);await choose(2);await leave();
  const log=await p.evaluate(()=>__game.P.stats.lostForest.dawn.visits);
  assert.equal(Object.keys(log).length,8);
  assert.equal(log.tea.choice,2);
  assert.equal(log.broth.errors,1);
  assert.deepEqual(errors,[]);
  console.log(log);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
