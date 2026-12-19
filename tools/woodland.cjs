// Compare the same view with and without the late botanical layer. Frame
// times here describe the test browser only. Branch coverage is deterministic.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    await p.goto((process.argv[2]||'http://127.0.0.1:8183')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('Glazed posy'));
    const data=await p.evaluate(async()=>{
      const names=['Glazed posy','Mossy roots','Shield fern','Winter stars','Beech spur','Wood sedge','Windfall'];
      const meshes=names.map(n=>__r3.scene.getObjectByName(n));
      const count=meshes.map(m=>m.count);
      const triangles=m=>m.count*m.geometry.index.count/3;
      const original=meshes.slice(0,4).reduce((n,m)=>n+triangles(m),0);
      const faces=meshes.reduce((n,m)=>n+triangles(m),0);
      const wind=meshes.map(m=>Math.max(...m.geometry.attributes.bend.array));
      const sample=[];
      const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      for(const show of [true,false,false,true]){
        for(const mesh of meshes)mesh.visible=show;
        let t=await frame();
        const times=[];
        for(let i=0;i<40;i++){
          const end=await frame();
          if(i>=5)times.push(end-t);
          t=end;
        }
        times.sort((a,b)=>a-b);
        sample.push({show,median:Math.round(times[17]),max:Math.round(times.at(-1))});
      }
      return {faces,original,count,wind,sample,materials:new Set(meshes.map(m=>m.material)).size};
    });
    console.log(JSON.stringify(data));
    assert.deepEqual(data.count.slice(0,5),[2,8,12,12,8]);
    assert.ok(data.count[5]>=54&&data.count[5]<=61);
    assert.equal(data.count[6],8);
    assert.equal(data.wind[6],0);
    assert.equal(data.wind[4],0);
    assert.ok(data.wind[5]>.5);
    assert.equal(data.wind[1],0);
    assert.ok(data.wind[0]>.8&&data.wind[2]>.5);
    assert.equal(data.materials,1);
    // Combined bank budget including the eight exposed root clusters.
    assert.ok(data.original<24000);
    assert.ok(data.faces<44000);
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
