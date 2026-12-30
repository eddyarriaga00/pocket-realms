const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(120000);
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
  await require('./read-intro.cjs')(p);
  await p.waitForSelector('#chronicle',{state:'detached'});
  await p.tap('#bUse');
  for(const key of ['bank','knot']){
    console.log(key);
    await p.waitForSelector('#forestScene.live[data-shot='+key+']');
    await p.evaluate(()=>{window.renderShot()});
    await p.evaluate(()=>{window.renderShot()});
    assert.equal(await p.locator('#forestScene > img').getAttribute('src'),null);
    await p.screenshot({path:'/tmp/story-'+key+'.jpg'});
    await p.tap('#forestScene footer button');
  }
  assert.deepEqual(errors,[]);
  console.log('Both opening shots rendered');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
