// Exercise both practice posts on isolated saves. Use real touchscreen attacks.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const [id,story,weapon,x,z] of [
    ['school',{age:16,step:15,seasons:true,cuts:'1',seen:{homework:'seven'}},'bow',419,196.5],
    ['term',{age:18,step:21,done:true,college:true,awakeLevel:4},'bow',416.5,201.5],
    ['stride',{age:12,step:5},'blade',441.9,206+15/16],
    ['corner',{age:12,step:5},'blade',440.5,206.15],
    ['first',{age:12,step:5,seen:{farewell:'wrist'}},'charm',441.9,206],
    ['morning',{age:12,step:5,line:'1',cuts:'1',seen:{farewell:'wick'}},'bow',441.9,206],
    ['mounted',{age:12,step:5,cuts:3,seen:{mareWater:true,mareCare:'hum',eastTrack:'yes',wreck:'tide',railHome:true},
      winter:{tea:1,bread:1,index:8,step:1,beat:0,active:true}},'charm',441.9,206],
    ['winter',{age:12,step:5,cuts:3,winter:{index:8,step:1,beat:0,active:true}},'charm',441.9,206],
  ]){
    if(process.argv.length>2&&!process.argv.includes(id))continue;
    const p=await browser.newPage({viewport:id==='stride'||id==='winter'||id==='mounted'?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.setDefaultTimeout(20000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/frame failed|shader error|save could not/i.test(m.text()))errors.push(m.text())});
    await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
    await p.addInitScript(({story,weapon,x,z})=>{
      const key='pocketrealms.save.v2';
      if(localStorage.getItem(key))return;
      const lostForest={campaign:true,edition:1,mode:'standard',seen:{},dawn:{intro:1,road:1},...story};
      const wep=story.done?{cur:weapon}:{cur:weapon,own:[weapon]};
      localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:x*16,y:z*16+20,hp:100,maxHp:100,food:92,warm:100,
        inv:{wood:7,tonic:2,berry:3},lvl:9,xp:26,blade:1,floor:1,t:.31,day:2,stats:{lostForest,wep}}));
    },{story,weapon,x,z});
    const start=async()=>{
      await p.tap('#start.ready #tapGo');
      await p.waitForSelector('body.playing');await p.waitForFunction(()=>document.querySelector('#boot.out'));
      await p.waitForTimeout(650);
    };
    const read=()=>p.evaluate(()=>{
      const {P}=__game,f=P.stats.lostForest;
      return {cuts:f.cuts,awake:f.awakened,first:f.awakeLevel,weapon:P.stats.wep.cur,wood:P.inv.wood,xp:P.xp,
        winter:f.winter,goal:document.querySelector('#quest').innerText};
    });
    const snap=async name=>{
      console.log(id,name,await read());
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-'+name+'.jpg'});
    };
    await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
    const hasTea=()=>p.evaluate(()=>__r3.scene.getObjectByName('Wayside tea')?.visible===true);
    await start();await snap('start');
    if(id==='stride'||id==='corner'){
      // Start from the road, near the outside edge of the interact radius.
      // Watch the actual blade and dummy in the renderer, including turns.
      await p.evaluate(()=>{
        const {P,G3}=__game,{scene,T,chars}=__r3;
        const post=scene.getObjectByName('Twelve winters').parent.getWorldPosition(new T.Vector3());
        const f=P.stats.lostForest,hits=window.__practiceHits=[];
        let last=0;
        requestAnimationFrame(function sample(){
          const s=G3.stroke;
          if(f.cuts>last){
            last=f.cuts;
            const ch=chars.get(P).ch,sword=ch.gear.sword;
            const grip=sword.getWorldPosition(new T.Vector3());
            const tip=sword.localToWorld(new T.Vector3(0,1,0));
            const dx=tip.x-grip.x,dz=tip.z-grip.z;
            const k=((post.x-grip.x)*dx+(post.z-grip.z)*dz)/(dx*dx+dz*dz||1);
            const edge=grip.lerp(tip,Math.min(1,Math.max(0,k)));
            hits.push({cut:s?.cut,phase:s?.result,distance:Math.hypot(post.x-edge.x,post.z-edge.z),
              height:edge.y-post.y,count:f.cuts});
          }
          if(last<3)requestAnimationFrame(sample);
        });
      });
      await p.waitForSelector('#quest .gps b:has-text("Cut")');
      if(id==='stride'){
        // Holding at the post must never finish the lesson by itself.
        const r=await p.locator('#bAtk').boundingBox();
        await p.mouse.move(r.x+r.width/2,r.y+r.height/2);
        await p.mouse.down();await p.waitForTimeout(950);await p.mouse.up();
        assert.equal((await read()).cuts,1);
        await snap('held');
      }else{
        await p.tap('#bAtk');
        await p.waitForTimeout(220);
      }
      await p.tap('#bAtk');await p.waitForTimeout(240);await p.tap('#bAtk');
      await p.waitForTimeout(950);
      const hits=await p.evaluate(()=>__practiceHits);
      console.log(id,hits);
      assert.deepEqual(hits.map(h=>[h.cut,h.phase,h.count]),[[0,'hit',1],[1,'hit',2],[2,'hit',3]]);
      for(const h of hits){
        assert.ok(h.distance<.31&&h.height>.45&&h.height<1.42,JSON.stringify(h));
      }
      await snap('done');
      await p.reload();await start();
      const after=await read();
      assert.deepEqual([after.xp,after.wood,after.cuts],[26,7,3]);
      assert.match(after.goal,/Fill Kasumi/);
      assert.deepEqual(errors,[]);
      console.log(id,'passed');
      await p.close();continue;
    }
    if(id==='mounted'){
      // Interrupt the post combo, then finish on horseback under the east pennant.
      const move=async z=>{
        await p.evaluate(z=>Object.assign(__game.P,{x:441.9*16,y:z*16,vx:0,vy:0}),z);
        await p.waitForTimeout(420);
      };
      const ride=async()=>{
        if(!await p.evaluate(()=>__game.P.riding))await p.tap('#bRide');
        await p.waitForFunction(()=>__game.P.riding&&!__game.P.mount);
      };
      const swing=async()=>{await p.tap('#bAtk');await p.waitForTimeout(310)};
      await ride();await move(207.2);await swing();
      await p.evaluate(()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await p.reload();await start();
      const back=await read();
      assert.deepEqual([back.weapon,back.winter.step,back.xp],['blade',1,26]);
      await move(207.2);await ride();
      await swing();await swing();await swing();
      assert.equal((await read()).winter.step,2);
      await p.setViewportSize({width:435,height:640});
      await move(215.4);await p.waitForTimeout(550);await snap('banner');
      assert.ok(await p.evaluate(()=>__r3.scene.getObjectByName('EastPennant').visible&&__game.P.riding));
      for(let i=0;i<12;i++)await p.tap('#bAtk');
      await p.waitForTimeout(900);await snap('finish');
      const result=await read();
      assert.ok(result.xp>=44&&result.xp<62);
      await p.reload();await start();
      for(const state of [result,await read()]){
        const w=state.winter;
        assert.deepEqual([w.index,w.active,w.tea,w.bread,state.wood,state.xp],[9,false,1,1,7,result.xp]);
      }
      assert.deepEqual(errors,[]);
      console.log(id,'passed');
      await p.close();continue;
    }
    const morning=id==='morning'||id==='first';
    if(morning||id==='winter')assert.equal(await hasTea(),morning);
    if(id!=='term'){
      assert.deepEqual(await p.evaluate(()=>{
        const buttons=['bCrouch','bAtk','bEat','bTonic'];
        const bar=document.querySelector('#hotbar').getBoundingClientRect();
        const blocked=buttons.filter(id=>{
          const btn=document.getElementById(id),r=btn.getBoundingClientRect();
          if(!btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))return true;
          if(btn.parentElement.id==='hotbar')return btn.querySelector('em').getBoundingClientRect().bottom>innerHeight;
          return r.left<bar.right&&r.right>bar.left&&r.top<bar.bottom&&r.bottom>bar.top;
        });
        return blocked;
      }),[]);
      await p.tap('#bAtk');
    }
    if(id==='first'){
      // No blade drawn yet. Interrupt the first stroke before the follow-through.
      await p.waitForFunction(()=>__game.P.stats.lostForest.cuts===1);
      await p.evaluate(()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await p.reload();await start();await snap('one');
      assert.equal((await read()).weapon,'blade');
      assert.match((await read()).goal,/1 *\/ *3/);
      await p.tap('#bAtk');
    }
    if(morning){
      await p.waitForFunction(()=>__game.P.stats.lostForest.cuts===2);
      await p.reload();await start();
      assert.ok(await hasTea());
      assert.match((await read()).goal,/2 *\/ *3/);
      await p.evaluate(()=>__game.openJournal('story'));
      const note=await p.innerText('#jBody .jnow');
      assert.match(note,/2 *\/ *3/);
      assert.match(note,/between the lamp and the cottage steps/);
      assert.doesNotMatch(note,/drifting lights/);
      const clear=async sel=>assert.ok(await p.locator(sel).evaluate(el=>innerWidth-el.getBoundingClientRect().right>=72),'Duo status strip overlaps '+sel);
      await clear('#journal .jbook');
      await p.tap('#jClose');
      await p.tap('#bPhone');
      await clear('#ecPause .epIn');
      await p.tap('#ecPause [data-p=guide]');
      await p.tap('.trailHelp .guideRecall summary');
      assert.match(await p.innerText('.trailHelp'),/red post.*One cut left.*Tap Attack once/);
      await clear('.trailHelp');
      await p.setViewportSize({width:640,height:435});
      await p.waitForTimeout(300);
      await clear('.trailHelp');
      await snap('guide');
      await p.tap('.trailHelp [data-p=resume]');
      await p.tap('#bAtk');
    }
    if(id==='winter'){
      await p.waitForTimeout(300);await p.tap('#bAtk');
      await p.waitForTimeout(320);await p.tap('#bAtk');
    }
    await p.waitForTimeout(750);await snap('hit');
    if(morning)assert.equal(await hasTea(),false);
    await p.reload();await start();await snap('return');
    if(morning)assert.equal(await hasTea(),false);
    const result=await read();
    assert.equal(result.awake,true);
    assert.equal(result.xp,26);
    assert.equal(result.wood,7);
    if(morning){
      assert.equal(result.cuts,3);
      assert.match(result.goal,/Fill Kasumi/);
    }
    if(id==='school'){
      assert.equal(result.cuts,2);
      assert.equal(result.first,undefined);
      assert.match(result.goal,/ward survey/);
    }
    if(id==='winter'){
      assert.equal(result.winter.step,2);
      assert.match(result.goal,/red banners/);
    }
    if(id!=='term')assert.equal(result.weapon,'blade');
    await p.tap('#bPhone');
    if(id==='term'){
      await p.locator('#phone [data-app=me]:visible').first().tap();
      await p.tap('.veilBook summary');
    }else await p.tap('[data-p=eclipse]');
    await snap('system');
    const record=p.locator('.veilRecord:visible');
    assert.equal(await record.locator('dd').first().textContent(),'+3');
    const label=await record.locator('.veilMemory b').textContent();
    if(id==='school')assert.equal(label,'The first cut');
    if(id==='term')assert.equal(label,'The first cut · Level 4');
    if(id!=='term')await p.tap('.veilSheet [data-p=resume]');
    console.log(id,'passed');
    await p.close();
    assert.deepEqual(errors,[]);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
