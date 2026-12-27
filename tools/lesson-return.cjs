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
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(({beat,age,at,test})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const child={v:6,beat,intro:1,horse:1,said:{cricket:'Pip'}};
        if(test==='oldLamp')child.lit=true;
        if(age===12)Object.assign(child.said,{turnedCup:true,sharedDaikon:true});
        if(test==='oldTea')child.threadAge=12;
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
      const next=()=>p.locator('#forestScene footer button').first().tap();
      const stage=()=>p.evaluate(()=>[document.querySelector('#quest')?.innerText,document.querySelector('#bUse')?.innerText,
        __game.room.chapter,__game.P.x/16,__game.P.y/16,__game.P.stats.rooms?.visits,__game.P.stats.lostForest.child]);
      const tap=text=>p.locator('.teaLive button').filter({hasText:text}).tap();
      try{
        await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await load(false);
        if(test==='bell'){
          await shot('latch');
          assert.match(await p.innerText('#quest'),/latch/i);
          assert.equal(await p.locator('#useMore button:visible').count(),0);
          await use('Lift latch');
          await load();
          await shot('open');
          assert.match(await p.innerText('#bUse'),/Climb out/i);
          assert.equal(await p.locator('#useMore button:visible').count(),0);
          await use('Climb out');
          await p.waitForFunction(()=>!__game.room.inside);
          await load();
          assert.equal(await p.evaluate(()=>__game.room.inside),false);
          await shot('outside');
          await p.keyboard.down('s');
          await p.keyboard.down('a');
          try{
            await p.waitForFunction(()=>__game.P.x/16<440.65,null,{timeout:6000});
            await p.keyboard.up('a');
            await p.waitForSelector('#forestScene[open]',{timeout:9500});
          }finally{await p.keyboard.up('a');await p.keyboard.up('s')}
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
            const strike=async()=>{
              await p.waitForFunction(()=>Number(document.querySelector('#flintStrike').style.getPropertyValue('--r')||1)<.23);
              await p.tap('#flintStrike');
              await p.waitForTimeout(470);
            };
            await strike();
            await load();
            await p.waitForSelector('#flintStrike:visible',{timeout:3500});
            await strike();await strike();
            await p.waitForFunction(()=>__game.P.stats.lostForest.child.lit);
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
              await p.waitForSelector('#forestScene[open] p:has-text("'+(b.age===12?'sticky':'daikon')+'")');
              await load();
              assert.match(await p.locator('#forestScene').innerText({timeout:2000}),b.age===12?/sticky/:/daikon/);
              await next();
              if(b.age===7){await tap('Turn his cup');await tap('Share the daikon')}
              const pour=async i=>{
                await p.locator('.teaLive .mk-hold').dispatchEvent('pointerdown',{pointerId:42});
                await p.waitForFunction(i=>__tea.lv[i]>.76,i);
                await p.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerup',{pointerId:42})));
              };
              await pour(0);
              await load();
              await p.waitForSelector('.teaLive .mk-hold');
              assert.equal(await p.evaluate(()=>__tea.i),1);
              await pour(1);
              if(test!=='detour'){
                await tap('Tug the thread');
                await load();
                await tap('Tug again');
                if(wide)await load(); // the slower answer is still pending
                await p.waitForFunction(()=>__game.P.stats.lostForest.child.threadAge===__game.P.stats.lostForest.child.ageNow);
                await load();
              }
            }
            await shot('reply');
            if(test!=='detour')assert.match(await p.locator('.cg-say').innerText({timeout:2000}),b.age===12?/You waited/:/Two back/);
            await tap('Continue');
            await p.waitForSelector('#forestScene[open]');
            assert.match(await p.innerText('#forestScene'),b.age===12?/Seven years old/:/quarter turn/);
            while(!await p.locator('#forestScene.choice').count())await next();
            await p.locator('#forestScene footer button').nth(wide?1:0).tap();
            await p.waitForFunction(()=>__game.P.stats.lostForest.child.dialogue?.part==='answerReply');
            await load();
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
