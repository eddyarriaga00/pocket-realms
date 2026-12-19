// Check the actual escort rig, including reuse after the trip to Aozora.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch();
  try{
    const p=await browser.newPage({viewport:{width:440,height:956},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.locator('#forestScene[open] button').first().tap();
    await p.waitForFunction(()=>window.__r3&&!__game.paused);
    await p.evaluate(()=>{
      const {P}=__game;
      Object.assign(P.stats.lostForest,{age:15,step:8,line:null});
      Object.assign(P,{x:440.5*16,y:213*16});
      Object.assign(__r3.cam,{yaw:0,pitch:.24,yawTo:null,pitchTo:null});
    });
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Arlen field splint')?.visible);
    await p.waitForTimeout(500);
    await p.screenshot({path:'/tmp/ash-escort.png'});
    await p.keyboard.down('w');await p.waitForTimeout(520);
    await p.screenshot({path:'/tmp/ash-moving.png'});
    await p.keyboard.up('w');
    const result=await p.evaluate(async()=>{
      const {animate}=await import('./js/r3d/character.js');
      const ch=[...__r3.chars.values()].find(c=>c.ch.look.relation==='Daniel').ch;
      const brace=ch.gear.splint;
      for(let i=0;i<120;i++)animate(ch,1/60,{speed:6,splint:true});
      const walking=ch.w.Walk_Loop;
      animate(ch,1/60,{speed:0});
      return [brace.parent.name,walking>.99,brace.visible,!!ch.beforeBrace,!!__r3.chars.get(__game.P).ch.gear.splint];
    });
    assert.deepEqual(result,['DEF-shinL',true,false,false,false]);
    assert.deepEqual(errors,[]);
    console.log('Daniel escort, walking and recovery passed');
  }finally{await browser.close()}
})();
