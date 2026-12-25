const watchInsert=require('./insert-helper.cjs');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.setDefaultTimeout(4500);
    await p.route('https://**',r=>r.abort());
    await p.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
    await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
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
      for(const pins of [-2,-1,0,1,2,3]){
        await p.evaluate(i=>{startLesson(i>=0);if(i>=0)Object.assign(progress.hall,{pins:i,dial:2})},pins);
        await p.tap('#forestScene footer button');
        await watchInsert(p,pins===-1?1:0);
        if(pins>=0)assert.equal(await p.evaluate(()=>progress.hall.pins),3);
        else assert.equal(await p.evaluate(()=>progress.result),pins===-2?'two':'five');
      }
      console.log('Exam and saved dials passed',width,height);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
