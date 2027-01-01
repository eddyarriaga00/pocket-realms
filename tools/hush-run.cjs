// Hold a saved meadow or mile stone marker while Elias settles the baby. Inspect the live skeleton.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const wide of [false,true]){
      const layout=wide?'wide':'tall';
      if(process.argv[2]&&process.argv[2]!==layout)continue;
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      p.setDefaultTimeout(22000);
      const errors=[];
      p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
      p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      await p.route('**/js/game.js*',async r=>{
        const response=await r.fetch();
        await r.fulfill({response,body:await response.text()+`
          window.carryTest={
            ch:CH,
            crossing(n,hz){
              const c=P.stats.lostForest.child;
              c.beat=CHILD.findIndex(b=>b.repel===n);
              childEnter();
              // Play out the grace period and approach at real frame intervals.
              // Never set grace, wind or recovery to manufacture a counter.
              for(let i=0;i<3*hz;i++)childTick(1/hz);
              CH.hunter.x=P.x;CH.hunter.y=P.y+T*3;
              childTick(1/hz);
              return [CH.grace,CH.wind,childVerb()];
            },
            atGate(){
              const [x,z]=childBeat().to;
              forestPlace(x*T,z*T);
              // Approach from beyond reach to exercise the gate's last sound.
              CH.hunter.x=P.x;CH.hunter.y=P.y+5*T;
            },
            wake(early=false){CH.grace=0;CH.cryT=early?1.94:.24},
            interrupt(){
              dispatchEvent(new Event('blur'));
              use();dash();jump();attack();
              return [P.dashT||0,P.jT||0,P.lungeT||0,CH.rung];
            },
            catchUp(){
              CH.grace=0;CH.hunter.x=P.x;CH.hunter.y=P.y+T;
            },
            sample(){
              const ch=__r3.chars.get(P).ch,b=ch.gear.baby;
              if(!b?.visible)throw Error('No blanket');
              const v=b.position.clone();
              const point=n=>{
                ch.bones['DEF-'+n].getWorldPosition(v);
                return b.worldToLocal(v).toArray().map(x=>+x.toFixed(3));
              };
              return {rock:G3.child.rock,L:point('handL'),R:point('handR'),pos:[P.x/T,P.y/T],
                marker:CH.cpI,stance:P.stance,cut:document.body.classList.contains('hunterCut'),
                saved:P.stats.lostForest.child.said.sharedDaikon,stats:[P.name,P.lvl,P.inv.cooked],
                shot:G3.storyCam?.id};
            }
          };`});
      });
      const beat=(await import('../js/eclipse/childhood.js')).CHILD.findIndex(b=>b.hunter&&!b.noBaby);
      await p.addInitScript(({beat,wide})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const child={v:6,intro:1,beat,chase:wide?2:1,cut7:1,said:{sharedDaikon:true}};
        const lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',child};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,name:'Ren',x:443*16,y:266*16,
          hp:100,maxHp:100,food:90,warm:94,lvl:4,xp:12,day:4,t:.93,inv:{berry:3,cooked:2},stats:{lostForest}}));
      },{beat,wide});
      if(process.env.QUIET)await p.addInitScript(()=>{
        localStorage.setItem('pocketrealms.muted','1');
        localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
      });
      const boot=async reload=>{
        if(reload)await p.reload();else await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        if(process.env.QUIET)await p.addStyleTag({content:'html{filter:grayscale(1)}'});
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.carryTest?.ch.hunter&&window.__r3?.chars.get(__game.P)&&(carryTest.ch.counters>0||__r3.chars.get(__game.P).ch.gear.baby?.visible));
      };
      const snap=async id=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+layout+'-'+id+'.jpg'})};
      const use=verb=>p.locator('#bUse').filter({hasText:verb}).tap({timeout:22000});
      const read=()=>p.evaluate(()=>carryTest.sample());
      try{
        await boot();
        const idle=await read();
        assert.equal(idle.marker,wide?2:1);
        assert.ok(idle.saved);
        if(wide)await p.tap('#bCrouch');
        await p.waitForTimeout(500);
        await snap('idle');
        await p.evaluate(()=>carryTest.wake());
        await p.waitForFunction(()=>carryTest.ch.cry);
        assert.match(await p.locator('#storyHint').textContent(),/Hush/);
        await snap('warn');
        await use('Hush');
        assert.deepEqual(await p.evaluate(()=>carryTest.interrupt()),[0,0,0,0]);
        await p.waitForFunction(()=>carryTest.ch.hush<=.88);
        const hold=await read();
        assert.equal(hold.shot,'cine-cradle');
        assert.ok(hold.cut&&hold.rock>.72);
        assert.deepEqual(hold.pos,idle.pos);
        assert.ok(hold.L[0]<0&&hold.R[0]>0&&hold.L[1]>hold.R[1]);
        assert.ok(hold.L[2]>.045&&hold.R[2]>.045);
        await snap('hold');
        // Suspend between the first word and the end of the rock. Even a
        // throttled tab can run timers before WebKit gives it another frame.
        const suspend=hidden=>p.evaluate(hidden=>{
          if(hidden)Object.defineProperty(document,'hidden',{value:true,configurable:true});
          else delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
          return [carryTest.ch.hush,document.querySelector('#subs .in:last-child')?.innerText];
        },hidden);
        const before=await suspend(true);
        assert.match(before[1],/Hush/i);
        await p.waitForTimeout(5200);
        const after=await suspend(false);
        console.log(layout,'cradle visibility',before,after);
        await snap('foreground');
        assert.deepEqual(after,before,'The line of dialogue should pause with the cradle');
        if(process.env.CRADLE_ONLY){assert.deepEqual(errors,[]);continue}
        await p.waitForFunction(()=>carryTest.ch.hush<=0);
        assert.equal(await p.evaluate(()=>carryTest.ch.replyT),0);
        if(wide)assert.equal((await read()).stance,'crouch');
        await use('Throw voice');
        const start=await p.evaluate(()=>{
          const h=carryTest.ch.hunter;
          return [h.x,h.y];
        });
        if(!process.env.QUIET){
          await p.waitForFunction(()=>__game.G3.storyCam?.id==='cine-throw'&&carryTest.ch.toss>.36);
          await snap('release');
        }
        await p.waitForFunction(()=>carryTest.ch.glance>.05&&carryTest.ch.glance<.59);
        assert.equal((await read()).shot,'cine-echo');
        assert.deepEqual(await p.evaluate(()=>{
          const h=carryTest.ch.hunter;
          if(!h.listen||!__r3.beasts.get(h)?.outer.visible)throw Error('Hunter missing');
          return [h.x,h.y];
        }),start);
        await snap('listen');
        await p.waitForFunction(y=>carryTest.ch.hunter.y>y,start[1]);
        await snap('return');
        assert.equal((await read()).cut,false);
        await p.evaluate(()=>carryTest.wake(true));
        await use('Soothe');
        assert.ok(await p.evaluate(()=>carryTest.ch.earlyHush&&carryTest.ch.cutOn));
        await p.waitForFunction(()=>carryTest.ch.hush<=.47);
        await snap('early');
        await p.waitForFunction(()=>!carryTest.ch.cutOn);
        assert.ok(await p.evaluate(()=>carryTest.ch.cryT>12&&!carryTest.ch.cry));
        // Reload mid-rock after letting the blanket bell actually ring.
        await p.evaluate(()=>carryTest.wake());
        await p.waitForFunction(()=>carryTest.ch.heardCry);
        await use('Hush');
        if(wide){
          await p.waitForFunction(()=>carryTest.ch.replyT>0);
          await p.waitForFunction(()=>!carryTest.ch.replyT);
          await use('Throw voice');
        }
        assert.ok((await read()).cut);
        assert.equal(await p.evaluate(()=>__r3.perf().recoveryTier),0);
        await boot(true);
        console.log(layout,'interrupted resume tier',await p.evaluate(()=>__r3.perf().recoveryTier));
        const restored=await read();
        assert.ok(!restored.cut&&restored.saved&&!restored.rock);
        assert.equal(restored.marker,idle.marker);
        assert.deepEqual(restored.stats,idle.stats);
        assert.deepEqual(restored.pos,idle.pos);
        await p.evaluate(()=>carryTest.catchUp());
        await p.tap('#lostAtNight[open] button');
        await p.waitForFunction(()=>carryTest.ch.hunter&&!carryTest.ch.cutOn);
        assert.deepEqual((await read()).pos,idle.pos);
        console.log(layout,'marker',idle.marker,'held',hold.L,hold.R,'early, late, echo, reload and retry passed');
        // Neither a missed reach nor a loud step earns a quiet crossing.
        // Use the normal countdown, including recovery, rather than
        // manufacturing a missed hand by clearing the wind-up.
        if(wide){
          await p.evaluate(()=>carryTest.crossing(2,60));
          await p.waitForFunction(()=>!carryTest.ch.wind&&carryTest.ch.counterRest>0);
          assert.deepEqual(await p.evaluate(()=>[carryTest.ch.counters,carryTest.ch.hunter.openArm]),[0,0]);
          await p.waitForFunction(()=>carryTest.ch.wind>0);
          await use('Strike echo');
          await p.waitForFunction(()=>carryTest.ch.testing&&!carryTest.ch.cutOn);
          await p.keyboard.down('w');
          try{
            await p.waitForFunction(()=>!carryTest.ch.testing);
            assert.equal(await p.evaluate(()=>carryTest.ch.betrayed),true);
            assert.equal(await p.evaluate(()=>!!__game.P.stats.lostForest.child.said.stillHand),false);
            await snap('heard');
          }finally{await p.keyboard.up('w')}
          console.log('Miss, second chance and loud footstep passed');
          await p.evaluate(()=>{__game.P.stats.lostForest.mode='hardcore';carryTest.crossing(2,60)});
          await use('Strike echo');
          assert.deepEqual(await p.evaluate(()=>[carryTest.ch.counters,carryTest.ch.testing]),[1,false]);
          await p.waitForFunction(()=>!carryTest.ch.cutOn);
          console.log('Hardcore first hit gave no listening pause');
          await p.evaluate(()=>{__game.P.stats.lostForest.mode='standard'});
        }
        const needed=wide?2:1;
        for(const fps of [20,30,60,120]){
          const [grace,wind,verb]=await p.evaluate(([n,hz])=>carryTest.crossing(n,hz),[needed,fps]);
          assert.equal(grace,0,layout+' grace at '+fps+' Hz');
          assert.ok(wind>0&&verb==='Strike echo');
        }
        assert.match(await p.locator('#storyHint').textContent(),/Strike echo/);
        assert.equal(await p.evaluate(()=>__game.G3.storyCam.id),'cine-counter');
        assert.equal(await p.locator('#bUse.timedAction').count(),1);
        assert.ok(await p.locator('#storyHint.fieldSignal').evaluate(el=>
          el.clientHeight>0&&el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1));
        await snap('strike');
        await use('Strike echo');
        await p.waitForFunction(()=>carryTest.ch.hunter.counterTime>.17);
        assert.ok(await p.evaluate(()=>{
          const h=carryTest.ch.hunter,shot=__game.G3.storyCam;
          return shot.id==='cine-counter'&&h.returnOffset>0&&__r3.beasts.get(h)?.outer.visible;
        }));
        await snap('impact');
        await p.waitForFunction(()=>carryTest.ch.hunter.counterTime>.64);
        await snap('recoil');
        assert.equal(await p.evaluate(()=>carryTest.ch.counters),1);
        if(wide){
          await p.waitForFunction(()=>!carryTest.ch.cutOn);
          await p.waitForSelector('#storyHint.fieldSignal:has-text("Hold still")');
          await snap('still');
          await p.waitForFunction(()=>__game.P.stats.lostForest.child.said.stillHand);
          await boot(true);
          assert.equal(await p.evaluate(()=>carryTest.ch.counters),1);
          await p.evaluate(()=>carryTest.atGate());
          await p.waitForFunction(()=>carryTest.ch.wind>0);
          assert.equal(await p.evaluate(()=>carryTest.ch.hunter.openArm),-1);
          await use('Strike echo');
          assert.equal(await p.evaluate(()=>carryTest.ch.counters),2);
        }else await p.evaluate(()=>carryTest.atGate());
        await p.waitForFunction(()=>!carryTest.ch.hunter&&carryTest.ch.fade);
        await suspend(true);
        await p.waitForTimeout(900);
        assert.equal(await p.evaluate(()=>carryTest.ch.fade),true,'The next morning started in the background');
        await suspend(false);
        await p.waitForFunction(()=>!carryTest.ch.hunter&&!carryTest.ch.fade);
        await p.waitForSelector('#storyFade',{state:'detached'});
        assert.ok(await p.evaluate(()=>!carryTest.ch.cutOn&&!__game.P.stats.lostForest.child.echo));
        console.log(layout,'crossing completed after',needed,'strikes');
        assert.deepEqual(errors,[]);
      }catch(e){
        console.error(errors,await p.evaluate(()=>document.querySelector('#bUse')?.innerText));
        await snap('err');throw e
      }finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
