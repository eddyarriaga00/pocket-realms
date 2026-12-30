const watchInsert=require('./insert-helper.cjs');
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(120000);
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  p.on('console',m=>{if(m.text().includes('Game frame failed')){errors.push(m.text());console.error(m.text())}});
  await p.route('https://**',r=>r.abort());
  await p.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html?canon');
  await p.tap('#start.ready #tapGo');
  await p.tap('#enter');
  await p.waitForSelector('#chronicle.in');
  // Limit redraws on software GPUs. Exercise the real renderer for every new camera setup.
  await p.evaluate(()=>{
    const render=__r3.render;
    window.renderShot=render;
    __r3.render=()=>{};
  });
  await require('./read-intro.cjs')(p);
  await p.waitForSelector('#chronicle',{state:'detached'});
  // Place the player at each station. Exercise real prompts and touch handlers.
  const wait=ms=>p.waitForTimeout(ms);
  const tap=async text=>{
    const el=p.locator('#bUse,#useMore button').filter({hasText:text}).first();
    try {await el.tap({timeout:30000});await wait(360);}
    catch(e){console.error(await p.locator('#quest,#bUse,#useMore').allTextContents());throw e}
    console.log(text);
  };
  const spot=async(x,z,step)=>{
    await p.evaluate(([x,z,step])=>{
      const P=__game.P,f=P.stats.lostForest;
      if(step)Object.assign(f,{step,age:12,cuts:3,keepsake:'thread',seen:f.seen||{}});
      Object.assign(P,{x:x*16,y:z*16,vx:0,vy:0});
    },[x,z,step]);
    await wait(550);
  };
  const next=async(index=0)=>p.locator('#forestScene footer button').nth(index).tap({timeout:30000});
  const ride=async()=>{
    await p.tap('#bRide',{timeout:5000});
    await p.waitForFunction(()=>!__game.P.mount,null,{timeout:30000});
    await wait(260);
  };
  // Continue the very same exam save through registration, without
  // injecting a passing score or pre-completing the household choices.
  const continuous=process.argv.includes('--chapter3');
  async function captureAction(name,elapsed){
    const result=await p.evaluate(([name,elapsed])=>{
      const d=document.getElementById('forestScene');
      d.pageStart=performance.now()-elapsed*1000;
      window.renderShot();
      const o=name==='Daniel'?[...__r3.chars].find(([a])=>a.name===name)?.[1].ch.root:
        __r3.scene.getObjectByName(name);
      if(!o)return false;
      for(let node=o;node;node=node.parent)if(!node.visible)return false;
      if(name==='Daniel')return Math.abs(o.position.x-414.89)<.01;
      if(name==='Family letter')return elapsed<2?o.rotation.y>0&&o.rotation.y<Math.PI:o.rotation.y===Math.PI;
      if(name==='Suspended bucket'){
        let visible=false;
        __r3.scene.traverseVisible(obj=>{if(obj.userData.wardWell)visible=true});
        return visible;
      }
      if(name==='Sen’s watch'){
        const cuff=__game.P.stats.lostForest.seen.archive==='cuff';
        const angle=o.getObjectByName('Minute hand').rotation.z;
        const count=o.getObjectByName('Black thread').geometry.drawRange.count;
        return cuff?angle>-2.47&&count>0:angle===-2.47&&count===0;
      }
      return o.children[0].rotation.y<.1;
    },[name,elapsed]);
    assert.ok(result,name+' staging at '+elapsed+'s');
    await p.screenshot({path:'/tmp/action-'+name+'-'+elapsed+'.jpg'});
  }
  const college=async()=>{
    if(!continuous)await p.evaluate(()=>Object.assign(__game.P.stats.lostForest,{
      step:20,age:18,seasons:true,publicExam:true,score:99,awakened:true,defeated:true,
      seen:{award:true,walk:true,lastMeal:'draw',promiseHome:'letters',debate:'fear',place:true,safeRoad:true}
    }));
    const local=async(x,z)=>{
      const room=await p.evaluate(()=>{const r=__game.room.view();return [r.x,r.y]});
      await spot(room[0]+x,room[1]+z);
    };
    const shot=async name=>{
      await p.evaluate(()=>window.renderShot());
      if(process.env.SHOTS){
        await p.evaluate(()=>window.renderShot());
        await p.screenshot({path:'/tmp/college-'+name+'.jpg'});
        if(name==='shelf')await captureAction('Open admissions register',3);
        if(name==='well')await captureAction('Suspended bucket',2);
        if(name==='sen')await captureAction('Sen’s watch',3);
      }
    };
    await spot(416.5,193);await tap('Enter');
    await p.evaluate(()=>window.renderShot());
    await p.waitForSelector('#forestScene footer button');
    if(process.env.SHOTS){
      await p.evaluate(()=>{
        document.getElementById('forestScene').pageStart=performance.now()-2200;
        window.renderShot();
      });
      await p.screenshot({path:'/tmp/college-goodbye.jpg'});
    }
    for(let i=0;i<4;i++)await next();
    await watchInsert(p);
    await wait(700);
    assert.equal(await p.evaluate(()=>__game.room.chapter),'starHall');
    async function plan(expected){
      await p.evaluate(()=>document.getElementById('mini').click());
      const map=p.locator('#survey');
      assert.match(await map.locator('section small').innerText(),expected);
      await map.getByRole('button',{name:'Brass sun'}).tap({timeout:5000});
      assert.match(await map.locator('h3').innerText(),/brass sun|stray reading/i);
      if(process.env.SHOTS)await p.screenshot({path:'/tmp/hall-plan.jpg'});
      await map.getByRole('button',{name:'Resume'}).tap();
    }
    await plan(/ROLL/i);
    await local(2.4,2.24);await tap('Read');
    assert.match(await p.locator('#forestScene article p').innerText(),/six little bowls/i);
    await next();await next(1);
    await local(2.4,2.24);await tap('Read');await shot('shelf');
    assert.ok(await p.evaluate(()=>document.querySelector('#forestScene.live')?.roomShot));
    await next();
    await local(2.4,5.33);await tap('Study');await next();
    await watchInsert(p);await next();
    await local(7,6.86);await tap('Inspect');
    await next();await shot('orrery');await watchInsert(p);
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.hall.pins),3);
    await local(7,2.5);await tap('Read');await shot('oath');await next();await next(1);
    await plan(/SOUTH DOOR/i);
    await local(7,9.28);await tap('Leave');
    await spot(418.2,196.5);await tap('Sound');await next();await watchInsert(p);await next();
    await spot(415.4,205.5);await tap('Compare');
    await p.waitForFunction(()=>{
      let found=false;
      __r3.scene.traverse(o=>{if(o.userData.wardWell)found=true});
      return found;
    },null,{timeout:15000});
    await shot('well');await next();await watchInsert(p);await next(1);
    await p.evaluate(()=>document.getElementById('mini').click());
    await p.getByRole('button',{name:'Chalk lane'}).tap({timeout:6000});
    assert.match(await p.locator('#survey section p').innerText(),/well/i);
    if(process.env.SHOTS)await p.screenshot({path:'/tmp/field-plan.jpg'});
    await p.tap('#survey header button');
    if(process.argv.includes('--slips')){
      await spot(418.5,202.5);await tap('Inside');
      await local(7,2.5);await tap('Read');await next();await next();
      await local(7,9.28);await tap('Leave');
      await spot(414.5,196.5);await tap('Inside');
      await local(3.08,6.67);await tap('Sort');await next();
      await p.evaluate(()=>{
        document.getElementById('forestScene').pageStart=performance.now()-2000;
        window.renderShot();
      });
      if(process.env.SHOTS)await p.screenshot({path:'/tmp/college-slips.jpg'});
      await next(0);
      assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.hall.record),'copy');
      await local(7,9.28);await tap('Leave');
    }
    await spot(416.6,199.7);await tap('Mark');await shot('echo');await next();await watchInsert(p);await next();
    await spot(416.5,193);await tap('Report');
    await p.tap('#archiveRun footer button:first-child');
    for(let i=1;i<=8;i++){
      await p.waitForFunction(i=>document.querySelector('#archiveRun header')?.textContent.includes(i+' / 8'),i,{timeout:12000});
      const cue=await p.locator('#archiveRun strong').innerText();
      await p.locator('#archiveRun footer button').nth(cue==='Left lantern'?0:cue==='Right lantern'?1:2).tap();
    }
    const paper=process.argv.includes('--paper');
    await p.getByRole('button',{name:paper?'Drop the rubbing':'Cut the cuff'}).tap({timeout:12000});
    if(process.argv.includes('--reload-archive')){
      await p.reload();
      await p.tap('#start.ready #tapGo');
      await p.waitForSelector('#archiveRun[open]');
      await p.evaluate(()=>{window.renderShot=__r3.render;__r3.render=()=>{}});
      assert.equal(await p.locator('#archiveRun strong').innerText(),'On the steps');
    }
    await p.getByRole('button',{name:'Find Sen'}).tap();
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.archiveCheckpoint),undefined);
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.seen.archive),paper?'paper':'cuff');
    await next();
    await watchInsert(p);
    await shot('sen');
    await next();await next();
    const f=await p.evaluate(()=>__game.P.stats.lostForest);
    assert.deepEqual([f.hall.pins,f.hall.oath,f.seen.dispatch,f.college,f.done],[3,'glass','sound',true,true]);
    assert.deepEqual(errors,[]);
    console.log('College to city register passed');
    return;
  }
  if(process.argv.includes('--college'))return await college();
  if(continuous||process.argv.includes('--exam')){
    const review=process.argv.includes('--review');
    await p.evaluate(()=>Object.assign(__game.P.stats.lostForest,{
      step:17,age:18,seasons:true,family:'time',awakened:true,dawn:{intro:1,road:1,lessons:{knot:1}},
      seen:{cuffs:'blue',fee:true,place:true,homework:'seven',safeRoad:true,shelter:'raise'},defeated:true
    }));
    const play=async(x,z,label,pages,last=0)=>{
      await spot(x,z);await tap(label);
      if(['Assign','Free','Share','Promise','Read'].includes(label)){
        await p.evaluate(()=>window.renderShot());
        if(process.env.SHOTS){
          await p.evaluate(()=>window.renderShot());
          await p.screenshot({path:'/tmp/exam-'+label+'.jpg'});
          if(label==='Promise')await captureAction('Daniel',2);
          if(label==='Share'){
            await captureAction('Family letter',1.1);
            await captureAction('Family letter',4);
          }
        }
      }
      if(label==='Assign'){await next();return watchInsert(p,last)}
      for(let i=1;i<pages;i++)await next();
      if(['Listen','Free','Count'].includes(label))await watchInsert(p);
      await next(last);
    };
    await spot(416.5,193);await tap('Exam');await next();await next(review?0:2);
    assert.match(await p.innerText('#forestScene p'),/Seven trained wardens. Two are ill. Three must patrol the road/);
    await next();await next();
    await play(416.6,199.7,'Assign',1,1);
    await play(418.2,196.5,'Recount',2);
    await play(415,205.5,'Signal',1);
    await play(416.6,199.7,'Check',1,1);
    await play(416.5,208.6,'Listen',2);
    const blocked=await p.evaluate(()=>{
      const hits=[];
      for(let z=207;z<214.5;z+=.25)if(__game.blk(416.5,z))hits.push(z);
      return hits;
    });
    assert.deepEqual(blocked,[]);
    await play(416.5,214.4,'Free',2);
    await watchInsert(p);
    await play(416.5,208.6,'Count',2);
    await spot(418.2,196.5);await p.tap('#bAtk');await wait(1100);
    await tap('Seal');await next();
    assert.match(await p.innerText('#forestScene p'),/Amelia.*blue knot/);
    await next();
    await play(414.5,196.5,'Talk',3,2);
    await play(415.4,205.5,'Promise',2);
    if(review)await play(418.2,196.5,'Defend',1,1);
    await play(416.5,193,'Read',2);
    await play(414.5,196.5,'Share',6,1);
    await play(416.6,199.7,'Pack',3);
    const f=await p.evaluate(()=>__game.P.stats.lostForest);
    assert.deepEqual([f.score,f.seen.lastMeal,f.seen.walk,f.seen.escort],[review?97:99,'draw',true,true]);
    if(continuous)return await college();
    await play(416.5,193,'Enter',4);
    assert.equal(await p.locator('#storyInsert').count(),1);
    assert.deepEqual(errors,[]);
    console.log('Exam to brass key passed');
    return;
  }
  if(process.argv.includes('--first-morning')){
    for(const helped of [true,false]){
      await p.evaluate(helped=>Object.assign(__game.P.stats.lostForest,{
        step:9,age:12,seen:{safeRoad:true,boundary:'teach'},dawn:{road:1,trust:helped?{Daniel:1}:{}},
        household:helped?{spoon:2,desk:true}:{},defeated:true
      }),helped);
      if(!helped){await spot(418.2,196.5);await tap('Untie');await next()}
      await spot(413.8,200.8);await tap('Build');
      assert.match(await p.innerText('#forestScene p'),helped?/spare coil/:/sitting down/);
      await next(helped?0:1);
      await spot(414.5,196.5);await tap('Supper');
      assert.match(await p.innerText('#forestScene p'),helped?/put Leo’s bent spoon/:/Five spoons/);
      await next();
      assert.match(await p.innerText('#forestScene p'),helped?/loop you tied/:/crates worked/);
      await next();await next();
      await spot(416.6,199.7);await tap('Sort');await next(helped?1:0);
      for(const [x,z,label] of [[418.5,202.5,'Deliver'],[415,205.5,'Draw'],[418.5,202.5,'Pour'],[414.5,196.5,'Fit']]){
        await spot(x,z);await tap(label);await next();await next();
      }
      const f=await p.evaluate(()=>__game.P.stats.lostForest);
      assert.deepEqual([f.age,f.step,f.seen.cuffs,f.seen.linen],[13,13,'green',helped?'trade':'bridge']);
    }
    assert.deepEqual(errors,[]);
    console.log('Both shelters through the first birthday passed');
    return;
  }
  if(process.argv.includes('--shared-desk')){
    for(const shelter of ['raise','drip']){
      await p.evaluate(shelter=>Object.assign(__game.P.stats.lostForest,{
        step:9,age:12,seen:{safeRoad:true,boundary:'teach',shelter},household:{spoon:3,desk:true}
      }),shelter);
      await spot(414.5,196.5);await tap('Inside');
      const [u,v]=await p.evaluate(()=>{const r=__game.room.view();return [r.x,r.y]});
      await spot(u+7,v+6.24);await tap('Share meal');
      const reply=await p.innerText('#forestScene p');
      assert.match(reply,/shared desk/);
      assert.match(reply,shelter==='raise'?/crates worked/:/loop you tied/);
      await next();
      assert.match(await p.innerText('#forestScene p'),/basket/);
      await next();
      await p.waitForFunction(()=>__game.P.stats.lostForest.line==null);
      assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.step),10);
    }
    assert.deepEqual(errors,[]);
    console.log('Both shelter choices remembered after sharing Amelia’s desk');
    return;
  }
  if(process.argv.includes('--late-supper')){
    // The player accepted Leo’s spoon, then finished outside instead of placing it.
    await p.evaluate(()=>Object.assign(__game.P.stats.lostForest,{
      step:9,age:12,seen:{safeRoad:true,boundary:'teach',shelter:'raise'},household:{spoon:2}
    }));
    await spot(414.5,196.5);await tap('Supper');
    assert.match(await p.innerText('#forestScene p'),/put Leo’s bent spoon/);
    await next();
    assert.match(await p.innerText('#forestScene p'),/crates worked/);
    assert.doesNotMatch(await p.innerText('#forestScene p'),/shared desk/);
    await next();await next();
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.step),10);
    for(const [step,spoon] of [[16,1],[18,2],[18,0]]){
      await p.evaluate(([step,spoon])=>Object.assign(__game.P.stats.lostForest,{
        step,age:step===16?16:18,seasons:true,seen:{safeRoad:true,place:true},household:{spoon}
      }),[step,spoon]);
      await spot(414.5,196.5);await tap('Inside');
      const local=async(x,z)=>{
        const [u,v]=await p.evaluate(()=>{const r=__game.room.view();return [r.x,r.y]});
        await spot(u+x,v+z);
      };
      assert.doesNotMatch(await p.innerText('#quest'),/spoon|your bowl/i);
      await local(7,6.26);
      assert.doesNotMatch(await p.innerText('#bUse')+await p.innerText('#useMore'),/Set spoon/);
      const [x,z]=await p.evaluate(()=>{const a=__game.room.view().L.house.people.find(a=>a.name==='Lily');return [a.x,a.z]});
      await local(x+.4,z);
      await tap('Lily');
      assert.match(await p.innerText('#quest'),step===16?/bell times/:/sheet/);
      await local(7,9.2);await tap('Leave');
    }
    assert.deepEqual(errors,[]);
    console.log('Late returns after missed or partial supper passed');
    return;
  }
  if(process.argv.includes('--seasons')){
    await p.evaluate(()=>Object.assign(__game.P.stats.lostForest,{
      step:14,age:15,seasons:true,family:'time',cuts:0,awakened:true,dawn:{intro:1,road:1,lessons:{pear:1}},
      seen:{cuffs:'green',place:true,safeRoad:true,shelter:'raise'},defeated:true
    }));
    const at={post:[418.2,196.5],home:[414.5,196.5],well:[415,205.5],lane:[416.6,199.7],clinic:[418.5,202.5]};
    const play=async(where,label,pages,last=0)=>{
      await spot(...at[where]);
      await tap(label);
      const bedside=label==='Check'||label==='Sit';
      if(bedside){
        // The bedside shot stages its own rig instead of seating a roaming actor.
        await p.evaluate(()=>window.renderShot());
        assert.ok(await p.evaluate(()=>{
          const room=__game.room.view(),shot=document.querySelector('#forestScene').roomShot;
          return __game.room.chapter==='washHome'&&shot.action==='winterCare'&&
            [...__r3.chars].some(([a,{ch}])=>a.name==='Leo'&&ch.root.visible&&
              Math.hypot(ch.root.position.x-room.x-2.84,ch.root.position.z-room.y-2.35)<.1);
        }));
      }
      if(bedside||['Test','Shave','Rinse','Report'].includes(label)){
        await p.evaluate(()=>window.renderShot());
        if(process.env.SHOTS){
          await p.evaluate(()=>window.renderShot());
          await p.screenshot({path:'/tmp/term-'+label+'.jpg'});
        }
      }
      for(let i=1;i<pages;i++)await next();
      if(label==='Study'&&where==='post')assert.match(await p.innerText('#forestScene p'),/pear skin/);
      if(label==='Help'){
        assert.match(await p.innerText('#forestScene p'),/wage book/);
        assert.match(await p.innerText('#forestScene footer button'),/go home for your wages/i);
      }
      if(label==='Collect')assert.match(await p.innerText('#forestScene p'),/exam coins/);
      if(bedside&&process.argv.includes('--reload-bedside')){
        const text=await p.innerText('#forestScene p');
        // Simulate an older slot on the first restore, a current one on the second.
        await p.evaluate(first=>{
          const dawn=__game.P.stats.lostForest.dawn;
          if(first)delete dawn.intro;
          else dawn.intro=1;
        },label==='Check');
        await p.reload({waitUntil:'domcontentloaded'});
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#forestScene[open]');
        await p.evaluate(()=>{window.renderShot=__r3.render;__r3.render=()=>{}});
        assert.equal(await p.innerText('#forestScene p'),text);
        assert.equal(await p.evaluate(()=>__game.room.chapter),'washHome');
      }
      await next(last);
      if((label==='Study'&&where==='lane')||label==='Lay out'||label==='Pace')await next();
      if(bedside)assert.ok(await p.evaluate(()=>!__game.room.inside&&
        Math.hypot(__game.P.x/16-414.5,__game.P.y/16-196.5)<.2));
    };
    const cut=async lesson=>{
      if(process.argv.includes('--reload-cut')){
        const panel=p.locator('#storyInsert[open]');
        await panel.waitFor({timeout:6000});
        await p.evaluate(()=>{__r3.render=window.renderShot});
        await p.setViewportSize({width:640,height:435});
        await wait(500);
        assert.ok(await panel.locator('button').evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight+1));
        const before=await p.evaluate(()=>{
          const f=__game.P.stats.lostForest;
          return [f.family,f.age,f.step,f.line,f.dialogueStop,f.dawn.trust];
        });
        await p.reload({waitUntil:'domcontentloaded'});
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#forestScene[open]',{timeout:30000});
        assert.deepEqual(await p.evaluate(()=>{
          const f=__game.P.stats.lostForest;
          return [f.family,f.age,f.step,f.line,f.dialogueStop,f.dawn.trust];
        }),before);
        await next();
        await panel.waitFor({timeout:5000});
        await p.setViewportSize({width:382,height:580});
        await wait(350);
        await p.evaluate(()=>{window.renderShot=__r3.render;__r3.render=()=>{}});
      }
      await watchInsert(p);
      assert.equal(await p.evaluate(id=>__game.P.stats.lostForest.dawn.lessons[id],lesson),1);
    };
    await play('post','Test',3);
    await play('home','Brace',2);
    await play('post','Shave',2);
    await cut('shaving');
    await play('well','Rinse',2);
    await play('lane','Study',1,1);
    await play('post','Study',2);
    await cut('knot');
    for(let i=0;i<2;i++){
      await wait(1000);
      await p.tap('#bAtk',{timeout:5000});
    }
    await wait(900);
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.cuts),2);
    await play('lane','Lay out',1,1);
    await play('well','Pace',1);
    await play('post','Submit',1);
    await play('home','Report',3);
    await play('home','Check',2);
    await play('clinic','Fetch',1,1);
    await play('home','Sit',2);
    await play('well','Fill',2);
    await play('clinic','Help',2);
    await play('home','Collect',3);
    await p.waitForSelector('#forestScene',{state:'detached',timeout:3000});
    assert.ok(await p.evaluate(()=>__game.P.stats.lostForest.seen.fee));
    const f=await p.evaluate(()=>__game.P.stats.lostForest);
    assert.deepEqual([f.age,f.step,f.seen.correction,f.seen.vigil,f.dawn.lessons.shaving],[18,17,'seven',true,1]);
    assert.deepEqual(errors,[]);
    console.log('Seasons passed');
    return;
  }
  if(process.argv.includes('--years')){
    await p.evaluate(()=>Object.assign(__game.P.stats.lostForest,{
      step:13,age:12,seen:{safeRoad:true,shelter:'raise'},defeated:true
    }));
    for(const [x,z,label,age] of [[414.5,196.5,'Fit',13],[418.2,196.5,'Mend',14],
      [415,205.5,'Trace',15],[416.6,199.7,'Unfold',15]]){
      await spot(x,z);
      await tap(label);
      await p.evaluate(()=>window.renderShot());
      await next();await next();
      if(label==='Unfold')await next();
      if(label==='Mend'||label==='Trace')await next();
      assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.age),age);
    }
    await spot(414.5,196.5);
    await tap('Talk');
    assert.equal(await p.locator('#forestScene footer button').count(),3);
    await next(1);
    assert.match(await p.locator('#forestScene p').textContent(),/form away/);
    await next();await next();
    assert.deepEqual(await p.evaluate(()=>{
      const f=__game.P.stats.lostForest;
      return [f.family,f.age,f.step,f.seasons];
    }),['time',15,14,true]);
    assert.deepEqual(errors,[]);
    console.log('Foster choice passed');
    return;
  }
  await spot(443.4,212,5);
  await tap('Fill');await next();await next();
  await spot(444,205.6);
  await tap('Tend');await next();await next();await next();
  await ride();
  assert.ok(await p.evaluate(()=>__game.P.riding));
  await spot(461.6,210.2);await ride();
  await tap('Track');await next();
  await ride();await spot(472.2,217.2);await ride();
  await tap('Survey');
  const shot=async name=>{
    if(process.env.LOGIC_ONLY)return;
    for(let i=0;i<4;i++)await p.evaluate(()=>window.renderShot());
    await p.screenshot({path:'/tmp/'+name+'.jpg'});
  };
  await shot('wreck');
  await next();await next();await next();
  await ride();await spot(444.7,205.1);await ride();
  await tap('Groom');await next();
  await spot(440.5,202.6);await tap('Pack');
  await next(1);await next();await next();await next();await next();
  await watchInsert(p);
  await next();await next();
  assert.deepEqual(await p.evaluate(()=>[__game.P.stats.lostForest.age,__game.P.stats.lostForest.step]),[12,6]);
  // The crossing fight is tested separately. Start the return with Daniel.
  await spot(440.4,210.5,8);
  await tap('Steady');await next();
  await spot(440.5,208.5);await tap('Lead');await next();
  for(let i=0;i<5;i++)await next();
  await spot(415,205.5);await tap('Listen');await next();await next(1);
  await spot(418.2,196.5);await tap('Untie');await next();
  await spot(413.8,200.8);await tap('Build');await next(1);
  await shot('shelter');
  const f=await p.evaluate(()=>__game.P.stats.lostForest);
  assert.equal(f.age,12);
  assert.equal(f.step,9);
  assert.equal(f.seen.shelter,'raise');
  assert.equal(f.dawn.trust.Kasumi,1);
  assert.equal(f.dawn.trust.Lily,2);
  assert.equal(f.dawn.trust.Elena,1);
  assert.equal(f.dawn.trust.Amelia,1);
  await spot(414.5,196.5);await tap('Inside');
  assert.equal(await p.evaluate(()=>__game.room.chapter),'washHome');
  assert.deepEqual(errors,[]);
  console.log('Settlement passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
