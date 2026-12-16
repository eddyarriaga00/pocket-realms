// Isolated page with the gameplay module intact and the GPU boot suspended.
const assert=require('node:assert/strict');
const engine=require('playwright')[process.env.BROWSER||'webkit'];
(async()=>{
  const b=await engine.launch();
  try {
    const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(15000);
    await p.route('**/world3d.js*',r=>r.fulfill({contentType:'text/javascript',body:'export function createR3D(){return new Promise(()=>{})}'}));
    await p.route('**/game.js*',async r=>{
      const res=await r.fetch();
      await r.fulfill({response:res,body:await res.text()+`
        beginJourney(); $('#boot').style.display='none';
        window.health={P,warded,hurt,wildHit,updateSurvival,world,clock,closeTalk};
      `});
    });
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
    await p.tap('#tapGo');await p.tap('#enter');
    await p.waitForFunction(()=>window.health);
    const result=await p.evaluate(()=>{
      const {P,warded,hurt,wildHit,updateSurvival,world,clock,closeTalk}=health;
      closeTalk();
      function check(ok,msg){if(!ok)throw Error(msg)}
      const {x,y}=P;
      Object.assign(P,{food:0,warm:0,hp:10,iT:0,dashT:0});
      check(warded(),'spawn');
      for(let i=0;i<1200;i++)updateSurvival(.05);
      check(P.hp===10 && !P.dead,'passive damage in city');
      P.pk={mode:'roof',alt:4};
      hurt(30,x,y);
      check(P.hp===10 && !P.dead,'street hit through roof');
      P.pk={mode:'glide',alt:3};
      hurt(30,x,y);
      check(P.hp===10,'street hit through glide');
      P.pk=null;
      hurt(2,x,y);
      check(P.hp<10 && !P.dead,'street combat still works');
      const c=world.town.city;
      Object.assign(P,{x:(c.si+c.EXT+5)*16,y,hp:10,iT:0});
      check(!warded(),'outside');
      P.pk={mode:'roof',alt:5};
      wildHit(50,x,y);
      check(P.hp===10,'wild hit through roof');
      P.pk=null;
      for(let i=0;i<150;i++)updateSurvival(.05);
      check(P.hp===10,'warning grace');
      for(let i=0;i<30;i++)updateSurvival(.05);
      check(Math.abs(P.hp-7.8)<.001,'exposure rate');
      P.food=50;
      updateSurvival(.05);
      P.food=0;
      updateSurvival(.05);
      check(P.hp>7,'food recovery resets grace');
      for(let i=0;i<260;i++)updateSurvival(.05);
      check(P.dead && P.hp===0 && P.stats.lastDeath==='Hunger','correct cause');
      return document.querySelector('#fallPlace').textContent;
    });
    assert.match(result,/Hunger/);
    await p.waitForSelector('#dead.on');
    await p.tap('#respawn');
    assert.ok(await p.evaluate(()=>!health.P.dead && !health.P.pk && health.P.food>=60));
    assert.deepEqual(errors,[]);
    console.log('City survival, elevation, ground combat, outdoor warning, cause and respawn passed');
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
