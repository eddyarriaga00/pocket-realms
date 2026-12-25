const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  p.setDefaultTimeout(35000);
  await p.goto((process.argv[2]||'http://127.0.0.1:8198')+'/play.html?nochild');
  await p.tap('#start.ready #tapGo');await p.tap('#enter');
  await p.waitForSelector('#forestScene[open] footer button',{timeout:90000});
  await p.evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('#forestScene footer button').click()});
  await p.waitForFunction(()=>window.__r3&&!__game.paused);
  await p.evaluate(()=>{
    const {P}=__game;
    P.lvl=5;P.stats.kills=10;
  });
  for(const mode of ['story','roam']){
  if(mode==='roam'){
    if(await p.locator('#ecPause').count())await p.tap('[data-p=resume]');
    await p.evaluate(()=>{const {P}=__game;P.stats.lostForest.away=true;P.iT=80});
    await p.waitForSelector('body.eclipseRoam',{timeout:4000});
  }
  for(const [width,height] of [[435,640],[640,435]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(350);
    if(!await p.locator('#ecPause').count())await p.tap('#bPhone');
    for(const key of ['pack','journal']){
      await p.tap('[data-p='+key+']');
      await p.waitForTimeout(500);
      const bag=key==='pack',root=bag?'#bag':'#journal';
      for(const tab of (bag?['items','craft','arts','feats','system']:['story','tasks','notes'])){
        const sel=bag?'.tabs button[data-tab='+tab+']':'[data-j='+tab+']';
        if(!await p.locator(sel).count())continue;
        await p.tap(sel);
        await p.waitForTimeout(300);
        if(bag)assert.equal(await p.getAttribute('#bag','data-tab'),tab);
        if(tab==='craft'){
          const recipe=p.locator('.bookRecipe').first();
          if(await recipe.getAttribute('aria-expanded')!=='true')await recipe.tap();
          await p.waitForSelector('.bookMethod',{timeout:3000});
          await p.locator('.bookMethod').first().scrollIntoViewIfNeeded();
        }
        const issues=await p.locator(root).evaluate(el=>[...el.querySelectorAll('*')].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>n.id||n.className||n.tagName));
        console.log(width,tab,issues.slice(0,8));
        assert.deepEqual(issues,[]);
        const bounds=await p.locator(root).evaluate((el,bag)=>{
          const [header,body,tabs]=(bag?['.mhead','#tabbody','.tabs']:['header','#jBody','#jTabs']).map(k=>el.querySelector(k).getBoundingClientRect());
          return body.top>=header.bottom-1 && (body.bottom<=tabs.top+1 || body.left>=tabs.right-1)
            && body.right<=innerWidth+1 && body.bottom<=innerHeight+1;
        },bag);
        assert.ok(bounds,'menu panes must remain separate');
        await p.screenshot({path:'/tmp/'+mode+'-'+tab+width+'.png'});
      }
      await p.tap(bag?'#bagClose':'#jClose');
    }
  }
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
