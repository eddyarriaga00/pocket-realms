// BASE=http://127.0.0.1:48252 WEBKIT=... node tools/story-doors.cjs
// Disposable story saves. Stage the approach, then move only with the stick.
// Verify actual room identity: the ward boundary can turn a hall into a generic lodging.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:48252', shots=process.env.SHOTS;
// Check rendered coordinates on both sides. A remote room can look fine in
// stills while both the camera and character teleport in the frame between.
async function observe(page){
  await page.evaluate(()=>{
    const {chars,scene,camera,T}=__r3;
    const {P,room}=__game;
    const cottage=scene.getObjectByName('keeperHome');
    const blanket=cottage?.getObjectByName('Bridge moon and keeper sun');
    const visible=o=>{
      while(o&&o!==scene){if(!o.visible)return false;o=o.parent}
      return o===scene;
    };
    const vector=()=>new T.Vector3();
    const hero=()=>chars.get(P).ch.root.getWorldPosition(vector());
    const anchor=blanket?.getWorldPosition(vector());
    const shell=scene.getObjectByName('Door leaf hinge').parent;
    const floor=cottage.getWorldPosition(vector()).y;
    const scar=scene.getObjectByName('Eclipse scar');
    if(Math.abs(shell.getWorldPosition(vector()).y+.87-floor)>.005)throw Error('porch missed the floor');
    if(!scar||Math.abs(scar.getWorldPosition(vector()).y-floor)>.01)throw Error('scar floating above boards');
    const result={frames:0,crossings:0,step:0,camera:0,turn:0,drift:0,missing:0,hidden:0};
    let pos=hero(),eye=camera.position.clone(),q=camera.quaternion.clone(),inside=!!room.view(),raf;
    function sample(){
      const next=hero();
      if(!!room.view()!==inside){inside=!inside;result.crossings++}
      result.frames++;
      result.step=Math.max(result.step,next.distanceTo(pos));
      result.camera=Math.max(result.camera,camera.position.distanceTo(eye));
      result.turn=Math.max(result.turn,camera.quaternion.angleTo(q));
      if(!visible(blanket))result.missing++;
      else result.drift=Math.max(result.drift,blanket.getWorldPosition(vector()).distanceTo(anchor));
      if(!visible(chars.get(P).ch.root))result.hidden++;
      pos=next;eye.copy(camera.position);q.copy(camera.quaternion);
      raf=requestAnimationFrame(sample);
    }
    sample();
    window.endSample=()=>{cancelAnimationFrame(raf);return result};
  });
}
async function check(page){
  const track=await page.evaluate(()=>window.endSample());
  console.log('Cottage',track);
  assert.equal(track.crossings,2);
  assert.ok(track.frames>8&&track.step<.42&&track.camera<.6&&track.turn<.22,'continuous walking and camera');
  assert.equal(track.missing,0,'same pair of beds outside and inside');
  assert.equal(track.hidden,0,'hero stayed visible');
  assert.ok(track.drift<.001,'furniture stayed put');
}

(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const width of [640,435])for(const ward of [false,true]){
      const page=await browser.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      page.on('console',m=>{if(/frame failed|shader error|context lost/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await page.addInitScript(ward=>{
        const lostForest={campaign:true,edition:1,mode:'standard',step:ward?12:5,age:ward?14:12,away:false,done:false,dawn:{intro:1,road:1},child:{done:true,said:{cricket:'Pip'}},seen:{farewell:'wrist'}};
        const k='pocketrealms.save.v2';
        if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({v:3,wv:3,name:'Aster',x:440.5*16,y:203*16,hp:100,maxHp:100,food:90,warm:100,inv:{wood:7,coin:50},
          lvl:4,floor:1,maxFloor:1,t:.31,day:1,stats:{lostForest}}));
      },ward);
      // A late shell used to include the raised floor twice. Exercise
      // both asset orders against the same door and save.
      if(!ward&&width===435)await page.route('**/cottage.glb*',async route=>{
        await new Promise(resolve=>setTimeout(resolve,2400));
        await route.continue();
      });
      await page.goto(base+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#boot',{state:'hidden'});
      await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
      await page.waitForTimeout(1600);

      const shot=async name=>{
        if(shots)await page.screenshot({path:shots+'/'+width+'-'+name+'.jpg'});
      };
      const cross=into=>page.evaluate(async into=>{
        const {P,room}=__game,target=__r3.canvas;
        function send(type,y){
          const pt={identifier:1,clientX:innerWidth*.21,clientY:innerHeight*y,target};
          target.dispatchEvent(Object.assign(new Event('touch'+type,{bubbles:true,cancelable:true}),
            {touches:type==='end'?[]:[pt],changedTouches:[pt]}));
        }
        send('start',.74);
        send('move',into?.4:1);
        const start=performance.now();
        try{
          while(performance.now()-start<8500){
            await new Promise(requestAnimationFrame);
            const v=room.view();
            if(into?v&&P.y/16-v.y<8.6:!v)return;
          }
          throw Error('Stopped at '+P.x/16+', '+P.y/16);
        }finally{send('end',.74)}
      },into);
      for(const [id,x,z,yaw] of ward?[['washHome',415.43,196.5,Math.PI],['herbHall',417.57,202.5,0],['starHall',416.5,194,-Math.PI/2]]:[['keeperHome',440.5,203,-Math.PI/2]]){
        console.log(width,id);
        await page.evaluate(([x,z,yaw])=>{
          const p=__game.P;
          Object.assign(p,{x:x*16,y:z*16,angle:yaw,face:yaw===0?'right':yaw>0?'left':'up'});
          __r3.stage(yaw,true,.25);
        },[x,z,yaw]);
        await page.waitForTimeout(950);
        assert.equal(await page.evaluate(()=>__game.G3.doorway?.home),id);
        await shot(id+'-open');
        try{
          if(id==='keeperHome')await observe(page);
          await cross(true);
          await page.waitForTimeout(420);
          await shot(id+'-in');
          assert.equal(await page.evaluate(()=>__game.room.view()?.key),id);
          await cross(false);
          await page.waitForTimeout(620);
          await shot(id+'-out');
          if(id==='keeperHome')await check(page);
          assert.deepEqual(await page.evaluate(()=>{
            const f=__game.P.stats.lostForest;
            return [!!f.away,f.step,f.child.said.cricket,__game.P.inv.wood];
          }),[false,ward?12:5,'Pip',7]);
          assert(await page.evaluate(([x,z])=>Math.hypot(__game.P.x/16-x,__game.P.y/16-z)<2,[x,z]));
        }catch(e){
          await shot(id+'-failure');console.log('FAILED',id,e.message);process.exitCode=1;
        }
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
