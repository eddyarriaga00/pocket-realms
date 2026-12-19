// A fresh character can drop supplies on the forest floor and reclaim
// them without accidentally starting the first quest or replacing a reward.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[],kits=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.url().includes('-loot.glb'))kits.push(r.url())});
    if(process.env.FALLBACK)await p.route('**/trail-loot.glb',r=>r.abort());
    p.setDefaultTimeout(15000);
    await p.goto((process.argv[2]||'http://127.0.0.1:8183')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('Wayside hare')?.visible);
    const state=()=>p.evaluate(()=>[__game.P.inv.berry,__game.P.stats.lostForest.step,__game.G3.deposits().length]);
    const before=await state();
    assert.deepEqual(kits,[]);
    await p.tap('#bPhone');
    await p.tap('[data-tab=items]');
    await p.tap('[data-item=berry]');
    await p.tap('[data-placeitem=berry]');
    const fallback=!!process.env.FALLBACK;
    await p.waitForFunction(offline=>{
      const m=__r3.scene.getObjectByName('Ground items').getObjectByName('berry');
      return m?.count===1&&(offline||m.geometry.name==='trail-berry');
    },fallback);
    await p.waitForTimeout(750);
    assert.deepEqual(await state(),[before[0]-1,before[1],1]);
    await p.screenshot({path:'/tmp/forest-supplies'+(fallback?'-offline':'')+'.png'});
    assert.equal(kits.length,1);
    assert.ok(kits[0].endsWith('trail-loot.glb'));
    await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Pick up'));
    await p.tap('#bUse');
    await p.waitForFunction(()=>!__game.G3.deposits().length);
    assert.deepEqual(await state(),before);
    assert.deepEqual(errors,[]);
    console.log('Forest drop and recovery passed',fallback?'offline':'painted');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
