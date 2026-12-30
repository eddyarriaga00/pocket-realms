// Isolated saves. Stage stationary practice targets and incoming attacks,
// then use the real hotbar, attacks, dodge, pause and reload in mobile WebKit.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const college of [false,true]){
      const layout=college?'wide':'tall';
      if(process.argv[2]&&process.argv[2]!==layout)continue;
      const p=await browser.newPage({viewport:college?{width:640,height:435}:{width:435,height:640},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
      p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
      p.setDefaultTimeout(12000);
      await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      await p.route('**/js/game.js*',async r=>{
        const res=await r.fetch();
        await r.fulfill({response:res,body:await res.text()+`
        window.arena={
          stage(dx=18,dy=0,props={}){
            interruptStroke();
            // Keep wild opponents in play. Daybreak removes them and trial
            // targets are ineligible for the field techniques tested below.
            clock.t=.92;clock.night=true;
            enemies=[];
            if(!this.origin){
              // Pick a dry, unobstructed lane. A tree between us is a legitimate miss.
              for(let j=0;j<24&&!this.origin;j++)outer:for(let i=-5;i<=4;i++){
                const x=(440.5+i)*T,y=(214.4+j/2)*T;
                for(let dx=0;dx<82;dx+=2)for(const dy of [-18,-12,-6,0])
                  if(blocked(x+dx,y+dy,4))continue outer;
                this.origin={x,y};break outer;
              }
              if(!this.origin)throw Error('No open lane');
            }
            Object.assign(P,{...this.origin,angle:0,comboT:0,atkCd:0,dashCd:0,stam:100,fp:100,iT:0,ward:0});
            fieldLinks.reset();
            const foe=mkEnemy('slime',P.x+dx,P.y+dy);
            Object.assign(foe,{hp:2000,max:2000,fade:1,frozen:90},props);
            enemies.push(foe);
            this.foe=foe;
          },
          arm(id){equip(id,true);BRAWL.cancelCharge();P.buf=P.dashT=P.rollT=0},
          decoy(dx){
            const hare=mkEnemy('hare',P.x+dx,P.y);
            Object.assign(hare,{fade:1,frozen:90});
            enemies.push(hare);
          },
          spar(){
            this.foe.dead=true;
            const bot={name:'Rowan',lvl:1,x:P.x+50,y:P.y,bot:true};
            duel={bot,hp:50,max:50,t:0,floor:P.maxHp*.15,start:time};
          },
          art(id){
            P.lvl=9; P.maxFloor=2; P.cd[id]=0;
            useArt(id);
          },
          delayedCross(){
            this.stage(14);
            this.art('cross');
            updateArt(.25);
            updateArt(.18); // jump past the old 22–30% contact window
            const first=P.art.k, hp=this.foe.hp;
            updateArt(.01);
            const held=this.foe.hp===hp;
            updateArt(.1);
            const second=P.art.k;
            updateArt(.25);
            const last=P.art.k;
            updateArt(.3);
            return [first,held,second,last,!P.art];
          },
          opponent(){return duel.bot},
          endSpar(){duel=null},
          checkYield(){
            const b=duel.bot;
            b.x=P.x+14; P.iT=P.dashT=P.rollT=0;
            P.hp=duel.floor+1;P.ward=1;
            duelStrike(b);
            const blocked=!!duel&&P.ward===0;
            if(!blocked)return [false];
            P.iT=0; P.hp=duel.floor+7;
            duelStrike(b);
            return [blocked,!duel,P.hp>=Math.round(P.maxHp*.3),!!P.dead];
          },
          impact(id,mode){
            this.stage(id==='fist'?10:16);
            const e=this.foe;
            const heavy=mode.startsWith('heavy');
            if(mode==='block')e.shield={el:'pyro',hp:500,max:500,tip:1};
            Object.assign(e,{frozen:0,stun:99});
            if(mode==='guard')Object.assign(e,{gang:true,ty:'bat',state:'guard',st:5});
            equip(id,true);
            Object.assign(P,{angle:0,atkCd:0,dashT:0,rollT:0,dashCd:0,charge:0,stam:100,comboT:0,buf:0});
            hitStop=trauma=chain.n=0;
            BRAWL.cancelCharge();
            if(mode==='hit')__r3.chars.get(P).yaw=-Math.PI/2;
            if(heavy)BRAWL.hold(1,true,true);
            else attack();
            if(!activeStroke||e.hp!==2000||hitStop||trauma)throw Error(id+' early impact '+mode);
            if(mode.endsWith('miss'))e.x+=120;
            if(mode==='dash')dash();
            if(mode==='swap')equip('fist',true);
            if(mode==='hurt')hurt(3,P.x-20,P.y);
            for(let i=0;i<24&&activeStroke&&!activeStroke.result;i++)tickStroke(1/60);
            const s=activeStroke;
            const observed={result:s?.result||'cancel',hp:e.hp,stop:hitStop,kick:trauma,
              chain:chain.n,charge:P.charge,shield:e.shield?.hp};
            if(mode==='paired'){
              const first=e.hp;
              tickStroke(1/60);tickStroke(1/60);
              if(e.hp!==first)throw Error('off hand arrived early');
              tickStroke(1/60);
              if(e.hp>=first||Math.abs(s.leftU-s.target)>.0001)throw Error('off hand missed its pose');
              const second=e.hp;
              tickStroke(.06);
              if(e.hp!==second)throw Error('duplicate follow-up');
            }
            if(mode==='offhand'){
              equip('fist',true);tickStroke(.2);twinTick(.2);
              if(e.hp!==observed.hp)throw Error('late hit after swap');
            }
            if(s&&mode==='hit')hitStop=1;
            if(mode==='guard')e.gang=false;
            return observed;
          },
          rush(id,kind){
            this.stage(27,0,{kind,state:kind==='wolf'?'crouch':kind==='shade'?'stalk':'scrape',
              frozen:0,st:.62,sw:.62,sa:Math.PI,la:Math.PI,lx:P.x,ly:P.y});
            equip(id,true);
            Object.assign(P,{atkCd:0,dashT:0,rollT:0,stam:100,comboT:0,buf:0,ward:6});
            this.hp=P.hp;this.count=P.stats.counters||0;
            clock.t=.92;clock.night=true;
            hitStop=pdT=0;
          },
          read(){
            return [this.foe.state,defence.ready,!!defence.cover,!!defence.answer(P),
              P.hp-this.hp,Number(P.ward>0),(P.stats.counters||0)-this.count,this.foe.hp];
          },
          finish(id,mode){
            this.stage(mode==='far'?42:16,0,{stag:1});
            equip(id,true);
            const e=this.foe,x=P.x,n=P.stats.finishers||0;
            Object.assign(P,{dashT:0,rollT:0,atkCd:0,buf:0});
            attack();
            if(e.hp!==2000||x!==P.x||!activeStroke)throw Error('snapped or instant finish');
            if(mode==='far')return !activeStroke.finish;
            if(!activeStroke.finish)throw Error('missing finisher');
            if(mode==='escape')e.x+=50;
            if(mode==='recover')e.stag=0;
            if(mode==='cancel')dash();
            for(let i=0;i<40;i++)tickStroke(1/60);
            return P.x===x&&(P.stats.finishers||0)===n+(mode==='hit'?1:0)&&
              (mode==='hit'?e.hp<=0:e.hp===2000);
          },
          contact(){wildHit(10,P.x+10,P.y);return pdT>0},
          state(){
            return {guard:duel?.hp,id:wepId(),hp:this.foe?.hp,health:P.hp,shots:P.stats.shots||0,fp:P.fp,stam:P.stam,
              form:G3.fieldForm,guardPose:G3.fieldGuard,charge:BRAWL.charge,heavy:P.stats.charged||0,cd:P.atkCd,dash:P.dashCd,
              arrows:arrows.length,paused,angle:P.angle,held:holdAtk,swim:P.swim,ward:warded()};
          }
        };`});
      });
      await p.addInitScript(college=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,age:college?18:15,step:college?21:11,awakened:true,
          mode:'standard',done:college,college,away:!college,seen:{farewell:'wrist'}};
        const stats={lostForest,wep:{cur:'blade',own:['blade','fist','bow','twin','charm']},
          footwork:{xp:12},festDay:new Date().toDateString()};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:214.4*16,hp:118,maxHp:118,
          food:92,warm:99,name:'Ash',lvl:4,xp:1,day:4,t:.25,inv:{wood:7},stats}));
      },college);
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.arena&&!__game.paused);
      };
      const state=()=>p.evaluate(()=>arena.state());
      const stage=(...args)=>p.evaluate(args=>arena.stage(...args),args);
      const ready=()=>p.waitForFunction(()=>__game.P.atkCd<=0);
      const attack=()=>p.tap('#bAtk');
      const swap=async id=>{
        if(college){await p.tap('#bKit');await p.tap('#hbW [data-wep="'+id+'"]');}
        else{
          await p.tap('#bPhone');
          await p.tap('#ecPause [data-p=arts]');
          if(id==='bow'){
            await p.waitForSelector('[data-stance=bow]');
            await shot('before');
          }
          const choice=(await state()).id===id?'fist':id;
          await p.tap('[data-stance="'+choice+'"]');
          if(id==='bow')await shot('weapons');
          await p.tap('#bagClose');
          if(await p.locator('#ecPause').count())await p.tap('[data-p=resume]');
        }
        await ready();
      };
      const shot=async id=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+layout+'-'+id+'.jpg'})};
      try{
        await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await start();
        if(process.env.BEAT_ONLY){
          // Use the actual Attack control in the contact frame. Keep recoil
          // enabled and check the rendered rig as well as the simulation.
          await p.emulateMedia({reducedMotion:college?'reduce':'no-preference'});
          for(const id of ['fist','blade','twin']){
            await stage(18,0,{frozen:0,stun:90,kind:'wolf',face:-1});
            await p.evaluate(id=>arena.arm(id),id);
            await ready();
            const hits=await p.evaluate(async()=>{
              const key=document.querySelector('#bAtk'),hits=[];
              const tap=()=>{
                for(const type of ['pointerdown','pointerup'])key.dispatchEvent(
                  new PointerEvent(type,{button:0,pointerId:85,bubbles:true}));
              };
              let prev;
              tap();
              for(const start=performance.now();performance.now()-start<4500;){
                await new Promise(requestAnimationFrame);
                const s=__r3.chars.get(__game.P).stroke;
                if(!s?.result||s===prev||!key.classList.contains('onBeat'))continue;
                prev=s;
                const css=getComputedStyle(key);
                hits.push([s.weapon,s.result,s.flow,css.outlineStyle,arena.foe.hp]);
                if(hits.length===3)break;
                tap();
              }
              return hits;
            });
            assert.deepEqual(hits.map(h=>h.slice(0,4)),[0,1,2].map(n=>[id,'hit',n,'solid']));
            assert.ok(hits.every((h,i)=>h[4]<(i?hits[i-1][4]:2000)));
            await shot('combo-'+id);
            await p.waitForFunction(()=>!document.querySelector('#bAtk.onBeat')&&__game.P.comboT<=0);
            console.log(layout,id,'timed triple and cue expiry passed');
          }
          assert.deepEqual(errors,[]);
          continue;
        }
        if(process.env.GUARD_ONLY){
          await stage();
          await p.evaluate(()=>__r3.zoom(4.2));
          await p.waitForTimeout(800);
          for(const id of ['fist','blade','twin']){
            await p.evaluate(id=>arena.rush(id,id==='blade'?'wolf':id==='twin'?'shade':'boar'),id);
            const verdict=()=>p.evaluate(()=>arena.read());
            try{
              await p.waitForFunction(()=>document.querySelector('#bCrouch.parryReady'),null,{timeout:3500});
              await p.tap('#bCrouch');
              await p.waitForFunction(()=>document.querySelector('#bAtk.ringReady'),null,{timeout:2000});
              assert.deepEqual((await verdict()).slice(3),[true,0,1,0,2000]);
              await shot('caught-'+id);
              await attack();
              await p.waitForFunction(()=>arena.foe.hp<2000,null,{timeout:2100});
              const result=await verdict();
              console.log(layout,id,'counter',result);
              assert.deepEqual(result.slice(3,7),[false,0,1,1]);
            }catch(err){console.log('failed',id,await verdict(),await state());await shot('failed');throw err}
            await p.waitForTimeout(1150);
          }
          // Cover early for an ordinary block. A second, unattended
          // charge must still consume the ward, with no lingering cover.
          for(const block of [true,false]){
            await p.evaluate(()=>arena.rush('blade','boar'));
            if(block){
              await p.waitForFunction(()=>document.querySelector('#bCrouch small').textContent==='Guard');
              await p.tap('#bCrouch');
            }
            await p.waitForFunction(()=>arena.foe.state==='recover',null,{timeout:3000});
            assert.deepEqual(await p.evaluate(()=>arena.read().slice(3)),[false,0,Number(block),0,2000]);
            await p.waitForTimeout(900);
          }
          for(const id of ['fist','blade','twin']){
            for(const mode of ['far','recover','escape','cancel','hit']){
              assert.ok(await p.evaluate(args=>arena.finish(...args),[id,mode]),id+' '+mode);
            }
          }
          assert.deepEqual(errors,[]);
          console.log(layout,'guard, counters and finishers OK');
          continue;
        }
        if(process.env.CONTACT_ONLY){
          await stage();
          await p.evaluate(()=>__r3.zoom(4.2));
          await p.waitForTimeout(650);
          for(const id of ['blade','fist','twin']){
            for(const mode of ['miss','block','guard','heavy-miss','heavy-hit','dash','hurt','hit']){
              if(mode==='hit'){
                await p.waitForTimeout(1200);
              }
              const r=await p.evaluate(([id,mode])=>arena.impact(id,mode),[id,mode]);
              const result=mode==='dash'||mode==='hurt'?'cancel':mode==='guard'?'block':mode.replace('heavy-','');
              assert.equal(r.result,result,id+' '+mode+' '+JSON.stringify(r));
              if(result==='hit'){
                assert.ok(r.stop>0&&r.kick>0&&r.hp<2000&&r.chain===1);
              }else{
                assert.equal(r.chain,0);
                assert.equal(r.charge,0);
                if(mode!=='guard')assert.equal(r.hp,2000);
                if(mode==='block')assert.ok(r.shield<500);
                if(mode!=='hurt'){
                  assert.equal(r.kick,0);
                  assert.equal(r.stop,result==='block'?.03:0);
                }
              }
              if(mode==='hit'){
                await p.waitForFunction(id=>{
                  const c=__r3.chars.get(__game.P);
                  if(c.stroke?.weapon!==id)return false;
                  const t=id==='fist'?c.ch.hookT:c.ch.swingT;
                  return Math.abs(1-t-c.stroke.target)<.001&&Math.cos(c.yaw+c.stroke.angle-Math.PI/2)>.999;
                },id,{timeout:1500});
                await shot(id+'-contact');
              }
            }
            if(id==='twin'){
              await p.evaluate(()=>arena.impact('twin','offhand'));
              await p.evaluate(()=>arena.impact('twin','paired'));
            }
            else if(id==='blade')assert.equal((await p.evaluate(()=>arena.impact('blade','swap'))).hp,2000);
            console.log(layout,id,'contact pose, empty air, guard, shield, charged release and interrupts passed');
          }
          // Mash through a long finishing cut. Only the next tap may survive.
          await p.evaluate(()=>{
            arena.stage(240);
            const {P}=__game;
            P.stats.wep.cur=P.wep='blade';P.combo=1;P.comboT=.5;
            P.dashT=P.buf=P.atkCd=0;
            const key=document.querySelector('#bAtk');
            for(let n=0;n<6;n++)for(const type of ['pointerdown','pointerup']){
              key.dispatchEvent(new PointerEvent(type,{pointerId:62,button:0,bubbles:true}));
            }
            if(P.combo!==2||P.buf<P.atkCd)throw Error('lost queued tap');
          });
          await p.waitForFunction(()=>__game.P.comboT<=0);
          assert.equal(await p.evaluate(()=>__game.P.combo),0,'queued cut fires exactly once');
          console.log(layout,'one follow-up after six taps through the third cut passed');
          assert.deepEqual(errors,[]);
          continue;
        }
        await stage(68);
        await shot('arena');
        await swap('bow');
        await attack();
        await p.waitForFunction(()=>__game.P.stats.shots>0);
        await p.waitForFunction(()=>arena.state().arrows===0);
        console.log(layout,'bow',await state());
        assert.ok((await state()).hp<2000,'bow missed stationary target');
        await stage(50);
        await p.evaluate(()=>arena.spar());
        await attack();
        await p.waitForFunction(()=>arena.state().guard<50);
        assert.deepEqual(await p.evaluate(()=>arena.checkYield()),[true,true,true,false]);
        console.log(layout,'ranged duel, ward and nonlethal yield passed');
        await stage(55);
        await swap('charm');await attack();
        await p.waitForFunction(()=>arena.foe.hp<2000);
        assert.ok((await state()).fp<91);
        await p.keyboard.press('Digit3');
        assert.equal((await state()).id,'charm','locked art switched weapon');
        await stage(42);
        await p.evaluate(()=>{
          // A hare closer than the threat should not turn a thrust around.
          arena.decoy(-14);
        });
        await p.tap('#bA1');
        await p.waitForFunction(()=>arena.foe.hp<2000&&!__game.P.art);
        assert.equal((await state()).id,'blade');
        await stage(16);
        await p.tap('#bA2');
        await p.waitForFunction(()=>arena.foe.hp<2000&&!__game.P.art);
        await stage(20);
        await p.evaluate(()=>{__game.P.charge=100});
        await p.waitForSelector('#bStorm.ready');
        await shot('burst');
        await p.tap('#bStorm');
        await p.waitForFunction(()=>arena.foe.hp<2000&&__game.P.charge<100);
        console.log(layout,'locked art, Comet Thrust, Gale Whirl and burst passed');
        await stage();
        await swap('twin');await attack();
        await p.waitForFunction(()=>arena.foe.hp<2000);
        await ready();
        assert.ok((await state()).hp<=1996);
        await swap('twin');
        assert.equal((await state()).id,'fist');
        // A fresh burst between every pair of frames must queue only one
        // follow-up, including the first frame of the long hook recovery.
        for(const walking of [false,true]){
          await stage(240);
          await p.evaluate(()=>{
            arena.foe.dead=true;
            const {P}=__game;
            Object.assign(P,{hp:P.maxHp,food:94,warm:90,vx:0,vy:0,lungeT:0,buf:0,atkT:0,angle:0});
            arena.record=[];
            arena.watch=true;
            __r3.zoom(3);
            function sample(){
              const c=__r3.chars.get(P);
              if(!arena.watch)return;
              if(c.ch.hookT>0&&arena.record.at(-1)?.beat!==c.handBeat){
                const {hookForm,boxW,bones}=c.ch;
                arena.record.push({beat:c.handBeat,form:hookForm,guard:boxW,hips:bones['DEF-hips'].position.length()});
              }
              requestAnimationFrame(sample);
            }
            requestAnimationFrame(sample);
          });
          if(walking){
            await p.keyboard.down('d');
            await p.waitForFunction(()=>__game.P.moving);
          }
          const start=await p.evaluate(()=>[__game.P.x,__game.P.y,__r3.chars.get(__game.P).handBeat]);
          await attack();
          await p.evaluate(base=>{
            const key=document.querySelector('#bAtk');
            function press(){
              const c=__r3.chars.get(__game.P);
              if(c.handBeat-base>=6)return;
              for(let n=0;n<3;n++)for(const type of ['pointerdown','pointerup']){
                key.dispatchEvent(new PointerEvent(type,{pointerId:51,button:0,bubbles:true}));
              }
              requestAnimationFrame(press);
            }
            press();
          },start[2]);
          await p.waitForFunction(()=>arena.record.length>=3);
          await shot(walking?'steps':'hooks');
          await p.waitForFunction(()=>arena.record.length>=6);
          if(walking)await p.keyboard.up('d');
          await p.waitForFunction(()=>__game.P.comboT<=0);
          const result=await p.evaluate(()=>{
            arena.watch=false;
            const {P}=__game;
            return {x:P.x,y:P.y,records:arena.record,combat:JSON.parse(render_game_to_text()).boxing};
          });
          const travel=Math.hypot(result.x-start[0],result.y-start[1]);
          console.log(layout,walking?'walking':'standing',travel.toFixed(2),result.records.map(r=>r.form).join(' '));
          assert.deepEqual(result.records.map(x=>x.form),[...(walking?['step','drive','shovel']:['jab','cross','hook']),'body','rise','over']);
          assert.ok(result.records.slice(1).every(x=>x.guard>.8&&Number.isFinite(x.hips)));
          assert.equal(result.combat,null);
          assert.ok(walking?travel>10:travel<.01);
          await p.evaluate(()=>__r3.zoom(9));
        }
        // Stun the AI only. Ice shatters on the first punch and a return
        // hit breaks the chain. Let all recoil and player movement run.
        await stage(18,0,{frozen:0,stun:90});
        for(const form of ['jab','cross','hook','body','rise','over']){
          await ready();
          const hp=(await state()).hp;
          await attack();
          await p.waitForFunction(h=>arena.foe.hp<h,hp,{timeout:1600});
          const hit=await state();
          assert.ok(hit.hp<hp,'missed '+form);
          assert.equal(hit.guardPose,true);
          assert.equal(hit.form,form);
        }
        await ready();
        assert.ok(await p.evaluate(()=>arena.foe.x-__game.P.x>30),'finisher did not create space');
        console.log(layout,'bow, charm, twins and six punch chain passed');
        await stage(240);
        // A dash cancels the pending follow-up. A NEW tap during the dash
        // should wait until landing and fire exactly once.
        const dashBeat=await p.evaluate(()=>{
          const tap=id=>{
            for(const type of ['pointerdown','pointerup'])document.getElementById(id).dispatchEvent(
              new PointerEvent(type,{button:0,pointerId:92,bubbles:true}));
          };
          tap('bAtk');tap('bAtk');
          const beat=JSON.parse(render_game_to_text()).boxing.beat;
          if(!__game.P.buf)throw Error('missing buffer');
          tap('bDash');
          if(!(__game.P.dashT>0)||__game.P.buf)throw Error('dash kept old attack');
          tap('bAtk');
          if(!__game.P.buf||__game.P.atkT>0)throw Error('early dash punch');
          return beat;
        });
        await p.waitForFunction(()=>__game.P.comboT<=0);
        assert.equal(await p.evaluate(()=>__r3.chars.get(__game.P).handBeat),dashBeat+1);
        console.log(layout,'dash cancelled queued attack and delayed the next tap');
        await ready();await stage();
        await swap('blade');
        await p.evaluate(()=>{
          arena.spar();
          Object.assign(arena.opponent(),{x:__game.P.x-16});
        });
        await attack();
        await p.waitForFunction(()=>arena.state().guard<50);
        await p.evaluate(()=>arena.endSpar());
        await ready();await stage();
        await attack();await ready();const firstHp=(await state()).hp;await attack();
        await p.waitForFunction(h=>arena.foe.hp<h,firstHp,{timeout:1600});
        // Resolve contact on the same frame as the dash, even under slow rendering.
        await p.evaluate(()=>{
          const {P}=__game;
          const hit=()=>{
            if(P.dashT>0){
              const hp=P.hp;
              arena.dodged=arena.contact()&&P.hp===hp;
            }else requestAnimationFrame(hit);
          };
          requestAnimationFrame(hit);
        });
        await p.tap('#bDash');
        const step=await state();
        assert.ok(step.dash>0&&step.dash<=.22,'two-hit quickstep '+step.dash);
        await p.waitForFunction(()=>__game.P.dashT<=0);
        assert.equal(await p.evaluate(()=>arena.dodged),true);
        await ready();
        await stage(30);
        await p.keyboard.down('j');
        await p.waitForFunction(()=>arena.state().charge>0);
        const prior=await state();
        await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
        await p.keyboard.up('j');
        await p.waitForTimeout(500);
        assert.equal((await state()).heavy,prior.heavy,'blur fired a charged attack');
        const health=(await state()).health;
        await stage(17,0,{kind:'wolf',state:'lunge',st:.36,la:Math.PI,frozen:0,trial:true});
        await p.waitForFunction(h=>__game.P.hp<h,health);
        const hit=(await state()).health;
        await p.waitForTimeout(200);
        assert.ok((await state()).health>=hit,'one lunge damaged twice'); // passive healing may tick
        console.log(layout,'wolf lunge',health,'to',hit);
        await p.reload();await start();
        assert.equal((await state()).id,'blade');
        assert.deepEqual(errors,[]);
        console.log(layout,'quickstep, interruption and reload passed');
        // Drive all five arts on the restored rig. Measure the strip against the
        // true blade tip, including the smaller body and a camera near trees.
        for(const id of ['comet','whirl','cross','flare','flurry']){
          await stage(id==='comet'?53:17);
          const data=await p.evaluate(id=>new Promise(resolve=>{
            const {P}=__game;
            arena.art(id);
            let visible=0,miss=0,maxBytes=0,off=0;
            function inspect(){
              const ch=__r3.chars.get(P).ch;
              const trail=__r3.scene.getObjectByName('Blade afterlight');
              if(!P.art){
                resolve({visible,miss,maxBytes,off,stale:!!trail?.visible});
                return;
              }
              if(ch.art===P.art&&P.art.ph==='act'&&trail?.visible){
                const g=trail.geometry, last=g.drawRange.count/3+1;
                const {position,color}=g.attributes;
                const tip=ch.root.position.clone().set(0,1,0).applyMatrix4(ch.gear.sword.matrixWorld);
                const head=ch.root.position.clone().setFromMatrixPosition(ch.bones['DEF-head'].matrixWorld).project(__r3.camera);
                if(Math.abs(head.x)>1||Math.abs(head.y)>1)off++;
                const bytes=(last+1)*3*(position.array.BYTES_PER_ELEMENT+color.array.BYTES_PER_ELEMENT);
                maxBytes=Math.max(maxBytes,bytes);
                const u=P.art.u;
                const drawing=id==='flare'?u<.37:id==='cross'?u<=.22||u>=.3&&u<.56:true;
                if(drawing)miss=Math.max(miss,tip.distanceTo(ch.root.position.clone().fromBufferAttribute(position,last)));
                visible++;
              }
              requestAnimationFrame(inspect);
            }
            requestAnimationFrame(inspect);
          }),id);
          console.log(layout,id,data);
          assert.ok(data.visible>0 && data.miss<.002 && !data.stale,id+' trail follows the blade and clears');
          assert.ok(data.maxBytes<=720);
          if(id==='comet')assert.equal(data.off,0,'lunge carried hero off screen');
        }
        assert.deepEqual(await p.evaluate(()=>arena.delayedCross()),[0,true,1,2,true]);
        assert.deepEqual(errors,[]);
      }catch(e){await shot('failed');console.error(await state());throw e}
      finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
