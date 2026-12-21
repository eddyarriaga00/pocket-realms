const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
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
    await page.goto('http://127.0.0.1:8175/play.html');
    await page.tap('#start.ready #tapGo');
    await page.tap('#enter');
    await page.waitForSelector('#chronicle.in');
    await page.evaluate(()=>{window.drawShot=__r3.render;__r3.render=()=>{}});
    await page.tap('.ch-skip');
    const action=verb=>page.locator('#bUse').filter({hasText:verb}).tap({timeout:30000});
    const shot=async id=>{
      if(!process.env.SHOTS)return;
      await page.evaluate(()=>drawShot());
      if(id==='name')await page.evaluate(()=>drawShot());
      await page.screenshot({path:'/tmp/cricket-'+id+'.jpg'});
    };
    for(let i=0;i<3;i++){
      await action('Listen');
      console.log('Listening',i);
      const state=await page.evaluate(()=>meadow.state());
      assert.ok(state[0]>0&&!state[1]&&state[2]===i);
      if(!i){
        await shot('listen');
        assert.ok(await page.evaluate(()=>meadow.spookAndRestore()));
      }
      await page.waitForTimeout(250);
      const hint=page.locator('#storyHint');
      assert.ok(await hint.evaluate(el=>el.scrollHeight<=el.clientHeight+1),'Clipped hint '+i);
      await page.evaluate(()=>meadow.spot());
      await action('Catch');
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
