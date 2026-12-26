// Isolated slots. Keep the result on screen to simulate interruption before closing the visit.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const id of ['class','tea']){
      if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
      const school=id==='class';
      const page=await browser.newPage({viewport:school?{width:435,height:640}:{width:640,height:435},
        hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      page.setDefaultTimeout(14000);
      page.on('pageerror',e=>errors.push(e.stack));
      page.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(school=>{
        const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,mode:'standard',age:school?16:18,step:school?15:20,cuts:3,
          dawn:{intro:1,road:1,trust:{Amelia:'2',Lily:'1'},visits:{tin:{errors:0}}},awakened:true,defeated:true,
          seasons:true,seen:{shelter:true,place:true,shaving:true,homework:'seven',...(school?{}:{award:true,promiseHome:'letters'})}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:(school?418.2:414.5)*16,y:196.5*16,hp:90,maxHp:100,
          food:70,warm:80,inv:{wood:7},lvl:6,floor:1,t:.31,day:1,stats:{lostForest}}));
      },school);
      const start=async()=>{
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('#boot',{state:'hidden'});
        await page.waitForTimeout(400);
      };
      const stored=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest);
      const use=text=>page.tap(':is(#bUse,#useMore button):has-text("'+text+'")');
      const button=text=>page.tap('#betweenBells button:text-is("'+text+'")');
      const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+id+'-'+name+'.jpg'})};
      try{
        await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');await start();
        await use('Visit');
        await button(school?'A race to the far bank':'Two cups at the window');
        const fits=()=>page.locator('#betweenBells').evaluate(d=>d.scrollHeight<=d.clientHeight+1&&d.scrollWidth<=d.clientWidth+1);
        assert.ok(await fits());
        await shot('visit');
        if(school){
          await button('20');await button('16');await button('12');await button('20');
          await button('Practice again');await button('16');await button('12');await button('20');
        }else{
          assert.match(await page.innerText('#betweenBells p'),/warm both cups/);
          await button('The noise at supper');
        }
        const f=await stored();
        console.log(id,'stored at result',f.dawn.visits,f.dawn.trust);
        assert.ok(await fits());
        await shot('reply');
        assert.equal(f.dawn.visits[id]?.errors,0);
        if(!school)assert.equal(f.dawn.visits.tea.choice,0);
        await page.reload();await start();
        const restored=await page.evaluate(()=>__game.P.stats.lostForest);
        assert.deepEqual(restored.dawn.visits,f.dawn.visits);
        assert.deepEqual([restored.dawn.trust.Amelia,restored.dawn.trust.Lily],school?[3,1]:[2,2]);
        assert.equal(restored.step,school?15:20);
        assert.equal(await page.evaluate(()=>__game.P.inv.wood),7);
        assert.deepEqual(errors,[]);console.log(id,'passed');
      }catch(e){
        console.error(id,errors,e.message,await page.evaluate(()=>['#quest','#bUse','#useMore','#betweenBells','#forestScene'].map(s=>document.querySelector(s)?.innerText)));
        await shot('failure');process.exitCode=1;
      }finally{await page.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
