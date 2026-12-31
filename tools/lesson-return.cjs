// Isolated childhood saves. Check interruptions after real interactions, without
// a page script patch or a shortcut past the title / save loader.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const test of ['bell','lamp','lampWide','flint','tea7','tea12','oldLamp','oldTea','oldAnswer','detour']){
      if(process.argv.length>2&&!process.argv.slice(2).includes(test))continue;
      const wide=['tea12','oldLamp','bell','lampWide'].includes(test);
      const beat=CHILD.findIndex(b=>test.startsWith('lamp')?b.key==='lamp':test==='bell'?b.drill:test==='flint'||test==='oldLamp'?b.game==='flint':
        b.mid==='tea'&&b.age===(test==='tea7'?7:12));
      const b=CHILD[beat];
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
      p.on('console',m=>{if(/frame failed|shader error|save could not/i.test(m.text()))errors.push(m.text())});
      p.setDefaultTimeout(16000);
      await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      await p.addInitScript(({beat,age,at,test})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const child={v:6,beat,intro:1,horse:1,said:{cricket:'Pip'}};
        if(test==='oldLamp')child.lit=true;
        if(age===12)Object.assign(child.said,{turnedCup:true,sharedDaikon:true});
        if(test==='oldTea'){
          child.threadAge=12;
          localStorage.setItem('pocketrealms.focusHud','1');
        }
        if(test==='oldAnswer')child.said.lastSupper='stool';
        const lostForest={campaign:true,edition:1,step:0,age,mode:'standard',child};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:at[0]*16,y:at[1]*16,
          hp:100,maxHp:100,inv:{wood:7,berry:3},food:90,warm:100,lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{beat,age:b.age,at:b.at||b.to,test});
      const load=async(reload=true)=>{
        if(reload)await p.reload();
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.__game?.P.stats.lostForest?.child);
      };
      const state=()=>p.evaluate(()=>__game.P.stats.lostForest.child);
      const shot=async tag=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+test+'-'+tag+'.png'})};
      const use=text=>p.locator('#bUse').filter({hasText:text}).tap();
      const next=()=>p.locator('#forestScene footer button').first().tap({timeout:30000});
      const stage=()=>p.evaluate(()=>[document.querySelector('#quest')?.innerText,document.querySelector('#bUse')?.innerText,
        __game.room.chapter,__game.P.x/16,__game.P.y/16,__game.P.stats.rooms?.visits,__game.P.stats.lostForest.child]);
      const tap=text=>p.locator('.teaLive:not(.reading) button').filter({hasText:text}).tap();
      const background=hidden=>p.evaluate(hidden=>{
        if(hidden)Object.defineProperty(document,'hidden',{value:true,configurable:true});
        else delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      },hidden);
      const checkThread=async()=>{
        await p.waitForFunction(()=>__r3.scene.getObjectByName('Supper thread')?.visible);
        await p.waitForTimeout(350);
        const {head,grips,clear}=await p.evaluate(()=>{
          const {chars,camera,scene,T}=__r3;
          const wool=scene.getObjectByName('Supper thread');
          function gap(ch,i,side){
            const m=new T.Matrix4();
            wool.getMatrixAt(i,m);
            const end=wool.localToWorld(new T.Vector3(0,side*.5,0).applyMatrix4(m));
            return end.distanceTo(ch.bones['DEF-handR'].getWorldPosition(new T.Vector3()));
          }
          const keeper=[...chars].find(([actor,o])=>actor.name==='Elias'&&o.ch?.root.visible)?.[1].ch;
          const point=keeper.bones['DEF-head'].getWorldPosition(keeper.root.position.clone()).project(camera);
          const y=(1-point.y)*innerHeight/2,caption=document.querySelector('.cg-say').getBoundingClientRect();
          return {head:point.toArray(),grips:[gap(keeper,0,-1),gap(chars.get(__game.P).ch,15,1)],
            clear:y-36>caption.bottom||y+24<caption.top};
        });
        assert.ok(grips.every(gap=>gap<.065),'thread ends must follow both hands: '+grips);
        assert.ok(clear,'Elias should be clear of the caption');
        assert.ok(Math.abs(head[0])<.8&&head[1]>0&&head[1]<.77&&Math.abs(head[2])<1,
          'Elias should stay inside the shot: '+head);
      };
      try{
        await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await load(false);
        if(test==='bell'){
          await p.waitForTimeout(800);
          await shot('entry');
          await use('Walk');
          await p.waitForFunction(()=>__game.P.stats.lostForest.child.dialogue?.distance>.49);
          await shot('cross');
          await p.locator('#bUse').filter({hasText:'Lift latch'}).waitFor();
          await shot('latch');
          assert.match(await p.innerText('#quest'),/north window/i);
          assert.equal(await p.locator('#useMore button:visible').count(),0);
          await use('Lift latch');
          await load();
          await shot('open');
          assert.match(await p.innerText('#bUse'),/Climb out/i);
          assert.equal(await p.locator('#useMore button:visible').count(),0);
          await use('Climb out');
          await p.waitForFunction(()=>__game.G3.windowLanding?.t>.08);
          await shot('drop');
          await p.waitForFunction(()=>__r3.scene.getObjectByName('East window hinge')?.rotation.y < -1);
          await p.waitForFunction(()=>!__game.room.inside&&!__game.G3.windowLanding);
          await load();
          assert.equal(await p.evaluate(()=>__game.room.inside),false);
          await shot('outside');
          // The landing now turns the camera toward the lamp, including on reload.
          await p.keyboard.down('w');
          try{await p.waitForFunction(()=>__game.P.stats.lostForest.child.dialogue?.part==='return',null,{timeout:9500})}
          finally{await p.keyboard.up('w')}
          assert.equal(await p.evaluate(()=>__game.room.inside),false);
          await load();
          assert.equal((await state()).dialogue.part,'return');
          await shot('return');
          await p.keyboard.down('w');
          try{await p.locator('#bUse').filter({hasText:'Go in'}).waitFor({timeout:9000})}
          finally{await p.keyboard.up('w')}
          await use('Go in');
          await use('Walk');
          await p.waitForSelector('#forestScene[open]');
          assert.match(await p.innerText('#forestScene'),/Eleven winters/i);
          await load();
          await p.waitForSelector('#forestScene[open]');
          await p.waitForTimeout(550);
          assert.equal(await p.evaluate(()=>__game.room.chapter),'keeperHome');
          assert.equal(await p.evaluate(()=>__game.P.stats.rooms?.visits?.keeperHome||0),0);
          await shot('supper');
          await next();
          await p.waitForFunction(n=>!__game.room.inside&&__game.P.stats.lostForest.child.beat===n,beat+2);
          assert.equal((await state()).ageNow,12);
        }else if(b.key==='lamp'){
          // A reload at the destination used to leave Elias up by the
          // horses despite an active interaction and a zero-metre goal.
          await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('Elias • road lantern')?.visible);
          await p.waitForTimeout(750);
          const view=await p.evaluate(()=>{
            const {el}=__game.childDbg();
            const keeper=__r3.nearPeople.find(c=>c.actor.name==='Elias');
            return [el.x,el.y,!!keeper&&__r3.projectHead(keeper)];
          });
          assert.deepEqual(view,[...b.eliasTo,true]);
          await shot('arrival');
          await use('Catch up');
          await next();
          await load();
          await p.waitForSelector('#forestScene[open]');
          assert.match(await p.innerText('#forestScene'),/lace/);
          while(!await p.locator('#forestScene.choice').count())await next();
          await p.locator('#forestScene footer button').nth(wide?1:0).tap();
          await p.waitForFunction(()=>__game.P.stats.lostForest.child.dialogue?.part==='answerReply');
          await load();
          assert.equal((await state()).said.lamp,wide?'why':'far');
          await next();
          await p.waitForFunction(n=>__game.P.stats.lostForest.child.beat===n,beat+1);
          await p.waitForSelector('#bUse.hot');
          assert.match(await p.innerText('#bUse'),/Light/);
        }else if(b.game==='flint'){
          if(test==='flint'){
            await use('Light');
            await p.waitForSelector('#flintStrike:visible');
            const grip=async lifting=>{
              const result=await p.evaluate(async lifting=>{
                const {palmWorld}=await import('./js/r3d/grip.js');
                const {T,chars,_flint:k}=__r3;
                const {bones}=chars.get(__game.P).ch;
                const at=side=>palmWorld(bones['DEF-hand'+side],new T.Vector3());
                return lifting?[k.tip.visible&&k.taper.visible,at('R').distanceTo(k.taper.position),
                  Math.abs(k.tip.position.distanceTo(k.taper.position)-1.22)]:
                  [k.steel.visible&&k.stone.visible,at('R').distanceTo(k.steel.position),at('L').distanceTo(k.stone.position)];
              },lifting);
              assert.ok(result[0]&&result[1]<.001&&result[2]<.001,JSON.stringify(result));
            };
            await grip(false);
            // An early tap animates a miss but must not light any tinder.
            await p.tap('#flintStrike');
            await p.waitForTimeout(560);
            assert.ok(!(await state()).practice);
            const strike=async()=>{
              await p.waitForFunction(()=>Number(document.querySelector('#flintStrike').style.getPropertyValue('--r')||1)<.23);
              await p.tap('#flintStrike');
              await p.waitForTimeout(470);
            };
            await strike();
            await load();
            await p.waitForSelector('#flintStrike:visible',{timeout:3500});
            assert.equal((await state()).practice.stage,1);
            await grip(false);
            assert.equal(await p.evaluate(()=>__r3._flint.pts.visible),false);
            await strike();await strike();
            await p.waitForFunction(()=>__game.P.stats.lostForest.child.lit);
            await grip(true);
            await shot('wick');
            await load();
          }
          assert.equal((await state()).beat,beat+1);
          assert.equal((await state()).lit,true);
          await shot('lit');
        }else{
          if(test==='detour'){
            // Walk off near the door, resume from the quest landmark, rush
            // through the two pages and skip the optional signal after tea.
            const walk=async()=>{
              await p.keyboard.down('s');
              try{await p.waitForTimeout(800)}finally{await p.keyboard.up('s')}
            };
            await walk();
            await p.evaluate(()=>Object.assign(__game.P,{x:440.5*16,y:224*16}));
            await walk();
            await p.waitForFunction(()=>__game.P.stats.lostForest.away);
            await load();
            await p.evaluate(()=>{const {P}=__game,{x,y}=P.stats.lostForest.storyPlace;Object.assign(P,{x,y})});
            await use('Resume story');
            await p.waitForFunction(()=>!__game.P.stats.lostForest.away);
            assert.equal((await state()).beat,beat);
          }
          if(test==='oldAnswer'){
            assert.match(await p.innerText('#forestScene'),/short leg/);
            await next();await p.waitForFunction(()=>__game.P.stats.lostForest.child.done);
            assert.equal((await state()).said.lastSupper,'stool');
          }else{
            if(test!=='oldTea'){
              await use(b.verb);
              await next();
              await use('Walk');
              await p.waitForSelector('#forestScene[open] p:has-text("'+(b.age===12?'sticky':'daikon')+'")');
              await load();
              assert.match(await p.locator('#forestScene').innerText({timeout:2000}),b.age===12?/sticky/:/daikon/);
              await next();
              if(b.age===7){
                const gesture=()=>p.evaluate(()=>{
                  const {chars,camera,T}=__r3;
                  const keeper=[...chars].find(([actor,o])=>actor.name==='Elias'&&o.ch?.root.visible)[1].ch;
                  const point=name=>keeper.bones[name].getWorldPosition(new T.Vector3());
                  const hand=point('DEF-handL'),height=hand.y;
                  const caption=document.querySelector('.cg-say').getBoundingClientRect();
                  const framed=[point('DEF-head'),hand].every(v=>{
                    v.project(camera);
                    const y=(1-v.y)*innerHeight/2;
                    return Math.abs(v.x)<.85&&Math.abs(v.z)<1&&y>42&&y<innerHeight-50&&
                      (y-38>caption.bottom||y+24<caption.top);
                  });
                  return {framed,height,beat:__tea.thanks?.beat};
                });
                await tap('Turn his cup');
                await p.waitForFunction(()=>__tea.thanks?.beat>.4);
                await background(true);
                const held=await gesture();
                assert.ok(held.framed&&held.height>1,JSON.stringify(held));
                await shot('thanks');
                await p.waitForTimeout(1600);
                assert.equal((await gesture()).beat,held.beat);
                await background(false);
                await p.waitForTimeout(125);
                assert.ok(Math.abs((await gesture()).height-held.height)<.05,'Hold the raised hand through resume');
                await p.waitForFunction(()=>!__tea.thanks);
                await p.setViewportSize({width:640,height:435});
                await tap('Share the daikon');
                await p.waitForFunction(()=>__tea.thanks?.beat>.4);
                assert.ok((await gesture()).framed,'Keep the second gesture in frame in landscape');
                await shot('share');
              }
              const pour=async i=>{
                await p.locator('.teaLive:not(.reading) .mk-hold').dispatchEvent('pointerdown',{pointerId:42});
                await p.waitForFunction(i=>__tea.lv[i]>.35,i);
                const error=await p.evaluate(i=>{
                  const {T,scene}=__r3,kettle=scene.getObjectByName('Tea kettle');
                  const stream=scene.getObjectByName('Tea stream');
                  const cup=scene.getObjectByName(i?'Your cup':'Elias’s cup');
                  if(!stream.visible)return null;
                  const mouth=kettle.children[2].localToWorld(new T.Vector3(0,.085,0));
                  const source=stream.getWorldPosition(new T.Vector3());
                  const center=cup.getWorldPosition(new T.Vector3());
                  return [mouth.distanceTo(source),Math.hypot(center.x-source.x,center.z-source.z)];
                },i);
                assert.ok(error&&error[0]<.003&&error[1]<.05,'pour from spout into active cup: '+error);
                await p.waitForFunction(i=>__tea.lv[i]>.76,i);
                await p.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerup',{pointerId:42})));
              };
              if(test==='tea7'){
                const hold=p.locator('.teaLive:not(.reading) .mk-hold');
                await hold.dispatchEvent('pointerdown',{pointerId:38});
                await p.waitForFunction(()=>__tea.lv[0]>.18);
                assert.ok(await p.evaluate(()=>!__tea.thanks),'Pouring takes priority over the reply');
                await background(true);
                const level=await p.evaluate(()=>__tea.lv[0]);
                await p.waitForTimeout(300);
                assert.deepEqual(await p.evaluate(()=>[__tea.i,__tea.held,__tea.lv[0]]),[0,false,level]);
                await background(false);
                await hold.dispatchEvent('pointerdown',{pointerId:39});
                await p.waitForFunction(()=>__tea.lv[0]>.86);
                await hold.dispatchEvent('pointercancel',{pointerId:39});
                assert.deepEqual(await p.evaluate(()=>[__tea.i,__tea.held]),[0,false]);
              }
              if(test==='tea7'){
                // Interrupted right at the line. The next hold should confirm
                // that cup on release, without a race against the spill timer.
                const hold=p.locator('.teaLive:not(.reading) .mk-hold');
                const level=await p.evaluate(()=>__tea.lv[0]);
                assert.equal(await hold.innerText().then(t=>t.toLowerCase()),'set cup down');
                await hold.dispatchEvent('pointerdown',{pointerId:40});
                await p.waitForTimeout(480);
                assert.equal(await p.evaluate(()=>__tea.lv[0]),level);
                await hold.dispatchEvent('pointerup',{pointerId:40});
                await p.setViewportSize({width:435,height:640});
              }else await pour(0);
              await load();
              await p.waitForSelector('.teaLive .mk-hold');
              assert.equal(await p.evaluate(()=>__tea.i),1);
              await pour(1);
              if(test!=='detour'){
                await tap('Tug the thread');
                await checkThread();
                await load();
                await tap('Tug again');
                if(test==='tea7'){
                  await background(true);
                  await p.waitForTimeout(1200);
                  assert.equal((await state()).threadAge,undefined);
                  await background(false);
                }
                if(wide)await load(); // the slower answer is still pending
                await p.waitForFunction(()=>__game.P.stats.lostForest.child.threadAge===__game.P.stats.lostForest.child.ageNow);
                await load();
              }
            }
            if(test!=='detour'){
              await checkThread();
              if(test==='oldTea'){
                for(const [width,height] of [[390,844],[640,435],[568,320],[435,640]]){
                  await p.setViewportSize({width,height});
                  await checkThread();
                  await shot('thread-'+width);
                }
              }
            }
            await shot('reply');
            if(test!=='detour')assert.match(await p.locator('.cg-stage').innerText({timeout:2000}),b.age===12?/You waited/:/Two back/);
            await tap('Continue');
            await p.waitForSelector('#forestScene[open]');
            assert.match(await p.innerText('#forestScene'),b.age===12?/Seven years old/:/already turned the chipped side away/);
            while(!await p.locator('#forestScene.choice').count())await next();
            await p.locator('#forestScene footer button').nth(wide?1:0).tap();
            await p.waitForFunction(()=>__game.P.stats.lostForest.child.dialogue?.part==='answerReply');
            if(test==='oldTea'){
              // Watch the first print, switch away, then let Elias finish.
              await p.waitForFunction(()=>{
                const bird=__r3.scene.getObjectByName('Flour bird');
                return bird?.visible&&bird.geometry.drawRange.count===bird.userData.strokes[1];
              },null,{timeout:3000});
              await background(true);
              await p.waitForTimeout(850);
              assert.ok(await p.evaluate(()=>{
                const bird=__r3.scene.getObjectByName('Flour bird');
                return bird.geometry.drawRange.count===bird.userData.strokes[1];
              }),'do not draw through a background interruption');
              await background(false);
              await p.waitForFunction(()=>{
                const bird=__r3.scene.getObjectByName('Flour bird');
                return bird.geometry.drawRange.count===bird.geometry.attributes.position.count;
              // The last stroke follows the spoken clue at about seven seconds.
              },null,{timeout:8500});
              await p.waitForTimeout(700);
              await shot('owl');
            }
            await load();
            if(b.key==='lastSupper'){
              const cloth=await p.evaluate(()=>{
                const bird=__r3.scene.getObjectByName('Flour bird');
                return !!bird?.visible&&bird.geometry.drawRange.count>=bird.geometry.attributes.position.count;
              });
              assert.equal(cloth,!wide,'cold reply keeps the chosen prop, including a skip mid-motion');
            }
            assert.equal((await state()).said[b.key],b.choices[wide?1:0][0]);
            await next();
            await p.waitForFunction(()=>!__game.room.inside);
            assert.equal((await state()).threadAge,test==='detour'?undefined:b.age);
          }
          assert.equal((await state()).beat,beat+1);
        }
        assert.equal((await state()).practice,undefined);
        assert.deepEqual(await p.evaluate(()=>[__game.P.name,__game.P.inv.wood,__game.P.lvl,__game.P.stats.lostForest.child.said.cricket]),['Aster',7,4,'Pip']);
        assert.deepEqual(errors,[]);
        console.log(test,'passed');
      }catch(e){console.error(test,await stage(),e);await shot('failure');process.exitCode=1}
      finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
