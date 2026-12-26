const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [name,z,beat,rescue] of [['cricket',258.5,1],['road',242,null,'straps'],['stones',224,null,'bridge']]){
      if(process.argv[2]&&!process.argv.slice(2).includes(name))continue;
      const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      page.setDefaultTimeout(9000);
      const errors=[];
      page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(({z,beat,rescue})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:beat?0:8,age:beat?7:12,mode:'standard',...(beat?{child:{beat,v:6,intro:1,cut7:1,i:0,said:{}}}:{dawn:{intro:1,road:1},seen:{railHome:true},rescue,keepsake:'thread',study:'bridge',awakened:true,defeated:true})};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:(beat===1?437.5:440.5)*16,y:z*16,hp:100,maxHp:100,
          food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{z,beat,rescue});
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#boot',{state:'hidden'});
      await page.waitForTimeout(700);
      const shot=label=>process.env.SHOTS&&page.screenshot({path:process.env.SHOTS+'/'+name+'-'+label+'.jpg'});

      await shot('play');
      await page.tap('#mini');
      await page.waitForSelector('#survey h2');
      for(const [width,height] of [[435,640],[640,435]]){
        await page.setViewportSize({width,height});
        await page.waitForTimeout(430);
        await shot(width);
        const report=await page.evaluate(()=>{
          const field=document.querySelector('#survey .surveyField').getBoundingClientRect();
          const all=[...document.querySelectorAll('#survey button')];
          const bad=all.filter(b=>{
            const a=b.getBoundingClientRect();
            return a.x<0||a.y<0||a.bottom>innerHeight||a.right>innerWidth||document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)!==b;
          });
          return [field.width,field.height,bad.map(b=>b.innerText),document.querySelector('#survey h2').innerText];
        });
        assert.deepEqual(report.slice(2),[[],'The Lost Forest']);
        console.log(name,width,report);
      }
      // Pin a landmark on the far bank. The compass survives closing the
      // chart and crossing back into the northern page of the survey.
      const tab=page.locator('#survey .surveyField button');
      if(rescue==='bridge')assert.match(await page.innerText('#survey section p'),/pale stones/);
      const title=rescue==='bridge'?'Slate steps':'Old bridge';
      const select=page.getByRole('button',{name:title,exact:true});
      await select.tap();
      assert.equal(await page.innerText('#survey h3'),title);
      const card=page.locator('#survey footer button:last-child');
      await card.tap();
      await page.waitForFunction(()=>!__game.paused);
      await page.evaluate(()=>Object.assign(__game.P,{x:440.5*16,y:212*16}));
      await page.waitForTimeout(350);
      await page.tap('#mini');
      await page.waitForSelector('#survey h3');
      assert.equal(await card.innerText().then(t=>t.toLowerCase()),'remove pin');
      assert.equal(await page.innerText('#survey h3'),title);
      await card.tap();
      assert.equal(await tab.count(),12);
      await page.getByRole('button',{name:'South meadow',exact:true}).tap();
      await shot('meadow');
      await page.tap('#survey header button');
      // A retired knight left an invisible collision beside the lamp.
      assert.equal(await page.evaluate(()=>__game.blk(442.35,209.3)),false);
      if(rescue){
        await page.tap('#mini');
        await page.getByRole('button',{name:'Blue spring',exact:true}).tap();
        await card.tap();
        await page.tap('#mini');
        assert.equal(await page.innerText('#survey h3'),'Blue spring');
        await card.tap();
        await page.tap('#survey footer button:first-child');
        await page.waitForSelector('#journal.open');
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
})()
