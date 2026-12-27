// Disposable older Standard saves. Stage long walks and the change of day,
// then use the actual touch controls and reload between discoveries.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const wide of [false,true]){
      const layout=wide?'wide':'tall';
      if(process.argv[2]&&process.argv[2]!==layout)continue;
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
      p.setDefaultTimeout(52000);
      const errors=[];
      p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
      p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      await p.route('**/js/game.js*',async r=>{
        const response=await r.fetch();
        const game=await response.text();
        await r.fulfill({response,body:game+`
          window.woodlandTest={
            async check(){
              const {walkPoint}=await import('./eclipse/meadow-layout.js');
              const {woodPaths}=await import('./eclipse/woodland-layout.js');
              const problems=[];
              for(const walk of woodPaths)for(let i=0;i<=64;i++){
                const [x,z]=walkPoint(walk,i/64);
                if(blocked(x*T,z*T,4))problems.push([x,z]);
              }
              for(let j=0;j<=264;j++){
                const z=202+j*.125;
                if(blocked(440.5*T,z*T,4))problems.push([440.5,z]);
              }
              if(blocked(P.x,P.y,4))problems.push(['old save',P.x/T,P.y/T]);
              return problems;
            },
            spot(x,z){forestPlace(x*T,z*T);renderUsePrompt()},
            nextDay(){clock.day++;useMoreT=0;renderUsePrompt();save(true)},
            state(){return {m:P.stats.lostForest.woods,b:P.inv.berry,held:!!P.stats.lostForest.away,
              labels:[$('#bUse').textContent,$('#useMore').textContent]}},
          };`});
      });
      await p.addInitScript(wide=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const child={v:'6',intro:1,beat:'1',i:0,o:[0],keptJar:true,said:[],seen:[]};
        const lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',away:true,child};
        const stats={lostForest,festDay:new Date().toDateString(),wep:{cur:'blade',own:['blade','fist']},
          trailBonds:{dog:{name:'Rowan',signal:'hand',level:2,adopted:true,order:'follow',affection:3}}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,name:'Ren',x:(wide?446.6:435.6)*16,y:(wide?233:205.1)*16,
          hp:100,maxHp:100,food:90,warm:94,lvl:4,xp:12,day:4,t:.58,inv:{berry:3,cooked:2},stats}));
      },wide);
      const boot=async reload=>{
        if(reload)await p.reload();else await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.woodlandTest&&window.__r3);
      };
      const snap=async id=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+layout+'-'+id+'.jpg'})};
      const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
      const spot=(x,z)=>p.evaluate(([x,z])=>woodlandTest.spot(x,z),[x,z]);

      try{
        await boot(false);
        await p.waitForTimeout(2750);
        assert.deepEqual(await p.evaluate(()=>woodlandTest.check()),[]);
        const state=()=>p.evaluate(()=>woodlandTest.state());
        const check=async(label)=>{

          await p.locator('#bUse,#useMore button').filter({hasText:label}).first().tap({timeout:7500});
          await p.waitForTimeout(590);
          assert.ok((await state()).held);
        };
        const go=async place=>{
          await spot(...{yard:[435.6,206.69],camp:[446.6,235.13],bend:[436,220.16],bridge:[440.5,227]}[place]);
          await p.waitForTimeout(950);
        };
        const restore=async()=>{
          const prev=await state();
          assert.deepEqual((await saved()).stats.lostForest.woods,prev.m);
          await boot(true);await p.waitForTimeout(1950);
          const now=await state();
          assert.deepEqual(now.m,prev.m);
          assert.equal(now.b,prev.b);assert.ok(now.held);
        };
        if(!wide){
          await go('bend');await snap('bend');await check('Listen');await snap('price');
          await check('Inspect');assert.equal((await state()).b,3);await check('Pay 2 berries');assert.equal((await state()).b,1);
          await go('bridge');await restore();
          await go('yard');await snap('garden');await check('Search');
          await go('bend');await check('Call bluff');await snap('flee');
          await check('Search');assert.equal((await state()).b,3);
        }
        await go('camp');await snap('camp');
        if(wide){await check('Listen');await check('Read');await snap('slate');}
        await check('Confront');await snap('confront');
        await check('Recover');await p.waitForTimeout(1400);await snap('empty');
        await restore();
        await go('yard');await check('Restock');await snap('restock');
        if(wide){
          await go('bend');await check('Listen');await snap('choices');
          await check('Call bluff');
        }
        await go('bridge');await restore();await go('yard');
        await p.evaluate(()=>woodlandTest.nextDay());await p.waitForTimeout(750);
        await check('Read');await snap('thanks');
        const end=await state();
        assert.ok(end.m.thanks&&end.m.corvinFled&&end.m.dessaFled&&end.m.goods==='returned');
        assert.equal(end.b,5);
        assert.equal((await saved()).stats.lostForest.child.beat,1);
        assert.ok(!end.labels.join('').includes('Read'));
        console.log(layout,'woodland choices, detours and restores passed');
        assert.deepEqual(errors,[]);
      }finally{await p.close()}
    }
  }finally{await browser.close()}
})()
