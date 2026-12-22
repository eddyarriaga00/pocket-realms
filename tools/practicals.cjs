const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.setDefaultTimeout(4500);
    await p.route('https://**',r=>r.abort());
    await p.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
    await p.goto('http://127.0.0.1:8175/play.html');
    await p.evaluate(async()=>{
      document.querySelector('#boot').style.display='none';
      document.querySelector('#start').style.display='none';
      document.body.classList.add('r3d');
      const {forestScene}=await import('./js/eclipse/forest.js');
      const {examStop}=await import('./js/eclipse/exam.js');
      const {hallScene}=await import('./js/eclipse/first-class.js');
      window.__cineShot=()=>true;
      window.startLesson=instrument=>{
        const hall={notes:true};
        const part=instrument?hallScene(hall,'starHall:orrery'):examStop({step:18,publicExam:true,seen:{}});
        const state=window.progress={step:-1,line:0,age:18,hall};
        forestScene(state,()=>{},()=>{},part);
      };
    });
    for(const [width,height] of [[435,640],[382,580],[594,368],[320,568],[951,585]]){
      await p.setViewportSize({width,height});
      const check=async name=>{
        if(process.env.SHOTS)await p.waitForTimeout(240);
        if(process.env.SHOTS)await p.screenshot({path:'/tmp/'+name+width+'.png'});
        const fits=await p.evaluate(()=>{
          const d=document.querySelector('#forestScene');
          const rect=q=>d.querySelector(q).getBoundingClientRect();
          return d.scrollHeight<=d.clientHeight+1&&d.scrollWidth<=d.clientWidth+1&&
            rect('.instrument').top>=rect('header').bottom-1&&rect('footer').bottom<=innerHeight;
        });
        assert.ok(fits,name+width);
      };
      const tap=i=>p.locator('#forestScene footer button').nth(i).tap();
      await p.evaluate(()=>startLesson(false));
      await tap(2);
      assert.equal(await p.evaluate(()=>progress.result),'five');
      await p.evaluate(()=>startLesson(false));
      await p.locator('.warden').first().tap();
      await tap(2);
      await tap(0);
      await check('patrol');
      await tap(0);await tap(2);
      assert.equal(await p.evaluate(()=>progress.result),'two');
      await p.evaluate(()=>startLesson(true));
      await tap(1);
      assert.equal(await p.evaluate(()=>progress.hall.miss),true);
      await check('brass');
      await p.tap('[aria-label="Face East"]');await tap(1);
      await tap(0);await tap(1);
      await p.tap('[aria-label="Face South"]');
      await check('south');
      await tap(1);
      assert.equal(await p.evaluate(()=>progress.hall.pins),3);
      await tap(0);
      assert.equal(await p.locator('#forestScene').count(),0);
    }
    console.log('Two patrol outcomes, dial corrections and all bearings passed at five sizes.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
