// BASE=http://127.0.0.1:8244 node tools/kitchen.cjs
// Follow a real doorway handoff. The dialogue closes before the black frame.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const beat=CHILD.findIndex(b=>b.key==='lastSupper');
  const base=process.env.BASE||'http://127.0.0.1:8244';
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const wide of [true,false]){
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error|save could not/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await p.addInitScript(({beat,at,wide})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const child={v:6,beat,intro:1,horse:1,said:{turnedCup:true,sharedDaikon:true}};
        const lostForest={campaign:true,edition:1,step:0,age:12,mode:'standard',child};
        const trailBonds={dog:{level:2,day:1,adopted:true,order:'follow',signal:'tap',affection:4}};
        if(!wide)localStorage.setItem('pocketrealms.focusHud','1');
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:at[0]*16,y:at[1]*16,
          hp:100,maxHp:100,inv:{wood:7},food:90,warm:100,lvl:4,floor:1,t:.31,day:1,stats:{lostForest,trailBonds}}));
      },{beat,at:CHILD[beat].to,wide});
      const start=async()=>{
        await p.tap('#start.ready #tapGo',{timeout:60000});
        await p.waitForSelector('#boot',{state:'hidden',timeout:60000});
      };
      const next=()=>p.locator('#forestScene footer button').first().tap();
      const kitchen=()=>p.waitForSelector('#forestScene[open] p:has-text("sticky")');
      await p.goto(base+'/play.html');await start();
      await p.locator('#bUse').filter({hasText:CHILD[beat].verb}).tap();
      await p.waitForSelector('#forestScene[open] p:has-text("bolt")');
      await p.waitForTimeout(wide?1400:260);
      await p.evaluate(()=>{
        const {camera}=__r3;
        let last=camera.position.clone();
        window.track={max:0,frames:0,flash:false};
        function capture(){
          if(__game.G3.indoor)return;
          if(document.body.classList.contains('cottageFade')&&getComputedStyle(document.querySelector('#hud')).visibility!=='hidden')track.flash=true;
          track.max=Math.max(track.max,last.distanceTo(camera.position));
          last.copy(camera.position);track.frames++;
          requestAnimationFrame(capture);
        }
        capture();
      });
      await next();
      const walk=p.locator('#bUse').filter({hasText:'Walk'});
      await walk.waitFor();
      await p.waitForTimeout(1300);
      const shot=async tag=>{
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+(wide?'wide':'tall')+'-'+tag+'.png'});
      };
      await shot('mat');
      const progress=()=>p.evaluate(()=>__game.P.stats.lostForest.child.dialogue?.distance);
      assert.equal(await progress(),0);
      const drag=(type,y)=>p.evaluate(([type,y])=>{
        const target=__r3.canvas;
        const point={target,identifier:23,clientX:innerWidth*.21,clientY:innerHeight*y};
        target.dispatchEvent(Object.assign(new Event('touch'+type,{bubbles:true,cancelable:true}),
          {touches:type==='end'?[]:[point],changedTouches:[point]}));
      },[type,y]);
      await drag('start',.74);await drag('move',.42);
      await p.waitForFunction(()=>__game.P.stats.lostForest.child.dialogue?.distance>.24);
      await drag('end',.42);
      await p.waitForTimeout(620);
      const stopped=await progress();
      await shot('rug');
      assert.ok(stopped>.24&&stopped<.8);
      await p.waitForTimeout(250);
      assert.equal(await progress(),stopped);
      const fade=await p.evaluate(()=>track);
      // Simulate the phone closing the page while the child is still on the rug.
      await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
      await p.reload();await start();
      await walk.waitFor();
      assert.equal(await progress(),stopped);
      await walk.tap();await kitchen();
      assert.ok(fade.frames>1&&fade.max<.18&&!fade.flash,JSON.stringify(fade));
      const sample=async()=>{
        await p.waitForFunction(()=>__r3.scene.getObjectByName('Tea kettle')?.visible);
        return p.evaluate(async()=>{
          const {chars,camera,T,scene}=__r3;
          const keeper=[...chars].find(([actor,o])=>actor.name==='Elias'&&o.ch?.root.visible)[1].ch;
          const pot=scene.getObjectByName('Tea kettle');
          const last=camera.position.clone(),start=last.clone(),q=camera.quaternion.clone(),v=new T.Vector3();
          const anchor=pot.getWorldPosition(new T.Vector3());
          let travel=0,largest=0,turn=0,slip=0;
          for(let i=0;i<170;i++){
            await new Promise(requestAnimationFrame);
            largest=Math.max(largest,last.distanceTo(camera.position));
            travel+=last.distanceTo(camera.position);
            last.copy(camera.position);
            turn=Math.max(turn,q.angleTo(camera.quaternion));
            slip=Math.max(slip,pot.getWorldPosition(v).distanceTo(anchor));
          }
          const targets=['DEF-head','DEF-handR','DEF-handL'].map(k=>keeper.bones[k]).concat(pot);
          const framed=targets.every(obj=>{
            obj.getWorldPosition(v).project(camera);
            return Math.abs(v.x)<.95&&Math.abs(v.y)<.87&&Math.abs(v.z)<1;
          });
          return {largest,turn,slip,framed,reversal:travel-start.distanceTo(last)};
        });
      };
      for(const visit of ['door','reload']){
        if(visit==='reload'){await p.reload();await start();await kitchen()}
        const held=await sample();
        console.log(wide?'landscape':'portrait',visit,fade,held);
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+(wide?'wide':'tall')+'-'+visit+'.png'});
        assert.ok(held.framed&&held.largest<.04&&held.slip<.001&&held.turn<.002&&held.reversal<.002);
      }
      await next();await p.waitForSelector('.teaLive .mk-hold');
      assert.deepEqual(await p.evaluate(()=>[__tea.i,...__tea.lv,__game.P.stats.trailBonds.dog.order]),[0,0,0,'follow']);
      assert.deepEqual(errors,[]);
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
