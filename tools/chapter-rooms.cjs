// Exercise the art changes without spending or changing a player's save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const p=await b.newPage({viewport:process.env.COMPACT?{width:320,height:568}:{width:440,height:956},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('WestPennant')&&__r3.chars.get(__game.P));
    const action=p.locator('#bUse');
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Copper snare')?.visible);
    await p.screenshot({path:'/tmp/first-snare.png'});
    for(const choice of ['track','free']){
      await p.evaluate(choice=>{__game.P.stats.lostForest.seen={snare:choice}},choice);
      await p.waitForFunction(choice=>!__r3.scene.getObjectByName('Copper snare').visible&&
        __r3.scene.getObjectByName('Black frost').visible===(choice==='track'),choice);
    }
    for(const [name,x,z,step,age] of [
      ['cottage',440.5,201.9,1,12],['washhouse',414.5,196.5,11,16],
      ['infirmary',418.5,202.5,16,17],['hall',416.5,193,21,18]
    ]){
      await p.evaluate(({x,z,step,age})=>{
        const {P}=__game;
        Object.assign(P.stats.lostForest,{step,age,line:null,seen:{measure:true},defeated:true});
        Object.assign(P,{x:x*16,y:z*16,vx:0,vy:0});
      },{x,z,step,age});
      await p.waitForTimeout(950);
      if(name==='cottage'){
        assert.match(await action.textContent(),/Knock/);
        await p.waitForSelector('#useMore button:has-text("Inside")',{timeout:3500});
      }
      await p.screenshot({path:'/tmp/door-'+name+'.png'});
      console.log(name,await p.locator('#bUse,#useMore').allTextContents(),errors.slice(0,2));
      await p.locator('#bUse:has-text("Inside"),#useMore button:has-text("Inside")').first().tap({timeout:4000});
      await p.waitForTimeout(1300);
      await p.screenshot({path:'/tmp/room-'+name+'.png'});
      console.log(await p.locator('#bUse').textContent(),errors.slice(0,2));
      assert.match(await p.locator('#bUse').textContent(),/Leave/);
      const start=await p.evaluate(()=>[__game.P.x,__game.P.y]);
      const spot=async(x,z)=>{
        await p.evaluate(([x,y])=>Object.assign(__game.P,{x,y,vx:0,vy:0}),[start[0]+16*(x-7),start[1]+16*(z-9.2)]);
        await p.waitForTimeout(450);
      };
      if(name==='cottage'){
        await p.keyboard.down('w');
        try{await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Warm'),null,{timeout:5500});}
        finally{await p.keyboard.up('w')}
        await p.tap('#bUse');
        await p.screenshot({path:'/tmp/hearth-walk.png'});
      }
      const [u,v]=({cottage:[4,6.22],washhouse:[7,6.25],infirmary:[7,2.43],hall:[7,6.85]})[name];
      await spot(u,v);
      await action.tap();
      await p.waitForSelector('#forestScene[open]',{timeout:2500});
      assert.equal(await p.locator('#forestScene button').textContent(),'Keep in notebook');
      await p.tap('#forestScene button');
      assert.equal(await p.evaluate(()=>Object.keys(__game.P.stats.lostForest.roomNotes).length),
        ['cottage','washhouse','infirmary','hall'].indexOf(name)+1);
      await spot(7,9.2);
      await p.tap('#bUse');await p.waitForTimeout(450);
      const pos=await p.evaluate(()=>[__game.P.x/16,__game.P.y/16,__game.P.stats.lostForest.step]);
      assert.deepEqual(pos,[x,z,step]);
    }
    // The age gate and the winter journal stay usable beside Inside.
    await p.evaluate(()=>{
      const {P}=__game;
      Object.assign(P.stats.lostForest,{age:12,step:5,cuts:3,winter:{index:6,active:false}});
      Object.assign(P,{x:440.5*16,y:201.9*16});
    });
    await p.locator('#useMore button:has-text("Winter")').waitFor({timeout:4500});
    assert.match(await action.textContent(),/Rest/);
    await p.tap('#useMore button:has-text("Inside")');
    await p.waitForSelector('#bUse:has-text("Leave")');
    await p.waitForTimeout(900);
    await p.screenshot({path:'/tmp/room-quiet.png'});
    await p.evaluate(()=>{__game.P.x-=3*16;__game.P.y-=3*16});
    await p.waitForSelector('#bUse:has-text("Look")');
    await action.tap();await p.tap('#forestScene button');
    await p.reload();await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__game?.P.stats.lostForest?.roomNotes);
    const resumed=await p.evaluate(()=>{
      const {P}=__game,f=P.stats.lostForest;
      return [P.x/16,P.y/16,f.age,f.step,f.winter.index,Object.keys(f.roomNotes).length];
    });
    assert.deepEqual(resumed,[440.5,201.9,12,5,6,4]);
    assert.deepEqual(errors,[]);
    console.log('Interior saves, notes, story actions and exact door return passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
