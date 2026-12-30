// Full renderer, actual campaign dialog and touch controls, isolated save.
const assert=require('node:assert/strict');
const {webkit}=require('playwright');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  const viewport=process.env.WIDE?{width:640,height:434}:{width:390,height:624};
  try{
    const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,serviceWorkers:'block',
      recordVideo:process.env.VIDEO?{dir:process.env.VIDEO,size:viewport}:undefined});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.stack));
    page.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    await page.route('https://**',r=>r.abort());
    await page.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html?canon');
    await page.tap('#start.ready #tapGo');await page.tap('#enter');
    await page.waitForSelector('#chronicle.in');await require('./read-intro.cjs')(page);
    await page.waitForSelector('#chronicle',{state:'detached'});
    await page.waitForTimeout(750);
    const ids=['pear','shaving','knot','wardStrand','seal'];
    await page.evaluate(async ids=>{
      const {forestScene}=await import('./js/eclipse/forest.js');
      const {practiceCut}=await import('./js/eclipse/precision.js');
      const {currentInsert}=await import('./js/eclipse/insert.js');
      window.scores=[];
      window.snapshot=()=>currentInsert()?.id;
      const f={step:-1,edition:1,age:12,seen:{},dawn:{lessons:{pear:4}},line:1};
      function next(){
        if(f.done)return;
        const id=ids[scores.length+1];
        if(!id){f.done=true;return}
        practiceCut(document.body,id,tries=>{scores.push(tries);next()},undefined,true);
      }
      forestScene(f,()=>{window.attempts=f.dawn.lessons.pear;next()},()=>{},
        {id:'pear',action:'Try the cut',lines:[[],['slash','The first winter','Try the pear.']]},1);
    },ids);
    await page.tap('#forestScene.live footer button');
    const start=Date.now();
    for(const id of ids){
      await page.waitForSelector('#storyInsert[open]');
      assert.equal(await page.evaluate(()=>snapshot()),id);
      assert.equal(await page.locator('#storyInsert :is(input,svg,img)').count(),0);
      await page.waitForFunction(()=>document.querySelector('#storyInsert button')?.textContent!=='Skip');
      assert.ok(await page.locator('#storyInsert button').evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight+1));
      await page.waitForTimeout(165);
      console.log(id,Date.now()-start);
      await page.tap('#storyInsert button');
    }
    assert.deepEqual(await page.evaluate(()=>[attempts,...scores]),[4,1,1,1,1]);
    assert.equal(await page.locator('#storyInsert,body.inInsert').count(),0);
    await page.waitForTimeout(400);
    assert.deepEqual(errors,[]);
    console.log('Returned to game',Date.now()-start);
    await page.close();
    if(page.video())console.log(await page.video().path());
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
