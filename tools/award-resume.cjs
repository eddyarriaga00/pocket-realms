// Prior clients can have a letter already earned without the promise or review keys.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [flag,x,z,label] of [['award',414.5,196.5,'Share'],['lastMeal',416.6,199.7,'Pack'],['walk',416.5,193,'Enter']]){
      const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(({flag,x,z})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:20,age:18,mode:'standard',publicExam:true,
          seasons:true,awakened:true,defeated:true,score:96,dawn:{intro:1,road:1},seen:{award:true,[flag]:true}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:x*16,y:z*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{flag,x,z});
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#bUse:has-text("'+label+'")');
      assert.deepEqual(await page.evaluate(()=>{
        const p=__game.P,f=p.stats.lostForest;
        return [p.inv.wood,f.age,f.score,f.step,!!f.seen.promiseHome,!!f.seen.review];
      }),[7,18,96,20,false,false]);
      assert.deepEqual(errors,[]);
      console.log('Restored',flag,label);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
