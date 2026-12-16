// Isolated portrait browser. Measure canvas churn, suspended resources and graphics recovery.
const { webkit, chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const chrome = process.env.BROWSER === 'chromium';
  const browser = chrome ? await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}) : await webkit.launch();
  try {
    const p = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:chrome?1:2,isMobile:true,hasTouch:true});
    let loads = 0;
    const errors = [];
    p.setDefaultTimeout(90000);
    p.on('framenavigated', f => { if (f === p.mainFrame()) loads++; });
    p.on('pageerror', e => errors.push(e.message));
    p.on('crash', () => errors.push('renderer crash'));
    await p.goto('http://127.0.0.1:8175/play.html?nodive');
    await p.tap('#tapGo'); await p.tap('#enter');
    await p.waitForSelector('body.scene'); await p.tap('#cineSkip'); await p.tap('[data-talk=accept]');
    await p.waitForTimeout(800);
    if (await p.isVisible('body.cut #cutSkip')) await p.tap('#cutSkip');
    await p.waitForFunction(()=>window.__r3?.heroReady() && JSON.parse(render_game_to_text()).cityTraffic?.moving>0);
    // Simulate WebKit losing one pending game frame while timers still run.
    await p.evaluate(()=>{
      const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=function(callback){
        if(callback.name!=='loop') return raf.call(window,callback);
        window.requestAnimationFrame=raf;
        window.dropped=true;
        return 0;
      };
    });
    await p.waitForFunction(()=>window.dropped && JSON.parse(render_game_to_text()).restarts===1,null,{timeout:8000});
    const recovered=await p.evaluate(()=>__r3.R.info.render.frame);
    await p.waitForFunction(before=>__r3.R.info.render.frame>before+2,recovered,{timeout:5000});
    const stats = await p.evaluate(async()=>{
      const r=__r3, frame=()=>new Promise(requestAnimationFrame);
      r.postOn(); await frame(); await frame();
      const road=()=>r.scene.getObjectByProperty('name','city-pavement')?.material.map.image.width;
      const before=r.perf().tex;
      window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
      const suspended=r.perf().tex;
      window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
      await frame(); await frame();
      const resumed=r.perf().tex;
      const original=r.R.setDrawingBufferSize;
      let resizes=0;
      r.R.setDrawingBufferSize=function(...args){resizes++;return original.apply(this,args)};
      const h=innerHeight, heightDescriptor=Object.getOwnPropertyDescriptor(window,'innerHeight');
      for(let i=1;i<=20;i++){
        Object.defineProperty(window,'innerHeight',{configurable:true,value:h-i});
        dispatchEvent(new Event('resize'));
      }
      if(heightDescriptor) Object.defineProperty(window,'innerHeight',heightDescriptor);
      else delete window.innerHeight;
      dispatchEvent(new Event('resize'));
      await new Promise(resolve=>setTimeout(resolve,300));
      r.R.setDrawingBufferSize=original;
      return {before,suspended,resumed,resizes,road:road()};
    });
    console.log(stats);
    await p.tap('#mini');
    await p.waitForSelector('#map.open');
    const atlas=await p.evaluate(async()=>{
      const canvas=document.querySelector('#bigmap');
      const pixels=()=>canvas.width*canvas.height;
      const ctx=canvas.getContext('2d');
      const samples=[];
      for(let i=0;i<3;i++){
        const before=pixels();
        window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
        const hidden=pixels();
        window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
        for(let j=0;j<4;j++)await new Promise(requestAnimationFrame);
        const opaque=ctx.getImageData(canvas.width>>1,canvas.height>>1,1,1).data[3];
        samples.push({before,hidden,after:pixels(),opaque});
      }
      return samples;
    });
    console.log('Atlas suspend',atlas);
    assert.ok(atlas.every(a=>a.before>1 && a.hidden===1 && a.after===a.before && a.opaque===255));
    await p.screenshot({path:'/tmp/atlas-'+(chrome?'chrome':'webkit')+'.png'});
    await p.tap('#mapClose');
    assert.equal(await p.evaluate(()=>document.querySelector('#bigmap').width),1);
    await p.tap('#bPhone');
    await p.waitForTimeout(1600);
    assert.ok(await p.evaluate(()=>JSON.parse(render_game_to_text()).phone));
    await p.setViewportSize({width:360,height:740});
    await p.waitForTimeout(250);
    await p.tap('#phHomeBar');
    await p.waitForFunction(()=>Math.abs(__r3.camera.aspect-360/740)<0.001);
    await p.setViewportSize({width:390,height:844});
    await p.waitForFunction(()=>Math.abs(__r3.camera.aspect-390/844)<0.001);
    await p.waitForFunction(()=>!JSON.parse(render_game_to_text()).paused && __r3.R.info.render.calls>10);
    if(await p.evaluate(()=>!!__r3.R.getContext().getExtension('WEBGL_lose_context'))){
      await p.evaluate(()=>{window.loss=__r3.R.getContext().getExtension('WEBGL_lose_context');loss.loseContext()});
      await p.waitForFunction(()=>JSON.parse(render_game_to_text()).lost);
      await p.waitForTimeout(400);
      await p.evaluate(()=>loss.restoreContext());
      await p.waitForFunction(()=>!JSON.parse(render_game_to_text()).lost && __r3.R.info.render.calls>10);
      await p.waitForTimeout(800);
      console.log('Restored GPU context');
    }
    assert.equal(await p.evaluate(()=>__r3.scene.getObjectByProperty('name','city-pavement').material.map.image.width),1);
    await p.screenshot({path:'/tmp/resume-'+(chrome?'chrome':'webkit')+'.png'});
    const state=await p.evaluate(()=>JSON.parse(render_game_to_text()));
    assert.equal(loads,1); assert.deepEqual(errors,[]); assert.ok(state.started && !state.lost && !state.failures);
    assert.equal(stats.resizes,0); assert.equal(stats.road,1);
    assert.ok(stats.before-stats.suspended>=10 && stats.resumed>=stats.before-2);
    console.log('Resume passed');
  } finally { await browser.close(); }
})();
