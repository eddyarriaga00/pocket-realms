const {chromium} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ['--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({
      viewport: process.env.CALM ? {width:594,height:368} : {width: 435, height: 640}, hasTouch: true, isMobile: true, serviceWorkers: 'block',
      reducedMotion:process.env.CALM?'reduce':'no-preference',
    });
    page.setDefaultTimeout(150000);
    const errors = [];
    page.on('pageerror', e => { errors.push(e.message); console.error(e.stack); });
    page.on('console', m => {
      if (/Game frame failed|THREE.WebGLProgram|Chronicle using|Using Chronicle/.test(m.text())) { errors.push(m.text()); console.error(m.text()); }
    });
    await page.route('https://**', r => r.abort());
    await page.goto((process.argv[2] || 'http://127.0.0.1:8175') + '/play.html?canon');
    await page.tap('#start.ready #tapGo');
    await page.tap('#enter');
    // On software GPUs the scene can take several seconds per frame. Keep the simulation and input running.
    await page.waitForSelector('#chronicle.in');
    await page.waitForSelector('.ch-art.projecting #gl',{timeout:30000});
    assert.ok(await page.evaluate(()=>{
      const c=document.querySelector('#gl');
      return Math.abs(c.width/c.height-c.parentNode.clientWidth/c.parentNode.clientHeight)<.01;
    }));
    for(let i=0;i<6;i++){
      await page.waitForSelector('#chronicle.read .ch-next[aria-disabled="false"]',{timeout:60000});
      assert.equal(await page.locator('.projecting #gl').count(),1);
      await page.screenshot({path:(process.env.CALM?'/tmp/calm':'/tmp/chronicle')+i+'.jpg'});
      if(i<5)await page.tap('.ch-next');
    }
    await page.tap('.ch-back');
    await page.waitForSelector('#chronicle.read');
    assert.equal(await page.locator('#chronicle h2').innerText(),'The Lost Forest');
    await require('./read-intro.cjs')(page);
    await page.waitForSelector('#chronicle',{state:'detached'});
    assert.equal(await page.locator('body > #gl + #ui').count(),1);
    await page.waitForFunction(()=>__game.P.stats.lostForest.dawn.intro===1);
    assert.ok(await page.evaluate(()=>{
      const c=document.querySelector('#gl');
      return Math.abs(c.width/c.height-innerWidth/innerHeight)<.01;
    }));
    assert.deepEqual(errors,[]);
    console.log('Six live scenes, Back, Begin and canvas restoration passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
