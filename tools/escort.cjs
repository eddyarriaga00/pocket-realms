// Check the actual escort rig, including reuse after the trip to Aozora.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await browser.newPage({viewport:{width:440,height:956},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const lostForest={campaign:true,edition:1,age:12,step:8,line:null,mode:'standard',dawn:{intro:1,road:1},
        keepsake:'thread',awakened:true,rescue:'bridge',defeated:true,seen:{railHome:true,rest:'song',safeRoad:true}};
      localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:440.5*16,y:213*16,hp:100,maxHp:100,
        food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
    });
    await p.goto((process.argv[2]||process.env.BASE||'http://127.0.0.1:8188')+'/play.html');
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('Arlen field splint')?.visible);
    await p.waitForSelector('#boot',{state:'hidden'});
    await p.waitForFunction(()=>!__game.paused);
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
      // At the splint speed cap, walking carries most of the weight.
      const walking=ch.w.Walk_Loop>.65&&!(ch.w.Sprint_Loop>.001);
      const spine=ch.bones['DEF-spine002'];
      const braced=spine.quaternion.clone().normalize();
      animate(ch,1/60,{speed:0});
      const released=braced.angleTo(spine.quaternion.clone().normalize())>.1;
      return [brace.parent.name,walking,brace.visible,released,!!__r3.chars.get(__game.P).ch.gear.splint];
    });
    assert.deepEqual(result,['DEF-shinL',true,false,true,false]);
    assert.deepEqual(errors,[]);
    console.log('Daniel escort, walking and recovery passed');
  }finally{await browser.close()}
})();
