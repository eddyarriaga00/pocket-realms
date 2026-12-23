// Exercise the real save lifecycle in an isolated mobile browser.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:435,height:640},serviceWorkers:'block'});
  p.setDefaultTimeout(160000);
  await p.route('https://**',r=>r.abort());
  p.on('pageerror',e=>console.error(e.message));
  p.on('console',m=>{if(m.text().includes('Checkpoint failed'))console.error(m.text())});
  await p.goto('http://127.0.0.1:8175/play.html?nochild');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#forestScene[open] footer button');
  await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
  await p.waitForFunction(()=>window.__r3&&!__game.paused);
  const data=await p.evaluate(()=>{
    const key='pocketrealms.save.v2',P=__game.P;
    window.flushSlot=()=>{window.dispatchEvent(new Event('pagehide'));return localStorage.getItem(key)};
    const saved=window.good=flushSlot(),x=P.x;
    P.x=NaN;
    const protectedSave=flushSlot()===saved;
    P.x=x;
    __r3.render=()=>{throw Error('Simulated failed frame')};
    return [!!saved,protectedSave];
  });
  assert.deepEqual(data,[true,true]);
  await p.waitForSelector('#recovery:not([hidden])');
  assert.ok(await p.evaluate(()=>{__game.P.x+=77;return flushSlot()===good}));
  console.log('Mobile save, invalid position, fatal frame and pagehide protection passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
