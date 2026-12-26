// Touch an isolated returning save, including a player marker and an older child state.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const width of [435,640]){
      const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width,height:1075-width},serviceWorkers:'block'});
      const errors=[];
      p.setDefaultTimeout(13000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      const snap=async label=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+label+width+'.png'})};
      const slot='pocketrealms.save.v2';
      const save=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),slot);
      await p.addInitScript(key=>{
        if(localStorage.getItem(key))return;
        const child={v:6,intro:true,beat:1,i:2,keptJar:true,said:{},seen:{}};
        const lostForest={campaign:true,edition:1,age:12,step:0,mode:'standard',away:true,child,
          storyPlace:{x:438.4*16,y:238.4*16,label:'the cricket meadow'}};
        const stats={lostForest,marks:{1:{x:412,y:180,label:'Camp',field:'material'}},festDay:new Date().toDateString()};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,name:'Ren',x:443.6*16,y:251.4*16,
          hp:100,maxHp:100,food:90,warm:94,lvl:4,xp:12,day:4,t:.17,inv:{berry:3,cooked:2},stats}));
      },slot);
      const go=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForFunction(()=>window.__r3?.camera&&window.__game&&!__game.paused,null,{timeout:45000});
      };
      const guide=async()=>{
        await p.tap('#bPhone');await p.waitForTimeout(300);await snap('pause');
        await p.tap('#ecPause [data-p=guide]');
        const state=await p.evaluate(()=>JSON.parse(render_game_to_text()));
        assert.ok(state.fieldGuide&&state.paused&&!state.privateSystem);
        assert.ok(await p.locator('.trailHelp').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      };
      try{
        await p.goto(base+'/play.html',{waitUntil:'domcontentloaded'});
        await p.waitForSelector('#start.ready');
        const before=await save();
        await p.tap('#bHelp');
        assert.equal(await p.inputValue('.startGuide select'),'child');
        await snap('help');
        for(const [key,verb] of Object.entries({child:'Catch',canon:'Light',age13:'Mend',age14:'Trace',age15:'Unfold',age16:'Study',age17:'Check',age18:'Collect'})){
          await p.selectOption('.startGuide select',key);
          assert.ok((await p.innerText('.startGuide p')).includes(verb));
        }
        await p.tap('#helpPop details:last-of-type summary');
        assert.ok(await p.locator('#helpPop').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        await p.tap('#helpPop [data-back]');
        assert.deepEqual(await save(),before);
        await go();await guide();
        const read=async()=>{
          const page=p.locator('.trailHelp .guideRecall');
          assert.equal(await page.getAttribute('open'),null);
          const checkpoint=(await save()).stats.lostForest;
          await page.locator('summary').tap();
          assert.match(await page.innerText(),/light burning outside/);
          assert.deepEqual((await save()).stats.lostForest,checkpoint);
        };
        await read();await snap('field');
        assert.match(await p.innerText('.trailHelp'),/cricket meadow/);
        await p.tap('.trailHelp [data-p=back]');
        assert.ok(await p.evaluate(()=>__game.paused));
        await p.tap('#ecPause [data-p=guide]');
        p.once('dialog',d=>d.dismiss());await p.tap('[data-p=returnPin]');
        assert.equal((await save()).stats.marks[1].label,'Camp');
        assert.ok(await p.isVisible('.trailHelp'));
        p.once('dialog',d=>d.accept());await p.tap('[data-p=returnPin]');
        assert.equal((await save()).stats.marks[1].field,'storyRoad');
        assert.ok(await p.evaluate(()=>!__game.paused));
        await p.reload({waitUntil:'domcontentloaded'});await go();
        assert.equal((await save()).stats.marks[1].field,'storyRoad');
        // Stage the long walk only, leaving arrival, the guide and resumption to the game.
        await p.evaluate(()=>{const player=__game.P,spot=player.stats.lostForest.storyPlace;player.x=spot.x;player.y=spot.y+16});
        await p.waitForSelector('#bUse:has-text("Resume story")');
        await guide();
        assert.match(await p.innerText('.trailHelp'),/Back on the trail/i);
        assert.equal(await p.locator('[data-p=returnPin]').count(),0);
        await p.tap('.trailHelp [data-p=resume]');
        await p.locator('#bUse,#useMore button').filter({hasText:'Resume story'}).first().tap();
        await p.waitForFunction(()=>!__game.P.stats.lostForest.away&&!__game.paused);
        await guide();
        assert.equal(await p.locator('[data-p=returnPin]').count(),0);
        assert.match(await p.innerText('.trailHelp'),/Tap Listen/);
        await p.evaluate(()=>document.body.classList.add('largeText'));
        await read();await snap('resumed');
        assert.ok(await p.locator('#ecPause').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        await p.tap('.trailHelp [data-p=resume]');
        const f=(await save()).stats.lostForest;
        assert.equal(f.child.i,2);
        assert.equal((await save()).name,'Ren');
        assert.deepEqual(errors,[]);
        console.log(width,'age previews, preserve and replace mark, reload, resume and guide passed');
      }catch(e){await snap('error');console.error(errors);throw e}
      finally{await p.close()}
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
