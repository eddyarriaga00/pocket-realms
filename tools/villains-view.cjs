// Only the position and change of day are staged. Open the encounters in the
// live renderer so a missing camera or a fight swept on frame one fails here.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const wide of [false,true]){
      const layout=wide?'wide':'tall';
      if(process.argv[2]&&process.argv[2]!==layout)continue;
      const page=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await page.route('**/js/game.js*',async r=>{
        const response=await r.fetch();
        await r.fulfill({response,body:await response.text()+`
          window.roadTest={
            go(x,z){forestPlace(x*T,z*T);useMoreT=0;renderUsePrompt()},
            tomorrow(){clock.day++;save(true)},
            fighting(){return BRAWL.gang?.villain}
          };`});
      });
      await page.addInitScript(grown=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,age:grown?18:12,step:grown?21:8,
          done:grown,college:grown,away:!grown,awakened:true,defeated:true,rescue:'bridge',seen:{farewell:'wick'}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,name:'Ash',x:440*16,y:215*16,hp:118,
          maxHp:118,food:90,warm:98,lvl:7,xp:12,day:4,t:.35,inv:{wood:5,berry:6},stats:{lostForest,festDay:new Date().toDateString()}}));
      },wide);
      const boot=async again=>{
        if(again)await page.reload();else await page.goto(base+'/play.html');
        await page.tap('#start.ready #tapGo');
        await page.waitForFunction(()=>window.roadTest&&window.__r3?.heroReady()&&!__game.paused);
      };
      const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
      const go=(x,z)=>page.evaluate(([x,z])=>roadTest.go(x,z),[x,z]);
      const answer=label=>page.locator('#roadReader button').filter({hasText:label}).tap();
      const open=async (name,x,z)=>{
        await go(x,z);
        await page.locator('#bUse,#useMore button').filter({hasText:name}).first().tap();
        await page.waitForSelector('#roadReader[open]');
        await page.waitForTimeout(580);
        assert.deepEqual(errors,[]);
        assert.equal(await page.locator('#recovery[open]').count(),0);
        assert.equal(await page.locator('#roadReader strong').innerText().then(t=>t.toLowerCase()),(name==='Ansel Reave'?(wide?'Reed cutter':'Net mender')+' · memory':name).toLowerCase());
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+layout+'-'+name.split(' ')[0]+'.jpg'});
      };
      try{
        await boot(false);
        await open('Ansel Reave',437,214.86);
        assert.equal(await page.locator('#roadReader button').filter({hasText:'Smash'}).count(),wide?1:0);
        await answer('Walk away');
        await open('Maren Sool',440.5,263.4);
        await answer('Set a true lamp');await answer('Continue');
        assert.equal((await saved()).inv.wood,2);
        assert.equal((await saved()).inv.tonic||0,0);
        await page.evaluate(()=>roadTest.tomorrow());
        await boot(true);
        await open('Maren Sool',440.5,263.4);
        await answer('Accept');await answer('Continue');
        const data=await saved();
        assert.equal(data.stats.lostForest.rescue,'bridge');
        assert.equal(data.stats.lostForest.villains.lantern.thanked,true);
        assert.equal(data.stats.lostForest.villains.quack,undefined);
        assert.equal(data.inv.tonic,1);
        await open('Hob Tallis',444,241.4);
        if(wide){
          await answer('face him');await answer('Continue');
          await page.waitForTimeout(550);
          assert.equal(await page.evaluate(()=>roadTest.fighting()),'snare');
          await go(424,244);
          await page.waitForFunction(()=>!roadTest.fighting());
          assert.equal((await saved()).stats.lostForest.villains.snare,undefined);
        }else{
          await answer('grown-up');await answer('Continue');
          assert.equal((await saved()).stats.lostForest.villains.snare.end,'reported');
        }
        assert.deepEqual(errors,[]);
        console.log(layout,'roadside conversations and reload passed');
      }finally{await page.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
