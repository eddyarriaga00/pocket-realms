// Restores from isolated slots. Never copy a player's real save.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const watch=require('./insert-helper.cjs');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  const cases={
    compare:{line:'1',dialogueStop:'wellTest',hall:{oath:'people'}},
    lane:{line:1,dialogueStop:'echo'},
    report:{line:1,dialogueStop:'dispatch',seen:{archive:'paper'}},
    letter:{line:0,dialogueStop:'receipt'},
    stale:{line:1,dialogueStop:'dispatch',interlude:true,seen:{dispatch:'line'}},
    gate:{archiveCheckpoint:{stage:'gate',choice:'cuff'},interlude:true,dialogueStop:'dispatch',line:2},
    shelf:{archiveCheckpoint:{stage:'shelf'},hall:{register:'guard'},seen:{wellTest:'slack'}},
    sent:{hall:{oath:'glass'},seen:{dispatch:'sound',archive:'paper'}},
    boolean:{hall:{register:true,record:true},seen:{wellTest:true,archive:true}},
    pins:{hall:{pins:2,register:'child'}},
    chalk:{away:true,seen:{wellTest:'shade'},storyPlace:{x:123,y:123,label:'Stale'}}
  };
  try{
    for(const [id,state] of Object.entries(cases)){
      if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
      const page=await browser.newPage({viewport:['sent','gate','lane','letter'].includes(id)?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      page.setDefaultTimeout(19000);
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(/shader error|frame failed|Save could not/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(state=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,publicExam:true,step:21,age:18,mode:'standard',
          dawn:{intro:1,road:1},defeated:true,seen:{},...state};
        const [x,z]=lostForest.dialogueStop==='wellTest'?[415.4,205.5]:lostForest.dialogueStop==='echo'?[416.6,199.7]:[416.5,193];
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:x*16,y:z*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },state);
      const start=async()=>{
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('body.playing');
      };
      const next=(n=0)=>page.locator('#forestScene footer button').nth(n).tap();
      const act=name=>page.locator('#bUse,#useMore button').filter({hasText:name}).first().tap();
      const saved=()=>page.evaluate(()=>__game.P.stats.lostForest);
      const reload=async()=>{await page.reload();await start()};
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();
      console.log(id,await page.innerText('#quest'),await page.locator('#archiveRun strong').allTextContents());
      if(id==='compare'){
        assert.match(await page.innerText('#forestScene p'),/counting cord/);
        await next(1);
        await page.waitForSelector('#quest:has-text("A mark in the lane")');
        await reload();
        assert.equal((await saved()).seen.wellTest,'shade');
        await page.waitForSelector('#quest:has-text("A mark in the lane")');
      }else if(id==='lane'){
        assert.match(await page.innerText('#forestScene p'),/teeth of the key/);
        await next();
        await page.waitForSelector('#quest:has-text("Your first field report")');
        assert.equal((await saved()).seen.wellTest,true);
      }else if(id==='report'){
        assert.match(await page.innerText('#forestScene p'),/stopped/);
        await next();await next(1);
      }else if(id==='letter'||id==='stale'){
        if(id==='stale')await act('Collect');
        assert.match(await page.innerText('#forestScene p'),/handwriting/);
        await next();
        const f=await saved();
        assert.deepEqual([f.done,f.college,f.seen.dispatch],[true,true,id==='stale'?'line':true]);
      }else if(id==='gate'||id==='shelf'){
        if(id==='shelf'){
          await act('Report');
          assert.equal(await page.innerText('#archiveRun strong'),'The fourth shelf');
          await page.tap('#archiveRun footer button:first-child');
          for(let i=5;i<=8;i++){
            await page.waitForFunction(n=>document.querySelector('#archiveRun header')?.textContent.includes(n+' / 8'),i);
            const cue=await page.innerText('#archiveRun strong');
            await page.locator('#archiveRun footer button').nth(cue==='Left lantern'?0:cue==='Right lantern'?1:2).tap();
          }
          await page.getByRole('button',{name:'Drop the rubbing'}).tap();
          await reload();
        }
        assert.deepEqual(await page.locator('#archiveRun strong').allTextContents(),['On the steps']);
        await page.getByRole('button',{name:'Find Sen'}).tap();
        assert.match(await page.innerText('#forestScene p'),id==='gate'?/bare wrist/:/wet copy/);
        const target=await page.evaluate(()=>document.querySelector('#forestScene').storyShot?.at);
        assert.ok(Math.abs(target.y-193)<1,JSON.stringify(target));
        await next();await watch(page);await reload();
        assert.match(await page.innerText('#forestScene p'),id==='gate'?/backwards/:/stopped/);
        await next();await next(1);
      }else if(id==='sent'){
        await act('Collect');await next();
      }else if(id==='boolean'){
        const journal=await page.evaluate(()=>{
          __game.openJournal('story');
          const text=document.querySelector('#jBody').textContent;
          __game.closeJournal();
          return text;
        });
        assert.doesNotMatch(journal,/empty guard post|let the rope go slack|dropped the rubbing|copied the stitch|promised to count/);
        await act('Report');await next();
        assert.equal(await page.locator('#storyInsert').count(),0);
        await next();
      }else if(id==='pins'){
        const local=(x,y)=>page.evaluate(([x,y])=>{
          const r=__game.room.view();
          Object.assign(__game.P,{x:(r.x+x)*16,y:(r.y+y)*16});
        },[x,y]);
        for(let i=0;i<2;i++){
          await act('Inside');
          await page.waitForFunction(()=>__game.room.chapter==='starHall');
          await local(7,6.86);await act('Inspect');
          await next();await page.waitForSelector('#storyInsert[open]');
          if(!i)await reload();
        }
        await watch(page);
        const h=(await saved()).hall;
        assert.deepEqual([h.pins,h.aligned,h.register],[3,true,'child']);
        await local(7,2.5);await act('Read');await next();await next(0);
        await local(7,9.28);await act('Leave');
        await page.waitForSelector('#quest:has-text("The silent post")');
      }else{
        const place=(await saved()).storyPlace;
        assert.equal(place.label,'A mark in the lane');
        await page.evaluate(({x,y})=>Object.assign(__game.P,{x,y}),place);
        await act('Resume story');await act('Mark');
        assert.match(await page.innerText('#forestScene p'),/reflection vanished/);
        await next();await watch(page);await next();
        await page.waitForSelector('#quest:has-text("Your first field report")');
        await page.evaluate(()=>Object.assign(__game.P,{x:416.5*16,y:214.4*16}));
        await page.keyboard.down('s');
        try{await page.waitForFunction(()=>__game.P.stats.lostForest.away,null,{timeout:7000})}
        finally{await page.keyboard.up('s')}
        await page.waitForTimeout(1200);
        await reload();
        await page.waitForSelector('body.playing.eclipseRoam');
        const goal=(await saved()).storyPlace;
        assert.deepEqual(goal,{x:416.5*16,y:193*16,label:'Your first field report'});
        await page.evaluate(({x,y})=>Object.assign(__game.P,{x,y}),goal);
        await act('Resume story');await act('Report');
        await page.waitForSelector('#archiveRun[open]');
      }
      if(['boolean','gate','shelf','sent','report'].includes(id)){
        const f=await saved();
        assert.deepEqual([f.done,f.college,f.seen.dispatch],[true,true,id==='sent'||id==='boolean'?'sound':'line']);
        assert.equal(f.seen.archive,{report:'paper',sent:'paper',boolean:true,gate:'cuff',shelf:'paper'}[id]);
        assert.equal(f.archiveCheckpoint,undefined);
      }
      assert.equal(await page.evaluate(()=>__game.P.inv.wood),7);
      assert.deepEqual(errors,[]);
      console.log(id,'passed');
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
