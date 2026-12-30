// Exercise the real Chronicle in WebKit, advancing its frame clock without
// waiting six pages in wall time. No access to a player's saves.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const canon of [false,true]){
      const width=canon?640:435;
      const p=await b.newPage({viewport:{width,height:1075-width},reducedMotion:canon?'reduce':'no-preference',
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      const base=process.env.BASE||'http://127.0.0.1:8203';
      await p.route(base+'/story-fixture',r=>r.fulfill({contentType:'text/html',
        body:'<!doctype html><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/css/eclipse.css"><body></body>'}));
      // Advance the foreground clock and the same frame callbacks used in play.
      await p.addInitScript(()=>{
        let now=0,queue=[];
        Object.defineProperty(performance,'now',{value:()=>now});
        window.requestAnimationFrame=fn=>queue.push(fn);
        window.framesFor=ms=>{
          for(let t=0;t<ms;t+=50){
            now+=50;
            for(const fn of queue.splice(0))fn(now);
          }
        };
      });
      const run=ms=>p.evaluate(ms=>framesFor(ms),ms);
      await p.goto(base+'/story-fixture');
      await p.evaluate(async canon=>{
        const {openIntro}=await import('/js/eclipse/intro.js');
        window.ends=0;
        openIntro(()=>ends++,{canon});
      },canon);
      const label=()=>p.locator('#chronicle header small').textContent();
      const press=(button='next')=>p.evaluate(button=>document.querySelector('.ch-'+button).click(),button);
      await run(300);
      assert.equal(await p.locator('.ch-skip').count(),0);
      for(const key of ['Escape','Space','ArrowRight','Enter'])await p.keyboard.press(key);
      await press();
      assert.match(await label(),/1 \/ 6/);
      await p.evaluate(()=>Object.defineProperty(document,'hidden',{value:true,configurable:true})&&null);
      await run(20000);
      await p.evaluate(()=>delete document.hidden);
      await press();
      assert.match(await label(),/1 \/ 6/);
      for(let i=1;i<=6;i++){
        if(i===2){
          await press('back');
          assert.match(await label(),/2 \/ 6/);
          await run(24000);
          await press('back');
          assert.match(await label(),/1 \/ 6/);
          await press();
          await p.waitForTimeout(850);
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/intro-'+width+'.png'});
          await press();
          continue;
        }
        await press();
        assert.match(await label(),new RegExp(i+' / 6'));
        await run(24000);
        await press();
        if(!canon&&i>2)await press();
      }
      await p.waitForSelector('#chronicle',{state:'detached',timeout:3000});
      assert.equal(await p.evaluate(()=>ends),1);
      assert.deepEqual(errors,[]);
      await p.close();
      console.log(width,'Chronicle reading time, background, reread and completion passed');
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
