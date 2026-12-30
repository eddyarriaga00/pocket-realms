// Run against a local server with BASE=http://127.0.0.1:... node tools/menu-motion.cjs
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';

(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try {
    const p=await browser.newPage({viewport:{width:435,height:640},deviceScaleFactor:2,
      isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'no-preference'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    await p.addInitScript(()=>{
      const lostForest={away:true,campaign:true,edition:1,age:7,step:0,mode:'standard',
        child:{v:6,intro:1,beat:2,i:0,said:{cricket:'Pip'}}};
      localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:false}));
      localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:441*16,y:222*16,
        hp:100,maxHp:100,food:90,warm:100,day:3,t:.44,lvl:10,floor:1,inv:{wood:11},stats:{lostForest}}));
    });
    await p.goto(base+'/play.html?nogate');
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__r3?.heroReady(),null,{timeout:45000});
    await p.evaluate(()=>{
      const ctx=document.querySelector('#mini').getContext('2d'),clear=ctx.clearRect;
      window.redraws=0;
      ctx.clearRect=function(...args){window.redraws++;return clear.apply(this,args)};
      window.replays=[];
      document.addEventListener('animationstart',e=>{
        if(e.target.closest('#bag:not(.open),#journal:not(.open)'))window.replays.push(e.animationName);
      });
    });
    await p.tap('#bFocus');
    await p.waitForFunction(()=>['#btns','.miniwrap'].every(s=>+getComputedStyle(document.querySelector(s)).opacity===.6));
    const count=await p.evaluate(()=>window.redraws);
    await p.waitForFunction(n=>window.redraws>n+2,count);
    await p.evaluate(()=>Object.assign(window.__game.P,{hp:61,food:72,warm:81}));
    await p.waitForFunction(()=>parseFloat(document.querySelector('#hpBar').style.getPropertyValue('--fill'))<90);
    await p.waitForTimeout(500);
    const fills=await p.evaluate(()=>['hpBar','fpBar','stBar','foodBar','warmBar'].map(id=>{
      const e=document.getElementById(id);
      return [id,e.getBoundingClientRect().width/e.clientWidth,parseFloat(e.style.getPropertyValue('--fill'))/100];
    }));
    for(const [id,actual,target] of fills)assert(Math.abs(actual-target)<.03,id+' '+actual+' expected '+target);

    // Sample the actual return fade midway, before tapping Gear again.
    const swap=await p.evaluate(()=>{
      const kit=document.querySelector('#bKit'),controls=document.querySelector('#btns');
      const toggle=()=>{kit.click();document.querySelector('#bStow').click()};
      const before=__game.P.wep;
      toggle();
      const fade=controls.getAnimations().find(a=>a.effect.getKeyframes().some(k=>k.opacity));
      fade.currentTime=fade.effect.getTiming().duration/2;
      const opacity=+getComputedStyle(controls).opacity;
      const stowed=__game.P.wep;
      toggle();
      return [before,stowed,__game.P.wep,opacity,fade.playState];
    });
    assert.deepEqual(swap.slice(0,3),['blade','fist','blade']);
    assert(swap[3]>=.49&&swap[3]<=.601,'gear return must respect a dimmed HUD');
    assert.equal(swap[4],'idle','reopen cancels the previous fade');
    // Exercise progress with an old slot. The label updates immediately. A
    // level change must reset the fill rather than animate XP backwards.
    await p.evaluate(()=>{__game.P.xp=120});
    await p.waitForSelector('#fieldProgress.xpGain');
    await p.waitForTimeout(400);
    const fill=()=>p.evaluate(()=>{
      const bar=document.querySelector('#fieldProgress i');
      return [parseFloat(getComputedStyle(bar,'::before').scale),
        parseFloat(bar.parentNode.style.getPropertyValue('--earned'))/100];
    });
    const [actual,expected]=await fill();
    assert(Math.abs(actual-expected)<.005,'XP matches the earned progress');
    await p.evaluate(()=>{__game.P.lvl++;__game.P.xp=2});
    await p.waitForSelector('#fieldProgress:not(.xpGain)');
    const [reset,next]=await fill();
    assert(Math.abs(reset-next)<.005,'level-up resets progress immediately');
    await p.tap('#bKit');await p.tap('#bBag');
    await p.waitForSelector('#bag.open');
    const fastTabs=()=>p.evaluate(()=>{
      for(const tab of ['craft','system','items'])document.querySelector('[data-tab="'+tab+'"]').click();
      return document.querySelector('#tabbody').getAnimations().filter(a=>a.playState==='running').length;
    });
    assert.equal(await fastTabs(),1,'rapid tab changes should only run the last fade');
    await p.waitForTimeout(250);
    await p.tap('#bagClose');
    await p.waitForTimeout(250);
    assert.deepEqual(await p.evaluate(()=>window.replays),[],'closing replayed an entrance');
    await p.setViewportSize({width:640,height:435});
    await p.tap('#bKit');await p.tap('#bBag');
    assert.equal(await p.evaluate(()=>{
      const close=document.querySelector('#bagClose'),bag=document.querySelector('#bag');
      close.focus();close.click();
      const released=bag.inert&&document.activeElement!==close;
      void bag.offsetWidth;
      document.querySelector('#bKit').click();document.querySelector('#bBag').click();
      return released&&!bag.inert&&bag.classList.contains('open');
    }),true,'closing releases focus and a fast reopen accepts input immediately');
    await p.waitForTimeout(300);
    await p.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await fastTabs(),0,'OS reduce motion takes effect even with an existing save');
    await p.tap('#bagClose');
    await p.waitForSelector('#bag',{state:'hidden'});
    assert.deepEqual(errors,[]);
    console.log('Dimmed minimap, meter fills, tab switching, rapid reopen and reduced motion passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
