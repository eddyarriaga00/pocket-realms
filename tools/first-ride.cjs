// BASE=http://127.0.0.1:8203 node tools/first-ride.cjs
// Isolated saves and real WebKit actors. No camera overrides or clock jumps.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const beat=CHILD.findIndex(b=>b.mare);
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const test of ['hand','reply','whistle','calm']){
      const wide=test==='reply'||test==='whistle',errors=[];
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        hasTouch:true,isMobile:true,serviceWorkers:'block'});
      try{
        p.on('pageerror',e=>errors.push(e.message));
        p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
        await p.route('https://**',r=>r.abort());
        await p.addInitScript(({test,beat,end})=>{
          const back=test==='whistle',answer=test==='reply',now=back?beat+1:beat;
          const child={v:6,beat:now,intro:1,cut7:true,i:back?end:0,horse:back?1:0,
            said:{cricket:'Pip',mark:'tall',...(answer||back?{mare:'mine'}:{})},
            dialogue:{beat:now,part:back?'rideEnd':answer?'answerReply':'question',line:back||answer?0:1}};
          if(test==='calm')localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
          // Simulate an old save half a stride off the current mark.
          localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,name:'Kit',look:{avatar:answer?6:1},
            x:444*16,y:206*16,hp:100,maxHp:100,inv:{wood:7},food:90,warm:100,lvl:1,day:1,t:.6,
            stats:{lostForest:{campaign:true,edition:1,mode:'standard',step:0,age:7,child}}}));
        },{test,beat,end:CHILD[beat+1].pts.length});
        await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#forestScene[open]');
        const sample=async time=>{
          await p.waitForFunction(t=>document.querySelector('#forestScene')?.voiceLine?.actionTime>=t,time);
          return p.evaluate(()=>{
            const {P}=__game,{T,chars,scene}=__r3;
            const bones=chars.get(P).ch.bones;
            const hand=bones['DEF-handR'].localToWorld(new T.Vector3(0,.09,.02));
            const face=bones['DEF-head'].localToWorld(new T.Vector3(0,.14,.12));
            const nose=scene.getObjectByName('Kasumi muzzle').localToWorld(new T.Vector3(0,-.11,.66));
            return {palm:hand.distanceTo(nose),lips:hand.distanceTo(face),height:nose.y-chars.get(P).ch.root.position.y};
          });
        };
        if(test==='reply'){
          assert.ok((await sample(.6)).height>.8);
          await p.locator('#forestScene footer button').first().tap();
          await p.waitForFunction(()=>__game.P.mount?.board);
          await p.waitForFunction(()=>!__game.P.mount&&!document.body.classList.contains('firstRide'));
          const result=await p.evaluate(()=>{
            const {P}=__game,c=P.stats.lostForest.child;
            return [c.beat,c.said.mare,P.riding,P.stats.rides];
          });
          assert.deepEqual(result,[beat+1,'mine',true,1]);
        }else if(test==='whistle'){
          const blow=await sample(1.65),after=await sample(3.8);
          assert.ok(blow.lips<.1&&after.lips>.22&&after.height>blow.height+.24,JSON.stringify({blow,after}));
        }else{
          const ready=await sample(.45),rest=await sample(4.18);
          assert.ok(rest.palm<.089,JSON.stringify(rest));
          if(test==='calm')assert.ok(Math.abs(ready.height-rest.height)<.02);
          else assert.ok(ready.height>rest.height+.26&&ready.palm>rest.palm+.2);
        }
        assert.deepEqual(errors,[]);
        console.log(test,'passed');
      }finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
