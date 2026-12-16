// Static outfit parts share buffers, while cloth, animation and poses stay local.
const engine=require('playwright')[process.env.BROWSER||'webkit'];
const assert=require('node:assert/strict');
(async()=>{
  const browser=await engine.launch();
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:8175/play.html?nodive');
    const result=await page.evaluate(async()=>{
      const {loadCharacters,makeCharacter,animate}=await import('/js/r3d/character.js');
      await loadCharacters('models/');
      const shapes=new Set();
      let instances=0;
      function parts(ch){
        const out=[];
        ch.root.traverse(o=>{
          if(o.isMesh && /^(Box|Cone|Cylinder|Octahedron|Torus|Sphere)Geometry$/.test(o.geometry.type))out.push(o);
        });
        return out;
      }
      for(const [modern,gear,style] of [[0,0,'bob'],[0,0,'twin'],[1,1,'short'],[2,2,'long'],[3,3,'short']]){
        const look={modern,gear,style,cap:'#afffff',scarf:'#bb4355',sword:true,cape:'#335577'};
        const a=makeCharacter(look), b=makeCharacter(look);
        const left=parts(a),right=parts(b);
        if(!left.length||left.length!==right.length)throw Error('Missing accessories');
        if(a.gear.cape.geometry===b.gear.cape.geometry)throw Error('Cloth is shared');
        const cloth=b.gear.cape.geometry.attributes.position.array.slice();
        let disposed=false;
        for(const [i,m] of left.entries()){
          if(m===right[i]||m.geometry!==right[i].geometry)throw Error('Accessory ownership '+m.geometry.type);
          shapes.add(m.geometry);
          instances+=2;
          m.geometry.addEventListener('dispose',()=>{disposed=true},{once:true});
        }
        animate(a,1/30,{speed:4});
        a.dispose();
        if(!cloth.every((v,i)=>v===b.gear.cape.geometry.attributes.position.array[i]))throw Error('Cloth changed on another actor');
        animate(b,1/30,{speed:2});
        b.dispose();
        if(disposed)throw Error('An actor disposed shared gear');
      }
      return {instances,shapes:shapes.size};
    });
    console.log(result);
    assert.ok(result.shapes>=24 && result.instances>2*result.shapes);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})();
