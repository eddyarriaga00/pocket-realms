// Disposable standard journey. Only the attack, stock and approach positions are staged.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const wide of [false,true]){
      const mode=wide?'wide':'tall';
      if(process.argv[2]&&process.argv[2]!==mode)continue;
      const p=await b.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.setDefaultTimeout(20000);
      p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      p.on('console',m=>{if(/frame failed|checkpoint failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(wide=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,age:12,step:5,awakened:true,mode:'standard',away:true,
          cuts:3,seen:{farewell:'wrist'},storyPlace:{x:440.5*16,y:201.9*16,label:'Prepare for winter'}};
        const stats={lostForest,fieldNotes:{protected:'wood',stars:{}},got:{wood:9,stone:4},
          mounts:['horse'],festDay:new Date().toDateString(),deaths:'1'};
        if(wide)stats.marks={1:{x:440.5,y:230,label:'My trail'}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:214.4*16,hp:42,maxHp:108,
          food:94,warm:97,name:'Ash',lvl:8,xp:1,day:4,t:.25,inv:{wood:9,stone:4,coin:98},stats}));
      },wide);
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.__game&&!__game.paused&&document.body.classList.contains('eclipseRoam'));
      };
      const reload=async()=>{await p.reload();await start()};
      const snap=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+mode+'-'+name+'.jpg'})};
      const read=()=>p.evaluate(()=>{
        const {P}=__game,s=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
        return {dead:P.dead,hp:P.hp,max:P.maxHp,riding:!!(P.mount||P.riding),x:P.x/16,y:P.y/16,
          stock:[P.inv.wood,P.inv.stone,P.inv.coin],deaths:P.stats.deaths,got:P.stats.got.wood,
          protected:P.stats.fieldNotes.protected,fall:s.stats.lostForest.fallen,mark:P.stats.marks?.[1],grave:s.floors[1]?.grave};
      });
      const hit=async()=>{
        await p.evaluate(()=>{
          const {P,hurt}=__game;
          Object.assign(P,{hp:3,iT:0,ward:0,breathCd:48,rollT:0,dashT:0});
          hurt(40,P.x,P.y-10,'Monster attack');
        });
        await p.waitForSelector('#dead.on');
        await p.waitForTimeout(480);
      };
      try{
        await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await start();
        await p.tap('#bPhone');await p.tap('#ecPause [data-p=ride]');
        await p.waitForFunction(()=>__game.P.riding&&!__game.P.mount);
        await hit();
        await snap('fall');
        assert.equal((await read()).fall,true);
        assert.equal(await p.isChecked('#routeBag'),!wide);
        assert.equal(await p.textContent('#respawn'),'Wake at the cottage');
        assert.match(await p.innerText('#deadInfo'),/You keep 5 × Wood/);
        assert.deepEqual(await p.locator('#deadInfo .loot span').allTextContents(),['4','4']);
        assert.ok(await p.evaluate(()=>{
          const info=document.querySelector('#deadInfo'),button=document.querySelector('#respawn').getBoundingClientRect();
          return info.scrollWidth<=info.clientWidth+1&&button.bottom<=innerHeight&&button.top>=0;
        }));
        if(wide)await reload();
        else await p.tap('#respawn');
        await p.waitForTimeout(400);
        const first=await read();
        assert.deepEqual([first.hp,first.riding,first.x,first.y,first.deaths],[first.max,false,440.5,203,2]);
        assert.deepEqual(first.stock,[5,0,98]);
        assert.deepEqual(first.grave[2],{wood:4,stone:4});
        assert.ok(!first.fall&&!first.protected);
        assert.equal(first.mark.label,wide?'My trail':'Recover materials');
        await snap('wake');
        await reload();
        assert.deepEqual((await read()).grave,first.grave);
        await p.evaluate(()=>Object.assign(__game.P,{x:440.5*16,y:207*16}));
        await hit();
        assert.match(await p.innerText('#deadInfo'),/earlier marker/);
        assert.equal(await p.isChecked('#routeBag'),!wide);
        assert.deepEqual(await p.locator('#deadInfo .loot span').allTextContents(),['9','4']);
        if(wide){
          // Explicitly replace the manual pin, then interrupt the defeat screen.
          await p.tap('#routeBag');await reload();
        }else await p.tap('#respawn');
        await p.waitForFunction(()=>!__game.P.dead);
        const second=await read();
        assert.deepEqual(second.grave,[first.grave[0],first.grave[1],{wood:9,stone:4}]);
        assert.deepEqual(second.stock,[0,0,98]);
        assert.equal(second.mark.field,'grave');
        assert.equal(second.deaths,3);
        await reload();
        if(!wide){
          await p.tap('#bUse:has-text("Resume story")');
          await p.waitForSelector('#quest:has-text("Recover materials")');
        }
        // Stop in the old arrival radius, outside the actual bag pickup.
        const walk=async condition=>{
          await p.keyboard.down('w');
          try{await p.waitForFunction(condition,null,{timeout:6500})}
          finally{await p.keyboard.up('w')}
        };
        await p.evaluate(([x,y])=>{
          // Face the marker before walking forward so auto-follow agrees with the input.
          __r3.cam.yaw=Math.PI;__r3.cam.yawTo=null;
          Object.assign(__game.P,{x,y:y-1.65*16,angle:Math.PI/2});
        },second.grave);
        await p.waitForTimeout(260);
        assert.equal((await read()).mark?.field,'grave');
        if(wide)await p.waitForSelector('#gps:has-text("Materials · 3 m")',{timeout:3500});
        await snap('approach');
        await walk(()=>__game.P.inv.wood===9);
        await p.waitForTimeout(300);
        const back=await read();
        assert.deepEqual(back.stock,[9,4,98]);
        assert.equal(back.got,9);
        assert.ok(!back.mark&&!back.grave);
        if(!wide)assert.doesNotMatch(await p.innerText('#quest'),/Recover materials/);
        await p.reload();await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        const final=await read();
        assert.ok(!final.grave&&!final.mark);
        assert.deepEqual(final.stock,[9,4,98]);
        assert.deepEqual(await p.evaluate(()=>{const f=__game.P.stats.lostForest;return [f.step,f.seen.farewell,!!f.away]}),[5,'wrist',wide]);
        console.log(mode,'mounted defeat, double loss, interrupted reloads, pin, pickup and chapter passed');
        assert.deepEqual(errors,[]);
      }catch(e){
        console.error(mode,await read(),errors);await snap('failure');throw e;
      }finally{await p.close()}
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
