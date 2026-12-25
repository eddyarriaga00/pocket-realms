// Interrupted after the foster decision. The earlier cuff scene flag is absent.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [family,phrase] of [['time','form away'],['accept','ink spatters'],['elias','enough cloth']]){
      const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(family=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:14,age:15,mode:'standard',family,
          line:1,seasons:true,dawn:{intro:1,road:1},seen:{safeRoad:true}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:414.5*16,y:196.5*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },family);
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#forestScene[open]');
      assert.ok((await page.innerText('#forestScene p')).includes(phrase),await page.innerText('#forestScene p'));
      await page.tap('#forestScene footer button');
      if(family==='time')assert.match(await page.innerText('#forestScene p'),/drawer/);
      await page.tap('#forestScene footer button');
      await page.waitForSelector('#forestScene',{state:'detached'});
      assert.deepEqual(await page.evaluate(()=>{
        const p=__game.P,f=p.stats.lostForest;
        return [p.inv.wood,f.age,f.family,f.step];
      }),[7,15,family,14]);
      assert.deepEqual(errors,[]);
      console.log('Restored',family);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
