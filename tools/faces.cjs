// node tools/faces.cjs [local server URL]
const {webkit}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await webkit.launch();
  try {
    const p=await browser.newPage({viewport:{width:780,height:380}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    for(let id=1;id<=6;id++){
      await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/tools/faces.html?id='+id);
      await p.waitForFunction(()=>window.inspectFaces);
      const [hero,speaker,startled]=await p.evaluate(()=>inspectFaces());
      assert.ok(hero.every(x=>x===0),'The original face must stay neutral');
      assert.ok(speaker.some(x=>x>.2),'Missing smile');
      assert.ok(startled.some(x=>x>.45),'Missing worried expression');
      assert.notDeepEqual(speaker,startled);
      const {checked,vertices}=await p.evaluate(()=>checkBounds());
      assert.ok(checked>0,'Missing skinned vertices');
      assert.ok(vertices>0 && vertices<50000,'Unexpected welded vertex count for avatar '+id);
      console.log('Avatar',id,{checked,vertices});
      if(process.env.SHOTS)await p.screenshot({path:'/tmp/face'+id+'.png'});
    }
    assert.deepEqual(errors,[]);
    console.log('Independent expressions passed on all six avatars');
  } finally { await browser.close(); }
})();
