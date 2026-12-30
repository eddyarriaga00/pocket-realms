// Disposable profiles, including a missing animation callback at thaw.
// Timing is diagnostic. State, render dimensions and frame ownership are not.
const {webkit}=require('playwright'), assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203', shots=process.env.SHOTS;
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const width of [435,640]){
      const page=await browser.newPage({viewport:{width,height:1075-width},deviceScaleFactor:2,
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
      await page.addInitScript(()=>{
        const raf=requestAnimationFrame;
        window.dropNext=false;
        window.requestAnimationFrame=function(fn){
          if(window.dropNext&&fn.name==='loop'){window.dropNext=false;window.dropped=true;return 0}
          return raf.call(window,fn);
        };
        let last;
        window.handoff=0;
        function sample(){
          const now=performance.now();
          if(last&&window.__game?.G3.started)window.handoff=Math.max(handoff,Math.round(now-last));
          last=now;
          if(!document.querySelector('#chronicle.in')||__game.G3.meadowFrames)requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      });
      await page.goto(base+'/play.html');
      for(const fresh of [true,false]){
        if(!fresh)await page.reload();
        await page.tap('#start.ready #tapGo');
        if(fresh)await page.tap('#enter');
        await page.waitForSelector('#chronicle.in');
        if(fresh){
          await page.waitForFunction(()=>__game.G3.meadowFrames===0&&__r3.heroReady());
          const scene=await page.evaluate(()=>{
            const r=__r3,p=__game.P;
            return {hero:r.chars.get(p)?.ch.root.visible,ground:r.chunks().seen,age:p.stats.lostForest.child.ageNow,
              home:p.stats.lostForest.home,handoff,at:[p.x,p.y]};
          });
          assert.ok(scene.hero&&scene.ground>0&&scene.age===7);
          console.log(width,'meadow',scene);
          await page.tap('.ch-next');
          await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
        }else await require('./read-intro.cjs')(page);
      }
      await page.waitForSelector('#chronicle',{state:'detached'});
      await page.waitForFunction(()=>__r3.heroReady()&&document.querySelector('#chapCard'));
      if(shots){
        await page.waitForTimeout(700);
        await page.screenshot({path:shots+'/'+width+'-card.png'});
      }
      await page.waitForFunction(()=>__game.P.stats.lostForest.child.beat===1);
      const result=await page.evaluate(async()=>{
        const frame=()=>new Promise(requestAnimationFrame);
        const {P}=__game,r=__r3,canvas=r.canvas;
        const state=()=>[P.x,P.y,P.stats.lostForest.child.beat,canvas.width,canvas.height];
        const before=state();
        // Lose the pending game callback as if the background process froze.
        window.dropNext=true;
        for(let i=0;i<8&&!window.dropped;i++)await frame();
        if(!window.dropped)throw Error('No game callback was intercepted');
        dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
        const start=performance.now(),renders=r.R.info.render.frame;
        let calls=0;
        const render=r.render;
        r.render=function(...args){calls++;return render.apply(this,args)};
        dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
        document.dispatchEvent(new Event('visibilitychange'));
        let restored;
        for(let i=0;i<12;i++){
          await frame();
          if(!restored&&r.R.info.render.frame>renders)restored=Math.round(performance.now()-start);
        }
        const {restarts,lost,failures}=JSON.parse(render_game_to_text());
        r.render=render;
        return {before,after:state(),calls,restored,restarts,lost,failures,intro:P.stats.lostForest.child.intro};
      });
      console.log(width,'thaw',result);
      assert.deepEqual(result.before,result.after);
      assert.ok(result.calls>0&&result.calls<=12,'missing or duplicated draw loop');
      assert.ok(result.restored&&!result.restarts&&!result.lost&&!result.failures&&result.intro);
      if(shots)await page.screenshot({path:shots+'/'+width+'-meadow.png'});
      if(await page.evaluate(()=>!!__r3.R.getContext().getExtension('WEBGL_lose_context'))){
        await page.evaluate(()=>{
          window.driver=__r3.R.getContext().getExtension('WEBGL_lose_context');
          driver.loseContext();
        });
        await page.waitForFunction(()=>JSON.parse(render_game_to_text()).lost);
        await page.waitForTimeout(350);
        await page.evaluate(()=>driver.restoreContext());
        await page.waitForFunction(()=>!JSON.parse(render_game_to_text()).lost&&__r3.R.info.render.calls>10);
        await page.waitForTimeout(400);
        const restored=await page.evaluate(()=>JSON.parse(render_game_to_text()));
        assert.ok(!restored.failures&&!restored.restarts&&restored.forest.child.beat===1);
        console.log(width,'GPU context restored');
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
