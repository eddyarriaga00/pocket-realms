// WebKit smoke test with an isolated older free-roam slot. The only hook
// moves the hero between sites. Use the real clock, water, and ice lifetime.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');

(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await browser.newPage({viewport:{width:640,height:435},deviceScaleFactor:2,
      isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.setDefaultTimeout(45000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{
      if(/shader error|validation_status|invalid_operation|frame failed|context lost/i.test(m.text()))errors.push(m.text());
    });
    const calm=!!process.env.GENTLE;
    if(calm)await p.addInitScript(()=>localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true})));
    await p.route('https://**',r=>r.abort());
    await p.route('**/js/game.js*',async r=>{
      const res=await r.fetch();
      await r.fulfill({response:res,body:await res.text()+'\nwindow.walkToSurface=(x,z)=>forestPlace(x*T,z*T);'});
    });
    await p.addInitScript(()=>{
      const child={v:'6',intro:1,beat:'1',i:0,o:[0],keptJar:true,said:[],seen:[]};
      const lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',away:true,child};
      const stats={lostForest,festDay:new Date().toDateString(),wep:{cur:'blade',own:['blade','fist']}};
      localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,name:'Ren',
        x:435*16,y:227*16,hp:100,maxHp:100,food:90,warm:94,lvl:4,xp:12,day:4,t:.08,inv:{berry:3},stats}));
    });
    await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html?nogate');
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__r3?.heroReady()&&window.walkToSurface);
    if(process.env.SHOTS)fs.mkdirSync(process.env.SHOTS,{recursive:true});
    async function visit(name,x,z,yaw){
      await p.evaluate(([x,z,yaw])=>{
        window.walkToSurface(x,z);
        Object.assign(__r3.cam,{yaw,yawTo:null,pitch:.36,pitchTo:null,dist:4.6,distT:4.6,manualAt:performance.now()});
      },[x,z,yaw]);
      await p.waitForFunction(()=>__game.P.iT<=0);
      await p.waitForFunction(ice=>{
        const path=__r3.scene.getObjectByName('Cryo path');
        return path&&(ice?path.count>0:path.count===0);
      },name==='coast');
      const ok=await p.evaluate(()=>{
        const r=__r3.renderer,ice=__r3.scene.getObjectByName('Cryo path');
        return !r.getContext().isContextLost() && __r3.heroReady() &&
          ice.count<=ice.instanceMatrix.count && ice.instanceMatrix.array.every(Number.isFinite) &&
          !r.info.programs.some(program=>program.diagnostics?.runnable===false);
      });
      assert.ok(ok,name+' has a valid renderer and instance buffer');
      if(name==='coast'){
        const peaks=await p.evaluate(()=>{
          const fields=[];
          __r3.scene.traverse(o=>{
            if(!o.userData.far)return;
            for(const m of o.children){
              const {position,slopeSnow}=m.geometry.attributes;
              if(!slopeSnow)continue; // the lower silhouette strips
              let bare=false,ice=false;
              for(let i=0;i<slopeSnow.count;i++){
                const n=Math.hypot(slopeSnow.getX(i),slopeSnow.getY(i),slopeSnow.getZ(i));
                if(Math.abs(n-1)>.01)throw Error('Invalid mountain normal');
                if(slopeSnow.getW(i)>.75)ice=true;
                if(slopeSnow.getW(i)===0)bare=true;
              }
              fields.push(position.count===slopeSnow.count&&bare&&ice);
            }
          });
          return fields;
        });
        assert.equal(peaks.length,13);
        assert.ok(peaks.every(Boolean),'each massif has both snow and bare rock');
      }
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg',quality:92});
    }
    await visit('ford',435,226.9,-.65);
    // Sample the actual material after WebKit has linked and drawn it.
    const river=await p.evaluate(async()=>{
      const mesh=__r3.scene.getObjectByName('River current');
      if(!mesh?.visible||!mesh.parent.visible)throw Error('river missing at ford');
      const u=__r3.renderer.properties.get(mesh.material).uniforms;
      const time=u.uFlowTime.value;
      for(let i=0;i<8;i++)await new Promise(requestAnimationFrame);
      return {moving:time!==u.uFlowTime.value,calm:!!__game.G3.gentle,
        weather:[u.uRiverRain.value,u.uRiverFrost.value]};
    });
    assert.equal(river.calm,calm);
    assert.equal(river.moving,!calm,'current follows Reduce Motion');
    assert.ok(river.weather.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
    await p.setViewportSize({width:435,height:640});
    await visit('coast',453.7,228,-2.1);
    await p.setViewportSize({width:640,height:435});
    await visit('return',440.5,209,.02);
    assert.deepEqual(errors,[]);
    console.log('Forest stream, Cryo crossing, thaw and rotation passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
