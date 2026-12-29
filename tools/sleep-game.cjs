// The real bedtime flow in the game at Duo sizes: framing, early and late Skip, and cleanup.
// node tools/sleep-game.cjs http://127.0.0.1:48252   (BROWSER=chromium EXE=path, SHOTS=dir)
const pw=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await pw[process.env.BROWSER||'webkit'].launch({executablePath:process.env.EXE,
    args:process.env.BROWSER==='chromium'?['--use-angle=metal','--ignore-gpu-blocklist']:[]});
  try{
    const page=await browser.newPage({viewport:{width:382,height:580},hasTouch:true,serviceWorkers:'block'});
    page.setDefaultTimeout(150000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL/i.test(m.text()))errors.push(m.text().slice(0,300))});
    await page.route('https://**',r=>r.abort());
    await page.route('**/js/game.js*',async r=>{
      const res=await r.fetch();
      await r.fulfill({response:res,body:await res.text()+'\nwindow.__bed={beginRest,mkPiece,P,get s(){return sleeping?.bed}};'});
    });
    await require('./legacy-slot.cjs')(page); // a made-up save in a throwaway profile
    await page.goto((process.argv[2]||'http://127.0.0.1:48252')+'/play.html?nodive');
    await page.waitForSelector('#start.ready');await page.tap('#tapGo');
    await page.waitForFunction(()=>window.__bed&&window.__r3&&JSON.parse(render_game_to_text()).started);
    await page.waitForTimeout(1500);
    for(const sel of ['#cineSkip','[data-talk=accept]','body.cut #cutSkip']){
      if(await page.isVisible(sel))await page.tap(sel);
      await page.waitForTimeout(750);
    }
    await page.evaluate(()=>{
      const {P,mkPiece}=__bed;
      // Use the campaign free-roam rig and a real placed bed.
      P.stats.lostForest={...P.stats.lostForest,campaign:true,mode:'standard',step:9,done:true,seen:{}};
      window.bunk=mkPiece(P.x+26,P.y,'hbed');
    });
    const rows=[];
    for(const [w,h,label] of [[382,580,'closed'],[669,951,'portrait'],[951,669,'landscape']]){
      await page.setViewportSize({width:w,height:h});await page.waitForTimeout(1500);
      for(const stop of [.4,1.4,2.3,3.6,6.4,null]){
        const start=await page.evaluate(()=>{const {P}=__bed;__bed.beginRest(window.bunk,false,()=>{});return [P.x,P.y]});
        let held;
        if(stop!==null){
          // Hold the clock so the picture and the projection belong to one moment.
          await page.evaluate(t=>new Promise(done=>{
            const s=__bed.s;let at=0;
            const step=()=>{at=Math.min(t,at+.06);if(at<t)requestAnimationFrame(step);else done()};
            Object.defineProperty(s,'t',{configurable:true,get:()=>at,set(){}});step();
          }),stop);
          await page.waitForTimeout(900);
          held=await page.evaluate(()=>{
            const s=__bed.s,c=__r3.camera,me=__r3.chars.get(__bed.P).ch;
            c.updateMatrixWorld();
            const floor=me.ch?0:__r3.hRaw(s.x,s.z),ndc=v=>{v.project(c);return Math.max(Math.abs(v.x),Math.abs(v.y))};
            const V=__r3.T.Vector3;
            const head=me.bones['DEF-head'].getWorldPosition(new V());
            const corners=[-1,1].flatMap(x=>[-1,1].map(z=>new V(s.x+x*s.width/2,floor+s.y,s.z+z*s.length/2)));
            return {bed:Math.max(...corners.map(ndc)),head:ndc(head.clone()),cloth:me.mesh.material.userData.restTop?.value,
              hud:getComputedStyle(document.querySelector('#hud')).display};
          });
          if(process.env.SHOTS)await page.screenshot({path:`${process.env.SHOTS}/real-${label}-${stop}.png`});
          await page.tap('#skipRest');
        }else await page.waitForFunction(()=>!__bed.s);
        await page.waitForTimeout(1400);
        const after=await page.evaluate(()=>{
          const {P}=__bed,c=__r3.camera,me=__r3.chars.get(P).ch;
          return {p:[P.x,P.y],off:Math.hypot(me.root.position.x-P.x/16,me.root.position.z-P.y/16),tip:Math.abs(me.root.rotation.x),
            fov:c.fov,base:c.userData.fov0,cloth:me.mesh.material.userData.restTop?.value??-1e5,eyes:!!me.sleepEyes,
            panel:!document.querySelector('#sleepfx').classList.contains('on')};
        });
        const id=label+' stop '+stop;
        rows.push({id,...held&&{bed:+held.bed.toFixed(2),head:+held.head.toFixed(2)},fov:+after.fov.toFixed(1)});
        if(held){
          assert.equal(held.hud,'none',id);
          assert.ok(held.head<.95,id+' head out of frame '+held.head);
          if(stop>=1.4&&stop<=3.6)assert.ok(held.bed<1,id+' bed out of frame '+held.bed);
        }
        assert.deepEqual(after.p,start,id+' player moved');
        assert.ok(after.off<.02&&after.tip<.2,id+' rig not restored');
        assert.ok(Math.abs(after.fov-after.base)<.1,id+' lens stayed '+after.fov);
        assert.ok(after.cloth<-1e4&&!after.eyes&&after.panel,id+' sleep state left behind');
      }
    }
    console.table(rows);
    assert.deepEqual(errors,[]);
    console.log('sleep game: ok');
  }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exit(1)});
