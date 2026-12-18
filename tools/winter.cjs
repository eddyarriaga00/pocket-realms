// Use real touch controls. Move directly between stations to isolate interaction
// testing from the walking and combat route in forest.cjs.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 try{
  const p=await b.newPage({viewport:process.env.COMPACT?{width:320,height:568}:{width:440,height:956},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(14000);
  const errors=[],requests=[];
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,200))}});
  p.on('request',r=>requests.push(r.url()));
  await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  for(let i=0;i<4;i++)await p.locator('#forestScene button').first().tap();
  await p.waitForFunction(()=>window.__game&&!__game.paused);
  await p.evaluate(()=>{
   Object.assign(__game.P.stats.lostForest,{step:5,age:12,cuts:3});
   __game.P.wep='blade';
  });
  const state=()=>p.evaluate(()=>__game.P.stats.lostForest.winter);
  const toggle=async()=>{await p.tap('#quest');await p.tap('[data-winter=toggle]')};
  const shot=async name=>{await p.waitForTimeout(640);await p.screenshot({path:'/tmp/winter-'+name+'.png',scale:'css'})};
  const tap=async i=>p.tap(i?'#useMore [data-um="'+(i-1)+'"]':'#bUse');
  for(let n=0;n<10;n++){
   await toggle();
   if(!n){
    await toggle();assert.equal((await state()).active,false);await toggle();
   }
   while((await state()).active){
    const w=await state();
    const a=await p.evaluate(async()=>{
     const {winterGoal}=await import('./js/eclipse/winter.js');
     const P=__game.P,goal=winterGoal(P.stats.lostForest);
     Object.assign(P,{x:goal.x,y:goal.y+21,vx:0,vy:0});
     return goal;
    });
    console.log(a.title,a.verb);
    if(a.site==='spring'&&n===1||a.site==='chimes'&&n===2||a.site==='loom'&&n===3)await shot(a.site);
    if(a.cut){
      for(let j=0;j<9 && (await state()).step===w.step && (await state()).active;j++){
        await p.tap('#bAtk');await p.waitForTimeout(325);
      }
    }else{
      await p.waitForFunction(k=>document.querySelector('#bUse').ariaLabel.includes(k),a.choices?.[0]||a.verb);
      if(a.answer){
        if(n===1){await tap(1);assert.equal((await state()).beat,0);await shot('brew')}
        for(const [i,input] of a.answer.entries()){
         if(n===2 && i===1){
           await p.reload();await p.tap('#start.ready #tapGo');
           await p.waitForFunction(()=>window.__game&&JSON.parse(render_game_to_text()).started);
           assert.equal((await state()).beat,1);
         }
         await p.waitForFunction(s=>document.querySelector('#bUse').ariaLabel.includes(s),a.verb+' · '+(i+1));
         const prior=a.site==='loom'?await p.evaluate(()=>__r3.scene.getObjectByName('Shuttle').position.x):0;
         await tap(input);
         if(a.site==='chimes'){
           await p.waitForFunction(i=>__r3.scene.getObjectByName('Chime'+i)?.material.emissiveIntensity>.09,input,{timeout:1800});
         }
         if(a.site==='loom'){
           await p.waitForFunction(x=>Math.abs(__r3.scene.getObjectByName('Shuttle').position.x-x)<.001,
             -prior,{timeout:2000});
         }
        }
      }else await tap(0);
    }
    assert.notDeepEqual(await state(),w);
   }
   assert.equal((await state()).index,n+1);
  }
  await p.evaluate(()=>__game.P.hp=45);
  await p.tap('#quest');await shot('book');await p.tap('[data-winter=tea]');
  assert.equal((await state()).tea,1);
  assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.age),12);
  assert.ok(requests.some(url=>url.includes('growth.glb')));
  assert.ok(!requests.some(url=>/\.vrm|\/(player|body)\.glb/.test(url)));
  assert.deepEqual(errors,[]);
  console.log('First winter passed');
 }finally{await b.close()}
})();
