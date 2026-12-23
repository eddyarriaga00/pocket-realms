const browserType=require('playwright')[process.env.WEBKIT?'webkit':'chromium'];
const assert=require('node:assert/strict');
(async()=>{
  const browser=await browserType.launch(process.env.WEBKIT?{}:{executablePath:process.env.CHROMIUM});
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
      const {campusScene,campusLayout,wings}=await import('./js/eclipse/campus.js');
      const {hallScene}=await import('./js/eclipse/first-class.js');
      window.__cineShot=()=>true;
      const {fieldStop}=await import('./js/eclipse/first-class.js');
      window.play=(id,tool)=>{
        const seen={cart:'wait',watch:tool,snag:true,soundPost:true,wellTest:'shade'};
        delete seen[id];
        const hall={oath:'glass',register:'guard'};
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
        if(scene.id!==id)throw Error(scene.id+' expected '+id);
        forestScene({line:0,step:-1,hall,age:18,when:['bolt','cairn'].includes(id)?'Seven years earlier':undefined,dawn:{}},()=>{},()=>{},scene);
      };
    });
    const tap=async(...seq)=>{for(const i of seq)await p.locator('#forestScene footer button').nth(i).tap()};
    for(const [width,height] of [[435,640],[594,368],[320,568],[951,585]]){
      await p.setViewportSize({width,height});
      const shot=async name=>{
        if(process.env.SHOTS&&width===435)await p.screenshot({path:'/tmp/'+name+'.png'});
        const fits=await p.evaluate(()=>{
          const d=document.querySelector('#forestScene');
          const rect=q=>d.querySelector(q).getBoundingClientRect();
          return d.scrollHeight<=d.clientHeight+1&&d.scrollWidth<=d.clientWidth+1&&
            rect('.instrument').top>=rect('header').bottom-1&&rect('footer').bottom<=innerHeight;
        });
        assert.ok(fits,name+width);
      };
      for(const [id,steps] of Object.entries({wardLab:[0,0,1,1,2,2,3,3],inkRoom:[0,0,0],nightRoom:[2,1,2,2,1]})){
        await p.evaluate(id=>play(id),id);
        await tap(0);await shot(id);
        await tap(...steps);await shot(id+'Done');
        await tap(0,0);
        assert.equal(await p.locator('#forestScene').count(),0,id);
      }
      console.log(width,'Aetheris practicals passed');
      if(process.argv.includes('--campus'))continue;
      for(const id of ['cuff','paperLeft','paperRight','bolt','cairn','watch','rope','lamp','escort','notes','soundPost','wellTest','echo']){
        const snag=id==='rope'||id==='lamp';
        const dispatch=id==='cuff'||id.startsWith('paper');
        await p.evaluate(([id,tool])=>play(id,tool),[dispatch?'dispatch':snag?'snag':id,id]);
        await tap(0);await shot(id);
        if(dispatch){
          await tap(1);
          if(width===435){
            const r=await p.locator('.instrument svg').boundingBox();
            if(id==='cuff'){
              await p.mouse.move(r.x+r.width*.72,r.y+r.height*.6);
              await p.mouse.down();
              await p.mouse.move(r.x+r.width*.72,r.y+r.height*(.6-40/210),{steps:5});
              await p.mouse.up();
            }else await p.touchscreen.tap(r.x+r.width*(id==='paperLeft' ? .2 : .8),r.y+r.height*.5);
          }else if(id==='cuff')await tap(0,0,0,0);
          else await tap(id==='paperLeft'?0:2);
          await tap(1);
        }
        if(id==='bolt')await tap(0,0,0,0,0);
        if(id==='cairn')await tap(0,0,1);
        if(id==='watch')await tap(0,1);
        if(id==='rope')await tap(1,2,2,2,2,2,1);
        if(id==='lamp'){
          const r=await p.locator('.instrument svg').boundingBox();
          await p.mouse.move(r.x+55,r.y+r.height*.85);
          await p.mouse.down();await p.mouse.move(r.x+r.width*218/340,r.y+r.height*.85,{steps:5});await p.mouse.up();
          await tap(1);
        }
        if(id==='escort')await tap(0,0);
        if(id==='notes')await tap(1,2,2,2,1);
        if(id==='soundPost'||id==='wellTest')await tap(0,0,1);
        if(id==='echo')await tap(0,0,0,0);
        await shot(id+'Done');
        await tap(0,0);
        if(dispatch)await tap(1);
        if(snag){
          await p.locator('#precisionCut input').fill('61');
          await p.tap('#precisionCut button');await p.tap('#precisionCut button');
        }
        assert.equal(await p.locator('#forestScene').count(),0,id);
      }
      console.log(width,'evidence, bolt, cairns, rescue, notes, post, well and chalk passed');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
