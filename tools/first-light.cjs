// Disposable v6 childhood saves. Stage approaches, use the real scene buttons
// and reload the entire page at each change of speaker or chapter.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const watch=require('./insert-helper.cjs');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const run=CHILD.findIndex(b=>b.hunter&&!b.repel);
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [mode,beat,wide] of [['still',run,false],['river',run,true],['legacy',run,false],
      ['railReturn',CHILD.findIndex(b=>b.ride),true],['oldRide',CHILD.findIndex(b=>b.ride),false],
      ['arrival',run-2,false],['lamp',CHILD.findIndex(b=>b.repel===1),false],['post',CHILD.findIndex(b=>b.repel===2),true],
      ['fourth',CHILD.findIndex(b=>b.chapterDay===4),false],['daywide',CHILD.findIndex(b=>b.chapterDay===4),true],
      ['home',CHILD.findIndex(b=>b.returnHome),false],['mother',CHILD.findIndex(b=>b.returnHome),true],
      ['oldCairn',run+1,true],['crossing',run-1,true],['burial',run+1,false],['shore',CHILD.findIndex(b=>b.ride),true],['listen',CHILD.findIndex(b=>b.ride),false],
      ['detour',CHILD.findIndex(b=>b.eastBank),false]]){
      if(process.argv.length>2&&!process.argv.slice(2).includes(mode))continue;
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.setDefaultTimeout(20000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
      if(process.env.QUIET)await p.addInitScript(()=>{
        localStorage.setItem('pocketrealms.muted','1');
        localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
        addEventListener('DOMContentLoaded',()=>document.documentElement.style.filter='grayscale(1)');
      });
      await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      const b=CHILD[beat];
      await p.addInitScript(({mode,beat,age,at,repel})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const said={cricket:'Pip',firstBridge:'mine'};
        if(mode==='legacy'||mode==='burial'||mode==='oldCairn')said.door='still';
        if(mode==='home'){said.door='river';said.tin='tin'}
        if(mode==='mother'){
          Object.assign(said,{door:'still',tin:'mother',firstBridge:'home',shore:'ears'});
          localStorage.setItem('pocketrealms.focusHud','1');
          localStorage.setItem('pocketrealms.settings',JSON.stringify({largeText:true,contrast:true}));
        }
        if(mode==='daywide'){
          localStorage.setItem('pocketrealms.focusHud','1');
          said.stillHand=true;
        }
        if(mode==='detour')said.hare='wide';
        const child={beat,v:6,intro:1,cut7:1,horse:1,said,i:(mode==='shore'||mode==='listen')?2:mode==='oldCairn'?3:0,chase:2};
        if(repel){
          child.chase=0;
          child.echo={beat,hits:repel};
        }
        if(mode==='oldRide'){
          child.dialogue={beat,part:'shoreReply',line:'0'};
          child.said.shore='ears';child.mareAt=[444.7,205.1];
          localStorage.setItem('pocketrealms.focusHud','1');
        }
        if(mode==='railReturn')child.i=2;
        const lostForest={campaign:true,edition:1,step:0,age,mode:'standard',child};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:at[0]*16,y:at[1]*16,
          hp:88,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{mode,beat,age:b.age,repel:b.repel,at:mode==='oldCairn'?b.pts[2]:b.at||b.to||b.pts[2]});
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
        await p.waitForSelector('#boot',{state:'hidden'});
      };
      const read=()=>p.evaluate(()=>__game.P.stats.lostForest.child);
      // Match forestPlace when staging a distant landmark. An auto-hop
      // over the shore rocks would otherwise restore the previous arc.
      const move=point=>p.evaluate(([x,y])=>{
        Object.assign(__game.P,{x:x*16,y:y*16,swim:false,jT:0,jz:0,vx:0,vy:0,pk:null});
      },point);
      const use=async(point,label)=>{
        await move(point);
        await p.tap('#bUse:has-text("'+label+'")');
      };
      const next=()=>p.locator('#forestScene footer button').first().tap();
      const perform=async(label,id)=>{
        await p.locator('#forestScene footer button:enabled',{hasText:label}).tap();
        await p.waitForFunction(id=>__game.G3.deed?.id===id,id);
        await p.locator('#forestScene footer button:enabled',{hasText:'Continue'}).tap();
      };
      const scene=p.locator('#forestScene[open] p');
      const resume=async fragment=>{
        await scene.waitFor();
        const text=await scene.textContent();
        assert.ok(text.includes(fragment),text);
        await p.reload();await start();
        const actual=await scene.first().textContent({timeout:2000}).catch(()=>null);
        assert.equal(actual,text,mode+' '+JSON.stringify(await read()));
        assert.equal(await p.locator('#forestScene[open]').count(),1);
        if(beat===run){
          await inside();
          // The normal entrance trigger must not swing the bolted door
          // through the camera while Elias stands against its inside face.
          await p.waitForFunction(()=>{
            const door=__r3.scene.getObjectByName('Keeper latch');
            return door&&Math.abs(door.parent.rotation.y)<.001;
          });
        }
        if(mode==='shore'||mode==='listen'){
          const gap=await p.evaluate(()=>{
            const {P,G3}=__game,m=G3.child.kumo;
            return P.riding&&m?Math.hypot(P.x/16-m.x,P.y/16-m.y):0;
          });
          assert.ok(gap>=1.17&&gap<=4.01,'Separate riders at the ferry after reload, gap '+gap);
        }
        if(process.env.SHOTS){
          if(b.ride)await p.waitForTimeout(500);
          const d=(await read()).dialogue;
          await p.screenshot({path:process.env.SHOTS+'/'+mode+'-'+d.part+'-'+d.line+'.png'});
        }
      };
      const inside=async()=>{
        await p.waitForFunction(()=>__r3.chars.get(__game.P)?.ch.gear.baby?.visible);
        assert.deepEqual(await p.evaluate(()=>{
          const {P,ROOM,G3}=__game,h=ROOM.view()?.L.house;
          const save=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
          const prop=__r3.chars.get(P).ch.gear.baby;
          return [ROOM.chapter,h?.people.length,!!h?.pets,!!P.stats.rooms?.visits?.keeperHome,
            save.x===ROOM.out?.x&&save.y===ROOM.out?.y,G3.storyCam?.bolt,
            prop.material.userData.keepOpaque,G3.child.noBaby];
        }),['keeperHome',0,false,false,true,true,true,false]);
      };
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();
      if(mode==='arrival'){
        await p.waitForFunction(()=>__game.G3.child?.cast?.length===2,null,{timeout:48000});
        const follow=()=>__game.G3.storyCam?.id==='crossing-arrival';
        if(process.env.QUIET)assert.equal(await p.evaluate(follow),false);
        else{
          await p.waitForFunction(follow);
          await p.keyboard.down('w');
          try{
            await p.waitForFunction(()=>__game.G3.storyCam?.id!=='crossing-arrival',null,{timeout:800});
          }finally{await p.keyboard.up('w')}
          await p.waitForTimeout(440);
          assert.equal(await p.evaluate(follow),false,'camera stays with the player after release');
          assert.ok(await p.evaluate(()=>__game.G3.child.cast[0].run!=null),'mother is still approaching');
        }
      }else if(b.repel){
        assert.equal((await read()).echo.hits,b.repel);
        await move(b.to);
        if(!process.env.QUIET){
          await p.waitForFunction(()=>__game.G3.storyCam?.id==='cine-routed');
          const first=await p.evaluate(()=>__game.G3.storyCam.at);
          await p.waitForFunction(a=>{
            const c=__game.G3.storyCam;
            return c?.id==='cine-routed'&&Math.hypot(c.at.x-a.x,c.at.y-a.y)>.54;
          },first);
          assert.doesNotMatch(await p.innerText('body'),/I know where to stand/);
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+mode+'-retreat.jpg'});
        }
      }else if(beat===run){
        if(mode!=='legacy'){
          await move(b.to);
          await scene.waitFor();
          await inside();
          if(mode==='still'){
            await next();
            await p.waitForSelector('#storyInsert[open]');
            await p.reload();await start();
            await inside();
            assert.equal(await p.locator('#storyInsert').count(),0);
            assert.match(await scene.textContent(),/lower bolt/);
          }
          await next();await watch(p);
          if(mode==='river'){
            await resume('hiccups back');
            assert.match(await p.innerText('#forestScene footer'),/Throw the bell’s sound downriver/);
          }
          await p.locator('#forestScene.choice footer button').nth(mode==='river'?0:1).tap();
        }
        await resume(mode==='river'?'under the bridge':'groove into his palm');
        await next();
        if(mode==='still')await resume('Quiet as snow, now.');
        await next();
        await p.waitForSelector('body.griefDawn');
        await p.waitForFunction(()=>!__game.ROOM.inside&&!__r3.chars.get(__game.P)?.ch.gear.baby?.visible);
        assert.equal(await p.evaluate(()=>__game.G3.child.noBaby),true);
        if(mode==='river'){
          await p.reload();await start();
          await p.waitForSelector('body.griefDawn');
          assert.equal(await p.evaluate(()=>__game.ROOM.inside),false);
        }
        assert.equal((await read()).said.door,mode==='river'?'river':'still');
      }else if(b.chapterDay===4){
        await use(b.to,b.verb);await scene.waitFor();
        assert.match(await scene.textContent(),/You cry out inside the cottage.*he opens the door/);
        assert.equal(await p.evaluate(()=>!!__game.ROOM.chapter),false);
        // Check the actual glove and visible door, not just the shot target.
        if(!process.env.QUIET){
          await p.waitForFunction(()=>{
            const c=document.querySelector('#forestScene').coverage;
            if(!c||c.touch<.94)return false;
            const {scene,chars,T}=__r3;
            const grip=chars.get(__game.P).ch.bones['DEF-handR'];
            const knob=scene.getObjectByName('Keeper latch');
            for(let node=knob;node;node=node.parent)if(!node.visible)return false;
            const target=knob.parent.localToWorld(new T.Vector3(1.011,1.02,.125));
            return grip.localToWorld(new T.Vector3(0,.09,.02)).distanceTo(target)<.046;
          });
          await p.waitForFunction(()=>__r3.chars.get(__game.P).ch.root.position.z<201.15);
          assert.equal(await p.evaluate(()=>!!__game.ROOM.chapter),false);
        }
        await next();await inside();
        assert.equal(await p.evaluate(()=>__game.G3.storyCam.id),'first-breakfast');
        await p.evaluate(()=>{
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await resume('Breakfast');await inside();
        if(wide){
          // A quick tap changes the line, not the camera mark. Even if
          // WebKit goes idle mid-push, only visible time counts.
          const framing=()=>p.evaluate(()=>{
            const {yaw,dist}=__game.G3.storyCam;
            return [yaw,dist];
          });
          // Sample immediately before Continue, after the unskippable reading time.
          await p.waitForSelector('#forestScene footer button:enabled');
          const before=await framing();
          await next();
          await p.waitForSelector('#forestScene:has-text("toe of your boot")');
          assert.equal(await p.evaluate(()=>__game.G3.child.hearth.taps),0);
          // Seeing the heel matters as much as moving it. The old wide
          // shot put even the raised ankle behind the action footer.
          const heelMargins=()=>p.evaluate(()=>{
            const {bones,gear}=__r3.chars.get(__game.P).ch;
            const v=new __r3.T.Vector3();
            const y=bone=>(1-bone.getWorldPosition(v).project(__r3.camera).y)*__game.G3.viewportHeight/2;
            const bottom=document.querySelector('#forestScene footer').getBoundingClientRect().top;
            const top=document.querySelector('#forestScene p').getBoundingClientRect().bottom;
            return [bottom-y(bones['DEF-toeR']),bottom-y(bones['DEF-toeL']),
              y(gear.baby)-top,y(bones['DEF-head'])-top];
          });
          const margins=await heelMargins();
          assert(margins.every(v=>v>16),'heel game cropped '+margins);
          await p.waitForTimeout(100);
          const after=await framing();
          assert.ok(Math.abs(before[0]-after[0])<.04&&Math.abs(before[1]-after[1])<.07,
            'Camera jumped on Continue: '+JSON.stringify({before,after}));
          await p.evaluate(()=>{
            Object.defineProperty(document,'hidden',{value:true,configurable:true});
            document.dispatchEvent(new Event('visibilitychange'));
          });
          const held=await framing();
          const pose=()=>p.evaluate(()=>{
            const {rock,hearth}=__game.G3.child;
            return [rock,hearth.heel,hearth.jump,hearth.taps];
          });
          const frozen=await pose();
          await p.waitForTimeout(320);
          assert.deepEqual(await framing(),held);
          assert.deepEqual(await pose(),frozen);
          await p.evaluate(()=>{
            delete document.hidden;
            document.dispatchEvent(new Event('visibilitychange'));
          });
          await p.tap('#forestScene button:has-text("Tap your heel")');
          await p.waitForSelector('#forestScene:has-text("baby startles")');
          assert.equal(await p.evaluate(()=>__game.G3.child.hearth.taps),1);
          const repeat=await heelMargins();
          assert(repeat.every(v=>v>16),'two buttons cropped the game '+repeat);
          const between=await framing();
          assert.ok(between[1]<=held[1]&&held[1]-between[1]<.22);
          await p.tap('#forestScene button:has-text("Tap again")');
          const motion=await p.evaluate(async()=>{
            const {hearth}=__game.G3.child,{bones,gear}=__r3.chars.get(__game.P).ch;
            const pos=new __r3.T.Vector3();
            let low=Infinity,high=-Infinity,jump=0;
            const limit=performance.now()+7000;
            while(hearth.visibleTime-hearth.tapAt<2.22){
              if(performance.now()>limit)throw Error('Stalled breakfast clock');
              await new Promise(requestAnimationFrame);
              const y=bones['DEF-footR'].getWorldPosition(pos).y;
              low=Math.min(y,low);high=Math.max(y,high);
              jump=Math.max(hearth.jump,jump);
              if(!gear.baby.visible)throw Error('Lost the newborn');
            }
            return {rise:high-low,jump,taps:hearth.taps};
          });
          console.log('Hearth',motion);
          assert.equal(motion.taps,2);
          if(process.env.QUIET)assert.equal(motion.jump,0);
          else assert.ok(motion.rise>.045&&motion.rise<.13&&motion.jump>.75,JSON.stringify(motion));
          const moving=await framing();
          assert.ok(moving[1]<=between[1]&&between[1]-moving[1]<.22&&moving[1]>=3.01-1e-6);
          assert.match(await scene.textContent(),/laughs again/);
          await p.reload();await start();await inside();
          await p.waitForSelector('#forestScene:has-text("toe of your boot")');
          assert.equal(await p.evaluate(()=>__game.G3.child.hearth.taps),0);
          assert.ok(Math.abs((await framing())[1]-3.01)<.01);
          const restored=await heelMargins();
          assert(restored.every(v=>v>16),'heel game cropped after reload '+restored);
        }else await p.waitForTimeout(3850);
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+mode+'-hearth.jpg'});
        const last=await p.locator('#forestScene footer button').first().elementHandle();
        if(await p.locator('#forestScene button:has-text("Tap your heel")').count()){
          await p.tap('#forestScene button:has-text("Tap your heel")');
          await p.waitForSelector('#forestScene:has-text("baby startles")');
        }
        await p.tap('#forestScene button:has-text("Continue")');
        await last.evaluate(btn=>btn.click());
        await scene.waitFor();
        assert.match(await scene.textContent(),/every newborn/);
        assert.deepEqual(await p.evaluate(()=>[!!__game.ROOM.chapter,__game.G3.child.asElias,
          !!__game.P.sit?.step,!!__r3.chars.get(__game.P)?.ch.gear.baby?.visible,
          !!__game.G3.child.hearth]),[false,false,true,false,false]);
        await next();assert.match(await scene.textContent(),/gave them a road/);
        await next();assert.match(await scene.textContent(),/came to raise you/);
        await next();
      }else if(b.returnHome){
        const checkStep=async label=>{
          await p.waitForTimeout(520);
          const pose=await p.evaluate(()=>{
            const {scene,chars,T,camera}=__r3;
            const step=scene.getObjectByName('Cottage lesson step');
            const box=document.querySelector('#forestScene p').getBoundingClientRect();
            const keeper=[...chars.keys()].find(a=>a.name==='Elias');
            const actors=[__game.P,keeper].map(actor=>{
              const {bones}=chars.get(actor).ch;
              const pos=id=>bones['DEF-'+id].getWorldPosition(new T.Vector3());
              const head=pos('head').project(camera);
              const x=(head.x+1)*innerWidth/2,y=(1-head.y)*innerHeight/2;
              return {clear:x>42&&x<innerWidth-72&&(y>box.bottom+38||y<box.top-48),
                knees:Math.min(pos('shinL').z,pos('shinR').z)-step.position.z};
            });
            return {visible:step.visible,seated:!!__game.P.sit?.step,actors};
          });
          assert.ok(pose.visible&&pose.seated&&pose.actors.every(a=>a.clear&&a.knees>.21),JSON.stringify(pose));
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+mode+'-'+label+'.jpg'});
        };
        await next();
        assert.match(await scene.textContent(),wide?/your mother saw the lamp/:/Inside the bell/);
        await next();await resume(wide?'two bolts':'bell stayed here');
        assert.equal(await p.innerText('#forestScene h2').then(t=>t.toLowerCase()),wide?'you':'elias');
        await checkStep('reply');
        const freeze=hidden=>p.evaluate(hidden=>{
          if(hidden)Object.defineProperty(document,'hidden',{value:true,configurable:true});
          else delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
          return document.querySelector('#forestScene').visibleTime;
        },hidden);
        const elapsed=await freeze(true);
        await p.waitForTimeout(480);
        assert.equal(await freeze(false),elapsed);
        await p.setViewportSize(wide?{width:435,height:640}:{width:640,height:435});
        await next();
        assert.match(await scene.textContent(),wide?/lower bridge/:/charcoal marks your thumb/);
        await checkStep('bridge');
        if(wide&&!process.env.QUIET){
          await p.waitForFunction(()=>{
            const {scene,chars,T}=__r3;
            const keeper=[...chars.keys()].find(a=>a.name==='Elias');
            const finger=chars.get(keeper).ch.bones['DEF-f_index03R'];
            const match=scene.getObjectByName('Porch match');
            return match&&finger.localToWorld(new T.Vector3(0,.025,0))
              .distanceTo(match.getWorldPosition(new T.Vector3()))<.034;
          });
        }
        if(wide){
          await p.setViewportSize({width:568,height:320});
          await next();await checkStep('shore');
          assert.match(await scene.textContent(),/chain on the beach/);
        }
        await next();
        assert.match(await scene.textContent(),/came to raise you/);
        await checkStep('last');
        await next();
        await p.waitForFunction(()=>!__game.P.sit&&!__r3.scene.getObjectByName('Cottage lesson step')?.visible);
        assert.equal((await read()).said.door,wide?'still':'river');
      }else if(mode==='oldCairn'){
        assert.equal(await scene.textContent(),b.pts.at(-1)[2]);
        await perform('Set the stones','stones');await next();
      }else if(mode==='burial'){
        for(const [i,pt] of b.pts.entries()){
          await use(pt,pt[3]);
          await resume(pt[2].slice(0,18));
          if(i===0)await next();
          if(i===1)await perform('Dig with the flat stone','dig');
          if(i===2){
            await perform('Set the stones','stones');await resume('says their names');await next();
          }
        }
      }else if(mode==='railReturn'||mode==='oldRide'){
        const hidden=mode==='oldRide';
        if(hidden){
          await scene.waitFor();
          assert.match(await scene.innerText(),/chain under the water/);
          assert.equal(await p.evaluate(()=>__game.P.riding),true);
          assert.equal((await read()).mareAt,undefined);
          await next();
        }else{
          const guide=async expected=>{
            await p.tap('#bPhone');
            await p.tap('#ecPause [data-p=guide]');
            const text=await p.innerText('.trailHelp');
            assert.match(text,expected);
            assert.doesNotMatch(text,/Tap Horse to dismount/);
            await p.tap('.trailHelp [data-p=resume]');
          };
          await move(b.pts[2]);await p.waitForSelector('#storyHint:has-text("Stay on Kasumi")');
          await guide(/Stay on Kasumi.*Rein in/);
          await p.tap('#bRide');
          await p.waitForFunction(()=>!__game.P.mount&&!__game.P.riding);
          await p.waitForSelector('#storyHint:has-text("Tap Horse")');
          await guide(/Tap Horse on dry ground/);
          await p.reload();await start();
          assert.equal(await p.evaluate(()=>!!__game.P.riding),false);
          await p.tap('#bRide');
          await p.waitForFunction(()=>__game.P.riding&&!__game.P.mount);
          await use(b.pts[2],b.verb);
          await p.locator('#forestScene.choice footer button').first().tap();
          await next();
        }
        assert.equal((await read()).i,3);
        await use(b.pts[3],b.verb);
        if(hidden){
          // Last waypoint was saved but the swing down hasn't finished.
          await p.reload();await start();
        }else{
          await p.waitForFunction(()=>!__game.P.riding&&!__game.P.mount);
          await p.waitForSelector('#bRide',{state:'hidden'});
          await p.keyboard.press('r');
          await p.keyboard.down('s');
          try{await scene.waitFor()}finally{await p.keyboard.up('s')}
        }
        await resume('Try a whistle');
        // This opens on the child and Kasumi, then pulls back on Elias's
        // answer. Wait on the actual lens, including after a slow audio load.
        await p.waitForFunction(()=>{
          const shot=__game.G3.directedView;
          return shot?.action==='rideEnd'&&shot.dist>=4.3;
        });
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+mode+'-answer.jpg'});
        const marks=await p.evaluate(()=>{
          const {scene,camera,T,chars}=__r3,{P}=__game;
          const cast=[P,[...chars.keys()].find(a=>a.name==='Elias')];
          const inView=node=>{
            const v=node.getWorldPosition(new T.Vector3()).project(camera);
            for(let a=node;a;a=a.parent)if(!a.visible)return false;
            return Math.abs(v.x)<.96&&Math.abs(v.y)<.88&&Math.abs(v.z)<1;
          };
          return [!!P.riding,!!P.mount,inView(scene.getObjectByName('Kasumi muzzle')),
            inView(scene.getObjectByName('Kumo')),...cast.map(a=>inView(chars.get(a).ch.bones['DEF-head']))];
        });
        assert.deepEqual(marks,[false,false,true,true,true,true]);
        await p.setViewportSize(wide?{width:435,height:640}:{width:640,height:435});
        await next();await resume('Whistle when you need her');
        await next();
        await p.waitForFunction(()=>__r3.scene.getObjectByName('Elias • road lantern')?.visible);
        assert.equal((await read()).said.shore,hidden?'ears':'boat');
      }else if(mode==='shore'||mode==='listen'){
        await use(b.pts[2],b.verb);await resume('Salt');
        const listen=mode==='listen';
        await p.locator('#forestScene.choice footer button').nth(listen?1:0).tap();
        await resume(listen?'The chain':'Our own men');await next();
        assert.equal((await read()).i,3);
        assert.equal((await read()).said.shore,listen?'ears':'boat');
      }else{
        if(mode==='detour'){
          // Establish the nearest distance, then continue walking at the far end of the trail.
          const step=async()=>{
            await p.keyboard.down('a');
            try{await p.waitForTimeout(630)}finally{await p.keyboard.up('a')}
          };
          await step();await move([441.5,206.7]);await step();
          await p.waitForFunction(()=>__game.P.stats.lostForest.away);
          await p.reload();await start();
          const landmark=await p.evaluate(()=>__game.P.stats.lostForest.storyPlace);
          await use([landmark.x/16,landmark.y/16],'Resume story');
          await p.waitForFunction(()=>!__game.P.stats.lostForest.away);
          assert.equal((await read()).said.hare,'wide');
        }
        await use(b.to,b.verb);
        if(mode==='detour'){
          assert.match(await scene.textContent(),/round the hollow/);
          await next();
          assert.equal(await scene.textContent(),b.lines[0][2]);
        }
        await next();
        if(mode==='crossing')await perform('Take the bell','bell');
        const deed=mode==='crossing'?'child':'palm';
        await p.locator('#forestScene footer button:enabled',{hasText:deed==='child'?'Open your coat':'Hold out your hand'}).tap();
        await p.waitForFunction(id=>__game.G3.deed?.id===id&&__game.G3.deed.t>1.65,deed);
        await p.reload();await start();
        if(mode==='crossing'){
          await p.tap('#forestScene button:has-text("Skip")');
          // Skipping the gesture still leaves Elias’s question before
          // her goodbye. Recover the baby on the correct side of the handoff.
          await resume('Stay where the light reaches.');
          await p.waitForFunction(()=>{
            const cast=__game.G3.child.cast;
            return __r3.chars.get(__game.P)?.ch.gear.baby?.visible&&
              cast?.length===2&&cast.every(q=>!q.baby);
          });
          await next();
        }else await perform('Hold out your hand','palm');
        await resume(b.lines.at(-1)[2].slice(0,16));await next();
      }
      if(mode!=='shore'&&mode!=='listen')await p.waitForFunction(n=>__game.P.stats.lostForest.child.beat===n,beat+(b.chapterDay===4?2:1));
      const c=await read();
      assert.equal(c.dialogue,undefined);
      assert.equal(c.said.cricket,'Pip');
      assert.deepEqual(await p.evaluate(()=>[__game.P.name,__game.P.inv.wood,__game.P.lvl]),['Aster',7,4]);
      assert.deepEqual(errors,[]);
      console.log(mode,'passed');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
