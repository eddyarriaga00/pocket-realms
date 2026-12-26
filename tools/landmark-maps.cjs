// Exercise both real sets in isolation, including material setup after parsing.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const page=await browser.newPage({serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto((process.argv[2]||'http://127.0.0.1:8188')+'/tools/knight.html?capture');
    await page.waitForFunction(()=>window.knight);
    const result=await page.evaluate(async()=>{
      const {forestSet}=await import('../js/r3d/forest.js');
      const {swatch,landmarkSurfaces,projectSurface}=await import('../js/r3d/masonry.js');
      // An unrelated image, a non-oak material and an external URL must survive.
      const materials=['582e23','582e23','custom','582e23'].map((name,i)=>({
        name,pbrMetallicRoughness:{baseColorTexture:{index:[0,1,0,2][i]}}
      }));
      const images=[{name:'Heartwood',bufferView:0},{name:'Other',bufferView:1},{name:'Heartwood',uri:'wood.png'}];
      landmarkSurfaces({json:{materials,images,textures:images.map((_,source)=>({source}))}}).beforeRoot();
      const kept=materials.map(m=>m.pbrMetallicRoughness.baseColorTexture?.index??null);
      const {landmarks,borough}=await import('../js/eclipse/forest.js');
      const {Texture,BufferGeometry,Float32BufferAttribute}=await import('three');
      const beam=new BufferGeometry();
      beam.setAttribute('position',new Float32BufferAttribute([
        0,0,0, .1,0,0, .1,3,0, 0,3,0,
        0,4,0, 3,4,0, 3,4.1,0, 0,4.1,0
      ],3));
      beam.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
      beam.computeVertexNormals();
      projectSurface(beam,'oak');
      const uv=beam.attributes.uv;
      for(const [a,b] of [[0,3],[4,5]])
        if(Math.abs(uv.getX(a)-uv.getX(b))<2||uv.getY(a)!==uv.getY(b))throw Error('Grain crosses beam');
      const original=URL.createObjectURL;
      let png=0;
      URL.createObjectURL=function(blob){
        if(blob.type==='image/png')png++;
        return original.call(URL,blob);
      };
      const oak=swatch('oak'),wood=['582e23','925032','884927','733822','49253a','966037'];
      const coverage={};
      try{
        const glow=new Texture();
        for(const [city,sites] of [[false,landmarks],[true,borough]]){
          const objects=await forestSet(()=>0,city,glow);
          if(objects.length!==sites.length+3)throw Error('Missing landmark');
          const district=objects.at(-1);
          if(!district.userData.district)throw Error('Missing street or valley');
          for(const name of city?['Weavers’ row','Apothecaries’ row','Aetheris bell towers','South gate','Last cart','Road signals']:
            ['River current','Reed lashings','Cork float','East fork','Loose board','Double binding','Last crossing','Western firs','Eastern firs','War pass','Northern firs']){
            if(!district.getObjectByName(name))throw Error('Missing '+name);
            if(city&&name!=='Last cart'&&name!=='Road signals'&&!district.getObjectByName(name+' lights'))throw Error('Unlit '+name);
          }
          if(!city){
            const home=objects[sites.findIndex(([id])=>id==='cottage')];
            let glass;
            home.traverse(m=>{if(m.material?.name==='ffad33*')glass=m.material});
            if(!glass?.emissiveMap?.image)throw Error('Missing hearth gradient');
            const hinge=home.getObjectByName('East window hinge');
            if(!hinge?.getObjectByName('EscapeSash'))throw Error('Missing opening east window');
            for(const step of [1,2,3,5,2,1]){
              home.userData.story({step,seen:{}},1,true);
              const open=step===2||step===3;
              if(open?hinge.rotation.y> -1.3:hinge.rotation.y!==0)throw Error('Sash state '+step);
              if((glass.emissiveIntensity>.1)===open)throw Error('Incorrect fire state '+step);
            }
          }
          if(!district.getObjectByName(city?'South gate':'Last crossing'))throw Error('No southern approach');
          for(const m of district.children){
            const g=m.geometry;
            if(m.material.map&&(!g.attributes.uv||g.attributes.uv.count!==g.attributes.position.count||
                !g.attributes.uv.array.every(Number.isFinite)))throw Error('Invalid projection '+m.name);
            if(m.name===(city?'South gate':'Last crossing')&&m.material.map!==swatch(city?'ashlar':'oak'))
              throw Error('Missing shared district texture');
            if(!m.geometry.attributes.position.array.every(Number.isFinite))throw Error('Invalid district surface');
          }
          sites.forEach(([id],i)=>{
            let count=0;
            objects[i].traverse(mesh=>{
              if(!mesh.isMesh||!wood.includes(mesh.material.name))return;
              if(mesh.material.map!==oak||!mesh.geometry.attributes.uv)throw Error('Incorrect oak on '+id);
              count++;
            });
            // Each new frame uses two timber batches. Verify the moving
            // assemblies and stone projection independently of batch count.
            const required={chimes:['Chime0','Chime1','Chime2'],loom:['SunCloth','Shuttle'],
              spring:['SpringCurb','SpringArch','SpringWater'],still:['CopperWorm']};
            for(const name of required[id]||[]){
              const part=objects[i].getObjectByName(name);
              if(!part?.geometry.attributes.color||!part.material.vertexColors)throw Error('Missing pigment '+name);
              if((name==='SpringArch'||name==='SpringCurb')&&part.material.map!==swatch('ashlar'))
                throw Error('Missing ashlar on '+name);
            }
            coverage[id]=count;
          });
        }
        for(let i=0;i<100&&!oak.image;i++)await new Promise(resolve=>setTimeout(resolve,25));
        return {png,coverage,kept,src:oak.image?.src};
      }finally{URL.createObjectURL=original}
    });
    console.log(result);
    assert.deepEqual(errors,[]);
    assert.match(result.src,/oak\.webp$/);
    assert.deepEqual(result.kept,[null,1,0,2]);
    assert.deepEqual(result.coverage,{cottage:6,beacon:2,post:2,oath:3,still:2,spring:0,
      resin:2,chimes:2,loom:2,college:3,arlen:3,infirmary:3,font:2});
    assert.equal(result.png,0,'Decoded embedded PNG despite runtime surface replacement');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
