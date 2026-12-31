// East road remembrance in the real game, on disposable saves. Serve the folder,
// then: BASE=http://localhost:48252 node tools/memorials.cjs (WEBKIT or CHROME, SHOTS optional).
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await (process.env.CHROME?chromium.launch({executablePath:process.env.CHROME}):webkit.launch({executablePath:process.env.WEBKIT}));
  try{
    for(const {name,viewport,gentle} of [
      {name:'phone',viewport:{width:435,height:640}},
      {name:'wide-gentle',viewport:{width:640,height:435},gentle:true}]
      .filter(s=>process.argv.length<3||process.argv.includes(s.name))){
      const p=await browser.newPage({viewport,hasTouch:true,isMobile:true,serviceWorkers:'block',
        reducedMotion:gentle?'reduce':'no-preference'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      p.setDefaultTimeout(35000);
      await p.addInitScript(()=>{
        if(localStorage.getItem('pocketrealms.save.v2'))return;
        const lostForest={campaign:true,edition:1,mode:'standard',step:5,age:12,child:{beat:99,v:6,done:true}};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:450.66*16,y:292.4*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      });
      const load=async()=>{
        await p.tap('#start.ready #tapGo');await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.__r3?.heroReady());
      };
      const stand=key=>p.evaluate(([x,y])=>Object.assign(__game.P,{x:x*16,y:y*16}),
        key==='parents'?[450.66,292.4]:[451.87,294.22]);
      const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest.tributes||null);
      const flowers=()=>p.evaluate(()=>{
        const seen=[];
        __r3.scene.traverseVisible(o=>{if(o.name==='Wildflowers'&&o.userData.key)seen.push(o.userData.key)});
        return seen.sort();
      });
      const button=text=>p.locator('#bUse',{hasText:text});
      const idle=()=>p.waitForFunction(()=>!__game.G3.touch);
      const shot=id=>process.env.SHOTS&&p.screenshot({path:process.env.SHOTS+'/'+name+'-'+id+'.png'});
      try{
        await p.goto(process.env.BASE+'/play.html');await load();
        const pins=()=>p.evaluate(()=>__game.map.pins().filter(pin=>pin[3]==='East road memorial').length);
        assert.equal(await pins(),0,'undiscovered');
        assert.deepEqual(await flowers(),[],'old save: bare stones');
        await stand('parents');
        await button('Leave flowers').tap();
        await p.waitForFunction(()=>__game.G3.touch?.kind==='tribute');
        const push=type=>p.evaluate(type=>{
          const target=__r3.canvas,x=innerWidth*.21;
          const point={identifier:7,clientX:x,clientY:innerHeight*(type==='start'?.77:.42),target};
          target.dispatchEvent(Object.assign(new Event('touch'+type,{bubbles:true,cancelable:true}),
            {touches:type==='end'?[]:[point],changedTouches:[point]}));
        },type);
        await push('start');await push('move');await idle();await push('end');
        assert.equal(await saved(),null,'walked off before placing');
        assert.deepEqual(await flowers(),[]);
        for(const key of ['parents','elias']){
          await stand(key);
          await button('Leave flowers').tap();
          await p.waitForFunction(()=>__game.G3.touch?.placed);
          await shot(key+'-kneel');
          await idle();
          assert.equal((await saved())[key],1);
        }
        assert.deepEqual(await flowers(),['elias','parents','parents']);
        assert.equal(await pins(),1,'shared destination');
        await shot('left');
        await p.reload();await load();
        await stand('elias');
        await button('Kneel').tap();
        await p.waitForFunction(()=>__game.G3.touch?.weight===1);
        await idle();
        assert.deepEqual(await flowers(),['elias','parents','parents']);
        assert.deepEqual(await saved(),{parents:1,elias:1});
        assert.equal(await pins(),1,'known after reloading');
        assert.deepEqual(errors,[]);
        console.log(name+': gesture, save and reload passed');
      }finally{await p.close()}
    }
    // Production loading, one marker at a time, then the childhood either side of Elias's years.
    const done={beat:99,v:6,done:true};
    for(const {name,at,child,tributes,flowers,label} of [
      {name:'only-parents',at:'parents',child:done,tributes:{parents:1},flowers:['parents','parents'],label:'Kneel'},
      {name:'only-elias',at:'elias',child:done,tributes:{elias:1},flowers:['elias'],label:'Kneel'},
      {name:'played-as-elias',at:'parents',child:{beat:13,v:6,intro:1},flowers:[],label:null},
      {name:'child-of-eight',at:'parents',child:{beat:20,v:6,intro:1,cut7:1},flowers:[],label:'Leave flowers'}]
      .filter(s=>process.argv.length<3||process.argv.includes(s.name))){
      const p=await browser.newPage({viewport:{width:390,height:700},hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.route('https://**',r=>r.abort());
      p.setDefaultTimeout(60000);
      const [x,y]=at==='parents'?[450.66,292.4]:[451.87,294.22];
      await p.addInitScript(({x,y,child,tributes})=>{
        const lostForest={campaign:true,edition:1,mode:'standard',step:child.done?5:0,age:child.done?12:8,child,tributes};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:x*16,y:y*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.5,day:1,stats:{lostForest}}));
      },{x,y,child,tributes});
      try{
        await p.goto(process.env.BASE+'/play.html');
        await p.tap('#start.ready #tapGo');await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.__r3?.heroReady());
        await p.evaluate(([x,y])=>Object.assign(__game.P,{x:x*16,y:y*16}),[x,y]);
        await p.waitForTimeout(1500);
        const state=()=>p.evaluate(()=>{
          const f=__game.P.stats.lostForest,seen=[];
          __r3.scene.traverseVisible(o=>{if(o.name==='Wildflowers'&&o.userData.key)seen.push(o.userData.key)});
          return {flowers:seen.sort(),tributes:f.tributes||null,beat:f.child.beat,step:f.step};
        });
        const before=await state();
        assert.deepEqual(before.flowers,flowers,name);
        assert.deepEqual(before.tributes,tributes||null,name);
        const use=(await p.locator('#bUse').innerText()).toLowerCase();
        if(!label)assert.ok(!/flowers|kneel/.test(use),name+': '+use);
        else{
          assert.ok(use.includes(label.toLowerCase()),name+': '+use);
          if(!tributes){
            await p.locator('#bUse').tap();
            await p.waitForFunction(()=>__game.G3.touch?.placed);
            if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'});
            await p.waitForFunction(()=>!__game.G3.touch);
            const after=await state();
            assert.deepEqual([after.tributes,after.beat,after.step],[{parents:1},before.beat,before.step],'no story moved');
          }
        }
        assert.deepEqual(errors,[]);
        console.log(name+': passed');
      }finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
