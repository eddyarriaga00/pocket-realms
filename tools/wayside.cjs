// Verify quest-dependent props on disposable portrait checkpoints. The full
// campaign and winter runs separately exercise all underlying interactions.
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
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('BlanketBell')&&__r3.chars.get(__game.P));
    const hide=await p.addStyleTag({content:'body > :not(#gl){visibility:hidden!important}'});
    const shot=async name=>p.screenshot({path:'/tmp/wayside-'+name+'.png'});
    for(const [name,step,index,stage,expected] of [
      ['bell',0,0,0,[true,false,false,false]],
      ['lit',1,0,0,[false,true,false,false]],
      ['coat',5,7,0,[false,true,true,false]],
      ['taken',5,7,1,[false,true,false,false]],
      ['rolls',5,8,0,[false,true,false,true]]
    ]){
      await p.evaluate(({step,index,stage})=>{
        const {P}=__game;
        Object.assign(P.stats.lostForest,{step,age:12,line:null,cuts:3,winter:{index,step:stage,beat:0,active:false}});
        Object.assign(P,{x:440*16,y:211.5*16,vx:0,vy:0});
        __r3.dbgCam={yaw:-__r3.chars.get(P).yaw,pitch:.10,dist:3.1,y:2.16};
      },{step,index,stage});
      await p.waitForTimeout(740);
      assert.deepEqual(await p.evaluate(()=>{
        const get=n=>__r3.scene.getObjectByName(n),bell=get('BlanketBell');
        return [bell.visible,bell.parent.userData.flame.visible,get('PinnedCoat').visible,get('WarmRolls').visible];
      }),expected);
      await shot(name);
    }
    await hide.evaluate(o=>o.remove());
    await p.evaluate(()=>{
      const {P}=__game;
      Object.assign(P.stats.lostForest,{step:5,cuts:0,awakened:true,defeated:true});
      Object.assign(P,{x:441.5*16,y:207.25*16,wep:'blade'});
      document.body.classList.remove('beforeSword');
    });
    await p.waitForTimeout(600);
    for(let i=1;i<=3;i++){
      await p.evaluate(()=>{__game.P.angle=Math.PI/2});
      await p.tap('#bAtk');
      await p.waitForFunction(i=>__game.P.stats.lostForest.cuts===i&&
        __r3.scene.getObjectByName('PracticeCut'+i).visible&&
        __r3.scene.getObjectByName('PracticeCut'+i).scale.x===1,i);
      const forward=await p.evaluate(()=>{
        const {P}=__game;
        return P.lvx*(441.9*16-P.x)+P.lvy*(206*16-P.y);
      });
      assert.ok(forward>0,'Practice step should carry the blade toward the post');
      await p.waitForTimeout(280);
    }
    await shot('blade');
    await p.evaluate(()=>{__r3.dbgCam=null;Object.assign(__game.P,{x:441.5*16,y:207.25*16})});
    await p.waitForTimeout(450);await shot('practice');
    // Carry the childhood counter into Arlen, then reset for school
    // practice. The last band appears only after the practical exam.
    for(const [step,cuts,sealed,expected] of [[11,3,false,0],[15,2,false,2],[19,2,true,3]]){
      await p.evaluate(({step,cuts,sealed})=>{
        const {P}=__game;
        Object.assign(P.stats.lostForest,{step,age:step===19?18:16,cuts,sealed,line:null});
        Object.assign(P,{x:418.45*16,y:197.5*16,vx:0,vy:0});
      },{step,cuts,sealed});
      await p.waitForFunction(count=>{
        const street=__r3.scene.getObjectByName('Arlen streets')?.parent;
        return street?.visible&&[1,2,3].filter(i=>street.getObjectByName('PracticeCut'+i).visible).length===count;
      },expected);
    }
    await p.waitForTimeout(650);
    await shot('school');
    assert.deepEqual(errors,[]);
    console.log('Bell, lamp, pinned coat, rolls and three touch cuts passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
