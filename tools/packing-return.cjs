const watchInsert=require('./insert-helper.cjs');
// Interrupted departure on an older slot without the earlier ferry flags.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const study of ['healing','bridge']){
      const page=await browser.newPage({viewport:study==='bridge'?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(held=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:5,age:12,mode:'standard',dawn:{intro:1,road:1},seen:{wreck:'steps'},
          line:1,interlude:true,dialogueStop:'winterChoice',keepsake:'thread',packing:'study',winter:{index:3,tea:1}};
        if(held){
          delete lostForest.age;
          delete lostForest.interlude;
          delete lostForest.dialogueStop;
          lostForest.away=true;
          lostForest.storyPlace={x:440.5*16,y:201.9*16};
        }
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:440.5*16,y:202.6*16,hp:100,maxHp:100,
          food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },study==='bridge');
      const next=()=>page.tap('#forestScene footer button');
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await page.tap('#start.ready #tapGo');
      if(study==='bridge'){
        await page.waitForSelector('#boot',{state:'hidden'});
        await page.tap('#bUse:has-text("Resume story")');
      }
      await page.locator('#forestScene.choice footer button').nth(study==='bridge'?0:1).tap();
      await page.waitForSelector('#forestScene:has-text("'+(study==='bridge'?'shovels':'fingers')+'")');
      await next();
      await page.waitForSelector('#forestScene:has-text("One pear left")');
      await page.reload();
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#forestScene:has-text("One pear left")');
      await page.screenshot({path:'/tmp/pear-'+study+'.png'});
      await next();
      await watchInsert(page);
      await page.waitForSelector('#forestScene:has-text("'+(study==='bridge'?'bridge drawings':'anatomy notes')+'")');
      await next();await next();
      assert.deepEqual(await page.evaluate(()=>{
        const p=__game.P,f=p.stats.lostForest;
        return [f.study,f.age,f.step,f.keepsake,f.winter.tea,f.seen.wreck,p.inv.wood];
      }),[study,12,6,'thread',1,'steps',7]);
      assert.deepEqual(errors,[]);
      console.log(study,'passed');
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
