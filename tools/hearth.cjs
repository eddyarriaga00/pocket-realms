// Exercise the art changes without spending or changing a player's save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const p=await b.newPage({viewport:{width:440,height:956},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('WestPennant')&&__r3.chars.get(__game.P));
    await p.addStyleTag({content:'body > :not(#gl){visibility:hidden!important}'});
    for(const [name,step,index,stage,home,shown] of [
      ['home',1,0,0,true,'EastPennant EliasBlade'],
      ['breach',2,0,0,true,'EastPennant EliasBlade'],
      ['blade',2,0,0,false,'EastPennant EliasBlade'],
      ['rip',5,3,0,false,'TornPennant DoorBell PitchPatch'],
      ['loom',5,3,1,false,'DoorBell PitchPatch'],
      ['mended',5,4,0,false,'EastPennant DoorBell PitchPatch'],
      ['sill',5,5,0,true,'EastPennant DoorBell PitchPatch SootSun'],
      ['storm',5,7,0,true,'EastPennant DoorBell PitchPatch StormBrace']
    ]){
      await p.evaluate(({step,index,stage,home})=>{
        const {P}=__game;
        Object.assign(P.stats.lostForest,{step,age:12,line:null,cuts:3,winter:{index,step:stage,beat:0,active:false}});
        Object.assign(P,{x:440.5*16,y:(home?203.9:218.5)*16,vx:0,vy:0});
        __r3.dbgCam={yaw:-__r3.chars.get(P).yaw,pitch:.075,dist:home?5:4.7,y:home?3:2.35};
      },{step,index,stage,home});
      await p.waitForTimeout(820);
      const result=await p.evaluate(()=>{
        const get=id=>__r3.scene.getObjectByName(id);
        return {
          lit:get('DoorBell').parent.userData.firelight,
          smoke:get('Veyr cottage • hearth smoke').visible,
          hardware:get('Veyr cottage • keeper ironwork').isMesh,
          visible:['EastPennant','TornPennant','EliasBlade','DoorBell','PitchPatch','SootSun','StormBrace']
            .filter(id=>get(id).visible).join(' '),
          flag:get('WestPennant').visible&&!!get('WestPennant').customDepthMaterial
        };
      });
      assert.deepEqual(result,{lit:step!==2,smoke:step!==2,hardware:true,visible:shown,flag:true},name);
      await p.screenshot({path:'/tmp/hearth-'+name+'.png'});
    }
    assert.deepEqual(errors,[]);
    console.log('Cottage lighting, four winter details and three pennant states passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
