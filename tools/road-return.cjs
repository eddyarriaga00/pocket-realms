// Interrupted records in disposable WebKit slots. Stage the approach to the
// host and the centre of the ring, then use the game's touch controls.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const wide of [false,true]){
      const layout=wide?'wide':'tall';
      if(process.argv[2]&&process.argv[2]!==layout)continue;
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        hasTouch:true,isMobile:true,serviceWorkers:'block'});
      p.setDefaultTimeout(18000);
      const errors=[];
      p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
      p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      await p.route('**/js/game.js*',async r=>{
        const response=await r.fetch();
        await r.fulfill({response,body:await response.text()+'\nwindow.roadTest=rivals;'});
      });
      await p.addInitScript(wide=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:11,age:15,defeated:true,awakened:true,away:true,seen:{farewell:'wrist'}};
        const stats={festDay:new Date().toDateString(),lostForest,footwork:{xp:'15'},
          rivals:{0:{won:'1',lost:'2',heat:'2',paid:wide?'3':'4',last:'0'}},
          wep:{cur:'fist',own:['fist',null,'blade','blade','retired','luna']},
          trailBonds:{dog:{name:'Rowan',level:2,adopted:true,order:'follow',signal:'tap'},
            cat:{name:'Moss',level:2,adopted:true,order:'follow',signal:'blink'}}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,name:'Ren',x:443.1*16,y:218.6*16+18,hp:100,maxHp:100,
          food:90,warm:94,lvl:8,xp:12,day:4,t:.17,inv:{berry:3},stats}));
      },wide);
      const start=async reload=>{
        if(reload)await p.reload();else await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.roadTest&&document.body.classList.contains('eclipseRoam'));
      };
      const snap=async name=>{
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+layout+'-'+name+'.jpg'});
      };
      const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats);
      const pets=async()=>{
        await p.tap('#bPhone');
        await p.tap('#ecPause [data-p=pets]');
      };
      try{
        await start(false);
        await p.waitForFunction(()=>__r3.nearbyPets.cat);
        const orders=()=>p.evaluate(()=>Object.values(__game.P.stats.trailBonds).map(v=>v.order));
        assert.deepEqual(await p.evaluate(()=>__game.P.stats.wep.own),['fist','blade','twin','bow','charm','luna']);
        assert.deepEqual(await orders(),['home','follow']);
        await pets();
        await p.tap('[data-act=stay]');
        await pets();
        await p.tap('[data-act=dog]');
        await p.tap('[data-act=follow]');
        const spot=(await saved()).trailBonds.cat.waitAt;
        await start(true);
        assert.deepEqual(await orders(),['follow','stay']);
        assert.deepEqual(await p.evaluate(()=>__game.P.stats.trailBonds.cat.waitAt),spot);
        await p.tap('#bPhone');
        await p.tap('[data-p=journal]');
        await p.tap('[data-j=tasks]');
        await p.tap('.rivalBook summary');
        assert.match(await p.innerText('.rivalBook'),/Wins 1 · Losses 2/);
        assert.match(await p.innerText('.rivalBook article:first-of-type'),wide?/First win today/:/Marks claimed today/);
        await snap('journal');
        const join=async()=>{
          await start(true);
          await p.evaluate(()=>{
            const {P}=__game,n=__game.npcs().find(q=>q.id==='ilsa');
            Object.assign(P,{x:n.x+4,y:n.y});
          });
          await p.waitForFunction(()=>roadTest.ring?.age>.3);
          await p.evaluate(()=>{
            const {site}=roadTest.ring;
            Object.assign(__game.P,{x:site.x,y:site.y+19});
          });
          await p.waitForFunction(()=>document.querySelector('#bUse').innerText.toLowerCase().includes('step in'));
          await p.tap('#bUse');
          await p.waitForFunction(()=>roadTest.fighting);
        };
        await join();
        await p.waitForFunction(()=>roadTest.ready);
        await p.tap('#bAtk');
        await p.waitForFunction(()=>roadTest.ring?.score===1);
        await p.waitForSelector('body.sparring');
        await p.waitForFunction(()=>document.querySelector('#clock').textContent.includes('You 1'));
        assert.equal(await p.locator('#hud :is(.art,#bStorm,#bSeal,#banner):visible').count(),0);
        await snap('joined');
        await p.waitForFunction(()=>{
          const dog=__r3.petTags.dog,corner=roadTest.ring?.corner;
          return dog&&corner&&Math.hypot(dog.pose.x-corner.x,dog.pose.z-corner.z)<.1;
        },null,{timeout:4500});
        assert.equal(await p.evaluate(()=>__game.P.stats.trailBonds.dog.order),'follow');
        // Interrupt at 1–0. Leave on foot in landscape, and meet a wolf
        // in portrait. Neither should count as a loss or grant marks.
        if(wide){
          await p.keyboard.down('s');
          try{await p.waitForFunction(()=>!roadTest.ring,null,{timeout:5000})}
          finally{await p.keyboard.up('s')}
        }else{
          // A watch cannot open during a bout. Real nearby threats can
          // still interrupt one. Test the two rules independently.
          await p.evaluate(()=>__game.startRaid());
          assert.deepEqual(await p.evaluate(()=>[!!__game.raid,!!roadTest.fighting]),[false,true]);
          // Isolate the wolf. A random night watch can otherwise open
          // after the interruption and prevent rejoining the ring on reload.
          await p.evaluate(()=>{
            Object.assign(__game.clock,{t:.87,raidRoll:true});
            __game.spawnAt('wolf',38,0);
          });
          await p.waitForFunction(()=>!roadTest.ring&&document.querySelector('#toast').textContent.includes('No result recorded'));
          await p.evaluate(()=>{__game.clock.t=.17});
        }
        await p.waitForFunction(()=>__r3.nearbyPets.dog&&!document.body.classList.contains('sparring'));
        await join();
        assert.deepEqual(await p.evaluate(()=>[roadTest.ring.score,__game.P.stats.rivals[0].won,__game.P.stats.footwork.xp]),[0,1,15]);
        const before=await p.evaluate(()=>__game.P.hp);
        for(let i=1;i<=3;i++){
          await p.waitForFunction(()=>roadTest.label().includes('Now!'));
          await p.tap('#bAtk');
          await p.waitForFunction(i=>roadTest.ring?.score===i,i,{timeout:3600});
        }
        assert.equal(await p.evaluate(()=>__game.P.hp),before);
        const result=await saved();
        assert.equal(result.trailBonds.dog.order,'follow');
        assert.deepEqual([result.rivals[0].won,result.rivals[0].lost,result.rivals[0].paid,result.footwork.xp],
          [2,2,4,wide?18:15]);
        await start(true);
        await p.tap('#bPhone');await p.tap('[data-p=arts]');await p.tap('.speedBook summary');
        assert.match(await p.innerText('.speedBook summary'),wide?/Split path · 18/:/Slipstream · 15/);
        if(wide){
          for(const school of ['bolt','wind','bolt']){
            await p.tap('[data-school='+school+']');
            assert.equal(await p.getAttribute('[data-school='+school+']','aria-pressed'),'true');
            assert.equal(await p.locator('.speedBook[open]').count(),1);
            assert.equal((await p.innerText('[data-discipline]')).toLowerCase(),school);
            assert.equal((await saved()).footwork.school,school);
          }
        }
        await snap('skills');
        assert.deepEqual((await saved()).rivals[0],result.rivals[0]);
        assert.equal((await saved()).lostForest.seen.farewell,'wrist');
        assert.deepEqual(errors,[]);
        console.log(layout,'orders, journal, live bout and daily marks passed');
      }catch(e){await snap('failed');throw e}finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
