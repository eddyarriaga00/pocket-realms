// Run with a fresh context. Observe actual WebGL updates, not the configured weather budget.
const assert=require('node:assert/strict');
const {webkit}=require('playwright');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const errors=[];
    const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed|context lost/i.test(m.text()))errors.push(m.text())});
    await p.route('https://**',r=>r.abort());
    await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html',{waitUntil:'domcontentloaded'});
    await p.tap('#start.ready #tapGo');
    await p.selectOption('#storyStart','age13');
    await p.tap('#enter');
    await p.waitForFunction(()=>window.__r3?.camera&&window.__game?.P.stats.lostForest&&!__game.paused,null,{timeout:65000});
    for(const [width,height] of [[435,640],[640,435]]){
      await p.setViewportSize({width,height});
      const stats=await p.evaluate(async()=>{
        const {clock}=__game;
        const {rainfall}=await import('./js/r3d/wet-surfaces.js');
        const rain=__r3.scene.getObjectByName('Windblown rain');
        const geo=rain.geometry,attr=geo.attributes.dropPosition;
        const {G3}=__game;
        const light=Object.getOwnPropertyDescriptor(G3,'lightWeather');
        const gl=__r3.R.getContext(),upload=gl.bufferSubData;
        let written=0;
        gl.bufferSubData=function(target,offset,src,start,count){
          if(src===attr.array)written=(count||src.length)*src.BYTES_PER_ELEMENT;
          return upload.apply(this,arguments);
        };
        const restore=['intensity','rain','snow','blizzard'].map(key=>[key,Object.getOwnPropertyDescriptor(clock,key)]);
        const set=value=>{
          for(const [key] of restore)Object.defineProperty(clock,key,{configurable:true,get:()=>key==='rain'?value>0:key==='intensity'?value:false,set(){}});
        };
        const wait=async wet=>{
          for(let i=0;i<390;i++){
            await new Promise(requestAnimationFrame);
            const {k,vis}=__r3.rainDbg();
            if(wet ? vis&&k>.92&&written : !vis&&k<.02)return;
          }
          throw Error('Storm failed to settle');
        };
        try{
          set(1);await wait(true);
          const active=geo.instanceCount,impact=rainfall.value;
          const bytes=written;
          if(!attr.array.every(Number.isFinite)||gl.isContextLost())throw Error('invalid weather buffer');
          Object.defineProperty(G3,'lightWeather',{configurable:true,value:true});
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          const reduced=geo.instanceCount,reducedBytes=written;
          set(0);await wait(false);
          written=0;await new Promise(requestAnimationFrame);
          return {active,bytes,reduced,reducedBytes,dry:written,impact,settled:rainfall.value,film:__r3.rainDbg().wet};
        }finally{
          gl.bufferSubData=upload;
          Object.defineProperty(G3,'lightWeather',light);
          for(const [key,desc] of restore)if(desc)Object.defineProperty(clock,key,desc);else delete clock[key];
        }
      });
      console.log(width,stats);
      assert.equal(stats.active,1100);
      assert.equal(stats.bytes,stats.active*12);
      assert.equal(stats.reduced,319);
      assert.equal(stats.reducedBytes,stats.reduced*12);
      assert.equal(stats.dry,0);
      assert.ok(stats.impact>.4 && stats.film>.05,'wet ground lingers after the rain');
      assert.equal(stats.settled,0,'no new rings in dry weather');
    }
    // Elias's roof keeps its footprint dry and takes impacts of its own.
    // A throwaway profile: finish its chapter to leave the ward for the cottage clearing.
    await p.setViewportSize({width:435,height:640});
    await p.evaluate(()=>{__game.P.stats.lostForest.done=true});
    const roof=await p.evaluate(async()=>{
      const {clock,P,G3}=__game;
      // Keep the isolated player on the porch during the wind reversals.
      const hold=()=>{P.x=440.5*16;P.y=204*16;P.vx=P.vy=0};
      for(const [key,value] of [['intensity',1],['rain',true],['snow',false],['blizzard',false]])Object.defineProperty(clock,key,{configurable:true,get:()=>value,set(){}});
      const frames=async n=>{for(let i=0;i<n;i++){hold();await new Promise(requestAnimationFrame)}};
      const rain=__r3.scene.getObjectByName('Windblown rain');
      const splashes=__r3.scene.getObjectByProperty('uuid',rain.parent.children.find(o=>o.isInstancedMesh&&o.instanceColor?.count===160).uuid);
      await frames(300);
      const base=__r3.scene.getObjectByName('cottage').parent.position.y;
      const a=rain.geometry.attributes.dropPosition.array;
      let under=0,over=0,roofHits=0;
      for(let f=0;f<40;f++){
        await frames(1);
        for(let i=0;i<rain.geometry.instanceCount;i++){
          const x=a[i*3],y=a[i*3+1],z=a[i*3+2];
          if(Math.abs(x-440.5)<9&&z>189.4&&z<202.6){
            if(y<base+6.99-.441*Math.abs(x-440.5)-.01)under++;else over++;
          }
        }
        for(let i=0;i<splashes.count;i++){
          const m=splashes.instanceMatrix.array,x=m[i*16+12],y=m[i*16+13],z=m[i*16+14];
          if(Math.abs(x-440.5)<9&&z>189.4&&z<202.6&&Math.abs(y-.035-(base+6.99-.441*Math.abs(x-440.5)))<.02)roofHits++;
        }
      }
      // Whole streaks, not only heads: lean them into each eave with a hard crosswind.
      const sizes=rain.geometry.attributes.dropSize,tail=rain.material.uniforms.tail.value;
      const old=['wind','front'].map(key=>[key,Object.getOwnPropertyDescriptor(clock,key)]);
      let through=0,crossing=0,lean=0;
      for(const direction of [2,6]){
        for(const [key,value] of [['wind',5],['front',{direction}]])Object.defineProperty(clock,key,{configurable:true,get:()=>value,set(){}});
        await frames(150);
        lean=Math.max(lean,Math.abs(tail.x));
        for(let f=0;f<120;f++){
          await frames(1);
          for(let i=0;i<rain.geometry.instanceCount;i++){
            const stretch=sizes.getY(i);
            for(let k=0;k<=8;k++){
              const e=stretch*k/8,x=a[i*3]+tail.x*e,y=a[i*3+1]+tail.y*e,z=a[i*3+2]+tail.z*e;
              if(y<0||Math.abs(x-440.5)>=9.12||z<=189.28||z>=202.72)continue;
              crossing++;
              if(y<base+6.99-.441*Math.abs(x-440.5)-.06){through++;break}
            }
          }
        }
      }
      for(const [key,desc] of old)if(desc)Object.defineProperty(clock,key,desc);else delete clock[key];
      await frames(60);
      const u=rain.material.uniforms,gusts=u.gust.value.w,lamp=u.lamp.value.w;
      const gentle=Object.getOwnPropertyDescriptor(G3,'gentle');
      Object.defineProperty(G3,'gentle',{configurable:true,value:true});
      await frames(3);
      // The chapter card can hold rendering for a while, so wait for a fresh frame.
      const until=async test=>{for(let i=0;i<900&&!test();i++)await frames(1)};
      await until(()=>u.gust.value.w===0);
      await frames(30);
      const still=u.gust.value.w;
      let crown=0;
      for(let i=0;i<splashes.count;i++)crown=Math.max(crown,Math.abs(splashes.instanceMatrix.array[i*16+5]));
      Object.defineProperty(G3,'gentle',gentle);
      const inside=Object.getOwnPropertyDescriptor(G3,'indoor');
      Object.defineProperty(G3,'indoor',{configurable:true,value:true});
      await until(()=>!rain.visible&&!splashes.count);
      const indoor={visible:rain.visible,splashes:splashes.count};
      Object.defineProperty(G3,'indoor',inside);
      const winter=[];
      for(const key of ['snow','blizzard']){
        await until(()=>rain.visible);
        if(!rain.visible)throw Error('Rain never returned before '+key);
        Object.defineProperty(clock,key,{configurable:true,value:true});
        await frames(4);
        winter.push(rain.visible||splashes.count>0);
        Object.defineProperty(clock,key,{configurable:true,value:false});
      }
      return {winter,through,crossing,lean,under,over,roofHits,lid:__r3.rainDbg().roofs[0]-base,at:[P.x/16,P.y/16],gusts,lamp,still,crown,indoor};
    });
    console.log('cottage',roof);
    assert.ok(Math.abs(roof.lid-6.99)<.001);
    assert.deepEqual(roof.winter,[false,false]);
    assert.equal(roof.under,0);
    assert.ok(roof.crossing>0&&roof.lean>.05);
    assert.equal(roof.through,0);
    assert.ok(roof.over>0&&roof.roofHits>0&&roof.gusts>0&&roof.lamp>0);
    assert.equal(roof.still,0);
    assert.equal(roof.crown,0);
    assert.deepEqual(roof.indoor,{visible:false,splashes:0});
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
