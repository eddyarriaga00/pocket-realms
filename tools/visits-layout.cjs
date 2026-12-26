const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await (process.env.CHROMIUM?chromium.launch({executablePath:process.env.CHROMIUM}):webkit.launch({executablePath:process.env.WEBKIT}));
  try{
    const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://**',r=>r.abort());
    await p.route('**/visit-test',r=>r.fulfill({contentType:'text/html',body:
      '<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="css/eclipse.css"><body class="r3d forestPath">'}));
    await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/visit-test');
    if(process.env.FOCUS)await p.evaluate(()=>document.body.classList.add('hudFocus'));
    for(const [width,height] of [[435,640],[640,435],[382,580],[594,368],[669,867],[951,585],[385,571],[669,951],[951,669]]){
      await p.setViewportSize({width,height});
      for(const [x,z,index] of [[415,205.5,0],[418.2,196.5,1],[414.5,196.5,0],[418.2,196.5,2]]){
        const bounds=await p.evaluate(async([x,z,index])=>{
          const {visit,nearbyVisits}=await import('./js/eclipse/evenings.js');
          const f={age:16,step:15,seasons:true,seen:{shaving:true,shelter:true},dawn:{}};
          visit(f,nearbyVisits(f,x,z),()=>{},()=>{});
          const d=document.querySelector('#betweenBells');
          d.querySelectorAll('div button')[index].click();
          if(index===2)d.querySelector('div button').click();
          const top=document.querySelector('#storyInsert')||d;
          const buttons=[...top.querySelectorAll('button')].map(b=>b.getBoundingClientRect());
          const result=[top.scrollWidth-top.clientWidth,top.offsetHeight-innerHeight,
            buttons.every((b,i)=>b.height>=44&&b.width>=44&&buttons.slice(i+1).every(o=>
              b.bottom<=o.top||b.right<=o.left||o.right<=b.left||o.bottom<=b.top))];
          top.close();d.remove();return result;
        },[x,z,index]);
        assert.ok(bounds[0]<=1&&bounds[1]<=1&&bounds[2],JSON.stringify({width,height,x,z,index,bounds}));
      }
    }
    assert.deepEqual(errors,[]);
    console.log(browser.browserType().name(),'36 activity layouts passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
