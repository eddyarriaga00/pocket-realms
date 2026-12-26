// Run the actual effects queue in isolation so reload can land mid-batch.
// Only fast-forward the 12s warmup timer. Keep network and decoding real.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const viewport of [{width:435,height:640},{width:640,height:435}]){
   const page=await browser.newPage({viewport,hasTouch:true,isMobile:true,serviceWorkers:'block'});
   const errors=[],responses=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{
    if(/\/sounds\//.test(r.url()))responses.push([r.url().split('/').pop(),r.status()]);
   });
   await page.route('https://**',r=>r.abort());
   await page.route('**/effect-reload.html',r=>r.fulfill({contentType:'text/html',body:`
    <meta name="viewport" content="width=device-width">
    <button>Begin</button>
    <script type="module">
     import * as audio from '/js/audio.js';
     document.querySelector('button').onclick=()=>{
      const set=window.setTimeout;
      window.setTimeout=(cb,t,...args)=>t===12000?((window.warm=cb),0):set(cb,t,...args);
      try{audio.unlock()}finally{window.setTimeout=set}
      audio.setVolume('music',0);
      audio.music('day');
      window.strike=()=>{audio.sfx('swing');audio.sfx('hit');window.warm()};
     };
    </script>`}));
   await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/effect-reload.html');
   for(const delay of [32,59,91,125,158,194,221,252,306,35,90,0]){
    await page.tap('button');
    await page.waitForTimeout(240);
    responses.length=0;
    await page.evaluate(()=>strike());
    if(delay){
     await page.waitForTimeout(delay);
     await page.reload();
    }else{
     // Let one full queue finish. Losing the deferred variants isn't a fix.
     await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.endsWith('/step9.mp3')),null,{timeout:6000});
     await page.waitForTimeout(150);
     for(const [key,count] of [['draw',3],['step',10],['hit',3],['swing',3]]){
      for(let n=0;n<count;n++){
       const name=key+n+'.mp3';
       assert.deepEqual(responses.filter(([file])=>file===name),[[name,200]]);
      }
     }
    }
   }
   assert.deepEqual(errors,[]);
   console.log(viewport,'11 reloads and a complete effects bank passed');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
