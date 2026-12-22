// Exercise the art changes without spending or changing a player's save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const p=await b.newPage({viewport:{width:440,height:956},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    p.setDefaultTimeout(120000);
    await p.route('https://**',r=>r.abort());
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    await p.waitForSelector('#forestScene[open] footer button');
    await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('WestPennant')&&__r3.chars.get(__game.P));
    await p.addStyleTag({content:'body > :not(#gl){visibility:hidden!important}'});
    const read=()=>p.evaluate(()=>{
      const tracks=__r3.scene.getObjectByName('Tracks home');
      return [tracks.visible,tracks.count];
    });
    for(const [name,step,age,index,z] of [
      ['pass',1,12,0,211],['frost',5,12,0,211],['winter',5,12,9,211],
      ['memory',5,12,10,210],['home',5,12,10,206],['thaw',6,15,10,211]
    ]){
      await p.evaluate(({step,age,index,z})=>{
        const {P}=__game;
        Object.assign(P.stats.lostForest,{step,age,line:null,cuts:3,winter:{index,step:0,beat:0,active:false}});
        Object.assign(P,{x:440.5*16,y:z*16,vx:0,vy:0});
        __r3.dbgCam={yaw:-__r3.chars.get(P).yaw,pitch:.075,dist:5,y:2.65};
      },{step,age,index,z});
      await p.evaluate(async()=>{for(let i=0;i<20;i++)await new Promise(requestAnimationFrame)});
      const [on,count]=await read();
      assert.equal(on,step===5&&index>=9,name);
      if(!on)assert.equal(count,0,name);
      if(on&&index===10){
        assert.equal(count,44,name);
        const [width,length,adult]=await p.evaluate(()=>{
          const tracks=__r3.scene.getObjectByName('Tracks home');
          const foot=__r3.chars.get(__game.P).ch.bones['DEF-footL'];
          const scale=foot.getWorldScale(foot.position.clone()),m=tracks.matrix.clone();
          tracks.getMatrixAt(0,m);
          const child=scale.clone().setFromMatrixScale(m);
          tracks.getMatrixAt(24,m);
          const grown=scale.clone().setFromMatrixScale(m);
          return [child.x*.091/scale.x,child.z*.206/scale.y,grown.z/child.z];
        });
        assert.ok(Math.abs(width-.171)<.012&&Math.abs(length-.351)<.018&&adult>1.2);
      }
      await p.screenshot({path:'/tmp/snow70-'+name+'.png'});
      if(name==='winter'){
        // Real gait drives impressions. Moving coordinates without a
        // locomotion clip cannot reproduce alternating foot contacts.
        await p.keyboard.down('w');
        try{
          await p.waitForFunction(()=>__r3.scene.getObjectByName('Tracks home').count>=6,null,{timeout:45000});
        }finally{await p.keyboard.up('w')}
        await p.waitForTimeout(400);
        const [,n]=await read();
        assert(n>=6&&n<=9,'walking prints '+n);
        await p.waitForTimeout(350);
        assert.equal((await read())[1],n,'stationary boots left extra tracks');
        await p.screenshot({path:'/tmp/snow70-walk.png'});
        await p.evaluate(()=>Object.assign(__game.P,{x:440.5*16,y:214*16,vx:0,vy:0}));
        await p.waitForTimeout(220);
        assert.equal((await read())[1],n,'teleport stamped a line of prints');
      }
    }
    assert.deepEqual(errors,[]);
    console.log('First snow, walking, teleport, paired trails and thaw passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
