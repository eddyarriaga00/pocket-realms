const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch();
  try{
    const page=await browser.newPage({hasTouch:true,isMobile:true,serviceWorkers:'block'});
    await page.route('https://**',r=>r.abort());
    await page.goto('http://127.0.0.1:8175/play.html');
    await page.tap('#start.ready #tapGo');
    assert.equal(await page.inputValue('#storyStart'),'child');
    await page.selectOption('#storyStart','canon');
    await page.tap('#pickBack');await page.tap('#tapGo');
    assert.equal(await page.inputValue('#storyStart'),'canon');
    await page.selectOption('#storyStart','child');
    for(const [width,height] of [[320,568],[382,580],[594,368],[669,867],[951,585]]){
      await page.setViewportSize({width,height});
      await page.waitForTimeout(400);
      const [picker,faces,enter]=await Promise.all(['#storyStart','#pickFaces','#enter'].map(s=>page.locator(s).boundingBox()));
      if(process.env.SHOTS)await page.screenshot({path:'/tmp/start-'+width+'.jpg'});
      console.log(width,picker,enter);
      assert.ok(picker.x>=0&&picker.x+picker.width<=faces.x&&enter.y+enter.height<=height+1);
    }
    await page.goto('http://127.0.0.1:8175/play.html?canon');
    await page.tap('#start.ready #tapGo');
    assert.equal(await page.inputValue('#storyStart'),'canon');
    await require('./legacy-slot.cjs')(page);
    await page.reload();
    await page.waitForSelector('#start.ready');
    await page.tap('#editLook',{timeout:5000});
    assert.equal(await page.isVisible('#storyStart'),false);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
