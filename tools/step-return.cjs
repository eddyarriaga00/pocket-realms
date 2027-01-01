// Childhood inserts on disposable v3 saves, with real navigation and reloads.
// Run with WEBKIT, NODE_PATH, BASE and optionally SHOTS. Pass case names to filter.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const watch=require('./insert-helper.cjs');

(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [test,game,wide] of [['mine','map',true],['house','map'],['arm','anatomy'],['spans','measure',true],
      ['post','mark'],['notch','mark',true],['oldMap','map'],['oldLight','map',true],['oldPost','mark',true]]){
      if(process.argv.length>2&&!process.argv.slice(2).includes(test))continue;
      const beat=CHILD.findIndex(b=>(b.game||b.mid)===game),b=CHILD[beat];
      const page=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.setDefaultTimeout(16000);
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(/frame failed|shader error|save could not/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      await page.addInitScript(({test,beat,age,to})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const child={beat,v:6,intro:1,said:{cricket:'Pip'}};
        if(test==='house')child.said.tin='mother';
        if(test==='oldMap'||test==='mine')localStorage.setItem('pocketrealms.focusHud','1');
        if(test==='oldPost'){child.cut7=1;child.said.mark='why'}
        if(test==='oldLight'){child.boardDone=1;child.lit=1;Object.assign(child.said,{firstBridge:'home',evening:'light'})}
        if(test==='oldMap'){child.boardDone=1;Object.assign(child.said,{firstBridge:'mine',evening:'hand'})}
        const lostForest={campaign:true,edition:1,age,step:0,mode:'standard',child};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Iris',x:to[0]*16,y:to[1]*16,hp:100,maxHp:100,
          inv:{wood:7,berry:3},food:90,warm:100,lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{test,beat,age:b.age,to:b.sit&&!test.startsWith('old')?[b.sit[0]-.28,b.sit[1]+1.55]:b.to});
      const load=async(initial=false)=>{
        if(!initial)await page.reload();
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('#boot',{state:'hidden'});
        await page.waitForFunction(()=>window.__game?.P.stats.lostForest?.child);
      };
      const snap=async tag=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+test+'-'+tag+'.png'})};
      const read=()=>page.evaluate(()=>__game.P.stats.lostForest.child);
      const next=(i=0)=>page.locator('#forestScene[open] footer button').nth(i).tap();
      const panel=page.locator('#storyInsert[open]');
      // Finished inserts save their choice before a tap. Skip may never
      // enable if the final caption finishes with or after the picture.
      const finished=label=>panel.getByRole('button',{name:label}).waitFor({timeout:70000});
      const title=async re=>assert.match(await panel.locator('header').innerText({timeout:3500}),re);
      const text=async re=>assert.match(await page.locator('#forestScene[open] p').innerText({timeout:3500}),re);
      try{
        await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await load(true);
        if(test==='spans'){
          const step=async()=>{
            await page.keyboard.down('s');
            try{await page.waitForTimeout(780)}finally{await page.keyboard.up('s')}
          };
          // Stage the long part of the walk, then cross the boundary on foot.
          await step();
          await page.evaluate(()=>Object.assign(__game.P,{x:437*16,y:272*16}));
          await step();
          await page.waitForFunction(()=>__game.P.stats.lostForest.away);
          await load();
          await page.evaluate(()=>{
            const {P}=__game,{x,y}=P.stats.lostForest.storyPlace;
            Object.assign(P,{x,y});
          });
          await page.locator('#bUse').filter({hasText:'Resume story'}).tap();
          await page.waitForFunction(()=>!__game.P.stats.lostForest.away);
          assert.equal((await read()).beat,beat);
        }
        if(!test.startsWith('old'))await page.locator('#bUse').filter({hasText:b.verb}).tap();
        if(b.sit&&!test.startsWith('old')){
          // Keep the stick pressed while walking up. The turn must finish
          // before the child lowers onto the plank, without skipping poses.
          await page.keyboard.down('w');
          await page.waitForFunction(()=>__game.P.sit?.settle>.08&&__game.P.sit.settle<.92);
          await page.keyboard.up('w');
          assert.ok(await page.evaluate(()=>Math.abs(__game.P.angle-Math.PI/2)<.01));
          assert.equal(await panel.count(),0);
          await snap('settle');
          await page.evaluate(()=>{
            Object.defineProperty(document,'hidden',{value:true,configurable:true});
            document.dispatchEvent(new Event('visibilitychange'));
          });
          await page.waitForTimeout(1900);
          assert.equal(await panel.count(),0,'The lesson opened while the phone was asleep');
          await page.evaluate(()=>{
            delete document.hidden;
            document.dispatchEvent(new Event('visibilitychange'));
          });
          await panel.waitFor();
          await snap('returned');
        }
        if(game==='map'){
          if(test!=='oldMap'&&test!=='oldLight'){
            await watch(page,wide?0:1,/Which bridge/);
            await title(/two crossings/i);
            await load();
            await title(/two crossings/i);
            assert.equal(await page.evaluate(()=>__game.P.sit?.step),1);
            assert.match(await panel.innerText(),wide?/miners knocking/:/dumplings/);
            await snap('bridge');
            await watch(page);
            await title(/last ferry/i);
            if(wide){
              // Reopen the burning bridge mid-shot, then restore the
              // completed ferry directly on the reply without a replay.
              await page.evaluate(async()=>{
                window.lesson=(await import('./js/eclipse/insert.js')).currentInsert;
              });
              await page.waitForFunction(()=>window.lesson()?.id==='ferry'&&window.lesson().t>6);
              await panel.locator('p').filter({hasText:/mine bridge/i}).waitFor();
              await snap('fire');
              await load();
              await title(/last ferry/i);
              await finished(/What about the people/i);
              await load();
              await title(/last ferry/i);
              assert.match(await panel.locator('button').innerText(),/What about the people/i);
              assert.equal((await read()).practice.stage.first,'mine');
            }
            await watch(page);
            await title(/Eleven winters/);
            await finished(/Lift the bar/i);
            await load();
            await title(/Eleven winters/);
            assert.equal(await panel.locator('button').innerText(),'Lift the bar');
            await watch(page);
            await title(/Every road/);
            await watch(page);
            await next();await next();
            await text(wide?/I set a lamp here/:/asked about the light/);
            await next(wide?0:1);
            await load();
          }
          const light=test==='house'||test==='oldLight';
          await text(light?/moth/:/only hold one finger/);
          assert.equal(await page.textContent('#forestScene h2'),light?'Narrator':'Elias');
          const c=await read();
          assert.ok(c.boardDone);
          assert.equal(c.said.firstBridge,light?'home':'mine');
          assert.equal(c.said.evening,light?'light':'hand');
          // Check actual projected bones against the live text after a cold
          // resume. A saved road choice must never collect the hand pose.
          await page.evaluate(async()=>{
            const {palmWorld}=await import('./js/r3d/grip.js');
            window.porchView=()=>{
              const {T,chars,camera}=__r3,hero=chars.get(__game.P)?.ch;
              const elias=[...chars].find(([a,c])=>a.name==='Elias'&&c.ch.root.visible)?.[1].ch;
              if(!hero||!elias)return null;
              const hand=(ch,s)=>palmWorld(ch.bones['DEF-hand'+s],new T.Vector3());
              const text=document.querySelector('#forestScene p').getBoundingClientRect();
              const heads=[hero,elias].map(ch=>{
                const p=ch.bones['DEF-head'].getWorldPosition(new T.Vector3()).project(camera);
                return (1-p.y)*innerHeight/2;
              });
              const moth=__r3.scene.getObjectByName('Lamp moth');
              const pos=moth?.visible&&moth.position.clone().project(camera);
              return {moth:!!pos&&Math.abs(pos.x)<1&&Math.abs(pos.y)<1&&Math.abs(pos.z)<1,
                gap:hand(hero,'L').distanceTo(hand(elias,'R')),
                clear:heads.every(y=>y>32&&y<innerHeight-32&&(y>text.bottom+32||y<text.top-32))};
            };
          });
          if(!light)await page.waitForFunction(()=>window.porchView()?.gap<.04);
          else await page.waitForFunction(()=>window.porchView()?.moth);
          const view=await page.evaluate(()=>window.porchView());
          assert.equal(view.moth,light,'moth cutaway belongs to the road choice');
          if(!light)assert.ok(view.clear,'faces behind the caption');
          assert.ok(light?view.gap>.15:view.gap<.04,'incorrect hands for choice');
          await snap('porch');
          await next();await text(/father/);
          await page.waitForFunction(()=>!__r3.scene.getObjectByName('Lamp moth')?.visible);
          await next();
        }else if(game==='mark'){
          if(test!=='oldPost'){
            if(test==='post'){
              await page.waitForSelector('#forestScene[open]');
              const intro=await page.innerText('#forestScene p');
              await load();
              assert.equal(await page.innerText('#forestScene p'),intro);
            }
            for(let i=0;i<5&&!await page.locator('#markStage').count();i++)await next();
            await page.waitForSelector('#markHold:visible');
            if(test==='post'){
              await load();
              await page.waitForSelector('#markHold:visible',{timeout:7000});
            }
            const box=await page.locator('#markHold').boundingBox();
            await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
            await page.mouse.down();
            try{await page.waitForFunction(()=>__game.P.stats.lostForest.child.cut7)}
            finally{await page.mouse.up()}
            await load();
            await page.waitForSelector('#forestScene.choice',{timeout:15000});
            await snap('notch');
            await next(wide?1:0);await load();
          }
          assert.equal(await page.textContent('#forestScene p'),b.reply[wide?'why':'tall'][2]);
          assert.equal((await read()).said.mark,wide?'why':'tall');
          await next();
        }else{
          if(game==='measure')await finished(/Coil the cord/i);
          else await panel.waitFor();
          await load();
          await title(wide?/south meadow/:/practice arm/);
          if(wide)assert.equal(await panel.locator('button').innerText(),'Coil the cord');
          else await panel.getByText('Put away the splint',{exact:true}).waitFor({timeout:25000});
          await snap('end');
          await watch(page);
        }
        await page.waitForFunction(n=>__game.P.stats.lostForest.child.beat===n,beat+1);
        await page.waitForSelector('#storyFade',{state:'detached'});
        const c=await read();
        assert.equal(c.practice,undefined);
        assert.equal(c.said.cricket,'Pip');
        assert.equal(c.ageNow,CHILD[beat+1].age);
        assert.deepEqual(await page.evaluate(()=>[__game.P.name,__game.P.lvl,__game.P.inv.wood,!!__game.P.sit?.step]),['Iris',4,7,false]);
        assert.deepEqual(errors,[]);
        console.log(test,'passed');
      }catch(e){console.error(test,await read(),errors,e);await snap('failed');process.exitCode=1}
      finally{await page.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
