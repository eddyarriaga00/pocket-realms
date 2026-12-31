// Interrupted after the foster decision. The earlier cuff scene flag is absent.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [family,phrase,line=1,seasons=true] of [
      [null,'form away',2],['accept','ink spatters',99],['time','form away',0],['elias','write Elias’s name',1,false],['time','form away'],
      ['accept','ink spatters'],['elias','write Elias’s name'],[null,'form away',1,false]
    ]){
      const page=await browser.newPage({viewport:line===2||line===99?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(({family,line,seasons})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:14,age:15,mode:'standard',family,
          line,seasons,dawn:{intro:1,road:1},seen:{safeRoad:true,...(!family?{place:true}:{})}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:414.5*16,y:196.5*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{family,line,seasons});
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#forestScene[open]');
      if(!family){
        assert.equal(await page.locator('#forestScene footer button').count(),3);
        await page.tap('#forestScene footer button:has-text("have time")');
        // The hero speaks the selected reply before Elena puts away the form.
        await page.locator('#forestScene p').filter({hasText:phrase}).waitFor();
      }
      assert.ok((await page.innerText('#forestScene p')).includes(phrase),await page.innerText('#forestScene p'));
      await page.tap('#forestScene footer button');
      if(!family||family==='time')assert.match(await page.innerText('#forestScene p'),/drawer/);
      await page.tap('#forestScene footer button');
      await page.waitForSelector('#forestScene',{state:'detached'});
      assert.deepEqual(await page.evaluate(()=>{
        const p=__game.P,f=p.stats.lostForest;
        return [p.inv.wood,f.age,f.family,f.step];
      }),[7,15,family||'time',14]);
      await page.waitForSelector('#quest:has-text("The first load")',{timeout:4000});
      if(!family){
        await page.evaluate(()=>Object.assign(__game.P,{x:416.5*16,y:207.98*16}));
        await page.keyboard.down('s');
        try{await page.waitForFunction(()=>__game.P.stats.lostForest.away,null,{timeout:6000})}
        finally{await page.keyboard.up('s')}
        await page.waitForTimeout(1000);
        await page.reload();
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('body.playing.eclipseRoam');
        const held=await page.evaluate(()=>{
          const {P}=__game,f=P.stats.lostForest;
          Object.assign(P,{x:f.storyPlace.x,y:f.storyPlace.y});
          return [f.family,f.age,f.storyPlace.label,P.inv.wood];
        });
        assert.deepEqual(held,['time',15,'Summer · The first load',7]);
        await page.tap('#bUse:has-text("Resume story")');
        await page.tap('#bUse:has-text("Test")');
        assert.match(await page.innerText('#forestScene p'),/branch springs back/);
        await page.tap('#forestScene footer button');
        assert.match(await page.innerText('#forestScene p'),/vise/);
        await page.tap('#forestScene footer button');
        await page.tap('#forestScene p');
        assert.equal(await page.locator('#forestScene footer button').count(),2);
        const ask=line===2;
        await page.locator('#forestScene footer button').nth(ask?1:0).tap();
        await page.waitForSelector('#quest:has-text("A splint for the bench")');
        await page.reload();
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('#quest:has-text("A splint for the bench")');
        assert.deepEqual(await page.evaluate(()=>{
          const f=__game.P.stats.lostForest;
          return [f.family,f.seen.bench,f.dawn.trust,__game.P.inv.wood];
        }),['time',ask?'ask':'rest',ask?{Daniel:1}:{Lily:1},7]);
      }
      assert.deepEqual(errors,[]);
      console.log('Restored',family);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
