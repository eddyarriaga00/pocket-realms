// Isolated fixture from before the bridge answer was copied into dawn.
// Use real slot hydration, title Continue and room entry on each visit.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const partial of [false,true]){
      const page=await browser.newPage({viewport:partial?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.setDefaultTimeout(30000);
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(partial=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:1,age:12,mode:'standard',
          dawn:{intro:1,road:1},child:{done:true,said:{firstBridge:'home'}},
          seen:partial?{}:{measure:true},household:partial?{response:'help',thread:1}:{}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:440.5*16,y:203*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7,berry:3},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },partial);
      await page.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
      for(let attempt=0;attempt<2;attempt++){
        if(attempt)await page.reload();
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('#bUse:has-text("Enter cottage")');
        assert.deepEqual(await page.evaluate(()=>{
          const {P}=__game,f=P.stats.lostForest;
          return [P.name,P.inv.wood,P.lvl,f.dawn.firstBridge,f.seen.measure,f.step,f.age];
        }),['Aster',7,4,'home',true,1,12]);
        assert.equal(await page.locator('#useMore .storyMemory').count(),0);
        assert.equal(await page.isVisible('#bSeal'),false);
        await page.waitForSelector('#boot',{state:'hidden'});
        await page.tap('#bUse');
        if(!attempt){
          await page.waitForFunction(()=>!__game.room.inside&&__game.P.moving&&__game.P.y/16<202.85);
          // Tap again on the approach, then interrupt the inside stride with a reload.
          await page.evaluate(()=>document.querySelector('#bUse').click());
        }
        await page.waitForFunction(()=>__game.room.chapter==='keeperHome');
        if(attempt){
          await page.waitForFunction(()=>!__game.P.moving&&__game.room.inside);
          await page.waitForTimeout(650);
          assert.ok(await page.evaluate(()=>!__r3.rainDbg().vis&&
            !__game.G3.rings.some(r=>r.col==='#bcd8f0')),'no rain or puddles on the mat');
          if(!partial)await page.waitForSelector('#useMore button:has-text("Freeze")');
        }
        await page.waitForFunction(()=>window.__r3?.scene.getObjectByName('keeperHome')?.userData.birchBackdrop?.visible===true);
        assert.equal(await page.evaluate(()=>__game.room.house.mem.response),partial?'help':undefined);
        if(partial)await page.waitForSelector('#quest:has-text("writing desk")');
        assert.equal(await page.evaluate(()=>__game.room.view().L.house.alarm),true);
      }
      assert.deepEqual(errors,[]);
      console.log('Old bridge choice and inventory preserved through reload',partial?'mid-rescue':'before rescue');
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
