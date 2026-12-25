// Isolated restores, touch inputs, no overwrites of any player's actual save.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const watch=require('./insert-helper.cjs');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const id of ['listen','rope','answer','missing','letter']){
      if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
      const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.stack));
      page.on('console',m=>{if(/shader error|frame failed|Save could not/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(id=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,age:18,step:18,mode:'standard',dawn:{intro:1,road:1},
          seasons:true,line:1,seen:{fee:true},defeated:true,...{
            answer:{answer:'inside',score:98},missing:{line:2,publicExam:true},
            listen:{step:19,line:0,dialogueStop:'watch',interlude:true,publicExam:true,seen:{cart:'wait'}},
            rope:{step:19,line:0,dialogueStop:'escort',interlude:true,seen:{watch:'rope',snag:true}},
            letter:{step:21,college:true,done:true,line:null,seen:{award:true}}
          }[id]};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:416.5*16,y:(lostForest.step===19?208.6:193)*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },id);
      const next=async(index=0)=>page.locator('#forestScene footer button').nth(index).tap();
      const start=()=>page.tap('#start.ready #tapGo');
      const reload=async()=>{await page.reload();await start()};
      const frame=async key=>{
        await page.waitForSelector('#storyInsert[open]');
        if(!process.env.SHOTS)return;
        await page.waitForTimeout(2500);
        await page.screenshot({path:process.env.SHOTS+'/'+key+'.jpg'});
      };
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();
      if(id==='letter'){
        await page.waitForSelector('body.playing');
        await page.evaluate(()=>__game.openJournal('story'));
        const text=await page.innerText('#jBody');
        assert.match(text,/Full scholarship/);
        assert.doesNotMatch(text,/(undefined|null|NaN)\/100/);
      }else if(id==='answer'||id==='missing'){
        if(id==='missing'){
          await page.waitForSelector('#forestScene.choice');
          await next(2);
        }
        assert.match(await page.innerText('#forestScene p'),id==='missing'?/duty roster/:/Forty patients/);
        await next();await next();
        await page.evaluate(()=>Object.assign(__game.P,{x:416.6*16,y:199.7*16}));
        await page.tap('#bUse:has-text("Assign")');await next();
        await page.waitForSelector('#storyInsert[open]');
        await page.setViewportSize({width:640,height:435});
        await reload();
        await page.waitForSelector('#forestScene p:has-text("trained wardens")');
        await next();await watch(page,id==='answer'?1:0);
        await page.waitForSelector(id==='answer'?'#quest:has-text("The empty road")':'#quest:has-text("Signal the last cart")');
        assert.deepEqual(await page.evaluate(()=>{
          const f=__game.P.stats.lostForest;
          return [f.answer,f.seen.board,f.score];
        }),id==='answer'?['inside','five',98]:['roster','two',100]);
      }else{
        if(id==='listen'){
          await next();await frame('listen');await watch(page);
          assert.equal(await page.evaluate(()=>document.querySelector('#forestScene').storyShot?.speaker),'Sen');
          if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/sen.jpg'});
          await next(1);
          await page.evaluate(()=>Object.assign(__game.P,{x:416.5*16,y:214.4*16}));
          await page.tap('#bUse:has-text("Free")');await next();await watch(page);
          assert.match(await page.innerText('#forestScene p'),/lamp/);
          await next();await watch(page);
          if(process.env.DETOUR){
            // Walk south beyond the fallen limb before going back to the gate.
            await page.keyboard.down('s');
            try{await page.waitForFunction(()=>__game.P.stats.lostForest.away,null,{timeout:7000})}
            finally{await page.keyboard.up('s')}
            await page.waitForTimeout(1200);
            await reload();
            await page.waitForSelector('body.playing.eclipseRoam');
            const goal=await page.evaluate(()=>__game.P.stats.lostForest.storyPlace);
            assert.deepEqual(goal,{x:416.5*16,y:208.6*16,label:'Two sets of tracks'});
            await page.evaluate(({x,y})=>Object.assign(__game.P,{x,y}),goal);
            await page.tap('#bUse:has-text("Resume story")');
          }else await page.evaluate(()=>Object.assign(__game.P,{x:416.5*16,y:208.6*16}));
          await page.tap('#bUse:has-text("Count")');
        }else await page.setViewportSize({width:640,height:435});
        await next();await frame(id==='listen'?'lamp':'rope');
        await reload();
        await next();await watch(page,0,/footprints/);await next();
        await page.waitForSelector('#quest:has-text("Cut the last thread")');
        const f=await page.evaluate(()=>__game.P.stats.lostForest);
        assert.deepEqual([f.seen.escort,f.seen.watch,f.seen.snag],[true,id==='listen'?'lamp':'rope',true]);
      }
      assert.equal(await page.evaluate(()=>__game.P.inv.wood),7);
      assert.deepEqual(errors,[]);
      console.log(id,'passed');
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
