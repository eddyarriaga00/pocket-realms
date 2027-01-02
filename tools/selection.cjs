// Exercise the actual touch picker and both missing-art recovery paths.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8175';
(async()=>{
  const browser=await webkit.launch();
  try {
    for(const [width,height] of [[440,956],[375,667],[320,568],[435,640],[640,435]]){
      const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[],models=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('request',r=>{if(r.url().includes('.glb'))models.push(r.url())});
      if(width===320)await p.route('**/age-12-3-face.webp',r=>r.abort());
      await p.goto(base+'/play.html?nochild');
      await p.tap('#start.ready #tapGo');
      await p.waitForFunction(()=>[...document.querySelectorAll('[data-hero] img')].filter(i=>i.naturalWidth).length===6);
      assert.equal(await p.locator('#heroAge').textContent(),'Age 12');
      assert.equal(await p.locator('#optAvatar .closeup').count(),width===320?5:6);
      await p.tap('[data-hero="3"]');
      assert.equal(await p.inputValue('#name'),'Vivi');
      for(const [button,close] of [['#pickOutfits',false],['#pickFaces',true]]){
        await p.tap(button);
        await p.waitForFunction(()=>[...document.querySelectorAll('[data-hero] img')].every(i=>i.complete&&i.naturalWidth));
        assert.equal(await p.locator(button).getAttribute('aria-pressed'),'true');
        assert.equal(await p.locator('#optAvatar .closeup').count(),close?(width===320?5:6):0);
        assert.equal(await p.locator('[data-hero][aria-pressed=true]').getAttribute('data-hero'),'3');
        assert.equal(await p.inputValue('#name'),'Vivi');
        assert.ok(await p.evaluate(()=>document.querySelector('#creator').scrollWidth<=innerWidth));
        await p.screenshot({path:'/tmp/realms-'+(close?'faces-':'outfits-')+width+'.png'});
      }
      assert.deepEqual(models,[]);
      assert.deepEqual(errors,[]);
      await p.close();
    }
    const p=await browser.newPage({serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/textures/eclipse/childhood.webp',r=>r.abort());
    await p.goto(base+'/tools/knight.html?capture&age=12');
    await p.waitForFunction(()=>window.knight?.ch.mantle);
    assert.ok(await p.evaluate(()=>knight.ch.look.age===12&&!!knight.ch.mesh.geometry.attributes._flow));
    assert.deepEqual(errors,[]);
    console.log('Touch selection, name retention, deferred world loading and missing-art recovery passed.');
  }finally{await browser.close()}
})();
