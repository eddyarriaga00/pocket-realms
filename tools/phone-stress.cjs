// node tools/phone-stress.cjs http://127.0.0.1:8175
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try {
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[]; let loads=0;
    p.on('pageerror',e=>errors.push(e.message));
    p.on('framenavigated',f=>{if(f===p.mainFrame())loads++});
    p.setDefaultTimeout(150000);
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive',{waitUntil:'domcontentloaded'});
    await p.click('#tapGo');
    await p.click('#enter');
    await p.waitForFunction(()=>window.__r3 && JSON.parse(render_game_to_text()).started);
    await p.evaluate(()=>{
      const g=__game;
      g.P.stats.nq ||= {on:{},done:{}};
      window.frames3d=0;
      const render=__r3.render;
      __r3.render=(...a)=>{frames3d++; return render(...a)};
      document.querySelector('#bPhone').click();
    });
    await p.waitForTimeout(650);
    assert.equal(await p.evaluate(()=>frames3d),0);
    const result=await p.evaluate(async()=>{
      const click=s=>document.querySelector(s).click();
      const frame=()=>new Promise(r=>requestAnimationFrame(r));
      for(let i=0;i<30;i++){
        if(i) click('#bPhone');
        const app=['gps','echo','texts','guide','relay'][i%5];
        click('[data-app="'+app+'"]');
        await frame();
        if(!document.querySelector('#phBody').childElementCount) throw Error(app);
        click('#phBack');click('#phHomeBar');
        if(document.querySelector('#phBody').childElementCount || document.body.classList.contains('phone-on')) throw Error('phone retained');
      }
      click('#mini');
      await frame();
      return [frames3d,document.querySelector('#bigmap').width,JSON.parse(render_game_to_text())];
    });
    console.log('30 opens',result);
    assert.equal(result[0],0);assert.ok(result[1]>1);assert.ok(result[2].paused);
    await p.evaluate(()=>document.querySelector('#mapClose').click());
    await p.waitForFunction(()=>frames3d>1);
    assert.equal(loads,1);assert.deepEqual(errors,[]);
    assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
    console.log('One navigation, rendering resumed, no frame or page errors.');
  } finally {await browser.close()}
})();
