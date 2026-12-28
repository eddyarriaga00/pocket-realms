const browserType=require('playwright')[process.env.WEBKIT?'webkit':'chromium'];
const assert=require('node:assert/strict');
(async()=>{
  const browser=await browserType.launch(process.env.WEBKIT?{executablePath:process.env.WEBKIT}:{executablePath:process.env.CHROMIUM});
  try{
    const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.setDefaultTimeout(4500);
    await p.route('https://**',r=>r.abort());
    await p.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
    await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
    await p.evaluate(async()=>{
      document.querySelector('#boot').style.display='none';
      document.querySelector('#start').style.display='none';
      document.body.classList.add('r3d');
      const {openHallPlan}=await import('./js/eclipse/hall-plan.js');
      const {openSurvey}=await import('./js/eclipse/atlas.js');
      const {chapterLayout}=await import('./js/eclipse/interiors.js');
      const {populate}=await import('./js/eclipse/household.js');
      const root=document.querySelector('#survey');
      document.querySelector('#map').classList.add('open','surveyOpen');
      window.chart=inside=>{
        const f={step:21,campaign:true,edition:1,age:18,seen:{soundPost:true,wellTest:'shade'},
          hall:{register:'child',notes:true,aligned:true,oath:'glass',pins:3}};
        const p={stats:{lostForest:f},x:16*(inside?7:415.4),y:16*(inside?6.8:205.5)};
        const noop=()=>{};
        if(inside){
          const L=chapterLayout(inside===true?'starHall':inside,f);
          populate(L,f);openHallPlan(root,p,{L,x:0,y:0},noop,noop);
        }
        else openSurvey(root,p,null,()=>false,noop,noop);
      };
    });
    for(const [width,height] of [[320,568],[435,640],[640,435],[382,580],[540,360],[594,852],[669,867],[951,585],[951,594],[594,368],[844,390]]){
      await p.setViewportSize({width,height});
      for(const inside of [true,false,'wardLab','inkRoom','nightRoom']){
        await p.evaluate(inside=>window.chart(inside),inside);
        if(inside===true)assert.match(await p.innerText('#survey section'),/Chalk lane/i);
        const box=await p.locator('.surveyField').boundingBox();
        assert.ok(box.width>160&&box.y>=-1&&box.y+box.height<=height+1,JSON.stringify({width,height,box}));
        // Test actual lines, including long single words that can protrude
        // beyond a header even when the grid fits. The Duo clock is on the right.
        const covered=await p.evaluate(()=>{
          const edge=innerWidth-Math.min(84,Math.max(72,Math.min(innerWidth,innerHeight)*.17));
          const range=document.createRange();
          for(const el of document.querySelectorAll('#survey :is(h2,h3,small,p,aside span,button,.surveyField b)')){
            range.selectNodeContents(el);
            for(const r of range.getClientRects()){
              if(r.width&&r.height&&r.top<innerHeight*.38&&r.right>edge+1)return el.textContent;
            }
          }
          return null;
        });
        if(Math.min(width,height)/Math.max(width,height)>=.61)assert.equal(covered,null,width+' '+inside+' '+covered);
        const buttons=p.locator('.surveyField button');
        assert.equal(await buttons.count(),inside===true?5:inside?3:7);
        for(const button of await buttons.all()){
          await button.tap();
          assert.equal(await button.getAttribute('aria-pressed'),'true');
          const fits=await p.evaluate(()=>{
            const rects=[...document.querySelectorAll('#survey button')].map(b=>b.getBoundingClientRect());
            return rects.every((a,i)=>a.left>=0&&a.right<=innerWidth&&a.bottom<=innerHeight+1&&
              rects.every((b,j)=>i===j||a.bottom<=b.top||b.bottom<=a.top||a.right<=b.left||b.right<=a.left));
          });
          assert.ok(fits,width+' '+await button.textContent());
        }
        if(process.env.SHOTS)await p.screenshot({path:'/tmp/map-'+inside+width+'.jpg'});
      }
      console.log(width,'hall, wings and field map passed');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
