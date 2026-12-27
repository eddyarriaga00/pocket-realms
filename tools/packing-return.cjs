const watchInsert=require('./insert-helper.cjs');
// Interrupted departure on two old slots, one with a damaged study cursor.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const study of ['healing','bridge']){
      const page=await browser.newPage({viewport:study==='bridge'?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.setDefaultTimeout(process.env.BASE?.startsWith('https:')?60000:18000);
      page.on('console',m=>{if(/frame failed|shader error|save could not/i.test(m.text()))errors.push(m.text())});
      page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      await page.addInitScript(held=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:5,age:12,mode:'standard',dawn:{intro:1,road:1},seen:{wreck:held?'tide':'steps'},
          line:'1',interlude:true,dialogueStop:'winterChoice',keepsake:'thread',packing:held?'study':'damaged',winter:{index:3,tea:1,bread:1}};
        if(held){
          localStorage.setItem('pocketrealms.focusHud','1');
          localStorage.setItem('pocketrealms.settings',JSON.stringify({largeText:true,contrast:true}));
          delete lostForest.age;
          delete lostForest.interlude;
          delete lostForest.dialogueStop;
          lostForest.away=true;
          lostForest.storyPlace={x:440.5*16,y:201.9*16};
        }
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:440.5*16,y:202.6*16,hp:100,maxHp:100,
          food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },study==='bridge');
      const snap=async label=>{
        await page.waitForSelector('#boot',{state:'hidden'});
        if(!process.env.SHOTS)return;
        await page.waitForTimeout(420);
        await page.screenshot({path:process.env.SHOTS+'/'+study+'-'+label+'.jpg'});
      };
      const stage=()=>page.evaluate(async()=>{
        const shot=(await import('./js/eclipse/insert.js')).insertView();
        return shot?.prelude||shot?.id||null;
      });
      const next=()=>page.tap('#forestScene footer button');
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await page.tap('#start.ready #tapGo');
      if(study==='bridge'){
        await page.waitForSelector('#boot',{state:'hidden'});
        await page.tap('#bUse:has-text("Resume story")');
      }
      await page.waitForSelector('#forestScene.choice');
      assert.equal(await stage(),'choice');
      assert.match(await page.innerText('#forestScene p'),study==='bridge'?/tide for Daniel/:/steps for Amelia/);
      await snap('choice');
      await page.locator('#forestScene.choice footer button').nth(study==='bridge'?0:1).tap();
      await page.waitForSelector('#forestScene:has-text("'+(study==='bridge'?'shovels':'fingers')+'")');
      assert.equal(await stage(),study);
      await snap('answer');
      await next();
      await page.waitForSelector('#forestScene:has-text("The first pear")');
      if(study==='healing'){
        await next();
        await page.waitForSelector('#storyInsert[open]');
        const t=await page.evaluate(async()=>{
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
          return (await import('./js/eclipse/insert.js')).currentInsert().t;
        });
        await page.waitForTimeout(510);
        assert.equal(await page.evaluate(async()=>(await import('./js/eclipse/insert.js')).currentInsert().t),t);
      }
      await page.reload();
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#forestScene:has-text("The first pear")');
      assert.equal(await stage(),'ready');
      assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.dawn.lessons?.pear),undefined);
      assert.equal(await page.evaluate(async()=>(await import('./js/eclipse/insert.js')).insertView().sketch),
        study==='bridge'?'tide':'steps');
      await page.evaluate(()=>{
        const old=window.__lessonSound;
        window.cues=[];
        window.__lessonSound=key=>{cues.push(key);old?.(key)};
      });
      await snap('pear');
      if(study==='bridge'){
        await page.waitForFunction(()=>cues.includes('pearSplit'));
        assert.match(await page.innerText('#forestScene p'),/One pear left/);
        await snap('halves');
        await page.waitForTimeout(1620);
        assert.equal(await stage(),'ready');
        assert.equal(await page.evaluate(()=>cues.filter(c=>c==='pearSplit').length),1);
        await snap('last');
      }
      await next();
      await page.waitForSelector('#storyInsert[open]');
      assert.equal(await stage(),'pear');
      if(study==='bridge'){
        await page.setViewportSize({width:435,height:640});
        await page.waitForSelector('#storyInsert button:has-text("Continue")');
        await snap('peel');
      }
      await watchInsert(page);
      assert.deepEqual(await page.evaluate(()=>cues.filter(c=>['pearSplit','threadCut'].includes(c))),
        study==='bridge'?['pearSplit','threadCut']:[]);
      assert.equal(await stage(),null);
      await page.waitForSelector('#forestScene:has-text("'+(study==='bridge'?'bridge drawings':'anatomy notes')+'")');
      await next();await next();
      assert.deepEqual(await page.evaluate(()=>{
        const p=__game.P,f=p.stats.lostForest;
        return [f.study,f.age,f.step,f.keepsake,f.winter.tea,f.seen.wreck,p.inv.wood,f.dawn.lessons.pear,f.winter.bread];
      }),[study,12,6,'thread',1,study==='bridge'?'tide':'steps',7,1,1]);
      assert.deepEqual(errors,[]);
      console.log(study,'passed');
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
