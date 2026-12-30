// BASE=http://127.0.0.1:8175 node tools/frame-churn.cjs — pixels and shader re-resolution in the live renderer.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8175';
(async()=>{
  const browser=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    page.setDefaultTimeout(90000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
    await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    await page.addInitScript(()=>{
      const key='pocketrealms.save.v2';
      if(localStorage.getItem(key))return;
      const lostForest={campaign:true,edition:1,age:18,step:21,done:true,college:true,away:false,awakened:true,defeated:true,rescue:'bridge',seen:{farewell:'wick'}};
      localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,name:'Ash',x:440*16,y:215*16,hp:118,maxHp:118,food:90,warm:98,
        lvl:7,xp:12,day:4,t:.35,inv:{wood:5},stats:{lostForest,festDay:new Date().toDateString()}}));
    });
    await page.goto(base+'/play.html');
    await page.tap('#start.ready #tapGo');
    await page.waitForFunction(()=>window.__r3?.heroReady()&&!window.__game.paused);
    await page.waitForTimeout(5000);
    const result=await page.evaluate(async()=>{
      const T=await import('/js/vendor/three.module.min.js'),R=__r3.renderer,size=128;
      const target=new T.WebGLRenderTarget(size,size),previous=R.getRenderTarget();
      const shoot=(mesh,from)=>{
        const scene=new T.Scene();
        scene.background=new T.Color(0x406080);
        scene.add(new T.AmbientLight(0xffffff,2),new T.DirectionalLight(0xfff0d0,2),mesh);
        const camera=new T.PerspectiveCamera(45,1,.1,50);
        camera.position.set(...from);camera.lookAt(0,0,0);
        const pixels=new Uint8Array(size*size*4);
        R.setRenderTarget(target);R.render(scene,camera);
        R.readRenderTargetPixels(target,0,0,size,size,pixels);
        return pixels;
      };
      const differ=(a,b)=>a.reduce((n,v,i)=>n+(v!==b[i]),0);
      const views=[[0,3,3],[2,.4,-3],[0,-3,2]];
      const out={flat:[],trim:[],warnings:[]};
      const drawn=p=>{let n=0;for(let i=0;i<p.length;i+=4)if(p[i]!==p[0]||p[i+1]!==p[1]||p[i+2]!==p[2])n++;return n};
      // All six warning shapes at once, outline over fill, built from the game's own lines.
      const source=await (await fetch('/js/r3d/world3d.js')).text();
      const build=new Function('T','pool',source.slice(source.indexOf('const pTell = pool('),source.indexOf('const pSpike = pool('))+'return pTell');
      for(const from of views){
        const draw=single=>{
          const group=build(T,make=>make());
          group.children.forEach((m,i)=>{m.material.forceSinglePass=single;m.scale.setScalar(i%2?.6:1);m.rotation.y=(i>>1)*.7});
          return shoot(group,from);
        };
        const two=draw(false),one=draw(true);
        out.warnings.push([differ(two,one),drawn(two),drawn(one)]);
      }
      const arrows=(()=>{let found;__r3.scene.traverse(o=>{if(o.isInstancedMesh&&o.material.forceSinglePass&&o.geometry.type==='ShapeGeometry')found=o});return found})();
      const shapes=[new T.RingGeometry(.8,1,40),new T.CircleGeometry(1,40),new T.PlaneGeometry(1,1),arrows.geometry];
      for(const [i,g] of shapes.entries())for(const blending of [T.NormalBlending,T.AdditiveBlending])for(const from of views){
        const draw=single=>{
          const material=new T.MeshBasicMaterial({color:0x54ffe2,transparent:true,opacity:.5,depthWrite:false,
            fog:false,side:T.DoubleSide,blending,forceSinglePass:single});
          if(i<3){
            const mesh=new T.Mesh(g.clone().rotateX(-Math.PI/2),material);
            return shoot(mesh,from);
          }
          // Overlapping arrows, some above the eye and some below it.
          const mesh=new T.InstancedMesh(g,material,6),m=new T.Matrix4();
          for(let k=0;k<6;k++)mesh.setMatrixAt(k,m.makeRotationY(k).setPosition(.1*k-.3,(k%2?-1:1)*.2*k,.12*k-.3));
          return shoot(mesh,from);
        };
        const two=draw(false),one=draw(true);
        out.flat.push([differ(two,one),two.some((v,k)=>k%4===0&&v!==two[0])]);
      }
      const trims=[];
      __r3.scene.traverse(o=>{if(o.isMesh&&o.material.name==='582e23'&&o.geometry.attributes.color&&!o.geometry.attributes.color.array.some((v,i)=>v!==(i%4===3?255:0)))trims.push(o)});
      for(const o of trims){
        const bare=o.geometry.clone();bare.deleteAttribute('color');
        bare.computeBoundingBox();
        const c=bare.boundingBox.getCenter(new T.Vector3());
        const frame=g=>{const mesh=new T.Mesh(g,o.material);mesh.position.copy(c).negate();return shoot(mesh,[.4,.3,2.6])};
        const without=frame(bare),inked=frame(o.geometry.clone());
        out.trim.push([differ(without,inked),drawn(without),drawn(inked)]);
      }
      // Count program re-resolution over sixty live frames.
      R.setRenderTarget(previous);target.dispose();
      // Let the game settle again after those borrowed renders.
      for(let i=0;i<10;i++)await new Promise(requestAnimationFrame);
      const count=new Map(),seen=new Set();
      __r3.scene.traverse(o=>{for(const m of [].concat(o.material||[])){
        if(seen.has(m))continue;
        seen.add(m);
        const key=m.customProgramCacheKey;
        m.customProgramCacheKey=function(){const name=(o.name||o.geometry.type)+' '+m.id;count.set(name,(count.get(name)||0)+1);return key.call(this)};
      }});
      for(let i=0;i<60;i++)await new Promise(requestAnimationFrame);
      out.churn=[...count];
      return out;
    });
    assert(result.flat.every(([changed,drawn])=>!changed&&drawn),'one pass matches two, byte for byte: '+JSON.stringify(result.flat));
    const same=([changed,before,after])=>!changed&&before>200&&after>200;
    assert(result.trim.length===2&&result.trim.every(same),'both window trims are visible and unchanged: '+JSON.stringify(result.trim));
    assert(result.warnings.length===3&&result.warnings.every(same),'overlapping warnings are visible and unchanged: '+JSON.stringify(result.warnings));
    // The tilted smoke puffs still need both passes, so they are expected.
    const churn=result.churn.filter(([name,n])=>n>6&&!name.includes('hearth smoke'));
    assert.deepEqual(churn,[],'steady meshes keep their shader');
    assert.deepEqual(errors,[]);
    console.log('One-pass effects and window trim are pixel identical');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
