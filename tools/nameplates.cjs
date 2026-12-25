const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  p.setDefaultTimeout(35000);
  await p.goto((process.argv[2]||'http://127.0.0.1:8198')+'/play.html?nochild');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#forestScene[open] footer button',{timeout:90000});
  await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
  await p.waitForFunction(()=>window.__r3&&!__game.paused);
  await p.evaluate(()=>{
    const proto=CanvasRenderingContext2D.prototype,fill=proto.fillText;
    window.drawn=[];
    proto.fillText=function(text,...args){
      if(['✦ FOREST KEEPER','Elias','Lily','Amelia','Daniel','Leo'].includes(text))
        drawn.push([text,this.globalAlpha]);
      return fill.call(this,text,...args);
    };
    const {P,room}=__game;
    Object.assign(P.stats.lostForest,{age:12,step:1,line:null,seen:{},defeated:true});
    P.stats.trailBonds={dog:{name:'Rowan',level:2,signal:'tap',adopted:true,order:'follow'},cat:{name:'Moss',level:2,signal:'blink',adopted:true,order:'home'}};
    room.enter({kind:'keeperHome',o:{type:'chapter',door:{x:440.5*16,y:201.9*16}}});
    const v=room.view();
    window.house=v.L.house;
    window.spot=(x,z)=>Object.assign(P,{x:(v.x+x)*16,y:(v.y+z)*16});
    spot(7,6.3);
  });
  const keeper=()=>p.waitForFunction(()=>drawn.some(([s,a])=>s==='✦ FOREST KEEPER'&&a===1));
  await keeper();
  await p.waitForTimeout(600);
  await p.screenshot({path:'/tmp/keeper.png'});
  await p.setViewportSize({width:640,height:435});
  await p.evaluate(()=>drawn.length=0);
  await keeper();
  await p.waitForTimeout(600);
  await p.screenshot({path:'/tmp/keeper-land.png'});
  await p.evaluate(()=>spot(7,10));
  await p.waitForTimeout(600);
  await p.evaluate(()=>drawn.length=0);
  await p.waitForTimeout(450);
  assert.deepEqual(await p.evaluate(()=>drawn),[]);
  await p.evaluate(()=>spot(7,6.3));
  await keeper();
  await p.evaluate(()=>{
   const {P,room}=__game;
   room.leave();P.stats.lostForest.step=11;
   room.enter({kind:'washHome',o:{type:'chapter',door:{x:440.5*16,y:201.9*16}}});
   const v=room.view();
   Object.assign(P,{x:(v.x+7)*16,y:(v.y+6.5)*16});
  });
  await p.waitForTimeout(1500);
  await p.waitForFunction(()=>['Lily','Amelia'].every(name=>drawn.some(([s])=>s===name)));
  await p.screenshot({path:'/tmp/family.png'});
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
