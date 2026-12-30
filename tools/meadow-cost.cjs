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
    await page.goto('http://127.0.0.1:8175/play.html');
    await page.tap('#start.ready #tapGo');
    await page.tap('#enter');
    await page.waitForSelector('#chronicle.in');
    await page.evaluate(()=>{window.drawShot=__r3.render;__r3.render=()=>{}});
    await require('./read-intro.cjs')(page);
    await page.waitForSelector('body.meadowHunt');
    const result=await page.evaluate(()=>{
      drawShot();
      const counts=[];
      __r3.scene.traverseVisible(o=>{
        if(o.isInstancedMesh&&o.instanceMatrix.count===15000)
          counts.push({instances:o.count,vertices:o.count*o.geometry.attributes.position.count,triangles:o.count*(o.geometry.index?.count||o.geometry.attributes.position.count)/3});
      });
      return counts;
    });
    console.log(result);
    assert.ok(result.some(o=>o.instances>0));
    await page.screenshot({path:'/tmp/grass-'+(process.env.TAG||'after')+'.jpg'});
    assert.ok(result.every(o=>o.vertices===o.instances*35&&o.triangles===o.instances*21));
    assert.notEqual(await page.locator('#quest .gps b').innerText(),'0 m');
    if(process.env.UNFOLD){
      await page.setViewportSize({width:951,height:669});
      await page.waitForTimeout(500);
      await page.evaluate(()=>drawShot());
      const [w,h,ui]=await page.evaluate(()=>[__r3.canvas.width,__r3.canvas.height,document.querySelector('#ui').width]);
      console.log('Unfolded 3D and UI buffers',w,h,ui);
      assert.ok(w*h<=1650000&&w>951&&ui===1902);
      await page.screenshot({path:'/tmp/grass-wide.jpg',scale:'css'});
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
