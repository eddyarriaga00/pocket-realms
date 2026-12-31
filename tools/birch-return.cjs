// Cross the last stretch to the lamp with the game still rendering. Use
// disposable saves and actual inputs to check the signal and the return path.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const name of ['hunt','engraving','home','daniel','legacy','seal','witness','tea','west','held','pole','door','flask','cup','captions']){
   if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue;
   const wide=['pole','cup','west','home','daniel','witness','engraving'].includes(name);
   const page=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block',viewport:wide?{width:640,height:435}:{width:435,height:640}});
   if(name==='west'&&process.env.TAG_SIDE){
     await page.addInitScript(lefty=>localStorage.setItem('pocketrealms.settings',JSON.stringify({lefty,ui:lefty?110:100})),process.env.TAG_SIDE==='left');
   }
   if(process.env.REDUCE_MOTION)await page.emulateMedia({reducedMotion:'reduce'});
   const errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   page.on('console',m=>{if(/Game frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
   page.setDefaultTimeout(22000);
   await page.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
   let releaseBell;
   if(process.env.BELL_OFFLINE||process.env.BELL_SLOW){
     const held=new Promise(resolve=>{releaseBell=resolve});
     await page.route('**/blanket-bell.glb',async r=>{
       if(process.env.BELL_OFFLINE)return r.abort();
       await held;
       await r.continue().catch(()=>{}); // a previous page may already have reloaded
     });
   }
   await page.addInitScript(name=>{
    // Check the compiled view before input unlocks. Don't benchmark against
    // a wall clock here, since the test can run on software WebGL.
    if(['tea','west','witness','home','held'].includes(name))document.addEventListener('DOMContentLoaded',()=>{
      const boot=document.getElementById('boot');
      const watch=new MutationObserver(()=>{
        if(!boot.classList.contains('leaving'))return;
        watch.disconnect();
        const {renderer,camera,scene,chars}=window.__r3;
        if(name==='home'||name==='held'){
          const {P,G3}=__game;
          if(G3.waitingAtLamp){
            const cord=scene.getObjectByName('Signal to Elias');
            const colors=cord.instanceColor.array;
            window.openingPull={
              facing:Math.cos(chars.get(P).yaw-Math.atan2(440.5-P.x/16,202.1-P.y/16)),
              pulse:colors.some((value,i)=>i%3===1&&value>colors[1]+.01)
            };
          }
          return;
        }
        window.openingView={
          fade:renderer.info.programs.some(p=>p.cacheKey.endsWith(',cf')),
          facing:camera.getWorldDirection(new window.__r3.T.Vector3()).z
        };
      });
      watch.observe(boot,{attributes:true,attributeFilter:['class']});
    });
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const seen={waking:true,lantern:'passed',berries:true,tags:'passed',trunk:true,reach:true,banners:true};
    const f={campaign:true,edition:1,step:0,age:12,mode:'standard',dawn:{intro:1,road:1,bridgeReply:true},seen};
    if(name==='flask'||name==='cup'){
      Object.assign(f,{step:name==='cup'?5:4,awakened:true,defeated:true,seen:{...seen,measure:true,farewell:'wick'}});
      if(name==='cup')f.line='1';
    }
    else if(name==='tea'||name==='west'||name==='captions'){
      Object.assign(f,{step:4,awakened:true,defeated:true,seen:{...seen,measure:true,farewell:'wick'}});
      if(name==='captions'){
        f.step=5;f.line='0';f.seen.farewell='wrist';
        localStorage.setItem('pocketrealms.settings',JSON.stringify({largeText:true,reduceMotion:true,contrast:true}));
        localStorage.setItem('pocketrealms.focusHud','1');
      }
      if(name!=='tea'){
        f.household={response:'freeze',escapeItem:'mitten',peel:3};
        f.promise=name==='captions'?'light':'home';
        f.child={done:true,said:{turnedCup:true,lastSupper:name==='captions'?'stool':'rag',lamp:name==='west'?'why':'far'}};
      }
    }
    else if(name==='daniel')Object.assign(f,{step:8,awakened:true,rescue:'bridge',seen:{...seen,measure:true,farewell:'wick',railHome:true}});
    else if(name!=='hunt'&&name!=='engraving'){
      seen.measure=true;
      f.step=2;
      f.household={escape:'outside',thread:3,held:true,response:'warn',escapeItem:'scarf'};
      f.promise='home';f.dawn.trust={Elena:1};
      if(name==='held'){
        f.household.tug=true;
        delete f.household.escape;
      }
      if(name==='legacy'||name==='seal')Object.assign(f.household,{tug:true,slack:true,escape:'safe'});
      if(['witness','pole','door'].includes(name)){
        // This checkpoint lost the escape flag but still owns the farewell page.
        Object.assign(f,{line:'2',dialogueStop:'farewell'});
        delete f.household.escape;
      }
    }
    const trailBonds={dog:{name:'Rowan',adopted:true,order:'follow',level:2,signal:'tap'}};
    const approach=['hunt','engraving','daniel','tea'].includes(name);
    // The old marker is now solid. Some older builds saved the player
    // at the cottage instead while the very same page was still open.
    const [x,y]=name==='pole'||name==='flask'?[439.5,210.5]:
      name==='door'||name==='cup'?[440.5,203]:
      approach?[441.18,215.7]:[name==='west'?438.25:440.45,name==='home'?206.8:210.5];
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:x*16,y:y*16,hp:118,maxHp:118,food:95,warm:98,
      day:name==='held'?1:3,t:.25,name:'Ash',inv:{wood:7},lvl:5,xp:4,stats:{lostForest:f,trailBonds}}));
   },name);
   const state=()=>page.evaluate(()=>{
    const p=__game.P,f=p.stats.lostForest;
    return [p.x/16,p.y/16,f.step,f.line,f.away,f.household?.escape,document.querySelector('#quest')?.innerText,document.querySelector('#bUse')?.innerText,document.querySelector('#forestScene p')?.innerText];
   });
   const read=()=>page.evaluate(()=>__game.P.stats.lostForest);
   const start=async()=>{
    await page.tap('#start.ready #tapGo');
    await page.waitForSelector('body.playing');
    await page.waitForSelector('#boot',{state:'hidden'});
    await page.waitForTimeout(750);
   };
   const reload=async()=>{await page.reload();await start()};
   const shot=async id=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'-'+id+'.jpg'})};
   const walk=async(key,verb)=>{
    await page.evaluate(()=>{__r3.cam.yaw=0});
    await page.keyboard.down(key);
    // In free roam a hit can push us outside the trigger. Walk onto the
    // paving before letting go, not just to the edge of the prompt.
    try{await page.waitForFunction(verb=>
      (verb!=='resume story'||__game.P.y/16<211.5)&&
      document.querySelector('#bUse').innerText.toLowerCase().includes(verb),verb,{timeout:12000})}
    finally{await page.keyboard.up(key)}
    if(verb==='resume story')return;
    await page.waitForTimeout(350);
    console.log(name,await state());await shot('lamp');
   };
   const use=async text=>page.locator('#bUse').filter({hasText:text}).tap({timeout:3500});
   const next=async()=>page.locator('#forestScene footer button').first().tap();
   const skipFarewell=async()=>{
    await use('Look back');await next();
    const skip=page.locator('#forestScene footer button:has-text("Skip")');
    const box=await skip.boundingBox();
    await skip.tap();
    // On portrait phones the second answer appears exactly under Skip.
    await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
    assert.equal((await read()).seen.farewell,undefined,'an extra Skip tap chose the thread');
    assert.equal(await page.locator('#forestScene footer button:disabled').count(),2);
    if(name==='held'){
      const view=()=>page.evaluate(()=>[__game.G3.lampWitness.t,__game.G3.directedView.yaw]);
      await page.evaluate(()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      const paused=await view();
      await page.waitForTimeout(700);
      assert.deepEqual(await view(),paused,'the witness and camera should wait while hidden');
      assert.equal(await page.locator('#forestScene footer button:disabled').count(),2);
      await page.evaluate(()=>{
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
    }
    const save=await page.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest);
    assert.equal(save.line,2);assert.equal(save.seen.farewell,undefined);
   };
   try{
    await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');await start();
    console.log(name,'start',await state());
    if(['tea','west','witness'].includes(name)){
      const view=await page.evaluate(()=>window.openingView);
      console.log('opening view',view);
      assert.ok(view?.fade,'camera fade should be linked under the loading screen');
      assert.ok(name==='witness'?view.facing>.8:view.facing<-.8,'warm the correct side of the road');
    }
    const checkPull=async()=>{
      const pull=await page.evaluate(()=>window.openingPull);
      assert.ok(pull?.facing>.98,'Face the window as soon as the loading screen lifts');
      assert.equal(pull.pulse,false,'Restoring the first pull should not send a second pulse');
    };
    if(name==='held')await checkPull();
    const atPaving=async()=>{
      const [x,y]=await state();
      assert.ok(Math.hypot(x-440.4,y-210.5)<.01,'the page belongs beside the lamp');
      assert.equal(await page.evaluate(()=>__game.blk(440.4,210.5)),false);
    };
    if(name==='captions'){
      const frame=async (id,reply)=>{
        await page.waitForTimeout(420);
        await shot(id);
        const bounds=await page.evaluate(reply=>{
          const {chars,camera,T}=__r3;
          const actor=reply?[...chars.keys()].find(a=>a.name==='Lily'):__game.P;
          const head=chars.get(actor).ch.bones['DEF-head'].getWorldPosition(new T.Vector3()).project(camera);
          const caption=document.querySelector('#forestScene p').getBoundingClientRect();
          const button=document.querySelector('#forestScene footer button').getBoundingClientRect();
          return [innerWidth-caption.right,innerHeight*(1-head.y)/2-caption.bottom,innerHeight-button.bottom];
        },reply);
        // The narrow browser has a 6vw gutter. Keep the full Duo clock inset on both Duo layouts.
        const gutter=page.viewportSize().width===568 ? 34 : 71;
        assert.ok(bounds[0]>=gutter&&bounds[1]>24&&bounds[2]>=0,id+' margins '+bounds);
      };
      await frame('cups',false);
      assert.match(await page.innerText('#forestScene p'),/folded paper still steadies/);
      assert.ok(await page.evaluate(()=>__r3.scene.getObjectByName('Folded paper wedge')?.visible));
      assert.match(await page.innerText('#forestScene p'),/thread on your wrist.*I kept the lamp lit/);
      await page.setViewportSize({width:568,height:320});await frame('short',false);
      await page.setViewportSize({width:640,height:435});await frame('wide',false);
      await next();await frame('offer',true);
      await page.setViewportSize({width:568,height:320});await frame('short-offer',true);
      await page.setViewportSize({width:435,height:640});await reload();await frame('reply',true);
      await next();
      assert.match(await page.innerText('#quest'),/Practice Eclipse/i);
      assert.match(await page.innerText('#subs'),/nobody came this far/);
      assert.notEqual(await page.evaluate(()=>__game.G3.storyCam?.id),'wayside-offering');
      await shot('returned');
    }else if(name==='flask'||name==='cup'){
      if(name==='flask'){
        await atPaving();await use('Leave tea');
        // Closing the tab on the approach should restore the cup memory,
        // with no replay of the walk and no second gift.
        if(!process.env.REDUCE_MOTION){
          await page.waitForSelector('#sceneCue.flightSkip');
          if(process.env.SKIP_HOOK)await page.tap('#sceneCue.flightSkip');
          else await reload();
        }
        assert.equal(await page.locator('#sceneCue').count(),0);
        await page.waitForSelector('#forestScene:has-text("Two cups")');
        await next();
      }
      await page.waitForSelector('#forestScene h2:has-text("Lily")');
      await page.waitForTimeout(1500);
      await shot('offer');
      const outside=await page.evaluate(()=>{
        const s=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
        return [s.x/16,s.y/16];
      });
      const back=async()=>{
        if(name==='cup')return atPaving();
        // An interruption can save any real step around the pole.
        const [x,y]=await state();
        assert.ok(Math.hypot(x-outside[0],y-outside[1])<.01,'outside checkpoint moved');
        assert.ok(Math.hypot(x-439.5,y-210.5)<1.6&&Math.max(Math.abs(x-439.5),Math.abs(y-210.5))>=.7);
      };
      await next();await back();
      await reload();await back();
      assert.equal((await read()).seen.farewell,'wick');
      assert.equal((await read()).line,undefined);
      assert.equal(await page.evaluate(()=>__game.P.inv.wood),7);
      assert.match(await page.innerText('#quest'),/Practice Eclipse/i);
    }else if(name==='tea'||name==='west'){
      if(name==='tea')await walk('w','leave tea');
      // The adopted hound follows with the tea. Sample its actual canvas
      // label once the camera settles and compare with the live touch layout.
      const readTag=()=>page.evaluate(async()=>{
        const ctx=document.querySelector('#ui').getContext('2d'),draw=ctx.fillText;
        let tag;
        ctx.fillText=function(text,x,y,...args){
          if(text==='Rowan'){
            const scale=innerWidth/ctx.canvas.width;
            tag={x:x*scale,y:y*scale,half:ctx.measureText(text).width*scale/2};
          }
          return draw.call(this,text,x,y,...args);
        };
        try{for(let i=0;i<12;i++)await new Promise(requestAnimationFrame)}
        finally{ctx.fillText=draw}
        if(!tag)return null;
        const {x,y,half}=tag;
        const controls=document.querySelectorAll('#btns > button:not(.idle),#useMore.on,#hotbar,#quest,#clock,.miniwrap,.hudTools,#pframe');
        const hits=[...controls].filter(el=>{
          const r=el.getBoundingClientRect();
          return r.width&&r.height&&x+half>r.left&&x-half<r.right&&y>r.top&&y-14<r.bottom;
        });
        return {...tag,overlap:hits.map(el=>el.id)};
      });
      const checkTag=async()=>{
        const label=await readTag();
        assert.ok(label&&!label.overlap.length,name+' pet label '+JSON.stringify(label));
      };
      if(name==='west'&&process.env.TAG_SIDE){
        // Reproduce a companion just behind Leave tea. A following dog
        // may settle on either side between frames on a cold load.
        const left=process.env.TAG_SIDE==='left';
        assert.equal(await page.evaluate(()=>document.body.classList.contains('lefty')),left);
        const samples=[[640,435,left?-1.26:1.26,211.62],[435,640,left?-1.26:.63,211.62]];
        if(left)samples.unshift([640,435,1.89,208.85]); // behind the mirrored quest
        for(const [width,height,offset,z] of samples){
          await page.setViewportSize({width,height});
          await page.evaluate(([dx,z])=>{
            const dog=__game.P.stats.trailBonds.dog;
            dog.order='stay';dog.waitAt=[438.25+dx,z];
          },[offset,z]);
          await page.waitForTimeout(650);
          await checkTag();await shot(z<210?'quest':'dog-'+width);
        }
        assert.deepEqual(errors,[]);
        console.log(name,process.env.TAG_SIDE,'labels passed');
        continue;
      }
      await checkTag();
      const flask=async where=>{
        const state=await page.evaluate(async()=>{
          for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
          const {scene,T,camera,chars}=__r3;
          const meshes=[];
          scene.traverseVisible(o=>{if(o.name==='Wayside tea')meshes.push(o)});
          if(meshes.length!==1)return {count:meshes.length};
          const tea=meshes[0],pos=tea.getWorldPosition(new T.Vector3());
          const hand=chars.get(__game.P).ch.bones['DEF-handR'];
          const grip=hand.localToWorld(new T.Vector3(0,.09,.02));
          const loop=tea.localToWorld(new T.Vector3(0,.192,0));
          const top=loop.clone().project(camera),centre=pos.clone().project(camera);
          const lily=[...chars].find(([a])=>a.name==='Lily')?.[1].ch;
          const palm=lily?.bones['DEF-handR'].localToWorld(new T.Vector3(0,.09,.02));
          const contact=pos.clone().add(new T.Vector3(-.033,-.048,-.073));
          // Contact can be perfect and still be invisible behind the flask.
          const reach=palm?.distanceTo(contact);
          const handGap=palm&&(centre.x-palm.project(camera).x)*innerWidth/2;
          const depth=pos.z-(__game.room.view()?.y||0);
          return {where:tea.userData.place,depth,reach,handGap,gap:grip.distanceTo(loop),x:pos.x,z:pos.z,
            screen:[centre.x,centre.y,top.y],wep:__game.P.wep};
        });
        assert.equal(state.where,where==='offer'?'table':where,JSON.stringify(state));
        if(where==='offer'){
          assert.ok(Math.abs(state.depth-4.395)<.006,'Lily slides the flask forward '+JSON.stringify(state));
          assert.ok(state.reach<.025,'Lily touches the lower band '+JSON.stringify(state));
          assert.ok(state.handGap>25,'The flask hides the offering hand '+JSON.stringify(state));
          assert.ok(Math.abs(state.screen[0])<.88&&state.screen[2]<.9);
        }
        if(where==='hand'){
          assert.ok(state.gap<.018,'Hand on the loop '+JSON.stringify(state));
          assert.equal(state.wep,'blade');
        }
        if(where==='lamp')assert.ok(Math.hypot(state.x-439.5,state.z-210.5)<.5);
      };
      await flask('hand');await shot('carrying');
      assert.doesNotMatch(await page.innerText('#subs'),/Reed cutter|Hired Hand/i);
      await use('Leave tea');
      if(!process.env.REDUCE_MOTION){
        await page.waitForFunction(()=>__game.G3.teaWalk?.reach>.61);
        const hook=async()=>page.evaluate(()=>{
          const {chars,T,scene}=__r3,{P,G3}=__game;
          const tea=scene.getObjectByName('Wayside tea');
          const hand=chars.get(P).ch.bones['DEF-handR'].localToWorld(new T.Vector3(0,.09,.02));
          return [G3.teaWalk?.reach,tea.userData.place,tea.localToWorld(new T.Vector3(0,.192,0)).distanceTo(hand),
            !!scene.getObjectByName('Empty tea hook')?.visible,Math.hypot(P.x/16-439.43,P.y/16-211.21)];
        });
        const rise=await hook();
        assert.ok(rise[1]==='hand'&&rise[2]<.018&&rise[3]&&rise[4]<.005,'loop lifted at clear stand '+rise);
        await page.waitForFunction(()=>__game.G3.teaWalk?.hung);
        const placed=await hook();
        assert.ok(placed[1]==='lamp'&&placed[2]<.022&&!placed[3],'loop on hook '+placed);
        await shot('hung');
      }
      await page.waitForSelector('#forestScene p');
      assert.equal((await read()).step,5);
      const table=async index=>{
        const snapshot=await page.evaluate(()=>{
          const {P,room}=__game,v=room.view(),f=P.stats.lostForest;
          const slot=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
          return [room.chapter,f.line,v?.L.house.people.map(a=>[a.name,a.talking]),
            v?.L.morningTea?.served,slot.stats.lostForest.line,slot.x,slot.y];
        });
        assert.deepEqual(snapshot.slice(0,5),['keeperHome',index,index?[['Lily',true]]:[],true,index]);
        assert.ok(Math.abs(snapshot[5]/16-440)<4&&Math.abs(snapshot[6]/16-210)<4,JSON.stringify(snapshot));
        assert.match(await page.innerText('#forestScene p'),index?(name==='west'?/counted in the cellar/:/medicine/):/two cups to the blue line/);
        if(!index&&name==='west')assert.match(await page.innerText('#forestScene p'),/chipped rim.*white flame.*got home.*orange peel/);
        const tea=await page.evaluate(()=>__game.room.view().L.morningTea);
        assert.equal(tea.cloth,name==='west');
        assert.equal(tea.turned,name==='west','only repeat the childhood quarter turn if remembered');
        if(index)assert.match(await page.innerText('#forestScene p'),/tea.*lamp.*red post/i);
        await page.waitForTimeout(450);
        assert.ok(await page.locator('#forestScene footer button').first().evaluate(b=>{
          const r=b.getBoundingClientRect();
          return r.bottom<=innerHeight&&r.right<=innerWidth&&r.top>=document.querySelector('#forestScene p').getBoundingClientRect().bottom;
        }));
        if(!index){
          const owl=await page.evaluate(()=>{
            const cloth=__r3.scene.getObjectByName('Flour bird');
            return !!cloth?.visible&&cloth.geometry.drawRange.count>=cloth.geometry.attributes.position.count;
          });
          assert.equal(owl,name==='west','only bring back the flour owl after the cloth choice');
        }
        if(index)await page.waitForTimeout(1200);
        await flask(index?'offer':'table');
        await shot(index?'lily':'cup');
      };
      const visibleCups=async()=>page.waitForFunction(width=>{
        const {scene,camera,T}=__r3;
        if(Math.abs(camera.aspect-width/innerHeight)>.02)return false;
        return ['Elias’s cup','Your cup'].every(name=>{
          const cup=scene.getObjectByName(name);
          if(!cup?.visible)return false;
          const bounds=new T.Box3().setFromObject(cup).applyMatrix4(camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse));
          // Check the actual subtitle and button edges. Captions moved to
          // the top and the cups now occupy the lower part of this shot.
          const top=(1-bounds.max.y)*innerHeight/2,bottom=(1-bounds.min.y)*innerHeight/2;
          return bounds.min.x>-.99&&bounds.max.x<.99&&
            top>document.querySelector('#forestScene p').getBoundingClientRect().bottom+6&&
            bottom<document.querySelector('#forestScene footer').getBoundingClientRect().top-6;
        });
      },page.viewportSize().width,{timeout:3000});
      // Watch the real glove, not just the saved answer. Only a player
      // who turned Elias’s cup at seven repeats the turn after the breach.
      const readCup=()=>page.evaluate(()=>{
        const {scene,chars,T}=__r3;
        const cup=scene.getObjectByName('Elias’s cup');
        const hand=chars.get(__game.P).ch.bones['DEF-handR'];
        const delta=hand.localToWorld(new T.Vector3(0,.09,.02)).sub(cup.getWorldPosition(new T.Vector3()));
        return {angle:cup.rotation.y,radius:Math.hypot(delta.x,delta.z),height:delta.y};
      });
      if(!process.env.REDUCE_MOTION){
        await page.waitForFunction(()=>document.querySelector('#forestScene').roomShot?.cupTime>=1.12);
        await page.evaluate(()=>{
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
        });
        const contact=await readCup();
        assert.ok(contact.radius>.075&&contact.radius<.11&&Math.abs(contact.height)<.025,JSON.stringify(contact));
        if(wide)assert.ok(contact.angle>Math.PI/2&&contact.angle<Math.PI,JSON.stringify(contact));
        else assert.equal(contact.angle,Math.PI);
        await shot('rim');
        await page.waitForTimeout(350);
        assert.deepEqual(await readCup(),contact,'cup and glove waited together');
        await page.evaluate(()=>{
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await page.waitForFunction(()=>document.querySelector('#forestScene').roomShot.cupTime>=3);
        assert.ok((await readCup()).radius>.13,'The child lets go');
      }
      await table(0);
      assert.equal((await readCup()).angle,wide?Math.PI/2:Math.PI);
      await visibleCups();
      if(wide){
        await page.setViewportSize({width:390,height:844});
        await visibleCups();
        await shot('tall');
        await page.setViewportSize({width:640,height:435});
      }
      if(wide){await reload();await table(0)}
      await next();
      // Leave the app mid-offer. Check the flask in the world as well as
      // the page clock, then let the gesture finish and reload Lily's reply.
      if(!process.env.REDUCE_MOTION){
        await page.waitForFunction(()=>__game.room.view().L.house.people[0]?.pace>1);
        const walker=()=>page.evaluate(()=>{
          const a=__game.room.view().L.house.people[0];
          // The two heads used to project on screen through solid oak.
          // Check the real line of sight from the lens to Lily's face.
          const {T,chars,camera,scene}=__r3;
          const ch=[...chars].find(([actor])=>actor.name==='Lily')[1].ch;
          const face=ch.bones['DEF-head'].getWorldPosition(new T.Vector3());
          const dir=face.sub(camera.position),distance=dir.length();
          const ray=new T.Raycaster(camera.position,dir.normalize(),camera.near,distance-.15);
          const cottage=scene.getObjectByName('cottage');
          if(!cottage)throw Error('Missing cottage exterior');
          const blocked=ray.intersectObject(cottage,true).some(({object})=>{
            for(let m=object;m;m=m.parent)if(!m.visible)return false;
            return true;
          });
          if(blocked)throw Error('Cottage hides Lily at '+a.z);
          return [a.x,a.z,a.talking,__game.G3.storyCam.elapsed];
        });
        const entry=await walker();
        assert.ok(entry[1]>7&&!entry[2]&&!entry[3],'Lily starts near the door '+entry);
        await shot('entrance');
        await page.waitForFunction(()=>__game.room.view().L.house.people[0].z<4);
        const side=await walker();
        assert.ok(side[0]>5&&!side[2]&&!side[3],'walk clear of the table '+side);
        await shot('turn');
        await page.waitForFunction(()=>__game.G3.storyCam?.elapsed>.94);
        const offer=hidden=>page.evaluate(hidden=>{
          if(hidden!=null){
            Object.defineProperty(document,'hidden',{value:hidden,configurable:true});
            document.dispatchEvent(new Event('visibilitychange'));
          }
          const v=__game.room.view(),f=__game.P.stats.lostForest;
          const {chars,T,camera,scene}=__r3;
          const lily=[...chars].find(([actor])=>actor.name==='Lily')[1].ch;
          const flask=scene.getObjectByName('Wayside tea').position;
          const hand=lily.bones['DEF-handR'].localToWorld(new T.Vector3(0,.09,.02));
          const target=flask.clone().add(new T.Vector3(-.033,-.048,-.073));
          const gap=target.distanceTo(hand);
          const separation=(flask.clone().project(camera).x-hand.project(camera).x)*innerWidth/2;
          return [__game.G3.storyCam.elapsed,flask.z-v.y,f.line,
            JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest.line,gap,separation];
        },hidden);
        const paused=await offer(true);
        assert.deepEqual(paused.slice(2,4),[1,1]);
        assert.ok(paused[4]<.025&&paused[5]>25,'Visible contact mid-slide '+paused);
        assert.ok(paused[0]<1.43&&paused[1]>4.34&&paused[1]<4.395,'interrupt while sliding '+paused);
        await page.waitForTimeout(940);
        assert.deepEqual(await offer(null),paused,'the flask moved in the background');
        await shot('paused');
        await offer(false);
      }
      await table(1);
      if(!wide){await reload();await table(1)}
      await next();
      assert.equal(await page.evaluate(()=>__game.room.inside),false);
      assert.match(await page.innerText('#quest'),/Practice Eclipse/i);
      await flask('lamp');await shot('left');
      if(name==='west'){
        assert.match(await page.innerText('#subs'),/watched the trees/);
        assert.equal(await page.evaluate(()=>__game.G3.storyCam?.id==='wayside-offering'),!process.env.REDUCE_MOTION);
      }else{
        assert.doesNotMatch(await page.innerText('#subs'),/watched the trees|nobody came this far/);
      }
      if(!wide){
        // Carry a partial lesson through an optional memory, a reload
        // indoors, a second reload off the trail, and the change of season.
        const move=async(x,y,inside=false)=>{
          await page.evaluate(([x,y,inside])=>{
            const {P,room}=__game,r=inside?room.view():{x:0,y:0};
            Object.assign(P,{x:(r.x+x)*16,y:(r.y+y)*16,vx:0,vy:0});
          },[x,y,inside]);
          await page.waitForTimeout(500);
        };
        const tap=text=>page.locator('#bUse,#useMore button').filter({hasText:text}).first().tap();
        const cottage=async()=>{
          await move(440.5,201.9);await tap('Inside');
          await page.waitForSelector('body.quietCottage');
          await page.waitForTimeout(950);
          await move(11.98,4.29,true);
        };
        const cut=async n=>{
          await move(441.9,207.3);
          await page.tap('#bAtk');
          await page.waitForFunction(n=>__game.P.stats.lostForest.cuts===n,n,{timeout:3500});
          await page.waitForTimeout(700);
        };
        await cut(1);
        await cottage();await tap('Elias’s bed');await next();
        await page.setViewportSize({width:640,height:435});
        await reload();
        assert.equal((await read()).cuts,1);
        assert.equal((await read()).cottagePage,'moon');
        await cottage();await tap('Resume');
        await page.waitForSelector('#forestScene:has-text("watching me")');
        await page.waitForTimeout(1350);await shot('pillow');await next();
        await move(10.21,5.96,true);await tap('Apothecary');await next();
        await move(7,9.23,true);await tap('Leave');
        await page.waitForFunction(()=>!__game.room.inside);
        await page.waitForTimeout(600);
        await cut(2);
        await move(440.5,222.6);
        await page.keyboard.down('s');
        try{await page.waitForFunction(()=>__game.P.stats.lostForest.away,null,{timeout:6000})}
        finally{await page.keyboard.up('s')}
        await page.waitForTimeout(700);await reload();
        const goal=(await read()).storyPlace;
        assert.match(goal.label,/red post/i);
        assert.equal((await read()).cuts,2);
        await move(goal.x/16,goal.y/16+1);await tap('Resume story');
        await cut(3);await reload();
        const result=await read();
        assert.equal(result.cuts,3);
        assert.equal(result.roomNotes['keeperHome:quilt'],true);
        assert.equal(result.roomNotes['keeperHome:brew'],true);
        assert.equal(result.cottagePage,undefined);
        assert.equal(await page.evaluate(()=>__game.P.inv.wood),7);
        await move(443.4,213.2);
        await use('Fill');
        await page.waitForSelector('#forestScene:has-text("first frost")');
        await next();await next();
        await page.waitForSelector('#quest:has-text("near side")');
        assert.equal((await read()).seen.mareWater,true);
      }
    }else if(name==='hunt'||name==='engraving'||name==='daniel'){
      const verb=name==='daniel'?'Steady':'Light';
      await walk('w',verb.toLowerCase());
      await use(verb);await page.waitForSelector('#forestScene p');
      console.log(await state());await shot('page');
      if(name==='daniel'){
        assert.match(await page.innerText('#forestScene p'),/knee buckles/);
        await page.locator('#forestScene footer button').last().tap();
        await reload();assert.equal((await read()).seen.rest,'shoulder');
        assert.match(await page.innerText('#quest'),/safe road/i);
      }else{
        assert.match(await page.innerText('#forestScene p'),/brass bell from your cottage door/i);
        const checkBell=async inHand=>{
          await page.waitForFunction(()=>!!__r3.scene.getObjectByName('Keeper sun • chased brass'),null,{timeout:2500});
          const state=await page.evaluate(()=>{
            const {scene,chars,T}=__r3;
            const bell=scene.getObjectByName('BlanketBell');
            const wrist=chars.get(__game.P).ch.bones['DEF-handR'];
            return [bell.children.filter(c=>c.name==='Keeper sun • chased brass').length,
              bell.visible,!!bell.getObjectByName('Bell tongue'),
              bell.getWorldPosition(new T.Vector3()).distanceTo(wrist.localToWorld(new T.Vector3(0,.09,.02)))];
          });
          assert.deepEqual(state.slice(0,2),[1,true]);
          if(process.env.BELL_OFFLINE)assert.equal(state[2],false);
          if(inHand)assert.ok(state[3]<.003,'lost the bell at the first toll '+state);
        };
        await checkBell(false);
        const engraving=name==='engraving';
        await page.locator('#forestScene footer button').nth(engraving?1:0).tap();
        await reload();
        assert.equal((await read()).bell,engraving?'read':'remember');
        assert.match(await page.innerText('#forestScene p'),engraving?/wait by the lamp/i:/north window/i);
        if(engraving){
          await page.waitForFunction(()=>__r3.scene.getObjectByName('Elias • warning inside rim')?.visible);
          if(process.env.BELL_SLOW&&!process.env.BELL_OFFLINE){
            // Swap while reading in landscape. In portrait the detail arrives mid-lift.
            releaseBell();
            await page.waitForFunction(()=>!!__r3.scene.getObjectByName('Bell tongue'));
          }
          await page.waitForTimeout(420);
          const edge=await page.evaluate(async()=>{
            const {CAMFADE}=await import('./js/r3d/character.js');
            const {scene,T,camera}=__r3;
            const rim=scene.getObjectByName('Elias • warning inside rim');
            const vertices=rim.geometry.attributes.position;
            const pt=new T.Vector3();
            let min=Infinity,max=-Infinity;
            for(let i=0;i<vertices.count;i++){
              pt.fromBufferAttribute(vertices,i).applyMatrix4(rim.matrixWorld).project(camera);
              const y=(1-pt.y)*innerHeight/2;
              min=Math.min(min,y);max=Math.max(max,y);
            }
            return [CAMFADE.value,min,document.querySelector('#forestScene h2').getBoundingClientRect().top-max];
          });
          assert.ok(edge[0]===0&&edge[1]>0&&edge[2]>0,'visible engraving after reload '+edge);
          await shot('engraving');
        }
        await next();
        if((await page.textContent('#forestScene p')).includes('The bell rings once.'))
          await page.locator('#forestScene footer button').filter({hasText:'Tuck it into your coat'}).tap();
        assert.match(await page.innerText('#forestScene p'),/red thread/i);
        assert.match(await page.innerText('#forestScene footer'),/red post/i);
        await page.waitForFunction(()=>__r3.chars.get(__game.P).ch.task==='firstToll');
        await checkBell(true);
        if(!engraving&&process.env.BELL_SLOW&&!process.env.BELL_OFFLINE){
          await shot('before-detail');
          releaseBell();
          await page.waitForFunction(()=>!!__r3.scene.getObjectByName('Bell tongue'));
          await checkBell(true);
        }
        await shot('post');
        await next();
        assert.match(await page.innerText('#quest'),/notch|red post/i);
      }
    }else if(name==='home'){
      await walk('s','tug');await use('Tug');await reload();
      assert.equal((await read()).household.tug,true);
      await shot('resumed');
      await checkPull();
      await use('Tug');
      await page.waitForFunction(()=>__game.P.stats.lostForest.household.slack);
      await reload();await use('Look back');
      await next();await next();
    }
    if(name==='held'){
      await page.evaluate(()=>{__r3.cam.yaw=0});
      await page.keyboard.down('s');
      try{await page.waitForFunction(()=>__game.P.stats.lostForest.away)}
      finally{await page.keyboard.up('s')}
      await reload();
      const f=await read();
      assert.equal(f.storyPlace.label,'the lamp by the birches');
      assert.equal(f.household.tug,true);
      assert.equal(f.household.slack,undefined);
      await walk('w','resume story');await use('Resume story');
      await use('Tug');
      await page.waitForFunction(()=>__game.P.stats.lostForest.household.slack);
      await skipFarewell();
    }
    if(name==='seal'){
      await use('Look back');await next();
      // A background save from the cutaway must point back to the lamp.
      await page.waitForFunction(()=>__game.room.view()?.L.house?.sealPose?.sink===1);
      const pause=()=>page.evaluate(()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
        return document.querySelector('#forestScene').farewellBeat.t;
      });
      const t=await pause();
      await page.waitForTimeout(325);
      assert.equal(await page.evaluate(()=>document.querySelector('#forestScene').farewellBeat.t),t);
      const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
      assert.equal(saved.stats.lostForest.line,1);
      assert.ok(Math.hypot(saved.x/16-440.45,saved.y/16-210.5)<.15);
      await reload();
      await page.waitForFunction(()=>__game.room.view()?.L.house?.sealPose?.breath>.65);
      await shot('breath');
      await page.waitForFunction(()=>__game.room.view()?.L.house?.sealPose?.shut===1);
      await shot('close');
      await page.waitForFunction(()=>__game.G3.lampWitness?.name==='Elena');
      const [x,z]=await state();
      assert.ok(Math.hypot(x-440.45,z-210.5)<.15);
    }
    if(name==='legacy'){
      await skipFarewell();
    }
    if(!['hunt','engraving','daniel','tea','west','flask','cup','captions'].includes(name)){
      await page.waitForSelector('#forestScene.choice footer button:enabled');
      await page.waitForFunction(()=>{
        const scene=document.getElementById('forestScene');
        const veil=getComputedStyle(scene,'::after');
        return veil.content==='none'||Number(veil.opacity)<.03;
      },null,{timeout:2500});
      if(name==='pole'||name==='door')await atPaving();
      if(name==='witness')assert.deepEqual((await state()).slice(0,2),[440.45,210.5]);
      assert.deepEqual(await page.evaluate(()=>__r3.witnesses().map(a=>a.name)),[],'the road stays clear during the farewell');
      assert.equal(await page.evaluate(()=>__r3.scene.getObjectByName('Escape guide')?.visible),false);
      console.log('decision',await state());await shot('decision');
      assert.equal(await page.locator('#forestScene h2').textContent({timeout:3500}),'Elena');
      if(name==='seal'||name==='witness'){
        // A constant leg track once fed the slope solution back into the
        // next frame, eventually lifting Elena's boot over her head.
        await page.waitForFunction(()=>__game.G3.lampWitness?.t>=2.2);
        const lift=await page.evaluate(async()=>{
          const {ch}=Array.from(__r3.chars).find(([actor])=>actor.name==='Elena')[1];
          const foot=ch.root.position.clone();
          let high=0;
          for(let i=0;i<45;i++){
            await new Promise(requestAnimationFrame);
            for(const side of ['L','R']){
              ch.bones['DEF-foot'+side].getWorldPosition(foot);
              high=Math.max(high,foot.y-ch.root.position.y);
            }
          }
          return high;
        });
        console.log(name,'maximum ankle height',lift);
        assert.ok(lift>.03&&lift<.23);
        await shot('stance');
      }
      const wick=name==='held'||name==='pole';
      await page.locator('#forestScene footer button').nth(wick?1:0).tap();
      const f=await read();
      assert.equal(f.seen.farewell,wick?'wick':'wrist');
      await page.waitForFunction(id=>__game.G3.deed?.id===id&&__game.G3.deed.t>1.15,f.seen.farewell);
      await shot('thread');
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest.seen.farewell),f.seen.farewell);
      if(!['held','legacy','pole','door'].includes(name))await next();
      assert.equal(f.promise,'home');
      assert.equal(f.dawn.trust.Elena,1);
      if(['held','legacy','pole','door'].includes(name)){
        await reload();
        if(name==='pole'||name==='door')await atPaving();
        const restored=await read();
        assert.equal(restored.seen.farewell,f.seen.farewell);
        assert.equal(restored.dawn.trust.Elena,1);
        assert.equal(await page.locator('#forestScene').count(),0);
      }
    }
    assert.deepEqual(errors,[]);console.log(name,'passed');
   }catch(e){console.error(e.message,errors,await state());await shot('failure');process.exitCode=1}
   finally{await page.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
