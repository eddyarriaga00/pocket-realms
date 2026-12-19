// Exercise actual pause, compass, chapter transfer and journal controls.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try{
  const errors=[];
  const p=await browser.newPage({viewport:{width:440,height:956},isMobile:true,hasTouch:true,deviceScaleFactor:2,serviceWorkers:'block'});
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  p.on('console',m=>{if(/scenery unavailable|frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nochild');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  for(let i=0;i<4;i++)await p.locator('#forestScene[open] button').first().tap();
  await p.waitForFunction(()=>window.__r3&& !__game.paused);
  const shot=async name=>{
    await p.waitForTimeout(650);
    await p.screenshot({path:'/tmp/survey-'+name+'.png',scale:'css'});
  };
  for(const [width,height] of [[440,956],[320,568]]){
    await p.setViewportSize({width,height});
    for(const city of [false,true]){
      await p.evaluate(city=>{
        const {P}=__game;
        Object.assign(P.stats.lostForest,{age:city?15:12,step:city?9:0,line:null});
        Object.assign(P,{x:16*(city?416.5:440.5),y:16*(city?206:215)});
      },city);
      const key=(city?'ward':'forest')+width;
      await p.waitForFunction(city=>__r3.scene.getObjectByName(city?'Arlen streets':'Keeper valley')?.visible,city);
      if(city){
        const heights=await p.evaluate(()=>[[414,196],[419,196],[415,205],[416,193]].map(([x,z])=>__r3.gy(x*16,z*16)));
        assert.ok(Math.max(...heights)-Math.min(...heights)<.02,'Ward grade '+heights);
      }
      await shot(key+'-road');
      if(width===440){
        for(const [view,yaw,x,z] of city?[['row',-1.55,416.5,198],['gate',Math.PI,416.5,203],['campus',0,416.5,199]]:
          [['pass',0,440.5,207],['bridge',Math.PI,440.5,220],['lost',Math.PI,440.5,220]]){
          await p.evaluate(({view,yaw,x,z})=>{
            Object.assign(__r3.cam,{yaw,pitch:.12,yawTo:null,pitchTo:null});
            Object.assign(__game.P,{x:x*16,y:z*16});
            if(view==='lost')__game.P.stats.lostForest.rescue='bridge';
          },{view,yaw,x,z});
          await shot(view);
          if(view==='bridge'||view==='lost')assert.equal(await p.evaluate(()=>__r3.scene.getObjectByName('Last crossing').visible),view==='bridge');
        }
        await p.evaluate(city=>{
          delete __game.P.stats.lostForest.rescue;
          Object.assign(__r3.cam,{yaw:0,pitch:.4});
          Object.assign(__game.P,{x:16*(city?416.5:440.5),y:16*(city?206:215)});
        },city);
      }
      await p.tap('#mini');
      assert.equal(await p.textContent('#survey h2'),city?'The Arlen Ward':'The Lost Forest');
      assert.ok(await p.evaluate(()=>__game.paused));
      await shot(key);
      const place=city?'Infirmary':'Blue spring';
      await p.getByRole('button',{name:place,exact:true}).tap();
      assert.equal(await p.textContent('#survey h3'),place);
      await shot(key+'-pin');
      await p.tap('#survey footer button:last-child');
      await p.keyboard.press('m');
      assert.equal(await p.textContent('#survey h3'),place);
      await p.tap('#survey footer button:last-child');
      await p.tap('#survey header button');
      assert.ok(await p.evaluate(()=>!__game.paused));
    }
  }
  await p.tap('#mini');await p.tap('#survey footer button:first-child');
  await p.waitForSelector('#journal.open');await p.tap('#jClose');
  assert.deepEqual(errors,[]);
  console.log('Map, pins, resume and journal passed at both sizes and in both wards');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
