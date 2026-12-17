// Exercise the art changes without spending or changing a player's save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const p=await b.newPage({viewport:{width:440,height:956},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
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
      await p.waitForTimeout(1350);
      const [on,count]=await read();
      assert.equal(on,step===5&&index>=9,name);
      if(!on)assert.equal(count,0,name);
      if(on&&index===10)assert.equal(count,44,name);
      await p.screenshot({path:'/tmp/snow70-'+name+'.png'});
      if(name==='winter'){
        for(let i=0;i<5;i++){
          await p.evaluate(()=>{__game.P.y-=12});
          await p.waitForTimeout(135);
        }
        const [,n]=await read();
        assert(n>=8&&n<=13,'walking prints '+n);
        await p.screenshot({path:'/tmp/snow70-walk.png'});
      }
    }
    assert.deepEqual(errors,[]);
    console.log('First snow, walking, teleport, paired trails and thaw passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
