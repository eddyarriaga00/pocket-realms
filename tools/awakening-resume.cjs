// Isolated awakening, practice and exam saves. Trigger the actual combat and practice inputs.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 const cases={
   wrist:{step:2,seen:{farewell:'wrist'},household:{escape:'safe',response:'help'}},
   wick:{step:3,line:1,seen:{farewell:'wick'},household:{escape:'safe',response:'warn'}},
   calm:{step:3,line:1,seen:{farewell:true}},
   hardcore:{step:3,line:1,mode:'hardcore',runId:'isolated-grip',seen:{farewell:true}},
   bow:{step:3,seen:{farewell:true}},
   stale:{step:3,awakened:true,line:1},
   seal:{step:19,age:18,awakened:true,publicExam:true,seasons:true,seen:{escort:true,watch:'rope',snag:true}},
   record:{step:4,line:1,defeated:true},
   post:{step:5,cuts:"1",awakened:true,defeated:true}
 };
 try{
  for(const [id,state] of Object.entries(cases)){
   if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
   const landscape=['wick','bow','record'].includes(id);
   const p=await b.newPage({isMobile:true,hasTouch:true,viewport:landscape?{width:640,height:435}:{width:435,height:640},serviceWorkers:'block'});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(/shader error|Game frame failed|Save could not/i.test(m.text()))errors.push(m.text())});
   p.setDefaultTimeout(17000);
   await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
   if(id==='wrist')await p.route('**/sounds/voice/narrator/marks-wrist.mp3',async r=>{
     await new Promise(resolve=>setTimeout(resolve,950));
     await r.continue();
   });
   await p.addInitScript(({state,id})=>{
     const key='pocketrealms.save.v2';
     if(localStorage.getItem(key))return;
     if(id==='calm')localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
     const lostForest={campaign:true,edition:1,age:12,mode:'standard',seen:{},dawn:{intro:1,road:1},...state};
     const [x,y]=id==='seal'?[418.2,197.7]:state.step===5?[441.9,207.3]:state.step===2?[441.9,215.7]:[440.5,214.4];
     const wep={own:id==='bow'?['fist','bow']:['fist','blade','bow','twin','charm'],
       cur:id==='seal'?'charm':['bow','post'].includes(id)?'bow':'blade'};
     localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',...(id==='record'?{look:{avatar:3}}:{}),x:x*16,y:y*16,hp:130,maxHp:130,food:98,warm:100,inv:{wood:7},lvl:7,blade:2,floor:1,t:.31,day:2,stats:{wep,lostForest}}));
   },{state,id});
   const start=async()=>{await p.tap('#start.ready #tapGo');await p.waitForSelector('body.playing');await p.waitForFunction(()=>document.querySelector('#boot.out')!==null);await p.waitForTimeout(650)};
   const reload=async()=>{await p.reload();await start()};
   const read=()=>p.evaluate(()=>__game.P.stats.lostForest);
   const next=()=>p.locator('#forestScene footer button').first().tap();
   const act=label=>p.locator('#bUse,#useMore button').filter({hasText:label}).first().tap();
   const shot=async key=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-'+key+'.jpg'})};
   const inspectRecord=async()=>{
     const {step,line,cuts,away}=await read();
     await p.tap('#bPhone');
     await p.tap('#ecPause [data-p=eclipse]');
     const sheet=p.locator('.veilSheet');
     const info=await p.evaluate(()=>JSON.parse(render_game_to_text()));
     assert.equal(info.paused,true);
     assert.equal(info.privateSystem,'record');
     const {lvl,xp}=await p.evaluate(()=>({lvl:__game.P.lvl,xp:__game.P.xp}));
     assert.equal(await sheet.locator('.veilStats b').first().textContent(),String(lvl));
     assert.equal(await sheet.locator('.veilXP span').last().textContent(),xp+' / '+(30+25*lvl)+' XP');
     assert.deepEqual(await sheet.locator('dd').allTextContents(),['+'+Math.floor(lvl/3),'Level '+(Math.floor(lvl/3)+1)*3]);
     if(id==='wrist'||id==='wick')assert.match(await sheet.locator('.veilMemory').textContent(),id==='wick'?/lamp/:/wrist/);
     if(id==='record'){
       await p.setViewportSize({width:435,height:640});
       await p.tap('.veilSheet [data-p=back]');
       assert.equal(await sheet.count(),0);
       await p.tap('#ecPause [data-p=eclipse]');
     }
     await p.tap('.veilSheet [data-p=resume]');
     assert.equal(await p.locator('#ecPause').count(),0);
     const after=await read();
     assert.deepEqual([after.step,after.line,after.cuts,after.away],[step,line,cuts,away]);
   };
   await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
   await start();
   console.log(id,await p.innerText('#quest'),await p.locator('#forestScene p').allTextContents(),await p.evaluate(()=>__game.P.wep));
   if(id==='seal'){
     assert.match(await p.innerText('#quest'),/Cut the last thread/);
     await p.tap('#bAtk');
     await p.waitForFunction(()=>__game.P.stats.lostForest.sealed);
     await reload();
     assert.match(await p.innerText('#quest'),/The ward holds/);
   }else if(id==='post'){
     await p.tap('#bAtk');await p.waitForFunction(()=>__game.P.stats.lostForest.cuts===2,null,{timeout:3500});
     await p.waitForTimeout(700);
     assert.equal((await read()).cuts,2);
     await p.evaluate(()=>Object.assign(__game.P,{x:440.5*16,y:222.6*16}));
     await p.keyboard.down('s');
     try{await p.waitForFunction(()=>__game.P.stats.lostForest.away,null,{timeout:6000})}
     finally{await p.keyboard.up('s')}
     await p.waitForTimeout(700);await reload();
     await inspectRecord();
     const goal=(await read()).storyPlace;
     assert.match(goal.label,/2 \/ 3/);
     await p.evaluate(({x,y})=>Object.assign(__game.P,{x,y:y+19}),goal);
     await act('Resume story');
     await p.tap('#bAtk');await p.waitForFunction(()=>__game.P.stats.lostForest.cuts===3,null,{timeout:3500});
     await reload();assert.equal((await read()).cuts,3);
   }else{
    if(id==='wrist'){
     await act('Draw');
     await p.waitForFunction(()=>document.body.classList.contains('storyApproach')&&__game.P.moving);
     await shot('stride');
     await reload();
     assert.equal(await p.locator('.storyApproach,#forestScene[open]').count(),0);
     assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.step),2);
     console.log('Reload during approach stays on Draw');
     await act('Draw');await p.waitForSelector('#forestScene[open]');
     assert.equal(await p.evaluate(()=>__game.G3.bladeScene?.work),'drawSteel');
     await p.waitForFunction(()=>document.querySelector('#forestScene')?.voiceLine?.time===0);
     await p.waitForTimeout(320);
     assert.equal(await p.evaluate(()=>__game.G3.bladeScene.beat),0,'Sword moved during the download');
     await p.waitForFunction(()=>document.querySelector('#forestScene').voiceLine.time>.5);
     assert.ok(await p.evaluate(()=>Math.abs(__game.G3.bladeScene.beat-document.querySelector('#forestScene').voiceLine.time)<.04));
     await shot('sword');await next();await p.waitForTimeout(720);
    }
    if(['wrist','wick','calm','hardcore'].includes(id)){
      await p.waitForSelector('#forestScene[open]');
      assert.equal(await p.evaluate(()=>__game.G3.bladeScene?.work),'shadeGrip');
      assert.equal(await p.evaluate(()=>__game.G3.enemies.filter(e=>e.forestShade&&!e.dead).length),1);
      await p.waitForFunction(()=>__r3.scene.getObjectByName('Shade tether')?.visible);
      assert.equal(await p.evaluate(()=>__game.G3.storyCam?.id),'cine-bound');
      if(id==='wrist'||id==='wick'){
        const right=await p.locator('#forestScene header span').evaluate(el=>
          innerWidth-el.getBoundingClientRect().right);
        assert.ok(right>=72,'Duo clock covers the page number at '+right+'px from the edge');
        const framing=()=>p.evaluate(()=>{
          const {storyCam,bladeScene}=__game.G3;
          return [storyCam.dist,storyCam.yaw,bladeScene.beat];
        });
        await p.evaluate(()=>{
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
        });
        const held=await framing();
        await p.waitForTimeout(1100);
        assert.deepEqual(await framing(),held,'the camera must wait with the blade while hidden');
        await p.evaluate(()=>{
          delete document.hidden;
          document.dispatchEvent(new Event('visibilitychange'));
        });
        await p.waitForFunction(t=>__game.G3.bladeScene.beat>t+.12,held[2]);
        const resumed=await framing();
        assert.ok(resumed[0]<held[0]&&resumed[1]<held[1],'resume the push in');
      }
      await shot('threat');await next();
    }
    if(id!=='record'){
     await p.waitForFunction(()=>__game.G3.enemies.some(e=>e.forestShade&&!e.dead&&Math.hypot(e.x-__game.P.x,e.y-__game.P.y)<40),null,{timeout:6500});
     if(id==='wrist'||id==='wick'){
       await p.waitForFunction(()=>__game.G3.bracingBlade);
       assert.equal(await p.evaluate(()=>__game.G3.storyCam?.id),'cine-bound');
     }
     if(id==='calm'){
       await p.waitForFunction(()=>__game.G3.gentle&&!__game.G3.storyCam);
     }
     await shot('bound');
     if(id!=='stale'){
       await p.tap('#bAtk');
       await p.waitForFunction(()=>__game.P.stats.lostForest.awakened,null,{timeout:3500});
       assert.equal(await p.locator('#sysWin').count(),0);
       assert.match(await p.innerText('#quest'),/Eclipse awakened/);
       if(id==='wrist'||id==='wick'){
         const frames=await p.evaluate(async()=>{
           let hidden=0,fragments=0;
           for(let i=0;i<12;i++){
             await new Promise(requestAnimationFrame);
             if(!__game.G3.shadeGrace)break;
             if(!__r3.chars.get(__game.P)?.ch.root.visible)hidden++;
             if(__r3.scene.getObjectByName('Broken strand')?.visible)fragments++;
           }
           return {hidden,fragments};
         });
         assert.equal(frames.hidden,0);
         assert.ok(frames.fragments>0);
       }
       await shot('cut');
       await p.waitForFunction(()=>!__game.G3.storyCam && !__r3.scene.getObjectByName('Shade tether')?.visible);
       if(id==='wick')await reload();
     }
     const scene=p.locator('#forestScene[open]');
     for(let i=0;i<30&&!await scene.count();i++){
       try{await p.tap('#bAtk',{timeout:1200})}
       catch(e){if(e.name!=='TimeoutError'||!await scene.count())throw e}
       await p.waitForTimeout(230);
     }
     await scene.waitFor({timeout:2500});
     assert.equal((await read()).step,4);
     assert.equal(await p.evaluate(()=>__game.G3.bladeScene?.work),'lowerSteel');
     await p.waitForFunction(()=>__r3.chars.get(__game.P)?.ch.wep==='blade');
     await p.waitForTimeout(500);await shot('win');await next();
     await p.waitForFunction(()=>__r3.chars.get(__game.P)?.ch.wep==='fist');
     await reload();
    }
    await p.waitForSelector('#forestScene[open]');
    const f=await read();
    assert.equal(f.awakened,true);
    if(id==='hardcore')assert.equal(f.mode,'hardcore');
    assert.ok(f.awakeLevel>=7);
    assert.equal(await p.textContent('#forestScene.systemReveal .veilStats b'),String(f.awakeLevel));
    assert.equal(await p.locator('#forestScene .veilStats b').last().textContent(),'∞');
    assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).privateSystem),'awakening');
    assert.equal(await p.evaluate(()=>__game.G3.bladeScene),null);
    await p.waitForFunction(()=>window.__r3?.chars.get(__game.P)?.ch.wep==='fist');
    if(id==='record'){
      await p.waitForFunction(()=>document.querySelector('#forestScene')?.voiceLine?.time>.12);
      const thought=p.locator('#forestScene.systemReveal p');
      assert.equal(await thought.locator('i').textContent(),'You close your eyes. The words stay.');
      assert.ok(await thought.evaluate(el=>Number(getComputedStyle(el).opacity)>.9));
      assert(await p.locator('#forestScene footer button').first().isDisabled());
    }
    await shot('record');await next();
    assert.equal((await read()).step,4);
    assert.equal(await p.locator('#forestScene[open]').count(),0);
    await inspectRecord();
   }
   assert.equal(await p.evaluate(()=>__game.P.inv.wood),7);
   assert.deepEqual(errors,[]);
   console.log(id,'passed');await p.close();
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
