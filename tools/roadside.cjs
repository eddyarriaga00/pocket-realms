const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:{width:382,height:580},deviceScaleFactor:process.env.UNFOLD?2:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    page.setDefaultTimeout(90000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('https://**', r=>r.abort());
    page.on('console',m=>{if(/Game frame failed|Shader Error|WebGLProgram: Shader/.test(m.text()))errors.push(m.text())});
    await page.route('**/js/game.js*', async route=>{
      const response=await route.fetch();
      await route.fulfill({response,body:await response.text()+`
        window.checkStone=()=>{
          const c=P.stats.lostForest.child;
          c.beat=CHILD.findIndex(b=>b.key==='mark');
          childEnter(true);
          forestPlace(440.5*T,230.2*T);
          childTick(.016);
          if(!childReady()||childVerb()!=='Look'||CH.look!==1)throw Error('Missing stone prompt');
          drawShot();
          return childBeat().look[1].slice(0,2);
        }`});
    });
    await page.goto('http://127.0.0.1:8175/play.html');
    await page.tap('#start.ready #tapGo');
    await page.tap('#enter');
    await page.waitForSelector('#chronicle.in');
    await page.evaluate(()=>{window.drawShot=__r3.render;__r3.render=()=>{}});
    await require('./read-intro.cjs')(page);
    await page.waitForSelector('body.meadowHunt');
    const anchor=await page.evaluate(()=>checkStone());
    const stops=await page.evaluate(()=>['stone','logs','herbs','lantern'].map(id=>{
      const m=__r3.scene.getObjectByName('Roadside '+id);
      return [m.position.x,m.position.z,m.visible&&m.parent.visible];
    }));
    console.log(stops);
    assert.deepEqual(stops[0],[...anchor,true]);
    assert.deepEqual(stops.map(s=>s[2]),[true,true,true,false]);
    await page.screenshot({path:'/tmp/roadside.jpg'});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
