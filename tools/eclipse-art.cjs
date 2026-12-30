const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT?.startsWith('/')?process.env.WEBKIT:undefined});
  try{
    const p=await b.newPage({viewport:{width:440,height:956},deviceScaleFactor:3,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[],requests=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(r.url().includes('/icons/eclipse/'))requests.push(r.url());});
    p.setDefaultTimeout(10000);
    // The long traversal checks branches and artwork. Test the actual clock separately.
   await p.route('**/js/line-time.js',r=>r.fulfill({contentType:'text/javascript',body:'export const lineSeconds=()=>0'}));
   await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/forest.html');
    const ready=()=>p.waitForSelector('canvas[data-picture]');
    await ready();
    assert.equal(requests.length,1);
    const seen=new Set();
    for(let i=0;i<300;i++){
      await ready();
      const name=await p.locator('canvas').getAttribute('data-picture');
      assert.notEqual(name,'fallback','Illustration did not load');
      if(!seen.has(name))await p.waitForTimeout(310);
      if(!seen.has(name))await p.screenshot({path:'/tmp/eclipse-art-'+name+'.png',scale:'css'});
      seen.add(name);
      if(await p.evaluate(()=>document.querySelector('main').dataset.page==='end'))break;
      await p.evaluate(()=>document.querySelector('#actions button').click());
    }
    // The other rescue choice spends the pack instead of the bridge.
    assert.ok(seen.has('broken'));
    await p.evaluate(async()=>{
      const {gallery,sceneArt}=await import('./js/eclipse/gallery.js');
      gallery(document.querySelector('canvas'))(sceneArt(7,7,{rescue:'straps'}),'home');
    });
    await p.waitForSelector('canvas[data-picture="roots"]');
    seen.add('roots');
    assert.equal(seen.size,46);
    console.log('Unique illustrations',seen.size);
    await p.route('**/icons/eclipse/cover.webp*',r=>r.abort());
    await p.reload();await ready();
    assert.equal(await p.locator('canvas').getAttribute('data-picture'),'fallback');
    assert.deepEqual(errors,[]);
    console.log('Offline cover fallback passed');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
