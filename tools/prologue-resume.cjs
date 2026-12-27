// Cold resume of the original age-twelve prologue, before road saves had an intro flag.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const [layout,width,height,line] of [['wide',640,435,0],['tall',435,640,1]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(/frame failed|shader error|save could not/i.test(m.text()))errors.push(m.text())});
   await page.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
   await page.addInitScript(line=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const lostForest={campaign:true,edition:1,mode:'standard',age:12,step:0,line};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:441*16,y:222*16,hp:100,maxHp:100,
     inv:{berry:3},food:90,warm:100,lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
   },line);
   const boot=async()=>{
    await page.tap('#start.ready #tapGo');
    await page.waitForSelector('#boot',{state:'hidden'});
    await page.waitForSelector('#forestScene[open]');
    await page.evaluate(async()=>{
     const url=performance.getEntriesByType('resource').find(e=>e.name.includes('/eclipse/insert.js')).name;
     window.shotTime=(await import(url)).insertView;
    });
   };
   const snap=async name=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+layout+'-'+name+'.jpg'})};
   const change=hidden=>page.evaluate(hidden=>{
    if(hidden)Object.defineProperty(document,'hidden',{value:true,configurable:true});
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    const {index,t}=shotTime();
    return [index,t,__game.P.stats.lostForest.line];
   },hidden);
   await page.goto(process.env.BASE+'/play.html');
   await boot();
   await page.waitForTimeout(520);
   await snap('before');
   const before=await change(true);
   await page.waitForTimeout(2200);
   const after=await change(false);
   await snap('after');
   console.log(layout,before,after);
   assert.ok(after[1]-before[1]<.12);
   assert.equal(after[0],line);
   assert.equal(after[2],line);
   await page.locator('#forestScene footer button').first().tap();
   await page.waitForFunction(n=>__game.P.stats.lostForest.line===n,line+1);
   await page.reload();
   await boot();
   assert.equal(await page.evaluate(()=>shotTime().index),line===1?5:1);
   assert.deepEqual(errors,[]);
   console.log(layout,'prologue passed');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
