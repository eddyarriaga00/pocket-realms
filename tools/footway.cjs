// Hold the optional stone kit while the opening loads, then check both
// playable districts in a fresh mobile WebKit context.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try{
    const p=await browser.newPage({viewport:{width:440,height:956},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',error=>errors.push(error.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    let release,requests=0;
    const hold=new Promise(resolve=>release=resolve);
    await p.route('**/footway.glb',async route=>{requests++;await hold;await route.continue()});
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('EliasBlade')&&
      __r3.scene.getObjectByName('Fieldstone')?.geometry.type==='BoxGeometry');
    assert.equal(requests,1);
    release();
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Bellstars'));
    for(const city of [false,true]){
      if(city)await p.evaluate(()=>{
        const {P}=__game;
        Object.assign(P.stats.lostForest,{step:11,age:16,defeated:true,awakened:true,line:null});
        Object.assign(P,{x:416.5*16,y:198*16,vx:0,vy:0});
      });
      await p.waitForFunction(city=>__r3.scene.getObjectByName(city?'Arlen waystars':'Fieldstone'),city);
      const counts=await p.evaluate(city=>{
        const road=__r3.scene.getObjectByName(city?'Dressed':'Fieldstone');
        const slate=road.parent.getObjectByName('Split slate');
        if(city&&slate)throw Error('Wild rocks on the school road');
        if(!city){
          const paths=__r3.scene.getObjectByName('Keeper paths').geometry;
          const {position,normal,uv,color}=paths.attributes;
          if([normal,uv,color].some(a=>a.count!==position.count||!a.array.every(Number.isFinite)))throw Error('Incomplete trail surface');
          if(position.count!==13*69+5*13*7)throw Error('Missing work paths');
          for(let i=13*69;i<position.count;i++)if(normal.getY(i)<=0)throw Error('Overturned fork '+i);
          if(!slate||slate.count<125||slate.count>170||slate.material!==road.material)
            throw Error('Missing or unbatched relief');
          const m=slate.matrix.clone(),v=slate.position.clone();
          let rise=0;
          for(let i=0;i<slate.count;i++){
            slate.getMatrixAt(i,m);
            if(!m.elements.every(Number.isFinite))throw Error('Invalid rock transform');
            for(let j=0;j<slate.geometry.attributes.position.count;j++){
              v.fromBufferAttribute(slate.geometry.attributes.position,j).applyMatrix4(m);
              if(Math.abs(v.x-440.57)<.45)throw Error('Rock intrudes on footfall lane');
              rise=Math.max(rise,v.y-m.elements[13]);
            }
          }
          if(rise<.16||rise>.25)throw Error('Unexpected slate profile '+rise);
          const height=road.parent.parent.userData.soleHeight;
          if(height(440.57,212)!==.018||Math.max(height(441.4,212),height(439.65,212))<.026||height(440.57,198)!==0)
            throw Error('Bad path support');
          for(let i=0;i<260;i++){
            const x=439.25+i*.01;
            if(Math.abs(height(x,212)-height(x+.01,212))>.005)
              throw Error('Abrupt step at '+x);
          }
        }
        const flowers=road.parent.getObjectByName('Bellstars');
        const stars=road.parent.getObjectByName('Arlen waystars');
        if(!road.material.vertexColors||!road.geometry.attributes.uv||
           !road.instanceMatrix.array.every(Number.isFinite))throw Error('Bad stone projection');
        return [road.count,flowers.count,stars?.count||0];
      },city);
      console.log(city?'Arlen':'Forest',counts);
      assert.deepEqual(counts,city?[217,24,6]:[108,48,0]);
      await p.waitForTimeout(750);
      await p.screenshot({path:'/tmp/footway-'+(city?'ward':'forest')+'.png'});
    }
    assert.equal(requests,1);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
