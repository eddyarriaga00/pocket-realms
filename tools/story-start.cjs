const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch({executablePath:process.env.WEBKIT});
  const url=(process.argv[2]||'http://127.0.0.1:8175')+'/play.html';
  try{
    const page=await browser.newPage({hasTouch:true,isMobile:true,serviceWorkers:'block'});
    await page.route('https://**',r=>r.abort());
    await page.goto(url);
    await page.tap('#start.ready #tapGo');
    assert.equal(await page.inputValue('#storyStart'),'child');
    assert.match(await page.innerText('#openingNote'),/7–11/);
    await page.selectOption('#storyStart','canon');
    assert.match(await page.innerText('#openingNote'),/rain/);
    await page.tap('#pickBack');await page.tap('#tapGo');
    assert.equal(await page.inputValue('#storyStart'),'canon');
    for (const age of [13,14,15,16,17,18,7]){
      await page.selectOption('#storyStart',age===7?'child':'age'+age);
      assert.equal(/choices preset/i.test(await page.innerText('#openingNote')), age>=13);
      const model=age<15?12:age;
      assert.ok(await page.locator('#optAvatar img').evaluateAll((images,a)=>
        images.length===6&&images.every(img=>img.src.includes('/age-'+a+'-')), model));
    }
    await page.selectOption('#storyStart','age17');
    for(const [width,height] of [[435,640],[640,435],[320,568],[382,580],[594,368],[669,867],[951,585]]){
      await page.setViewportSize({width,height});
      await page.waitForFunction(w=>innerWidth===w,width);
      await page.screenshot();
      await page.waitForTimeout(400);
      assert.ok(await page.isVisible('#difficulty'));
      const note=await page.locator('#openingNote').boundingBox();
      const difficulty=await page.locator('#difficulty').boundingBox();
      assert.ok(note.width>0&&note.x+note.width<=difficulty.x+1);
      const [picker,faces,enter]=await Promise.all(['#storyStart','#pickFaces','#enter'].map(s=>page.locator(s).boundingBox()));
      if(process.env.SHOTS)await page.screenshot({path:'/tmp/start-'+width+'.jpg'});
      console.log(width,picker,enter);
      assert.ok(picker.x>=0&&picker.x+picker.width<=faces.x&&enter.y+enter.height<=height+1);
    }
    await page.goto(url+'?canon');
    await page.tap('#start.ready #tapGo');
    assert.equal(await page.inputValue('#storyStart'),'canon');
    await require('./legacy-slot.cjs')(page);
    await page.reload();
    await page.waitForSelector('#start.ready');
    await page.tap('#editLook',{timeout:5000});
    assert.equal(await page.isVisible('#storyStart'),false);
    assert.equal(await page.isVisible('#openingNote'),false);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
