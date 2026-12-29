const { chromium,webkit } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:process.env.WIDE?{width:594,height:368}:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    page.setDefaultTimeout(90000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('https://**', r=>r.abort());
    await page.route('**/js/game.js*', async route=>{
      const response = await route.fetch();
      await route.fulfill({response,body:await response.text() + `
        window.meadow={
          spot(){
            const g=childGoalPx();
            forestPlace(g.x,g.y+T);
            renderUsePrompt();
          },
          startle(){
            const g=childGoalPx();
            forestPlace(g.x,g.y+2*T);
            CH.alert=.78;
          },
          get hold(){return CH.catch?.waiting&&!CH.catch.pressed},
          state(){return [CH.listen,!!CH.catch,P.stats.lostForest.child.i]},
          bridge(){
            const [x,y]=childBeat().look.find(point=>point[5]==='listen');
            forestPlace(x*T,y*T);childTick(.016);
            renderUsePrompt();
            return G3.child.jar?.n;
          },
          spookAndRestore(){
            this.spot();
            const c=P.stats.lostForest.child;
            CH.alert=.99;P.moving=true;P.vx=1;P.vy=0;
            childTick(.05);
            P.moving=false;P.vx=0;
            const before=c.o?.join();
            childEnter(true);
            return !!before&&before===c.o?.join()&&CH.fled===1;
          }
        };`});
    });
    page.on('console',m=>{if(/Game frame failed|THREE.WebGLProgram/.test(m.text()))errors.push(m.text())});
    if(process.env.QUIET)await page.addInitScript(()=>{
      localStorage.setItem('pocketrealms.muted','1');
      localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
    });
    await page.addInitScript(avatar=>{
      const key='pocketrealms.save.v2';
      if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Tester',x:437.5*16,y:258.5*16,hp:91,maxHp:100,
        food:84,warm:92,lvl:5,xp:7,floor:1,t:.58,day:2,inv:{wood:7},look:{avatar},stats:{lostForest:{campaign:true,edition:1,age:12,step:0,mode:'standard',away:false,done:false,child:{v:6,intro:1,beat:1,i:0,done:false}}}}));
    },1);
    await page.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html?nodive');
    if(process.env.QUIET)await page.addStyleTag({content:'html{filter:grayscale(1)}'});
    await page.tap('#start.ready #tapGo');
    await page.waitForSelector('#boot',{state:'hidden'});
    const action=verb=>page.locator('#bUse').filter({hasText:verb}).tap({timeout:30000});
    const shot=async id=>{
      if(!process.env.SHOTS)return;
      await page.screenshot({path:(process.env.SHOTS==='1'?'/tmp':process.env.SHOTS)+'/cricket-'+id+'.jpg'});
    };
    for(let i=0;i<3;i++){
      await action('Listen');
      console.log('Listening',i);
      const state=await page.evaluate(()=>meadow.state());
      assert.ok(state[0]>0&&!state[1]&&state[2]===i);
      if(!i){
        await shot('listen');
        if(process.env.QUIET){
          await page.evaluate(()=>meadow.startle());
          await page.waitForSelector('#storyHint.fieldSignal:has-text("Stop")',{timeout:1800});
          await shot('quiet');
        }
        await page.evaluate(()=>meadow.spot());
        await page.waitForFunction(()=>window.__r3?._jar?.userData.wild.visible);
        const flight=await page.evaluate(async()=>{
          const {wild,hop}=__r3._jar.userData,start=wild.position.clone();
          if(!meadow.spookAndRestore())throw Error('Landing lost on restore');
          const samples=[];
          for(let i=0;i<60;i++){
            await new Promise(requestAnimationFrame);
            const distance=Math.hypot(wild.position.x-start.x,wild.position.z-start.z);
            samples.push({distance,stem:wild.userData.stem.visible});
            if(hop.jumps===1&&!hop.from)break;
          }
          return samples;
        });
        assert.ok(Math.abs(flight.at(-1).distance-3.1)<.001&&flight.at(-1).stem,'Missed the new perch');
        if(process.env.QUIET)assert.equal(flight.length,1,'Reduced motion should land at once');
        else assert.ok(flight.some(s=>s.distance>.1&&s.distance<3&&!s.stem),'Missing airborne cricket');
      }
      await page.waitForTimeout(250);
      const hint=page.locator('#storyHint');
      assert.ok(await hint.evaluate(el=>el.scrollHeight<=el.clientHeight+1),'Clipped hint '+i);
      await page.evaluate(()=>meadow.spot());
      if(process.env.QUIET){
        await page.waitForSelector('#storyHint.fieldSignal:has-text("Catch")',{timeout:1800});
        await shot('ready'+i);
      }
      await action('Catch');
      if(i===1){
        await page.waitForSelector('#handWork');
        await page.reload({waitUntil:'domcontentloaded'});
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('#boot',{state:'hidden'});
        await page.waitForSelector('#handWork');
        assert.ok(await page.evaluate(()=>meadow.hold&&meadow.state()[2]===1),'Interrupted tilt should wait for fresh input');
      }
      await page.tap('#handSkip');
      await page.waitForFunction(n=>meadow.state()[2]===n&&!meadow.state()[1],i+1);
      console.log('Caught',i+1);
    }
    await page.waitForSelector('#forestScene.live');
    await shot('name');
    const name=process.env.PIP?'Pip':'Thimble';
    await page.locator('#forestScene footer button').filter({hasText:name}).tap();
    assert.equal(await page.evaluate(()=>meadow.bridge()),1);
    await action('Listen');
    assert.ok((await page.locator('#subs').innerText()).includes(name));
    await shot('bridge');
    await page.evaluate(()=>meadow.spot());
    await action('Stand straight');
    assert.ok((await page.locator('#forestScene p').innerText()).includes(name));
    assert.deepEqual(errors,[]);
    console.log('Jar choice and Elias callback passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
