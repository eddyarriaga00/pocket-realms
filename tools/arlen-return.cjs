// A character who already received the forest reward in 2.30.
const {webkit}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    const key='pocketrealms.save.v2';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
      v:3,wv:3,name:'Returning',x:2984,y:2942,hp:100,maxHp:100,food:87,warm:100,
      inv:{wood:7},lvl:3,floor:1,t:.31,day:4,
      stats:{arriving:true,lostForest:{campaign:true,done:true,step:9,age:15,rescue:'bridge',promise:'home'}}
    }));
  });
  await page.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nochild');
  const resume=async()=>{
    await page.tap('#start.ready #tapGo');
    await page.waitForFunction(()=>window.__game && JSON.parse(render_game_to_text()).started);
  };
  await resume();
  // The original save spawns near the register. Let the scheduled
  // greeting finish before attempting to open the journal on a slow frame.
  await page.waitForSelector('#talk.open');
  assert.deepEqual(await page.evaluate(()=>__game.talkQ()),['ilsa','offer','s1']);
  await page.tap('#cineSkip');
  await page.tap('#talkBtns [data-talk=bye]');
  await page.waitForSelector('#talk.open',{state:'detached'});
  await page.tap('#quest');await page.tap('[data-j=story]');await page.tap('[data-forest]');
  await page.waitForSelector('#forestScene[open]');
  for(let i=0;i<5;i++)await page.tap('#forestScene button');
  await page.waitForFunction(()=>__game.P.y===206.5*16);
  await page.reload();await resume();
  const f=await page.evaluate(()=>__game.P.stats.lostForest);
  assert.ok(f.returning&&!f.done);assert.equal(f.step,9);
  assert.equal(f.rescue,'bridge');assert.deepEqual(f.home,{x:2984,y:2942});
  assert.match(await page.innerText('#quest'),/washhouse/);
  assert.equal(await page.evaluate(()=>__game.P.inv.wood),7);
  await page.waitForTimeout(1200);
  await page.screenshot({path:'/tmp/forest-rejoin.png'});
  assert.deepEqual(errors,[]);
  console.log('2.30 character entered the Arlen years and resumed in the district.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
