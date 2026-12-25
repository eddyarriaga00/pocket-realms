const watchInsert=require('./insert-helper.cjs');
const browserType=require('playwright')[process.env.WEBKIT?'webkit':'chromium'];
const assert=require('node:assert/strict');
(async()=>{
  const browser=await browserType.launch(process.env.WEBKIT?{executablePath:process.env.WEBKIT}:{executablePath:process.env.CHROMIUM});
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
      const {campusScene,campusLayout,wings}=await import('./js/eclipse/campus.js');
      const {hallScene}=await import('./js/eclipse/first-class.js');
      window.__cineShot=()=>true;
      const {fieldStop}=await import('./js/eclipse/first-class.js');
      window.play=(id,tool)=>{
        const seen={cart:'wait',watch:tool,snag:true,soundPost:true,wellTest:'shade'};
        if(id==='watch')delete seen.snag;
        if(id==='soundPost')delete seen.wellTest;
        delete seen[id];
        const hall={register:'guard'};if(id!=='notes')hall.oath='glass';
        if(id==='dispatch'){
          seen.echo=true;
          seen.archive=tool==='cuff'?'cuff':'paper';
          if(tool==='paperLeft')hall.register='child';
        }
        const scene=wings[id]?campusScene({x:0,y:0,L:{...campusLayout(id),house:{college:hall}}},false):['bolt','cairn'].includes(id)?{
          id,lines:[['home',id==='bolt'?'The second bolt':'First light','First page'],['graves','First light','Second page']],action:'Continue',
          choices:id==='bolt'?[['river','Ring'],['still','Hold']]:null
        }:id==='notes'?hallScene(hall,'starHall:study'):
          ['watch','snag','escort'].includes(id)?examStop({step:19,publicExam:true,seen}):fieldStop({step:21,hall,seen});
        if(scene?.id!==id)throw Error(scene?.id+' expected '+id);
        forestScene({line:0,step:-1,hall,age:18,when:['bolt','cairn'].includes(id)?'Seven years earlier':undefined,dawn:{}},()=>{},()=>{},scene);
      };
    });
    for(const [width,height] of [[435,640],[594,368],[320,568],[951,585]]){
      await p.setViewportSize({width,height});
      for(const id of ['wardLab','inkRoom','nightRoom','watch','snag','escort','notes','soundPost','wellTest','bolt','cairn','dispatch','echo']){
        const variants=id==='snag'?['lamp','rope']:id==='dispatch'?['cuff','paper','paperLeft']:['rope'];
        for(const variant of variants){
          await p.evaluate(([key,tool])=>play(key,tool),[id,variant]);
          const btn=p.locator('#forestScene footer button').first();
          await btn.tap();
          await watchInsert(p);
          if(id==='wardLab')await watchInsert(p);
          if(id==='snag'){await btn.tap();await watchInsert(p,0,/yellow stitch/)}
          for(let i=0;i<4&&await btn.count();i++)await btn.tap();
          assert.equal(await p.locator('#forestScene,#storyInsert').count(),0,id);
        }
      }
      console.log('Field shots passed',width,height);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
