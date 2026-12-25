const watchInsert=require('./insert-helper.cjs');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.setDefaultTimeout(4500);
    await p.route('https://**',r=>r.abort());
    await p.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
    await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
    await p.evaluate(async()=>{
      const {GAMES}=await import('./js/eclipse/childhood.js');
      document.querySelector('#boot').style.display='none';
      document.querySelector('#start').style.display='none';
      document.body.classList.add('r3d');
      window.lesson=(name,gentle=false)=>GAMES[name]({sfx:()=>{},gentle},()=>window.finished++);
      window.finished=0;
    });
    let count=0;
    for(const [width,height] of [[435,640],[382,580],[594,368],[320,568],[951,585]]){
      await p.setViewportSize({width,height});
      for(const key of ['anatomy','measure','mark','flint']){
        await p.evaluate(key=>lesson(key),key);
        await watchInsert(p,0,{anatomy:/knot/,measure:/dark/,mark:/Seven/,flint:/flame/}[key]);
        assert.equal(await p.evaluate(()=>finished),++count);
      }
      console.log('Splint, span and outdoor fallbacks passed',width,height);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
