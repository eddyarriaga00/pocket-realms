const { webkit } = require('playwright');
(async () => {
  const b = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    const p = await b.newPage({
      viewport: { width: 840, height: 560 },
      isMobile: true,
      hasTouch: true,
      serviceWorkers: 'block',
    });
    const err = [];
    p.on('console', (msg) => {
      if (/shader error/i.test(msg.text())) err.push(msg.text().slice(0, 500));
    });
    p.on('pageerror', (e) => err.push(e.message));
    await p.route('https://**', (r) => r.abort());
    await p.route('**/js/game.js*', async (r) => {
      const a = await r.fetch();
      await r.fulfill({
        response: a,
        body: (await a.text())
          .replace(
            'child={beat:0}',
            'child={beat:CHILD.findIndex(b=>b.mid==="mark"),i:0,v:6,intro:1}',
          ),
      });
    });
    await p.goto((process.argv[2] || 'http://localhost:8175') + '/play.html', {
      waitUntil: 'domcontentloaded',
    });
    await p.tap('#start.ready #tapGo');
    await p.tap('#enter');
    await p.waitForFunction(
      () => window.__game?.childDbg()?.kind === 'walk' && window.__r3?.camera,
    );
    await p.waitForTimeout(4800);
    const assert = require('node:assert/strict');
    p.setDefaultTimeout(16000);

    await p.evaluate(()=>Object.assign(__game.P,{x:482*16,y:203*16,iT:100}));
    await p.keyboard.down('w');
    await p.waitForFunction(()=>__game.P.stats.lostForest.away);
    await p.keyboard.up('w');
    await p.waitForTimeout(3600);
    await p.evaluate(()=>{
      const {P,G3}=__game;
      window.foe=G3.enemies.find(e=>e.kind==='glassback'&&!e.dead)||__game.greatSpawn('glassback',481,200,99);
      Object.assign(foe,{x:P.x+16,y:P.y-59,st:30,state:'idle'});
    });
    await p.waitForFunction(()=>__r3.beasts.get(foe)?.outer.visible);
    await p.waitForTimeout(250);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/game.png'});
    const data=await p.evaluate(async()=>{
      const {CAMFADE,CAMFADE_B}=await import('./js/r3d/character.js');
      const {scene,camera,renderer,beasts}=__r3,{cr,outer}=beasts.get(foe);
      let calls=0,tris=0;
      cr.root.traverse(m=>{
        if(!m.isMesh)return;
        calls++;
        const g=m.geometry;
        tris+=(g.index||g.attributes.position).count/3;
        for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))throw Error('Invalid vertex');
      });
      // Hold the live shoreline lighting for comparable close-ups at each angle.
      __r3.render=()=>{};
      // Detached portrait camera has no player to keep visible.
      CAMFADE.value=CAMFADE_B.value=0;
      for(const c of beasts.values())if(c.outer!==outer)c.outer.visible=false;
      outer.rotation.y=0;
      const anchor=outer.position;
      window.pose=(angle,state,mv)=>{
        Object.assign(foe,{state,mv,sd:1,st:.15,stag:0,hit:0});
        for(let i=0;i<30;i++)cr.tick(foe,1/60,2+i/60,0,{});
        camera.position.set(anchor.x+Math.sin(angle)*6.4,anchor.y+2.5,anchor.z+Math.cos(angle)*6.4);
        camera.lookAt(anchor.x,anchor.y+1.4,anchor.z);
        camera.fov=39;camera.updateProjectionMatrix();
        renderer.setRenderTarget(null);renderer.render(scene,camera);
        return renderer.domElement.toDataURL('image/png').split(',')[1];
      };
      return {calls,tris};
    });
    console.log(data);
    assert.ok(data.calls<=20 && data.tris<9000);
    await p.evaluate(async()=>{
      const {CREATURE}=await import('./js/r3d/props.js');
      const a=CREATURE.glassback(),b=CREATURE.glassback();
      if(a.mats[0]===b.mats[0])throw Error('Hit flash shared');
      const meshes=c=>{const list=[];c.root.traverse(m=>{if(m.isMesh)list.push(m)});return list};
      const ma=meshes(a),mb=meshes(b);
      if(ma.some((m,i)=>m.geometry!==mb[i].geometry))throw Error('Duplicate geometry');
      for(const mv of ['charge','tail','volley'])for(const state of ['wind','act','recover']){
        a.tick({mv,state,sd:1,st:.3,walk:1},1/60,1,3);
        a.root.updateMatrixWorld(true);
        if(ma.some(m=>!m.matrixWorld.elements.every(Number.isFinite)))throw Error('Invalid '+mv);
      }
    });
    for(const [name,angle,state,mv] of [['side',1.48,'idle'],['front',.64,'idle'],['volley',2,'wind','volley'],['charge',.45,'wind','charge'],['roar',.78,'roar']]){
      const bytes=await p.evaluate(args=>pose(...args),[angle,state,mv]);
      if(process.env.SHOTS)require('fs').writeFileSync(process.env.SHOTS+'/'+name+'.png',Buffer.from(bytes,'base64'));
    }
    assert.deepEqual(err,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
