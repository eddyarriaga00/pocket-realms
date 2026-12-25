const watchInsert=require('./insert-helper.cjs');
const browserType=require('playwright')[process.env.WEBKIT?'webkit':'chromium'],assert=require('node:assert/strict');
(async()=>{
 const b=await browserType.launch(process.env.WEBKIT?{executablePath:process.env.WEBKIT}:{executablePath:process.env.CHROMIUM});
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true});
  p.setDefaultTimeout(5000);
  await p.route('https://**',r=>r.abort());
  await p.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
  await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
  await p.evaluate(async()=>{
    document.querySelector('#boot').style.display='none';
    document.querySelector('#start').style.display='none';
    document.body.classList.add('r3d','scene');
    const {tutorial}=await import('./js/eclipse/tutorials.js');
    window.begin=(id,archive,dispatch="sound")=>tutorial(id,{entry:innerWidth===435?'lamp':'well',child:{said:{door:innerWidth===435?'still':'river'}},signature:innerWidth===435?'name':'moon',seen:{dispatch,archive}},'lamp',()=>window.count++);
    window.count=0;
  });

  let count=0;
  for(const [width,height] of [[320,568],[435,640],[594,368],[951,585]]){
    await p.setViewportSize({width,height});
    for(const key of ['s1','s2','s3','s4','s5','s6','s7']){
      await p.evaluate(key=>begin(key,innerWidth===435?'paper':'cuff'),key);
      await watchInsert(p,key==='s6'&&width===435?1:0);
      if(key==='s6'){
        assert.equal(await p.evaluate(()=>window.count),count);
        await watchInsert(p);
      }
      assert.equal(await p.evaluate(()=>window.count),++count);
    }
    console.log('Term evidence passed',width,height);
  }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
