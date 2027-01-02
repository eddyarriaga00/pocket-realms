// Static outfit parts share buffers, while cloth, animation and poses stay local.
const engine=require('playwright')[process.env.BROWSER||'webkit'];
const assert=require('node:assert/strict');
(async()=>{
  const browser=await engine.launch();
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
    const result=await page.evaluate(async()=>{
      const {loadCharacters,makeCharacter,animate}=await import('/js/r3d/character.js');
      await loadCharacters('models/');
      const shapes=new Set();
      let instances=0;
      // Current outfits fold the cloak and hair into the skinned draw.
      // Even identical saved appearances need independent movement and eyes.
      for(const [avatar,style] of [[0,'bob'],[0,'twin'],[1,'short'],[4,'long'],[5,'braids'],[6,'short']]){
        const look={modern:1,avatar,style,sword:true,cape:'#335577'};
        const a=makeCharacter(look), b=makeCharacter(look);
        const cloth=b.mantle.clone();
        if(a.mantle===b.mantle||a.mesh.skeleton===b.mesh.skeleton||a.gaze===b.gaze)
          throw Error('Shared motion state');
        const left=[],right=[];
        a.root.traverse(o=>{if(o.isMesh)left.push(o)});
        b.root.traverse(o=>{if(o.isMesh)right.push(o)});
        if(left.length<2||left.length!==right.length)throw Error('Missing equipment');
        let disposed=false;
        for(const [i,m] of left.entries()){
          if(m===right[i]||m.geometry!==right[i].geometry)throw Error('Accessory ownership '+m.geometry.type);
          shapes.add(m.geometry);
          instances+=2;
          m.geometry.addEventListener('dispose',()=>{disposed=true},{once:true});
        }
        animate(a,1/30,{speed:4});
        if(cloth.equals(a.mantle))throw Error('Cloth not animated');
        a.dispose();
        if(!cloth.equals(b.mantle))throw Error('Cloth changed on another actor');
        animate(b,1/30,{speed:2});
        b.dispose();
        if(disposed)throw Error('An actor disposed shared gear');
      }
      return {instances,shapes:shapes.size};
    });
    console.log(result);
    assert.ok(result.shapes>=7 && result.instances>2*result.shapes);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})();
