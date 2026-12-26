// Observe real water/lava transitions in a disposable portrait profile.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try{
    const p=await browser.newPage({viewport:{width:440,height:956},deviceScaleFactor:3,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    const drawn=!!process.env.DRAWN;
    let loads=0,natureRequests=0;
    p.on('request',r=>{if(new URL(r.url()).pathname.endsWith('/nature.glb'))natureRequests++;});
    p.on('framenavigated',f=>{if(f===p.mainFrame())loads++});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|context lost|Game frame failed/i.test(m.text()))errors.push(m.text())});
    p.setDefaultTimeout(90000);
    await p.route('**/game.js*',async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:await response.text()+'\nwindow.testFloor=enterFloor;'});
    });
    await p.route('**/world3d.js*',async route=>{
      const response=await route.fetch();
      const body=(await response.text())
        .replace('  function build() {',`  function build() {
      const retired=window.retiredLand={meshes:0,disposed:0,bytes:0,sharedDrops:0};
      const shared=new Set();
      for(const m of land.children){
        if(!m.isInstancedMesh)continue;
        retired.meshes++;
        retired.bytes+=m.instanceMatrix.array.byteLength+(m.instanceColor?.array.byteLength||0);
        m.addEventListener('dispose',()=>retired.disposed++);
        if(m.userData.role)shared.add(m.geometry);
      }
      const observe=()=>retired.sharedDrops++;
      for(const g of shared)g.addEventListener('dispose',observe);
      const buildStart=performance.now();`)
        .replace('    for (const [, m] of props)',`    for(const g of shared)g.removeEventListener('dispose',observe);
    for (const [, m] of props)`)
        .replace('    sampleRow(-1);','    const startGrid=performance.now();sampleRow(-1);')
        .replace('    const normals = terrainNormals(H,n1);',`
    window.gridMs=performance.now()-startGrid;
    window.gridArrays=[H,Ht,pos,col,colT,aW];
    const normals = terrainNormals(H,n1);`)
        .replace('makeDeco();','makeDeco(); window.lastBuildMs=performance.now()-buildStart;')
        .replace('// water (or lava):','const maskStart=performance.now(); // water (or lava):')
        .replace('    const mt = new T.DataTexture(mask',`
    const stats=window.maskStats ||= {times:[],textures:0,materials:0};
    stats.times.push(performance.now()-maskStart);
    const mt = new T.DataTexture(mask`)
        .replace('    water = new T.Mesh(',`
    mt.addEventListener('dispose',()=>stats.textures++);
    wm.addEventListener('dispose',()=>stats.materials++);
    window.testMask=()=>mt.image.data;
    window.currentWater=()=>({floor:FL,size:mt.image.width,transparent:wm.transparent});
    water = new T.Mesh(`);
      await route.fulfill({response,body});
    });
    await p.goto('http://127.0.0.1:8175/play.html?nodive'+(drawn?'&drawn':''));
    await p.tap('#tapGo');await p.tap('#enter');
    await p.waitForSelector('body.scene');await p.tap('#cineSkip');await p.tap('[data-talk=accept]');
    await p.waitForFunction(()=>__game.P.stats.cutCity || document.body.classList.contains('cut'));
    if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
    await p.waitForFunction(()=>!__game.G3.streetPaused && __r3.heroReady());
    // Byte-for-byte reference from the original Array.from index conversion.
    const indexDigest=await p.evaluate(async()=>{
      const kit=await (await import('./js/r3d/kit.js')).kitLoad;
      if(!kit.ready)return null;
      const indices=Object.values(kit.parts).flat().map(m=>m.geo.index.array);
      const buffer=await new Blob(indices).arrayBuffer();
      return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),b=>b.toString(16).padStart(2,'0')).join('');
    });
    assert.equal(indexDigest,drawn?null:'c4330eaea461b74a357833042723880cf680166174412a010282558ebbd547a2');
    assert.equal(natureRequests,drawn?0:1,'only fetch nature models for the active renderer');
    // SHA-256 of all 1992² output bytes per shipped island from the old
    // six full-size blur sweeps at 41b6866. Update if coastlines change.
    const reference=[
      'da188c21f744bd707ae8272847962e90d2ebe4a5915eed3e7e693342d5fdcd12',
      'cabbc28413013ef038a21f0df1c17b5da399cb8b8c5d18303fde97da3fe71897',
      '75b316b30df119c4ff62f786d80bcf7769d01f0e19358dfed4ea58c52386b784',
      '5843d06e6447ffcdadab92b988c38f26bd19dc31583813d7002b30f0369a137e',
      '86572f2a0166c1403b7ae2da9f94199512e469cdf77ead068229cb21af21f78d'
    ];
    // Hash each raw height, vertex, colour and texture-weight buffer
    // from 6d0353c, then hash their ordered digests together.
    const terrainReference=[
      '62505e3dc731a8eda42029996e8cda7646a90f2e7272497e1f34ac0c10358853',
      '3ec40c3a3c78160348ca264e77aeb9960e9d9f34c5a3f6a5183d0b5cad149624',
      'd5110d592fe4545e0652e43c3fafa315bd56282dcce6ec338a33cc55384aab70',
      'de6f3b72bf4e01f7464b407a0ed3121c62ca387fff9415c08414ca4e15062da8',
      'fb50c0d2e0779ecbe22b020813824025f9b5cb8637cddb670685e55a37ef4570'
    ];
    for(const floor of [1,2,3,4,5,1]){
      if(await p.evaluate(()=>currentWater().floor)!==floor)await p.evaluate(f=>testFloor(f),floor);
      await p.waitForFunction(f=>currentWater().floor===f,floor);
      const hash=await p.evaluate(async()=>{
        const bytes=await crypto.subtle.digest('SHA-256',testMask());
        const {P,world,blocked}=__game;
        const {N,T,WATER,SHORE}=await import('./js/world.js');
        // Look out over the shore so the sampler is exercised by the GPU.
        for(let j=14;j<N-5;j++){
          const k=j*N+(N>>1);
          if(world.tiles[k]!==SHORE || world.tiles[k-N]>WATER || world.tiles[k-6*N]>WATER)continue;
          const x=((N>>1)+.5)*T,z=(j+.5)*T;
          if(blocked(x,z,4))continue;
          P.x=x;P.y=z;__r3.cam.yaw=0;__r3.cam.pitch=.45;
          break;
        }
        const gaps=window.shoreFrameGaps||=[];
        let last;
        for(let i=0;i<18;i++){
          const stamp=await new Promise(requestAnimationFrame);
          if(last!=null)gaps.push(stamp-last);
          last=stamp;
        }
        return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
      });
      assert.equal(hash,reference[floor-1]);
      const grid=await p.evaluate(async()=>{
        const digests=await Promise.all(gridArrays.map(a=>crypto.subtle.digest('SHA-256',a)));
        window.gridArrays=null;
        return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(digests.flatMap(d=>Array.from(new Uint8Array(d)))))),
          b=>b.toString(16).padStart(2,'0')).join('');
      });
      assert.equal(grid,terrainReference[floor-1], 'Terrain changed on floor '+floor);
      const info=await p.evaluate(()=>({...currentWater(),...maskStats}));
      console.log({floor,gridMs:Math.round(await p.evaluate(()=>gridMs)),maskMs:Math.round(info.times.at(-1)),buildMs:Math.round(await p.evaluate(()=>lastBuildMs)),
        disposedMaps:info.textures,disposedMaterials:info.materials});
      const retired=await p.evaluate(()=>retiredLand);
      console.log(retired);
      assert.equal(retired.disposed,retired.meshes,'release all retired instance buffers');
      assert.equal(retired.sharedDrops,0,'keep shared kit geometry resident');
      assert.equal(info.size,1992);
      assert.equal(info.transparent,floor!==2);
      if(floor<=2)await p.screenshot({path:'/tmp/shore-'+floor+'.png',scale:'css'});
    }
    const gaps=await p.evaluate(()=>shoreFrameGaps.sort((a,b)=>a-b));
    console.log({drawn,natureRequests,frames:gaps.length,p95:gaps[Math.floor(.95*gaps.length)],max:gaps.at(-1)});
    const stats=await p.evaluate(()=>maskStats);
    assert.deepEqual(errors,[]);
    assert.equal(loads,1);
    assert.equal(stats.textures,stats.times.length-1);
    assert.equal(stats.materials,stats.times.length-1);
  }finally{await browser.close()}
})();
