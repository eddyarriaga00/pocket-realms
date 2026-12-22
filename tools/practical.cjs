// Check the practical in the rendered ward and both player decisions.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try{
    const p=await browser.newPage({viewport:{width:440,height:956},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.setDefaultTimeout(120000);
    await p.route('https://**',r=>r.abort());
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#forestScene[open] footer button');
    await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
    await p.waitForFunction(()=>window.__r3&&!__game.paused);
    await p.evaluate(()=>{
      const {P}=__game;
      Object.assign(P.stats.lostForest,{age:18,step:19,line:null,seasons:true,publicExam:true,seen:{shelter:'raised'}});
      Object.assign(P,{x:416.6*16,y:201.7*16});
      Object.assign(__r3.cam,{yaw:.87,pitch:.24,yawTo:null,pitchTo:null});
    });
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Last cart')?.visible);
    assert.ok(await p.evaluate(async()=>{
      const {forestHit,schoolBench,gatePiers,underCart}=await import('./js/eclipse/forest.js');
      const solid=(x,z)=>forestHit(x,z,.25,true,__game.P.stats.lostForest);
      const tiles=__r3.scene.getObjectByName('Dressed');
      const flowers=tiles.parent.getObjectByName('Bellstars');
      if(flowers)for(let i=0;i<flowers.count;i++){
        const a=flowers.instanceMatrix.array;
        if(underCart(a[i*16+12],a[i*16+14],.23))return false;
      }
      return !__r3.scene.getObjectByName('Road signals').visible&&tiles?.count===257&&solid(schoolBench.x,schoolBench.z)&&
        gatePiers.every(x=>solid(x,211))&&!solid(416.5,211)&&!solid(418.2,196.5);
    }));
    for(const [branch,light,cart] of [['initial',true,true],['scout',true,true],['saved',false,true],['wait',false,true],['sealed',false,false]]){
      await p.evaluate(branch=>{
        const {P}=__game,f=P.stats.lostForest;
        // The older practical uses the twin lights instead of the pine road.
        f.publicExam=false;
        if(branch==='scout'){
          f.seen.cart='scout';
          __r3.cam.yaw=.33;
          Object.assign(P,{x:416.6*16,y:207.4*16});
        }
        if(branch==='saved'){
          f.seen.straggler=true;
          Object.assign(P,{x:416.6*16,y:201.7*16});
        }
        if(branch==='wait')f.seen={cart:'wait'};
        if(branch==='sealed')f.step=20;
      },branch);
      await p.waitForTimeout(550);
      const result=await p.evaluate(async()=>{
        const {forestHit,lastCart}=await import('./js/eclipse/forest.js');
        return [__r3.scene.getObjectByName('Last cart').visible,__r3.scene.getObjectByName('Road signals').visible,
          forestHit(lastCart.x,lastCart.z,.25,true,__game.P.stats.lostForest)];
      });
      assert.deepEqual(result,[cart,light,cart],branch);
      const roles=await p.evaluate(()=>[...__r3.chars.values()].filter(c=>c.ch.root.visible).map(c=>c.ch.look.relation));
      assert.equal(roles.includes('Traveler'),branch==='scout'||branch==='saved');
      assert.equal(roles.includes('Waggoner'),cart);
      if(branch==='initial'){
        await p.tap('#mini');
        await p.screenshot({path:'/tmp/fin54-chart.png'});
        await p.tap('#survey header button');
      }
      await p.screenshot({path:'/tmp/fin54-'+branch+'.png'});
    }
    // Reproduce the two blocked views at the well. The gate towers
    // should no longer swallow the lens on a reverse orbit.
    for(const yaw of [-.67,.87]){
      await p.evaluate(yaw=>{
        Object.assign(__game.P,{x:416.6*16,y:207.4*16});
        __r3.cam.yaw=yaw;
      },yaw);
      await p.waitForFunction(()=>!__r3.scene.getObjectByName('South gate').visible,null,{timeout:3000});
      assert.equal(await p.evaluate(()=>__r3.scene.getObjectByName('South gate lights').visible),false);
    }
    assert.deepEqual(errors,[]);
    console.log('Cart, collision, signals and both choices passed');
  }finally{await browser.close()}
})();
