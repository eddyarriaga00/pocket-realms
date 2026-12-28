// Run against a local build. No real save slots or network accounts.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  const ages=process.argv.slice(2).map(Number);
  const starts=new Set();
  try{
    for(const age of ages.length?ages:[7,12,13,14,15,16,17,18]){
      const width=Number(process.env.WIDTH)||(age%2?640:435);
      const p=await browser.newPage({viewport:{width,height:1075-width},hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      p.setDefaultTimeout(45000);
      await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html',{waitUntil:'domcontentloaded'});
      await p.tap('#start.ready #tapGo');
      await p.selectOption('#storyStart',age===7?'child':age===12?'canon':'age'+age);
      await p.tap('#enter');
      if(age<=12){
        await p.tap('#chronicle.in .ch-skip');
        await p.waitForSelector('#chronicle',{state:'detached'});
        if(age===7)await p.waitForSelector('body.meadowHunt');
        else {
          // Waking is a directed close-up. The first walk begins after Get up.
          await p.locator('#bUse').filter({hasText:'Look'}).tap();
          for(let i=0;i<2;i++)await p.locator('#forestScene[open] footer button').first().tap();
          await p.waitForFunction(()=>__game.P.stats.lostForest.seen?.waking&&__game.P.stance!=='crawl');
        }
      }
      await p.waitForSelector('#boot',{state:'hidden'});
      await p.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
      await p.waitForTimeout(1700);
      const state=await p.evaluate(()=>{
        const {P,blk,questTarget}=__game,{camera,T,cam}=__r3;
        const dest=questTarget(),at=[P.x/16,P.y/16],dir=camera.getWorldDirection(new T.Vector3());
        const head=Math.atan2(dir.z,dir.x),angle=Math.atan2(dest.y-P.y,dest.x-P.x);
        const near=[0,.25,.5,.75,1].every(d=>!blk(at[0]+d*Math.cos(head),at[1]+d*Math.sin(head)));
        const arrow=document.querySelector('#quest .gps i')?._angle;
        return {at,near,title:dest.title,view:Math.cos(head-angle),face:Math.cos(P.angle-head),arrow:Number(arrow),
          distance:Math.hypot(P.y-dest.y,P.x-dest.x)/16,pitch:cam.pitch};
      });
      console.log(age,width,JSON.stringify(state));
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+age+'-'+width+'.png'});
      assert.ok(!starts.has(String(state.at)),'each opening has its own position');
      starts.add(String(state.at));
      assert.ok(state.near,'first stride is clear');
      assert.ok(state.distance>1.9,'outside the first interaction');
      assert.ok(state.face>.98,'hero faces up the screen');
      assert.ok(state.view>.94||age===7&&Math.abs(state.arrow)<.22,'face the next stop or the path around the fence');
      if(age===14){
        await p.keyboard.down('BracketLeft');
        await p.waitForTimeout(500);
        await p.keyboard.up('BracketLeft');
        await p.waitForTimeout(550);
        const view=await p.evaluate(()=>{
          dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
          return JSON.parse(localStorage.getItem('pocketrealms.save.v2')).view;
        });
        assert.ok(view&&Math.cos(view.yaw-2.78)<.99);
        await p.reload();
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
        await p.waitForTimeout(1700);
        assert.ok(await p.evaluate(v=>Math.cos(__r3.cam.yaw-v.yaw)>.999,view),'manual turn survived reload');
      }
      assert.deepEqual(errors,[]);
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
