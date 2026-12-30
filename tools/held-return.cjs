// Run with BASE set to the local game server. All slots are isolated per case.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const cases=[
      ['post',{step:0,child:{v:2,beat:1,said:{firstBridge:'home'}}},'Home from the meadow',441.5,206.7],
      ['rescue',{step:1,household:{response:'help',thread:1}},'Get to Elias',440.5,203],
      ['splint',{step:8,line:2,seen:{rest:'song'},rescue:'straps'},'The safe road',440.5,208.5],
      ['rope',{step:9,line:1,seen:{boundary:'promise'}},'Salvage a line',418.2,196.5],
      ['roof',{step:9,line:3,seen:{boundary:'teach'},dawn:{intro:1,road:1,trust:{Daniel:1}}},'A dry roof',413.8,200.8],
      ['sheet',{step:10,line:2,seen:{linen:'trade'}},'Deliver the linen',418.5,202.5],
      ['cuffs',{step:13,line:1,seen:{cuffs:'green'}},'A handle for two',418.2,196.5],
      ['cart',{step:8,seen:{safeRoad:true,rest:'shoulder'}},'The safe road',440.5,208.5],
      ['ward',{step:9,seen:{boundary:'teach'}},'Salvage a line',418.2,196.5],
      ['bucket',{step:13,age:13,seen:{}},'A handle for two',418.2,196.5],
      ['birthday',{step:13,age:15,seen:{safeRoad:true,shelter:true}},'Six places',416.6,199.7],
      ['family',{step:13,age:14,seen:{safeRoad:true,handle:'pair'}},'A line in the stone',415,205.5],
      ['spring',{step:14,age:15,seasons:true,family:'time',seen:{thaw:true,linen:true,mareCare:true}},'Measure the school ward',416.6,199.7],
      ['school',{step:14,age:15,seasons:true,seen:{shaving:true}},'Winter · A steady hand',415,205.5],
      ['cups',{step:5,line:'0',seen:{farewell:'wick'}},'Tea at the birches',440.4,210.5],
      ['lily',{step:5,line:'1',seen:{farewell:'wrist'},household:{response:'freeze'}},'Tea at the birches',440.4,210.5],
      ['bell',{step:5,winter:{index:2,step:1,beat:1,active:true},seen:{railHome:true}},'A bell for the living · 2/3',443.1,218.6],
      ['packed',{step:5,winter:{active:true,index:10},seen:{railHome:true}},'The road out',440.5,201.9],
      ['ferry',{step:5,seen:{wreck:'steps'}},'Bring Kasumi back',444.7,205.1],
      ['paper',{step:15,age:16,seasons:true,seen:{correction:'rope'}},'The last paper',418.2,196.5],
      ['hall',{step:21,age:18,publicExam:true,seen:{award:true}},'Aetheris · The brass sun',416.5,193],
      ['exam',{step:18,age:18,publicExam:true},'The open examination',416.6,199.7],
      ['child',{step:19,age:18,seen:{snag:true}},'Two sets of tracks',416.5,208.6],
      ['debate',{step:20,age:18,seen:{debate:'fear'}},'Down by the well',415.4,205.5],
      ['gate',{step:19,age:18,publicExam:true,seen:{escort:true}},'Cut the last thread',418.2,196.5]
    ];
    for(const [id,state,title,x,z] of cases){
      if(process.argv[2]&&!process.argv.slice(2).includes(id))continue;
      const page=await browser.newPage({viewport:id==='post'||id==='exam'||id==='lily'?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      page.setDefaultTimeout(18000);
      const errors=[];
      page.on('console',msg=>{
        if(/Game frame failed|Save could|Could not load the game|shader error/i.test(msg.text())){
          errors.push(msg.text());console.error(msg.text());
        }
      });
      page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      await page.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      await page.addInitScript(({id,state})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,mode:'standard',age:12,away:true,
          ...(id==='post'?{}:{dawn:{intro:1,road:1},storyPlace:{x:7048,y:3248,label:'Old goal'}}),...state};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:441*16,y:222*16,hp:100,maxHp:100,
          food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest,marks:{1:{field:'storyRoad',x:401,y:260}}}}));
      },{id,state});
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      const start=async()=>{
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('body.playing.eclipseRoam');
        await page.waitForSelector('#quest .returnGoal .gps');
        assert.equal(await page.locator('#quest .obj > b').textContent(),title);
        assert.doesNotMatch(await page.innerText('#quest'),/turn fifteen|turn 15/i);
        assert.equal(await page.isVisible('#gps'),false);
        await page.tap('#quest');
        await page.waitForSelector('#journal.open .jnow');
        const held=await page.evaluate(()=>{
          const {P}=__game;
          return [P.name,P.lvl,P.inv.wood,P.stats.lostForest.storyPlace,P.stats.marks[1],document.querySelector('#jBody .jnow h3')?.textContent];
        });
        console.log(id,held[5],held[3]);
        assert.deepEqual(held.slice(0,3),['Aster',4,7]);
        assert.equal(held[5],title);
        if(id==='cups'||id==='lily')assert.match(await page.innerText('#jBody .jnow'),/lamp/i);
        assert.ok(Math.hypot(held[3].x/16-x,held[3].y/16-z)<1.5);
        assert.deepEqual([held[4].x,held[4].y],[held[3].x/16,held[3].y/16]);
        await page.evaluate(()=>__game.closeJournal());
      };
      await start();
      await page.reload();
      await start();
      await page.evaluate(()=>{
        const {P}=__game;
        Object.assign(P,{x:P.stats.lostForest.storyPlace.x,y:P.stats.lostForest.storyPlace.y,swim:false});
      });
      await page.tap('#bUse:has-text("Resume story")');
      await page.waitForFunction(()=>!__game.P.stats.lostForest.away);
      await page.waitForTimeout(400);
      const result=await page.evaluate(()=>{
        const p=__game.P,f=p.stats.lostForest;
        return [f.step,f.storyPlace||null,p.stats.marks[1]||null,f.child?.said,f.household?.response,document.querySelector('#quest').innerText];
      });
      console.log(id,result[5]);
      assert.deepEqual(result.slice(0,3),[state.step,null,null]);
      if(id==='cups'||id==='lily'){
        const checkPage=async()=>{
          await page.waitForSelector('#forestScene[open] p');
          assert.match(await page.innerText('#forestScene p'),id==='cups'?/two cups.*white flame/:/counted in the cellar/);
          const {line,x,y,trust}=await page.evaluate(()=>{
            const slot=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
            const f=slot.stats.lostForest;
            return {line:f.line,x:slot.x/16,y:slot.y/16,trust:f.dawn.trust};
          });
          assert.equal(line,Number(state.line));
          assert.ok(Math.hypot(x-440.4,y-210.5)<2.6,'Keep the return point at the lamp');
          assert.deepEqual(trust||{},{});
        };
        await checkPage();
        await page.reload();
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('body.playing #boot.out',{state:'attached'});
        await checkPage();
        if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+id+'-held.jpg'});
        if(id==='cups')await page.tap('#forestScene footer button');
        await page.tap('#forestScene footer button:has-text("Back to the lamp")');
        await page.waitForSelector('#quest:has-text("Practice Eclipse")');
        assert.deepEqual(await page.evaluate(()=>{
          const {P,room}=__game,f=P.stats.lostForest;
          return [room.inside,Math.hypot(P.x/16-440.4,P.y/16-210.5)<2.6,f.seen.farewell,f.cuts,P.inv.wood];
        }),[false,true,state.seen.farewell,0,7]);
        assert.deepEqual(errors,[]);
        console.log(id,'held page passed');
        await page.close();continue;
      }
      if(state.line!=null){
        assert.equal(await page.locator('#forestScene[open]').count(),0);
        assert.deepEqual(await page.evaluate(()=>__game.P.stats.lostForest.dawn.trust||{}),state.dawn?.trust||{});
      }
      if(state.child)assert.deepEqual(result[3],state.child.said);
      assert.equal(result[4],state.household?.response);
      assert.ok(result[5].includes(title),result[5]);
      if(id==='rescue'||id==='school')await page.screenshot({path:'/tmp/return-'+id+'.png'});
      if(id==='child'){
        await page.tap('#bUse:has-text("Count")');
        await page.tap('#forestScene footer button');
        await require('./insert-helper.cjs')(page);
        await page.tap('#forestScene footer button');
        await page.waitForSelector('#quest:has-text("Cut the last thread")');
        const f=await page.evaluate(()=>__game.P.stats.lostForest);
        assert.deepEqual([f.seen.escort,f.seen.watch,f.score],[true,undefined,undefined]);
      }
      if(id==='debate'){
        await page.tap('#bUse:has-text("Promise")');
        assert.match(await page.innerText('#forestScene p'),/stopped being scared/);
      }
      if(id==='spring'){
        assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.age),16);
        await page.tap('#bUse:has-text("Study")');
        await page.tap('#forestScene footer button:has-text("Six posts")');
        await page.tap('#forestScene footer button:has-text("Meet at the red post")');
        await page.waitForSelector('#quest:has-text("Study with Amelia")');
        const f=await page.evaluate(()=>__game.P.stats.lostForest);
        assert.deepEqual([f.family,f.age,f.seen.homework,f.dawn.trust],['time',16,'six',undefined]);
      }
      if(id==='bell'){
        assert.match(result[5],/Next: Amber/);
        await page.screenshot({path:'/tmp/bell-return.png'});
        await page.tap(':is(#bUse,#useMore button):has-text("Amber")');
        await page.waitForFunction(()=>__game.P.stats.lostForest.winter.beat===2);
        await page.reload();
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('#quest:has-text("Next: Ice")');
        await page.tap(':is(#bUse,#useMore button):has-text("Ice")');
        await page.waitForSelector('#quest:has-text("Wait by the lamp")');
      }
      if(id==='packed')await page.waitForSelector('#bUse:has-text("Pack")');
      if(id==='birthday'){
        await page.tap('#bUse:has-text("Unfold")');
        assert.match(await page.innerText('#forestScene p'),/That’s the last inch/);
        for(let i=0;i<3;i++)await page.tap('#forestScene footer button');
        await page.waitForSelector('#quest:has-text("A place at the table")');
        const resumed=await page.evaluate(()=>__game.P.stats.lostForest);
        assert.equal(resumed.age,15);
        assert.equal(resumed.seen.cuffs,undefined);
        assert.equal(resumed.dawn.trust,undefined);
      }
      if(id==='family'){
        // Rush the first page, then interrupt the choice itself.
        await page.tap('#bUse:has-text("Trace")');
        await page.tap('#forestScene footer button');
        await page.waitForSelector('#forestScene.choice');
        await page.reload();
        await page.tap('#start.ready #tapGo');
        await page.tap('#forestScene.choice footer button:has-text("Leo")');
        await page.tap('#forestScene footer button:has-text("The following winter")');
        await page.waitForSelector('#forestScene',{state:'detached'});
        // Start one step from the south edge and walk out under normal controls.
        await page.evaluate(()=>Object.assign(__game.P,{x:416.5*16,y:207.98*16}));
        await page.keyboard.down('s');
        try{await page.waitForFunction(()=>__game.P.stats.lostForest.away)}
        finally{await page.keyboard.up('s')}
        // This route models leaving for a while. Let the footstep bank finish
        // loading before WebKit tears down the document on reload.
        if(!process.env.INSTANT_RETURN)await page.waitForTimeout(1500);
        await page.reload();
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('body.playing.eclipseRoam');
        const next=await page.evaluate(()=>{
          const {P}=__game,f=P.stats.lostForest;
          Object.assign(P,{x:f.storyPlace.x,y:f.storyPlace.y});
          return [f.age,f.seen.shadowMark,f.storyPlace.label,f.dawn.trust?.Leo,P.inv.wood];
        });
        assert.deepEqual(next,[15,'leo','Six places',1,7]);
        await page.tap('#bUse:has-text("Resume story")');
        await page.waitForSelector('#bUse:has-text("Unfold")');
        await page.tap('#bUse');
        assert.match(await page.innerText('#forestScene p'),/That’s the last inch/);
        console.log('Restored pending choice, walked off, returned to Lily with trust intact');
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
