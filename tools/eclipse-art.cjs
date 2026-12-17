const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const p=await b.newPage({viewport:{width:440,height:956},deviceScaleFactor:3,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[],requests=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.url().includes('/icons/eclipse/'))requests.push(r.url());});
    p.setDefaultTimeout(10000);
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/forest.html');
    const ready=()=>p.waitForSelector('canvas[data-picture]');
    await ready();
    assert.equal(requests.length,1);
    const seen=new Set();
    for(let i=0;i<220;i++){
      await ready();
      const name=await p.locator('canvas').getAttribute('data-picture');
      assert.notEqual(name,'fallback','Illustration did not load');
      if(!seen.has(name))await p.waitForTimeout(310);
      if(!seen.has(name))await p.screenshot({path:'/tmp/eclipse-art-'+name+'.png',scale:'css'});
      seen.add(name);
      if(await p.evaluate(()=>document.querySelector('main').dataset.page==='end'))break;
      await p.evaluate(()=>document.querySelector('#actions button').click());
    }
    assert.equal(seen.size,37);
    console.log('Unique illustrations',seen.size);
    await p.route('**/icons/eclipse/cover.webp*',r=>r.abort());
    await p.reload();await ready();
    assert.equal(await p.locator('canvas').getAttribute('data-picture'),'fallback');
    assert.deepEqual(errors,[]);
    console.log('Offline cover fallback passed');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
