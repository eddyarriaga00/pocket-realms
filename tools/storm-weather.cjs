// Run with a fresh context. Observe actual WebGL updates, not the configured weather budget.
const assert=require('node:assert/strict');
const {webkit}=require('playwright');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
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
        const restore=['intensity','rain'].map(key=>[key,Object.getOwnPropertyDescriptor(clock,key)]);
        const set=value=>{
          for(const [key] of restore)Object.defineProperty(clock,key,{configurable:true,get:()=>key==='rain'?value>0:value,set(){}});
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
          const active=geo.instanceCount;
          const bytes=written;
          if(!attr.array.every(Number.isFinite)||gl.isContextLost())throw Error('invalid weather buffer');
          Object.defineProperty(G3,'lightWeather',{configurable:true,value:true});
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          const reduced=geo.instanceCount,reducedBytes=written;
          set(0);await wait(false);
          written=0;await new Promise(requestAnimationFrame);
          return {active,bytes,reduced,reducedBytes,dry:written};
        }finally{
          gl.bufferSubData=upload;
          Object.defineProperty(G3,'lightWeather',light);
          for(const [key,desc] of restore)if(desc)Object.defineProperty(clock,key,desc);else delete clock[key];
        }
      });
      console.log(width,stats);
      assert.equal(stats.active,760);
      assert.equal(stats.bytes,stats.active*12);
      assert.equal(stats.reduced,Math.round(stats.active*.42));
      assert.equal(stats.reducedBytes,stats.reduced*12);
      assert.equal(stats.dry,0);
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
