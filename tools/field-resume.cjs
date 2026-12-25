// Old archive exit saved without a return coordinate or every previous field flag.
const watch=require('./insert-helper.cjs');
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const choice of ['paper','cuff']){
      const page=await browser.newPage({viewport:choice==='paper'?{width:435,height:640}:{width:640,height:435},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(choice=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:21,age:18,mode:'standard',publicExam:true,
          seasons:true,awakened:true,defeated:true,score:96,dawn:{intro:1,road:1},line:0,interlude:true,dialogueStop:'dispatch',hall:{oath:'glass'},
          archiveCheckpoint:{stage:'gate',choice},seen:{}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:416.5*16,y:193*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },choice);
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.getByRole('button',{name:'Find Sen'}).tap();
      const next=(i=0)=>page.locator('#forestScene footer button').nth(i).tap();
      assert.match(await page.innerText('#forestScene p'),choice==='paper'?/wet copy/:/bare wrist/);
      await next();
      await watch(page);
      assert.match(await page.innerText('#forestScene p'),choice==='paper'?/stopped/:/backwards/);
      await next();
      await page.tap('#forestScene footer button:has-text("Two knocks")');
      await page.waitForFunction(()=>__game.P.stats.lostForest.done);
      assert.deepEqual(await page.evaluate(()=>{
        const p=__game.P,f=p.stats.lostForest;
        return [p.inv.wood,f.seen.archive,f.seen.dispatch,f.college,Number.isFinite(p.x+p.y)];
      }),[7,choice,'sound',true,true]);
      assert.deepEqual(errors,[]);
      console.log('Archive exit restored',choice);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
