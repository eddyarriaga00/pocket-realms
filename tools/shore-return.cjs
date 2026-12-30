// Isolated partial checkpoints at Kasumi's rail, the ferry and the return.
// Move between stations directly, then use the real touch actions and saves.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const scenarios=['spring','fill','wrist','bank','quiet','bucket','cottage','saddle','rail','hum','ferry','stale','fork','beach','brush','stroke','rhythm','pour','rush','still','chain','burn','sheltered','sidetrack','treads','retreat','ebb'];
    const selected=process.argv.slice(2);
    for(const id of selected)assert.ok(scenarios.includes(id),'Unknown scenario '+id+'. Set the server via BASE.');
    for(const id of selected.length?selected:scenarios){
      const p=await browser.newPage({viewport:id==='treads'||id==='chain'||id==='sidetrack'||id==='pour'||id==='stroke'||id==='rail'||id==='fill'||id==='beach'?{width:435,height:640}:{width:640,height:435},
        hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.setDefaultTimeout(20000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      await p.addInitScript(id=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const rail=id==='rail'||id==='hum',stale=id==='stale';
        const lostForest={campaign:true,edition:1,age:12,step:5,mode:'standard',line:1,
          dialogueStop:rail?'mareCare':'wreck',interlude:!rail,away:id==='ferry',
          seen:stale?{wreck:'steps'}:{mareWater:true},dawn:{intro:1,road:1,trust:{Kasumi:'1'},firstBridge:'mine'}};
        if(stale)lostForest.dawn.mareAt={x:472.2,y:217.2};
        if(id==='saddle'||id==='bucket'||id==='cottage'){
          delete lostForest.line;delete lostForest.dialogueStop;
          Object.assign(lostForest,{interlude:false,cuts:3});
          lostForest.dawn.mareAt={x:453.8,y:207.5};
        }
        if(['spring','fill','wrist','bank','quiet'].includes(id)){
          delete lostForest.line;delete lostForest.dialogueStop;
          Object.assign(lostForest,{interlude:false,cuts:3,seen:id==='fill'?{farewell:'wick'}:id==='wrist'?{farewell:'wrist'}:{}});
          lostForest.dawn.mareAt={x:472.2,y:217.2};
          if(id==='quiet'){
            Object.assign(lostForest,{interlude:true,dialogueStop:'mareWater',line:'0',seen:{farewell:'wrist'}});
            localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true,largeText:true}));
            localStorage.setItem('pocketrealms.focusHud','1');
          }
        }
        if(['pour','rush','still'].includes(id)){
          delete lostForest.line;delete lostForest.dialogueStop;
          Object.assign(lostForest,{interlude:false,cuts:3});
          if(id==='still')localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true,largeText:true}));
          if(id!=='pour')localStorage.setItem('pocketrealms.focusHud','1');
        }
        if(rail)lostForest.dawn.mareAt=id==='hum'?[444.7,205.1]:{x:472.2,y:217.2};
        // Old pages may be saved with the last stop's coordinates. Retain
        // valid approaches, the free-roam position and completed answers.
        const pending={fork:'eastTrack',beach:'wreck',stroke:'railHome',rhythm:'railHome',brush:'railHome'}[id];
        if(pending){
          Object.assign(lostForest,{dialogueStop:pending,line:id==='beach'?'1':'0',interlude:true});
          if(pending==='railHome')lostForest.seen.wreck='steps';
          if(id==='stroke'||id==='rhythm')lostForest.seen.mareCare=id==='stroke'?'palm':'hum';
        }
        const [x,y]=id==='ferry'||id==='beach'?[442.05,213.48]:['rail','pour','rush','still'].includes(id)?[444.15,206.1]:[472.2,217.2];
        const branch=['chain','burn','sheltered','sidetrack'].includes(id);
        if(branch){
          delete lostForest.line;delete lostForest.dialogueStop;
          const shore=id==='chain'?'ears':id==='burn'?'boat':undefined;
          Object.assign(lostForest,{cuts:3,interlude:false,away:id==='sidetrack',
            child:{done:true,said:{shore}},seen:{mareWater:true,mareCare:'hum'}});
          lostForest.dawn.mareAt={x:459.7,y:210.5};
          if(id==='burn'||id==='sheltered')localStorage.setItem('pocketrealms.focusHud','1');
          if(id==='sheltered')localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true,largeText:true}));
        }
        const landing=['treads','retreat','ebb'].includes(id);
        if(landing){
          delete lostForest.line;delete lostForest.dialogueStop;
          Object.assign(lostForest,{cuts:3,interlude:false,seen:{mareWater:true,mareCare:'palm',eastTrack:true}});
          lostForest.dawn.mareAt={x:470.37,y:216.1};
          if(id!=='treads')localStorage.setItem('pocketrealms.focusHud','1');
          if(id==='ebb')localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true,largeText:true}));
        }
        const at=landing?[471.01,217.29]:branch&&id!=='sidetrack'?[460.44,210.52]:[x,y];
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:at[0]*16,y:at[1]*16,
          hp:77,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:6,floor:1,t:.31,day:2,stats:{lostForest}}));
      },id);
      const start=async()=>{
        await p.waitForSelector('#start.ready #tapGo');
        assert.equal(await p.getAttribute('#start','data-chapter'),'forest');
        assert.match(await p.textContent('#contSub'),/Age 12/);
        await p.tap('#tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
      };
      const read=()=>p.evaluate(()=>__game.P.stats.lostForest);
      const move=(x,y)=>p.evaluate(([x,y])=>{Object.assign(__game.P,{x:x*16,y:y*16,swim:false})},[x,y]);
      const use=label=>p.tap('#bUse:has-text("'+label+'")');
      const next=()=>p.tap('#forestScene footer button:enabled',{timeout:35000});
      const frame=async(name,point,tag)=>{
        await p.waitForSelector('#forestScene[open]');
        const state=await p.evaluate(async ({name,point})=>{
          for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
          const {scene,T,camera}=__r3;
          const subject=scene.getObjectByName(name);
          if(!subject)throw Error('Missing '+name);
          const v=subject.localToWorld(new T.Vector3(...point)).project(camera);
          let shown=true;
          for(let node=subject;node;node=node.parent)shown=shown&&node.visible;
          const meshes=[];
          scene.traverseVisible(obj=>{
            if(/Burned ferry|Ferry landing|Retreating tide/.test(obj.name))
              meshes.push([obj.name,obj.geometry.attributes.position.count/3]);
          });
          let root=subject;
          while(root.parent&&root.parent!==scene)root=root.parent;
          return {shown,ndc:v.toArray(),meshes,yaw:root.rotation.y};
        },{name,point});
        assert.ok(state.shown,name);
        const [x,y,z]=state.ndc;
        assert.ok(Math.abs(x)<.97&&y>-.45&&y<.9&&Math.abs(z)<=1,JSON.stringify(state));
        if(tag==='steps'){
          assert.equal(state.meshes.length,2,'only two static batches after reload');
          console.log(id,state.meshes);
        }
        if(process.env.SHOTS){
          await p.waitForTimeout(1200);
          await p.screenshot({path:process.env.SHOTS+'/'+id+'-'+tag+'.jpg'});
        }
        return state;
      };
      // Check the actual rendered hand after each restore, independent
      // of whether this session ever played the spring close-up.
      const carrying=async expected=>{
        const state=await p.evaluate(async()=>{
          for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
          const {scene,T,chars}=__r3;
          const hero=chars.get(__game.P).ch,pail=scene.getObjectByName('Leather pail');
          const visible=!!pail?.visible;
          if(!visible)return {visible};
          const hand=hero.bones['DEF-handR'].localToWorld(new T.Vector3(0,.09,.02));
          return {visible,error:hand.distanceTo(pail.localToWorld(new T.Vector3(0,.542,0))),
            height:pail.position.y-hero.root.position.y,weapon:hero.wep,selected:__game.P.wep};
        });
        assert.equal(state.visible,expected,'Pail on foot only during the delivery '+JSON.stringify(state));
        if(expected){
          assert.ok(state.error<.015&&state.height>.03&&state.height<.27,'Pail off the ground in hand '+JSON.stringify(state));
          assert.deepEqual([state.weapon,state.selected],['fist','blade'],'Keep the actual weapon selection');
        }
      };
      const profileDelivery=async()=>{
        if(!process.env.PROFILE)return;
        const profile=await p.evaluate(async()=>{
          const {scene,T,chars,renderer,gy}=__r3;
          const hero=chars.get(__game.P).ch,pail=scene.getObjectByName('Leather pail');
          const offset=new T.Vector3(),point=new T.Vector3(),times=[];
          const frame=()=>new Promise(requestAnimationFrame);
          for(let i=0;i<15;i++)await frame();
          const initial={...renderer.info.memory};
          let maxGap=0,low=1,last=await frame();
          for(let i=0;i<100;i++){
            const now=await frame();times.push(now-last);last=now;
            if(!pail.visible)throw Error('Pail disappeared');
            const hand=hero.bones['DEF-handR'].localToWorld(offset.set(0,.09,.02));
            maxGap=Math.max(maxGap,hand.distanceTo(pail.localToWorld(point.set(0,.542,0))));
            low=Math.min(low,pail.position.y-gy(pail.position.x*16,pail.position.z*16));
          }
          times.sort((a,b)=>a-b);
          return {viewport:[innerWidth,innerHeight],median:times[50],p95:times[94],maxGap,low,initial,end:{...renderer.info.memory}};
        });
        console.log('delivery',profile);
        assert.ok(profile.maxGap<.015);
      };
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();
      const footing=async(x,y,r=.01)=>{
        const pos=await p.evaluate(()=>[__game.P.x/16,__game.P.y/16]);
        assert.ok(Math.hypot(pos[0]-x,pos[1]-y)<r,id+' resumed at '+pos+' instead of '+[x,y]);
      };
      if(['treads','retreat','ebb'].includes(id)){
        const slow=id==='treads',fast=id==='retreat';
        const until=t=>p.waitForFunction(t=>document.querySelector('#forestScene[open]')?.visibleTime>=t,t);
        const sample=()=>p.evaluate(()=>{
          const {chars,scene,T}=__r3,P=__game.P,ch=chars.get(P).ch;
          const finger=name=>ch.bones[name].getWorldPosition(new T.Vector3());
          const wash=scene.getObjectByName('Retreating tide'),stick=scene.getObjectByName('Charred splinter');
          return {x:P.x/16,z:P.y/16,lift:finger('DEF-hips').y,wet:!!P.swim,
            tip:finger('DEF-f_index03R').toArray(),weapon:ch.wep,
            water:wash?.visible?wash.position.y:null,
            grip:stick?.visible?stick.localToWorld(new T.Vector3(0,.088/.142,0)).distanceTo(finger('DEF-f_middle01R')):null,
            offset:Math.hypot(P.x/16-ch.root.position.x,P.y/16-ch.root.position.z)};
        });
        await use('Survey');
        if(slow){
          await p.waitForSelector('#sceneCue');
          await p.waitForFunction(()=>__game.P.x/16>471.25);
          const mid=await sample();
          assert.ok(mid.x<472.6&&!mid.wet&&mid.offset<.081,'walk with the player '+JSON.stringify(mid));
          await p.evaluate(()=>{
            Object.defineProperty(document,'hidden',{value:true,configurable:true});
            document.dispatchEvent(new Event('visibilitychange'));
          });
          const paused=await sample();
          await p.waitForTimeout(220);
          assert.equal((await sample()).x,paused.x);
          await p.reload();await start();
          assert.equal((await read()).seen.wreck,undefined);
        }
        if(fast)await p.tap('#sceneCue');
        await until(.22);
        await footing(472.722,217.6);
        const early=await sample();
        assert.ok(!early.wet&&early.offset<.01&&early.weapon==='fist',JSON.stringify(early));
        if(slow){
          await until(2.45);
          const low=await sample();
          assert.ok(early.water>0&&low.water<0&&early.lift>low.lift+.015,'falling tide and crouch '+JSON.stringify([early,low]));
        }else if(!fast)assert.equal(early.water,null);
        await next();
        await p.waitForSelector('#forestScene.choice');
        if(slow){
          await until(1.72);
          const {tip}=await sample();
          assert.ok(Math.hypot(tip[0]-473.063,tip[1]-.145,tip[2]-217.655)<.027,'touch the mark '+tip);
          await until(3.96);
          const grip=(await sample()).grip;
          assert.ok(grip!=null&&grip<.005,'held charcoal '+grip);
        }
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-step.jpg'});
        const recipient=slow?'Amelia':'Daniel';
        await p.tap('#forestScene footer button:has-text("'+recipient+'")');
        await p.waitForSelector('#forestScene footer button:has-text("Fold the page")');
        if(slow)await until(5);
        const down=await sample();
        assert.equal(down.grip,null);
        await next();
        await p.waitForSelector('#quest:has-text("Bring Kasumi back")');
        if(!fast){
          await p.waitForTimeout(1050);
          const up=await sample();
          assert.ok(up.lift>down.lift+.16&&up.offset<.01&&!up.wet,JSON.stringify([down,up]));
        }
        await footing(472.722,217.6);
        await p.reload();await start();
        await p.waitForSelector('#quest:has-text("Bring Kasumi back")');
        await footing(472.722,217.6);
        const state=await read();
        assert.deepEqual(state.dawn.mareAt,{x:470.37,y:216.1});
        assert.deepEqual([state.seen.wreck,state.dawn.trust[recipient],state.dialogueStop],[slow?'steps':'tide',1,undefined]);
        assert.deepEqual(errors,[]);await p.close();console.log(id+' passed');continue;
      }
      if(id==='quiet')await footing(443.4,213.2,1.52);
      if(id==='hum'||id==='brush')await footing(444.7,205.1,1.52);
      if(id==='rail')await footing(444.15,206.1);
      if(id==='stale')await footing(472.2,217.2);
      if(['chain','burn','sheltered','sidetrack'].includes(id)){
        const still=id==='sheltered',flame=id==='burn',listen=id==='chain';
        const mare={x:459.7,y:210.5};
        if(id==='sidetrack'){
          assert.equal((await read()).storyPlace.label,'the fork in the deer path');
          await p.reload();await start();
          assert.equal((await read()).away,true);
          await move(460.44,210.52);await use('Resume story');
        }
        await use('Track');
        if(!still){
          await p.waitForSelector('#sceneCue');
          if(flame)await p.tap('#sceneCue');
          if(listen){
            await p.waitForFunction(()=>__game.P.x/16>460.72);
            await p.evaluate(()=>{
              Object.defineProperty(document,'hidden',{value:true,configurable:true});
              document.dispatchEvent(new Event('visibilitychange'));
            });
            const x=await p.evaluate(()=>__game.P.x/16);
            assert.ok(x<461.65);
            await p.waitForTimeout(300);
            assert.equal(await p.evaluate(()=>__game.P.x/16),x);
            const slot=await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
            assert.ok(Math.abs(slot.x/16-x)<.01,'Store the paused position');
            await p.reload();await start();await p.waitForSelector('#sceneCue');
            const after=await p.evaluate(()=>__game.P.x/16);
            assert.ok(after>=x-.01&&after<461.936,'Resume within the approach');
            assert.equal((await read()).seen.eastTrack,undefined);
          }
        }
        const until=t=>p.waitForFunction(t=>document.querySelector('#forestScene[open]')?.visibleTime>=t,t);
        await until(.2);
        await footing(461.936,209.894);
        assert.equal(await p.locator('#sceneCue').count(),0);
        const text=await p.innerText('#forestScene p');
        assert.match(text,listen?/Kasumi heard/:flame?/Our own men/:/trail bends southeast/);
        if(!flame){
          await until(1.6);
          const sample=()=>p.evaluate(()=>{
            const {scene,chars,T,camera}=__r3,ch=chars.get(__game.P).ch;
            const strip=scene.getObjectByName('Elena’s blue stitches');
            const finger=ch.bones['DEF-f_middle01R'].getWorldPosition(new T.Vector3());
            const stitch=strip.localToWorld(new T.Vector3(-.145,-.58,.018));
            return {gap:finger.distanceTo(stitch),stretch:strip.scale.y,ndc:stitch.project(camera).toArray(),
              facing:ch.root.rotation.y,armed:ch.wep,feet:['L','R'].map(s=>ch.bones['DEF-foot'+s].getWorldPosition(new T.Vector3()).y-ch.root.position.y)};
          });
          const held=await sample();
          assert.ok(held.gap<.003&&Math.abs(held.stretch-1)<.14&&Math.abs(held.ndc[0])<.8&&Math.abs(held.ndc[1])<.5,JSON.stringify(held));
          await until(2.52);
          assert.ok((await sample()).gap<.003);
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-cloth.jpg'});
          await until(5.1);
          const left=await sample();
          assert.equal(held.armed,'fist');
          assert.ok([...held.feet,...left.feet].every(y=>y>0&&y<.16),'Boots stay on the slope');
          console.log(id,'stitch gap',held.gap,'stretch',held.stretch);
          if(still)assert.ok(left.gap<.003&&Math.abs(left.facing-held.facing)<.02);
          else assert.ok(left.gap>.35&&left.stretch===1&&Math.abs(left.facing-Math.PI/4)<.025);
        }
        if(id==='sidetrack'){
          await p.reload();await start();await until(.2);
          await footing(461.936,209.894);
          assert.equal((await read()).seen.eastTrack,undefined);
        }
        await next();await p.waitForSelector('#quest:has-text("The burned ferry")');
        await p.reload();await start();
        await p.waitForSelector('#quest:has-text("The burned ferry")');
        const state=await read();
        assert.deepEqual(state.dawn.mareAt,mare);
        assert.deepEqual([state.seen.eastTrack,state.seen.mareCare,+state.dawn.trust.Kasumi,state.seen.wreck,state.dialogueStop],[true,'hum',1,undefined,undefined]);
        if(listen||flame){
          await move(472.2,217.2);await use('Survey');await until(2.2);
          assert.match(await p.innerText('#forestScene p'),listen?/knock of iron/:/ferry burned/);
          await next();await p.waitForSelector('#forestScene.choice');
          assert.match(await p.innerText('#forestScene p'),/chisel/);
        }
        assert.deepEqual(errors,[]);await p.close();console.log(id+' passed');continue;
      }
      if(id==='fork'){
        await footing(461.6,210.2,1.52);
        await frame('Elena’s blue stitches',[0,-.26,0],'stitches');
        await next();
        await p.waitForSelector('#quest:has-text("The burned ferry")');
        await p.reload();await start();
        await footing(461.6,210.2,1.52);
        const state=await read();
        assert.equal(state.seen.eastTrack,true);
        assert.equal(state.seen.mareCare,undefined);
        assert.equal(state.dialogueStop,undefined);
        assert.equal(+state.dawn.trust.Kasumi,1);
        assert.deepEqual(errors,[]);await p.close();console.log('fork passed');continue;
      }
      if(['pour','rush','still'].includes(id)){
        const until=t=>p.waitForFunction(t=>document.querySelector('#forestScene[open]')?.visibleTime>=t,t);
        const measure=()=>p.evaluate(()=>{
          const {scene,T,chars}=__r3,hero=chars.get(__game.P).ch;
          const bucket=scene.getObjectByName('Drinking pail'),handle=bucket.getObjectByName('Pail handle');
          const palm=hero.bones['DEF-handR'].localToWorld(new T.Vector3(0,.09,.02));
          const top=handle.localToWorld(new T.Vector3(0,.24,0));
          const lip=bucket.worldToLocal(scene.getObjectByName('Kasumi muzzle').localToWorld(new T.Vector3(0,-.045,.722)));
          return {visible:bucket.visible,t:document.querySelector('#forestScene').visibleTime,
            grip:palm.distanceTo(top),fold:handle.rotation.x,at:hero.root.position.toArray(),
            sip:Math.hypot(lip.x,lip.z),level:lip.y,burr:scene.getObjectByName('Burr').visible};
        });
        await carrying(true);await use('Tend');await until(.4);
        if(id==='pour'){
          await p.evaluate(()=>{
            Object.defineProperty(document,'hidden',{value:true,configurable:true});
            document.dispatchEvent(new Event('visibilitychange'));
          });
          const held=await measure();
          assert.ok(held.visible&&held.grip<.02&&!held.fold&&!held.burr,JSON.stringify(held));
          await p.waitForTimeout(400);
          assert.deepEqual(await measure(),held,'Hold the full pail while backgrounded');
          await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
          await until(.8);
          await p.reload();await start();await until(.35);
          assert.ok((await measure()).grip<.02);
          assert.equal((await read()).seen.mareCare,undefined);
          await until(4.15);
          const sip=await measure();
          assert.ok(sip.visible&&sip.sip<.055&&Math.abs(sip.level-.267)<.035&&sip.fold>1.9&&!sip.burr,JSON.stringify(sip));
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/pour.jpg'});
          await until(6.95);
          assert.equal((await measure()).burr,true);
        }
        if(id==='still'){
          const fixed=await measure();
          assert.ok(fixed.burr&&fixed.fold>1.9,JSON.stringify(fixed));
          await until(1.4);
          assert.deepEqual((await measure()).at,fixed.at);
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/still.jpg'});
        }
        await next();await p.waitForSelector('#forestScene footer button:has-text("Hum")');
        await until(.2);
        const settled=await measure();
        assert.ok(settled.visible&&settled.fold>1.9,JSON.stringify(settled));
        await p.reload();await start();await until(.2);
        assert.ok((await measure()).fold>1.9);
        const hum=id==='rush';
        await p.tap('#forestScene footer button:has-text("'+(hum?'Hum':'palm')+'")');
        await p.waitForSelector('#forestScene footer button:has-text("Take the reins")');
        await p.waitForSelector('#forestScene',{state:'detached'});
        await p.waitForSelector('#quest:has-text("The deer path")');
        await p.reload();await start();
        await p.waitForSelector('#quest:has-text("The deer path")');
        const result=await read();
        assert.equal(result.seen.mareCare,hum?'hum':'palm');
        assert.equal(+result.dawn.trust.Kasumi,hum?1:2);
        assert.equal(result.dawn.trust.Lily,hum?1:undefined);
        assert.equal(result.dialogueStop,undefined);
        await carrying(false);
        assert.deepEqual(errors,[]);await p.close();console.log(id+' passed');continue;
      }
      if(id==='stroke'||id==='rhythm'){
        const hum=id==='rhythm';
        await p.waitForSelector('#forestScene[open]');
        assert.match(await p.innerText('#forestScene p'),hum?/hoof taps twice/:/leans into your hand/);
        const motion=await p.evaluate(async()=>{
          const {scene,T,chars}=__r3,nose=scene.getObjectByName('Kasumi muzzle'),neck=nose.parent;
          const hero=chars.get(__game.P).ch,arm=hero.bones['DEF-handL'];
          const brush=scene.getObjectByName('Grooming brush'),page=document.querySelector('#forestScene');
          const leg=neck.parent.parent.children.find(o=>o.position.x<0&&o.position.z>0);
          let taps=0,up=false,lean=0,gap=0,brushGap=0;
          for(let frame=0;frame<500&&page.visibleTime<2.6;frame++){
            await new Promise(requestAnimationFrame);
            if(leg.rotation.x<-.28&&!up){up=true;taps++}
            if(leg.rotation.x>-.1)up=false;
            lean=Math.max(lean,neck.rotation.z);
            if(lean>.08&&page.visibleTime>1.44){
              const palm=arm.localToWorld(new T.Vector3(0,.09,.02));
              const cast=new T.Raycaster(palm,new T.Vector3(1,0,0));
              gap=Math.max(gap,cast.intersectObject(neck.parent.parent,true)[0]?.distance??1);
            }
            const h=hero.bones['DEF-handR'].localToWorld(new T.Vector3(0,.09,.02));
            brushGap=Math.max(brushGap,h.distanceTo(brush.localToWorld(new T.Vector3(-.045,0,0))));
          }
          return {taps,lean,gap,brushGap};
        });
        console.log(id,motion);
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'.jpg'});
        assert.equal(motion.taps,hum?2:0);
        assert.ok(motion.brushGap<.006&&(hum?motion.lean===0:motion.lean>.08&&motion.gap<.03));
        await next();await p.waitForSelector('#quest:has-text("The road out")');
        await p.reload();await start();
        const f=await read();
        assert.deepEqual([f.seen.mareCare,f.seen.railHome,+f.dawn.trust.Kasumi],[hum?'hum':'palm',true,2]);
        assert.deepEqual(errors,[]);await p.close();console.log(id,'passed');continue;
      }
      if(id==='brush'){
        // Cold start mid-groom. Check the centre of the carved handle,
        // not just the distance from the wrist to the back of the brush.
        const contact=()=>p.evaluate(()=>{
          const {scene,T,chars}=__r3;
          const brush=scene.getObjectByName('Grooming brush');
          const hand=chars.get(__game.P).ch.bones['DEF-handR'];
          const palm=hand.localToWorld(new T.Vector3(0,.09,.02));
          const handle=brush.localToWorld(new T.Vector3(-.045,0,0));
          return {visible:brush.visible,salt:scene.getObjectByName('Sea salt').visible,
            gap:handle.distanceTo(palm),at:handle.toArray()};
        });
        await p.waitForFunction(()=>__game.G3.storyCam?.action==='brush'&&__game.G3.storyCam.elapsed>.48);
        await p.evaluate(()=>{
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
        });
        const raised=await contact();
        assert.ok(raised.visible&&raised.salt&&raised.gap<.005,JSON.stringify(raised));
        await p.waitForTimeout(320);
        assert.deepEqual(await contact(),raised,'Hold the stroke while backgrounded');
        await p.evaluate(()=>{
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await frame('Kasumi muzzle',[0,.04,.1],'groom');
        await p.waitForFunction(()=>__game.G3.storyCam?.elapsed>4.45);
        const end=await contact();
        assert.ok(end.visible&&!end.salt&&end.gap<.005&&end.at[1]<raised.at[1]-.1,JSON.stringify(end));
        await p.waitForTimeout(560);
        const rest=await contact();
        assert.ok(rest.visible&&!rest.salt&&rest.gap<.005&&rest.at.every((v,i)=>Math.abs(v-end.at[i])<.001),
          'Rest behind the ear once the salt is gone');
        await next();
        await p.waitForSelector('#quest:has-text("The road out")');
        assert.equal((await contact()).visible,false);
        await p.reload();await start();
        await footing(444.7,205.1,1.52);
        const state=await read();
        assert.deepEqual([state.seen.wreck,state.seen.railHome,state.dawn.trust.Kasumi],['steps',true,2]);
        assert.equal(state.seen.mareCare,undefined);
        assert.deepEqual(errors,[]);await p.close();console.log('brush passed');continue;
      }
      if(id==='cottage'){
        const spot=async(x,y)=>{
          const r=await p.evaluate(()=>{const {x,y}=__game.ROOM.view();return {x,y}});
          await move(r.x+x,r.y+y);
          await p.waitForTimeout(540);
        };
        const tap=async text=>p.locator('#bUse,#useMore button').filter({hasText:text}).first().tap();
        for(const [w,h] of [[435,640],[640,435]]){
          await p.setViewportSize({width:w,height:h});
          await move(440.5,201.9);
          await p.waitForTimeout(720);await carrying(true);
          await tap('Inside');await p.waitForFunction(()=>__game.ROOM.chapter==='keeperHome');
          await p.waitForTimeout(900);await carrying(false);
          await spot(11.98,4.29);
          assert.match(await p.innerText('#quest'),w===435?/Memories/:/From his pillow/);
          await tap(w===435?'Elias’s bed':'Resume');
          if(w===435)await next();
          await p.waitForSelector('#forestScene:has-text("watching me")');
          await p.waitForTimeout(750);
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/memory-'+w+'.jpg'});
          if(w===435){await p.reload();await start();continue}
          await next();
          await spot(7,9.23);
          await tap('Leave');await p.waitForFunction(()=>!__game.ROOM.inside);
          await p.waitForTimeout(1000);
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/outside.jpg'});
          assert.match(await p.innerText('#quest'),/Carry the water/);
          const f=await read();
          assert.equal(f.cottagePage,undefined);
          assert.equal(f.pillowRead,true);
          assert.equal(f.seen.mareWater,true);
          assert.equal(f.seen.mareCare,undefined);
          assert.equal(f.cuts,3);
          await carrying(true);
        }
        await move(444.15,206.1);
        await use('Tend');await frame('Kasumi muzzle',[0,.04,.1],'drink');
        await carrying(false);assert.deepEqual(errors,[]);await p.close();console.log('cottage passed');continue;
      }
      if(id==='saddle'){
        // Put a roof repair on hold from horseback before tending Kasumi.
        // The paused task, inventory and pail must also survive a cold return.
        const toggle=async()=>{
          await p.tap('#quest');
          await p.tap('[data-winter=toggle]');
          await p.waitForSelector('#journal.open',{state:'detached'});
        };
        const nearRail=async()=>{
          await move(444.15,206.1);
          await p.waitForSelector('#bUse:has-text("Tend")');
          await carrying(true);
          assert.equal(await p.isVisible('#bRide'),false);
        };
        await nearRail();
        await toggle();
        await p.tap('#bRide');
        await p.waitForFunction(()=>__game.P.riding&&!__game.P.mount);
        await carrying(false);
        await move(440.4,211.8);
        await toggle();
        await p.waitForSelector('#storyHint:has-text("dismount")');
        await carrying(false);
        await p.tap('#bPhone');
        const down=p.locator('#ecPause [data-p=ride]');
        for(const [width,height] of [[640,435],[435,640]]){
          await p.setViewportSize({width,height});
          await down.waitFor();
          await p.waitForTimeout(500);
          assert.match(await down.innerText(),/dismount/i);
          const rect=await down.boundingBox();
          assert.ok(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1);
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/dismount-'+width+'.jpg'});
        }
        await down.tap();
        await p.waitForFunction(()=>!__game.P.riding&&!__game.P.mount);
        await carrying(true);
        await p.reload();await start();
        await nearRail();
        const state=await read();
        assert.equal(state.winter.active,false);
        assert.equal(state.seen.mareWater,true);
        assert.equal(state.seen.mareCare,undefined);
        await use('Tend');
        await frame('Kasumi muzzle',[0,.04,.1],'drink');
        await carrying(false);
        assert.deepEqual(errors,[]);await p.close();console.log('saddle passed');continue;
      }
      if(id==='bucket'){
        // Older players could mount with the full bucket, leaving an empty
        // rail and a Tend prompt aimed at thin air after dismounting.
        await move(444.15,206.1);
        await p.waitForSelector('#bUse:has-text("Tend")');
        assert.equal(await p.isVisible('#bRide'),false);
        const distance=await p.evaluate(()=>{
          const {scene,T}=__r3;
          const nose=scene.getObjectByName('Kasumi muzzle');
          const at=nose.getWorldPosition(new T.Vector3());
          for(let node=nose;node;node=node.parent)if(!node.visible)return Infinity;
          return Math.hypot(at.x-444.7,at.z-205.1);
        });
        assert.ok(distance<1.6,'Kasumi should be at the rail before tapping Tend: '+distance);
        await carrying(true);
        await profileDelivery();
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/bucket-rail.jpg'});
        // Turn mid-stride. Combat owns the hand until recovery, without
        // consuming the water or changing the player's selected weapon.
        await move(443.5,209.4);
        for(const key of ['w','d']){
          await p.keyboard.down(key);
          try{
            await p.waitForTimeout(225);
            await carrying(true);
            await profileDelivery();
            if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/bucket-'+key+'.jpg'});
          }finally{await p.keyboard.up(key)}
        }
        await p.tap('#bAtk');
        await p.waitForFunction(()=>{
          const {scene,chars}=__r3;
          return !scene.getObjectByName('Leather pail').visible&&chars.get(__game.P).ch.wep==='blade';
        },null,{timeout:2500});
        await p.waitForFunction(()=>__r3.scene.getObjectByName('Leather pail').visible,null,{timeout:3500});
        await carrying(true);
        assert.equal((await read()).seen.mareWater,true);
        // Step away with the bucket and use the previously unlocked
        // whistle. Only the active delivery should reserve the mare.
        await move(440.5,224.5);
        await p.keyboard.down('s');
        try{await p.waitForFunction(()=>__game.P.stats.lostForest.away,null,{timeout:6000})}
        finally{await p.keyboard.up('s')}
        await p.reload();await start();
        assert.equal((await read()).away,true);
        await carrying(false);
        const whistle=async label=>{
          await p.tap('#bPhone');
          await p.tap('#ecPause [data-p=ride]:has-text("'+label+'")');
        };
        await p.waitForFunction(()=>__game.world._forestRegions?.length);
        const atlas=await p.evaluate(()=>__game.world._forestRegions);
        const district=(x,y)=>atlas.find(r=>r.cx===Math.floor(x/32)&&r.cy===Math.floor(y/32));
        assert.equal(district(440,250).name,'The South Meadow');
        assert.equal(district(444,205).name,'The Lost Forest');
        assert.equal(district(470,209).name,'The Eastern Shore');
        // Move the isolated free-roam clock from clear to storm while
        // discovering the shore. The story is already in the first snow.
        await p.evaluate(()=>Object.assign(__game.clock,{day:2,t:.4,raidRoll:true}));
        await p.waitForFunction(()=>__game.clock.front.kind==='Clear');
        await move(442,209.1);await whistle('Ride Kasumi');
        await p.waitForFunction(()=>__game.P.riding&&!__game.P.mount);
        await move(453.8,207.5);
        await p.waitForFunction(()=>document.querySelector('#banner.on b')?.innerText.toLowerCase().includes('eastern shore'));
        // The unified HUD keeps Horse visible. The paused chapter also
        // offers Dismount so the player can return via the field guide.
        const marker=(await read()).storyPlace;
        await move(marker.x/16,marker.y/16);
        await p.waitForSelector('#storyHint:has-text("Dismount")');
        await p.waitForSelector('#bRide.on:visible');
        await p.tap('#quest');
        assert.match(await p.innerText('#jBody .jnow'),/Pause.*Dismount/);
        await p.tap('#jClose');
        await p.tap('#bPhone');
        await p.tap('#ecPause [data-p=guide]');
        assert.doesNotMatch(await p.innerText('.trailHelp'),/Tap Horse/);
        assert.match(await p.innerText('.trailHelp'),/Dismount.*Resume story/);
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/mounted-guide.jpg'});
        await p.tap('.trailHelp [data-p=back]');
        await p.tap('#ecPause [data-p=ride]:has-text("Dismount")');
        await p.waitForFunction(()=>!__game.P.riding&&!__game.P.mount);
        await p.setViewportSize({width:435,height:640});
        await move(444.15,206.1);
        await p.evaluate(()=>{__game.clock.t=.53});
        await p.waitForSelector('#subs .line:has-text("Thunderstorm approaching")');
        await p.waitForFunction(()=>__r3.rainDbg().vis&&__game.clock.storm);
        const progress=()=>p.evaluate(()=>{
          const {P}=__game;
          return [P.lvl,P.xp,P.stats.disc[1].slice()];
        });
        const discovery=await progress();
        await use('Resume story');
        await p.waitForSelector('#bUse:has-text("Tend")');
        await p.waitForSelector('#bRide',{state:'hidden'});
        await carrying(true);
        await p.waitForFunction(()=>__game.clock.front.kind==='Snow');
        assert.deepEqual(await p.evaluate(()=>{
          const {vis,spl}=__r3.rainDbg();
          return [vis,spl,__game.clock.storm,__game.clock.intensity];
        }),[false,0,false,0],'No thunderstorm under the first snow');
        assert.deepEqual(await progress(),discovery,'Keep the shore and its XP');
        assert.doesNotMatch(await p.innerText('#subs'),/Thunderstorm/);
        assert.equal(await p.locator('#banner.on:has-text("Eastern Shore")').count(),0);
        assert.equal(await p.locator('#toast.on:has-text("Thunderstorm")').count(),0);
        await profileDelivery();
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/bucket-resume.jpg'});
        await use('Tend');
        await frame('Kasumi muzzle',[0,.04,.1],'drink');
        await carrying(false);
        await p.waitForFunction(()=>document.querySelector('#forestScene').visibleTime>=4.15);
        const sip=await p.evaluate(()=>{
          const {scene,T}=__r3;
          const nose=scene.getObjectByName('Kasumi muzzle'),pail=scene.getObjectByName('Drinking pail');
          const lip=pail.worldToLocal(nose.localToWorld(new T.Vector3(0,-.045,.722)));
          pail.geometry.computeBoundingBox();
          return [pail.visible,pail.scale.y,pail.geometry.boundingBox.max.y,Math.hypot(lip.x,lip.z),lip.y];
        });
        assert.ok(sip[0]&&sip[1]===.82&&sip[2]<.36&&sip[3]<.055&&Math.abs(sip[4]-.267)<.034,
          'Same bucket with the handle down and muzzle at water level '+sip);
        assert.equal((await read()).dawn.mareAt,undefined);
        assert.deepEqual(errors,[]);await p.close();console.log('bucket passed');continue;
      }
      if(['spring','fill','wrist','bank','quiet'].includes(id)){
        const quiet=id==='quiet';
        if(!quiet){
          // These are legal approaches on different sides of the spring.
          const east=id==='fill'||id==='bank';
          await move(...(east?[444.78,213.2]:[443.26,214.55]));
          await p.waitForSelector('#bUse:has-text("Fill")');
          await p.waitForTimeout(250);
          await use('Fill');
          await p.waitForSelector('#sceneCue');
          if(id==='spring')await p.tap('#sceneCue');
          else if(id==='bank'){
            await p.waitForTimeout(460);
            await p.evaluate(()=>{
              Object.defineProperty(document,'hidden',{value:true,configurable:true});
              document.dispatchEvent(new Event('visibilitychange'));
            });
            await p.reload();await start();
            await p.waitForSelector('#sceneCue');
            assert.equal((await read()).seen.mareWater,undefined,'no credit on approach');
          }else{
            const route=await p.evaluate(async()=>{
              const {P}=__game,pts=[];
              for(let n=0;n<600&&document.querySelector('#sceneCue');n++){
                const {T,scene,chars}=__r3,pail=scene.getObjectByName('Leather pail');
                if(n>3){
                  if(!pail?.visible||pail.geometry.drawRange.count>=pail.geometry.attributes.position.count)
                    throw Error('carry an empty pail to the lip');
                  const hand=chars.get(P).ch.bones['DEF-handR'].localToWorld(new T.Vector3(0,.09,.02));
                  if(hand.distanceTo(pail.localToWorld(new T.Vector3(0,.542,0)))>.04)throw Error('lost the handle on approach');
                }
                pts.push([P.x/16,P.y/16]);
                await new Promise(requestAnimationFrame);
              }
              return pts;
            });
            assert.ok(route.length>6,'approach missing');
            for(const [i,[x,z]] of route.entries()){
              assert.ok(Math.max(Math.abs(x-443.4),Math.abs(z-213.2))>=1.209||(x<=442.43&&Math.abs(z-213.2)<=.301),'walk through stone at '+[x,z]);
              if(i)assert.ok(Math.hypot(x-route[i-1][0],z-route[i-1][1])<.27,'jump by the spring');
            }
          }
        }
        await p.waitForSelector('#forestScene:has-text("first frost")');
        assert.equal((await read()).dawn.mareAt,undefined);
        // Rush straight to the reply, or watch the dip and both knocks.
        const watch=id==='fill';
        const mareFrame=async tag=>{
          const state=await frame('Kasumi muzzle',[0,.04,.1],tag);
          assert.ok(state.ndc[1]<.7,'Head clear of the page count');
          assert.ok(Math.abs(state.yaw-Math.atan2(-1.3,8.1))<.001,'Face the spring through both cuts');
        };
        await p.waitForFunction(()=>__r3.scene.getObjectByName('First frost')?.visible);
        const scoop=()=>p.evaluate(()=>{
          const {scene,T,camera}=__r3,ice=scene.getObjectByName('First frost');
          const pail=scene.getObjectByName('Leather pail'),g=pail.geometry;
          const v=new T.Vector3(),pos=g.attributes.position;
          let low=Infinity,high=-Infinity;
          for(let i=pos.count-96;i<pos.count;i++){
            pail.localToWorld(v.fromBufferAttribute(pos,i));
            low=Math.min(low,v.y);high=Math.max(high,v.y);
          }
          return {split:ice.userData.split,tilt:pail.rotation.z,full:g.drawRange.count>=pos.count,
            slope:high-low,camera:camera.matrixWorld.toArray()};
        });
        if(!quiet){
          const start=await scoop();
          assert.equal(start.split,0);
          assert.equal(start.full,false);
        }
        if(watch||quiet){
          if(watch){
            await p.waitForFunction(()=>__r3.scene.getObjectByName('First frost').userData.split>.25);
            await p.evaluate(()=>{
              Object.defineProperty(document,'hidden',{value:true,configurable:true});
              document.dispatchEvent(new Event('visibilitychange'));
            });
            const paused=await scoop();
            assert.ok(paused.split>0&&paused.split<1);
            await p.waitForTimeout(650);
            assert.deepEqual(await scoop(),paused,'Freeze the broken edge and pail during interruption');
            await p.evaluate(()=>{
              delete document.hidden;
              document.dispatchEvent(new Event('visibilitychange'));
            });
            await p.waitForFunction(()=>document.querySelector('#forestScene').visibleTime>=1.49);
          }
          const dip=await scoop();
          assert.equal(dip.split,1);
          assert.ok(dip.full&&dip.slope<.0001,'Water should stay level through the scoop '+JSON.stringify(dip));
          const grip=await p.evaluate(()=>{
            const {scene,T,chars}=__r3;
            const pail=scene.getObjectByName('Leather pail');
            const hero=chars.get(__game.P).ch;
            const palm=hero.bones['DEF-handR'].localToWorld(new T.Vector3(0,.09,.02));
            return [pail.visible,palm.distanceTo(pail.localToWorld(new T.Vector3(0,.542,0))),hero.root.position.x];
          });
          assert.ok(grip[0]&&grip[1]<.04&&grip[2]<442.5,'Hand on handle, feet outside basin '+grip);
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-dip.jpg'});
          if(watch){
            await p.waitForFunction(()=>document.querySelector('#forestScene').visibleTime>=2.43);
            const lift=await scoop();
            assert.ok(lift.split===1&&lift.full&&lift.slope<.0001);
            await p.waitForFunction(()=>document.querySelector('#forestScene').knocks===2);
            await mareFrame('knock');
          }else{
            await p.waitForTimeout(700);
            assert.deepEqual(await scoop(),dip,'Reduced motion holds on the dip');
          }
        }
        await next();
        await mareFrame('reply');
        assert.equal(await p.evaluate(()=>__r3.scene.getObjectByName('First frost')?.visible),false);
        assert.equal(await p.evaluate(()=>document.querySelector('#forestScene').knocks),0);
        assert.equal(await p.evaluate(()=>!!__r3.scene.getObjectByName('Leather pail')?.visible),false);
        if(watch||id==='wrist'){
          await p.waitForFunction(()=>document.querySelector('#forestScene').visibleTime>=3.6);
          await p.evaluate(()=>{
            const {scene,T,chars,camera}=__r3,ch=chars.get(__game.P).ch;
            const head=ch.bones['DEF-head'].getWorldPosition(new T.Vector3()).project(camera);
            if(Math.abs(head.x)>.84||head.y<-.38||head.y>.86||Math.abs(head.z)>1)throw Error('Hidden face '+JSON.stringify(head));
            const bucket=scene.getObjectByName('Leather pail');
            const hand=ch.bones['DEF-handR'].localToWorld(new T.Vector3(0,.09,.02));
            if(!bucket?.visible||hand.distanceTo(bucket.localToWorld(new T.Vector3(0,.542,0)))>.04)throw Error('Handle out of hand');
            if(bucket.geometry.drawRange.count<bucket.geometry.attributes.position.count)throw Error('Pail still empty');
            if(__game.P.stats.lostForest.seen.farewell==='wrist'){
              const thread=ch.gear.keepsake;
              const left=ch.bones['DEF-handL'].getWorldPosition(new T.Vector3());
              if(!thread?.visible||left.distanceTo(thread.getWorldPosition(new T.Vector3()))>.1)throw Error('Missed the thread');
            }
          });
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-answer.jpg'});
        }
        await p.setViewportSize(watch?{width:640,height:435}:{width:435,height:640});
        await p.reload();await start();
        await mareFrame('resumed');
        assert.match(await p.innerText('#forestScene p'),watch?/white flame/:quiet||id==='wrist'?/thread on your wrist/:/back at the birches/);
        assert.equal((await read()).seen.farewell,watch?'wick':quiet||id==='wrist'?'wrist':undefined);
        await next();
        const framing=await p.evaluate(async()=>{
          const {camera,T,chars}=__r3,ch=chars.get(__game.P).ch,head=new T.Vector3();
          let bad=0;
          for(let i=0;i<30;i++){
            await new Promise(requestAnimationFrame);
            ch.bones['DEF-head'].getWorldPosition(head).project(camera);
            if(Math.abs(head.x)>1||Math.abs(head.y)>1||Math.abs(head.z)>1)bad++;
          }
          return bad;
        });
        assert.ok(framing<=2,'lost the player leaving the spring for '+framing+' frames');
        await p.waitForSelector('#quest:has-text("near side")');
        assert.equal((await read()).seen.mareWater,true);
        if(quiet)await footing(443.4,213.2,1.52);
        await carrying(true);
        assert.equal(await p.isVisible('#bRide'),false);
        assert.deepEqual(errors,[]);
        console.log(id,'passed');await p.close();continue;
      }
      if(id==='rail'||id==='hum'){
        assert.equal((await read()).dawn.mareAt,undefined);
        await frame('Kasumi muzzle',[0,.04,.1],'mare');
        const hum=id==='hum';
        assert.match(await p.innerText('#forestScene footer'),/Hum Lily’s three notes/);
        await p.tap('#forestScene footer button:has-text("'+(hum?'Hum':'palm')+'")');
        await p.waitForSelector('#forestScene footer button:has-text("Take the reins")');
        if(hum){
          await p.waitForTimeout(650);
          assert.match(await p.innerText('#forestScene p'),/first two notes.*third catches/);
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/rail-hum.jpg'});
          // The saved choice must survive an interruption before the last beat.
          await p.reload();await start();
        }else{
          await p.waitForFunction(()=>performance.now()-document.querySelector('#forestScene')?.pageStart>1650);
          const contact=await p.evaluate(()=>{
            const {scene,T,chars,camera}=__r3;
            const nose=scene.getObjectByName('Kasumi muzzle');
            const wrist=chars.get(__game.P).ch.bones['DEF-handR'].getWorldPosition(new T.Vector3());
            const target=nose.localToWorld(new T.Vector3(-.086,-.072,.683));
            return [wrist.distanceTo(target),target.project(camera).y];
          });
          assert.ok(contact[0]<.075&&Math.abs(contact[1])<.4,'Palm under the nose '+contact);
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/rail-palm.jpg'});
        }
        // The reaction closes when its full reading time has elapsed.
        await p.waitForSelector('#forestScene',{state:'detached'});
        await p.waitForSelector('#quest:has-text("The deer path")');
        await p.waitForSelector('#bRide');
        await footing(444.7,205.1,1.52);
        const result=await read();
        assert.equal(result.seen.mareCare,hum?'hum':'palm');
        assert.equal(+result.dawn.trust.Kasumi,hum?1:2);
        assert.equal(result.dawn.trust.Lily,hum?1:undefined);
        assert.equal(result.dialogueStop,undefined);
        if(hum){
          assert.deepEqual(errors,[]);
          console.log('hum interruption passed');
          await p.close();continue;
        }
        await p.tap('#bRide');
        await p.waitForFunction(()=>__game.P.riding&&!__game.P.mount);
        await move(461.6,210.2);
        await p.waitForSelector('#storyHint:has-text("then choose Track")');
        await p.tap('#bRide');
        await p.waitForFunction(()=>!__game.P.riding&&!__game.P.mount);
        await use('Track');
        await frame('Elena’s blue stitches',[0,-.26,0],'linen');
        await next();
        await move(472.2,217.2);
        await use('Survey');
        await frame('Burned ferry • broken frames',[0,.56,0],'hull');
        await next();
      }
      if(id==='ferry'){
        assert.equal((await read()).storyPlace.label,'the burned ferry');
        await footing(442.05,213.48);
        await move(472.2,217.2);
        await use('Resume story');
      }
      if(id!=='stale'){
        await p.waitForSelector('#forestScene.choice');
        await footing(472.2,217.2,1.52);
        await p.reload();await start();
        assert.match(await p.innerText('#forestScene p'),/chisel/);
        // A top-layer dialogue shouldn't put active answers over loading art.
        assert.deepEqual(await p.evaluate(()=>{
          const boot=document.querySelector('#boot');
          const question=document.querySelector('#forestScene article');
          return [getComputedStyle(boot).backgroundImage,boot.querySelector('.journey').getClientRects().length,
            getComputedStyle(question).opacity];
        }),['none',0,'1']);
        await frame('Ferry landing • five low steps',[.58,.16,.31],'steps');
        await p.tap('#forestScene footer button:has-text("'+(id==='rail'?'Amelia':'Daniel')+'")');
        await p.waitForSelector('#forestScene footer button:has-text("Fold the page")');
        await p.waitForFunction(()=>performance.now()-document.querySelector('#forestScene').pageStart>750);
        const drawing=await p.evaluate(()=>{
          const {scene}=__r3;
          const line=scene.getObjectByName('Shore notebook').children.find(o=>o.visible&&o.material.isMeshBasicMaterial);
          return [line.geometry.drawRange.count,line.geometry.attributes.position.count];
        });
        assert.ok(drawing[0]>0&&drawing[0]<drawing[1], 'charcoal line grows with the stroke');
        await frame('Willow charcoal',[0,0,0],'charcoal');
        if(id==='rail')await next();
        else {await p.reload();await start()}
      }
      await p.waitForSelector('#quest:has-text("Bring Kasumi back")');
      assert.equal(await p.locator('#forestScene[open]').count(),0);
      await p.waitForFunction(()=>!__r3.scene.getObjectByName('Shore notebook')?.visible);
      await move(444.15,206.1);
      if(id==='ferry'||id==='beach'){
        await use('Groom');
      }else{
        await use('Call');
        await p.waitForFunction(()=>__game.G3.storyCam?.action==='comeHome');
        const calling=await read();
        assert.equal(calling.dawn.mareAt,undefined);
        assert.equal(calling.seen.railHome,undefined);
        if(id==='stale'){
          await p.setViewportSize({width:435,height:640});
          await p.reload();await start();
          await p.waitForSelector('#forestScene:has-text("salt dries")');
        }else{
          await p.waitForFunction(()=>{
            const shot=__game.G3.storyCam;
            if(shot?.action!=='comeHome'||shot.elapsed<2.3)return false;
            const {scene,T,chars}=__r3;
            const nose=scene.getObjectByName('Kasumi muzzle').localToWorld(new T.Vector3(-.056,-.07,.68));
            const hand=chars.get(__game.P).ch.bones['DEF-handR'].getWorldPosition(new T.Vector3());
            return hand.distanceTo(nose)<.1;
          });
        }
      }
      await p.waitForFunction(()=>__game.G3.storyCam?.action==='brush');
      await frame('Kasumi muzzle',[0,.04,.1],'groom');
      await next();
      await p.waitForSelector('#quest:has-text("The road out")');
      await p.reload();await start();
      const f=await read();
      assert.deepEqual([f.seen.wreck,f.seen.railHome,f.dawn.trust.Kasumi,f.dialogueStop],
        [id==='ferry'||id==='beach'?'tide':'steps',true,id==='rail'?3:2,undefined]);
      if(id!=='rail')assert.equal(f.seen.mareCare,undefined);
      assert.equal(f.dawn.trust.Daniel,id==='ferry'||id==='beach'?1:undefined);
      assert.equal(f.dawn.trust.Amelia,id==='rail'?1:undefined);
      assert.equal(await p.evaluate(()=>__game.P.inv.wood),7);
      assert.deepEqual(errors,[]);
      console.log(id,'passed');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
