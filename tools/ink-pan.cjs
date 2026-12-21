const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=process.env.WEBKIT?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
  try{
    const page=await browser.newPage({viewport:{width:951,height:634},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    await page.route('https://**',r=>r.abort());
    await page.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
    await page.goto('http://127.0.0.1:8175/play.html');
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
    assert.equal(await page.locator(".ink-plane").count(),3);
    assert.equal(await page.locator(".ch-art filter").count(),0);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
