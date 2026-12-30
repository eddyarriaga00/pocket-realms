const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT.startsWith("/")?process.env.WEBKIT:undefined}):await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
  try{
    const page=await browser.newPage({viewport:{width:951,height:634},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    await page.route('https://**',r=>r.abort());
    await page.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
    await page.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
    await page.evaluate(async()=>{
      const {openIntro}=await import('./js/eclipse/intro.js');
      document.querySelector('#boot').style.display='none';
      document.querySelector('#start').style.display='none';
      openIntro(()=>{});
    });
    const frames=await page.evaluate(()=>new Promise(resolve=>{
      let last,start;
      const times=[];
      function tick(t){
        if(last)times.push(t-last);
        last=t;start??=t;
        if(t-start<5500)requestAnimationFrame(tick);
        else resolve(times);
      }
      requestAnimationFrame(tick);
    }));
    frames.sort((a,b)=>a-b);
    console.log({frames:frames.length,p95:frames[Math.floor(frames.length*.95)],over25ms:frames.filter(n=>n>25).length});
    await page.screenshot({path:'/tmp/ink-'+(process.env.TAG||'test')+'.jpg',scale:'css'});
    assert.equal(await page.locator('#chronicle h2').innerText(),'The silver mountains');
    const current=page.locator('.ch-art .ch-svg:not(.out) img');
    async function frame(name){
      await current.waitFor();
      assert.ok((await current.getAttribute('src')).endsWith('/'+name+'.webp'));
      assert.ok(await current.evaluate(img=>img.complete&&img.naturalWidth>0));
    }
    await frame('silver');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForSelector('#chronicle.read');
    for(const name of ['breach','crossing','oath','elias','home']){
      await page.tap('.ch-next');
      await frame(name);
    }
    await page.tap('.ch-back');
    await frame('elias');
    await require('./read-intro.cjs')(page);
    await page.waitForSelector('#chronicle',{state:'detached'});
    await page.evaluate(async()=>{
      const {openIntro}=await import('./js/eclipse/intro.js');
      openIntro(()=>{},{replay:true,avatar:5});
    });
    await frame('silver');
    await page.tap('.ch-next');
    await frame('breach');
    for(const name of ['crossing','oath','elias','home-5']){
      await page.tap('.ch-next');
      await frame(name);
    }
    assert.equal(await page.locator('.ch-next').innerText(),'Close');
    assert.equal(await page.locator(".ch-art filter").count(),0);
    // An uncached hero shot can be missing when a device goes offline.
    await page.tap('.ch-next');
    await page.waitForSelector('#chronicle',{state:'detached'});
    await page.route('**/chronicle/home-6.webp',r=>r.abort());
    await page.evaluate(async()=>{
      const {openIntro}=await import('./js/eclipse/intro.js');
      openIntro(()=>{},{replay:true,avatar:6});
    });
    for(let i=0;i<5;i++)await page.tap('.ch-next');
    const layers=page.locator('.ch-art .ch-svg:not(.out) .ink-plane');
    await layers.first().waitFor({state:'attached',timeout:4000});
    assert.equal(await layers.count(),3);
    await page.tap('.ch-back');
    await frame('elias');
    await require('./read-intro.cjs')(page);
    await page.waitForSelector('#chronicle',{state:'detached'});
    // The storm can also be read without a running world renderer.
    await page.evaluate(async()=>{
      const {openIntro}=await import('./js/eclipse/intro.js');
      openIntro(()=>{},{replay:true,canon:true});
    });
    await frame('incense');
    for(const name of ['ferry','wards','scar','fish','footsteps']){
      await page.tap('.ch-next');
      await frame(name);
    }
    await page.tap('.ch-back');
    await frame('fish');
    await require('./read-intro.cjs')(page);
    await page.waitForSelector('#chronicle',{state:'detached'});
    // A synchronous projection failure must replace the new frame, not
    // the outgoing one, even if the canvas was the last child.
    await page.evaluate(async()=>{
      const {openIntro}=await import('./js/eclipse/intro.js');
      openIntro(()=>{},{replay:true,canon:true,project:(_,art)=>({
        page(i){
          if(!i){art.classList.add('projecting');art.append(document.createElement('canvas'))}
          else{art.classList.remove('projecting');art.dispatchEvent(new Event('projectionfailed'))}
        },
        close(){}
      })});
    });
    await page.waitForSelector('.ch-art.projecting',{state:'attached'});
    await page.tap('.ch-next');
    await frame('ferry');
    await page.tap('.ch-next');
    await frame('wards');
    console.log('Chronicle photos, back, skip, replay, hero and offline recovery passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
