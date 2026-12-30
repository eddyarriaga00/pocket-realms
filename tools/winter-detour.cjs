// Isolated saves. Resume a chime sequence from free roam with a Glassback nearby.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const term of process.argv.includes('--winter')?[false]:[false,true]){
      const p=await browser.newPage({viewport:term?{width:435,height:640}:{width:640,height:435},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      p.setDefaultTimeout(25000);
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(term=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,mode:'standard',age:12,step:5,cuts:3,away:true,
          dawn:{intro:1,road:1},seen:{railHome:true},winter:{index:6,step:1,beat:1,active:true,tea:'1'}};
        if(term)Object.assign(lostForest,{age:18,step:21,away:false,done:true,college:true,
          winter:{index:10,gift:'share',bread:1,tea:0}});
        // The free-roam Glassback only spawns after dark.
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:term?6664:443.1*16,
          y:term?3244:218.6*16+18,hp:51,maxHp:100,food:70,warm:80,inv:{wood:7},lvl:6,
          floor:1,t:.87,day:2,stats:{lostForest}}));
      },term);
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
        await p.waitForTimeout(600);
      };
      const winter=()=>p.evaluate(()=>__game.P.stats.lostForest.winter);
      const open=async()=>{
        await p.evaluate(()=>__game.openJournal('story'));
        await p.waitForSelector('#journal.open');
      };
      const shot=async id=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'.jpg'})};
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();
      if(!term){
        await p.waitForFunction(()=>__game.G3.enemies.some(e=>e.kind==='glassback'&&!e.dead));
        console.log('Free-roam Glassback present');
      }
      await open();
      if(!term){
        const note=await p.innerText('#jBody .jnow');
        assert.match(note,/Weather glass/i);
        assert.equal((note.match(/Resume story/gi)||[]).length,1,note);
        assert.doesNotMatch(note,/Lost Forest cottage/i);
      }
      const key=term?'bread':'tea';
      const hp=()=>p.evaluate(()=>__game.P.hp);
      const before=await hp();
      assert.equal(await p.locator('[data-winter=toggle]').count(),0);
      await p.tap('#jBody [data-winter='+key+']');
      assert.equal(await hp(),before+(term?15:25));
      assert.equal((await winter())[key],0);
      assert.equal(await p.locator('[data-winter='+key+']').count(),0);
      if(!term){
        await p.tap('#jClose');
        await p.tap('#bUse:has-text("Resume story")');
        await p.waitForSelector('body.forestPath #quest:has-text("Next: Ice")');
        await p.waitForFunction(()=>!__game.G3.enemies.some(e=>e.great));
        const tap=label=>p.tap(':is(#bUse,#useMore button):has-text("'+label+'")');
        const checkNotice=async text=>{
          await p.waitForSelector('#toast.on:has-text("'+text+'")');
          assert.deepEqual(await p.evaluate(()=>{
            const t=document.querySelector('#toast').getBoundingClientRect();
            const controls='.pframe,#quest,#bFocus,#bPhone,#bRide,#bUse,#useMore button,#siteBanner';
            return [...document.querySelectorAll(controls)].filter(el=>{
              const b=el.getBoundingClientRect();
              return Math.min(t.right,b.right)>Math.max(t.left,b.left)&&
                Math.min(t.bottom,b.bottom)>Math.max(t.top,b.top);
            }).map(el=>el.id||el.className||el.innerText);
          }),[],'Winter feedback must leave the objective and controls clear');
        };
        await tap('Amber'); // wrong, restart the tune only
        assert.equal((await winter()).beat,0);
        // Capturing a screenshot can itself fix a stale WebKit media query.
        // Hit-test the rendered buttons before the first capture after each turn.
        for(const [width,height] of [[435,640],[640,435],[594,368],[535,336],[435,640],[568,320]]){
          await p.setViewportSize({width,height});
          await p.waitForTimeout(350);
          const buttons=await p.evaluate(()=>[...document.querySelectorAll('#useMore button,#bUse')].map(b=>{
            const r=b.getBoundingClientRect();
            const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
            return b.contains(hit)?'ok':b.innerText+' blocked by '+(hit?.id||hit?.tagName||'screen edge');
          }));
          assert.deepEqual(buttons,['ok','ok','ok'],'chime keys after rotation to '+width+'×'+height);
          await tap('Amber');
          await checkNotice('sour note');
          await p.waitForSelector('#storyHint:has-text("Next: Violet (1/4)")');
          await shot('chimes-'+width);
        }
        // Focus lifts the objective into the same row as the feedback.
        await p.tap('#bFocus');
        await tap('Amber');
        await checkNotice('sour note');
        await p.waitForSelector('#quest .gps:has-text("Here")');
        await shot('chimes-focus');
        await tap('Violet');await tap('Ice');
        assert.equal((await winter()).beat,2);
        await checkNotice('Ice');
        await p.setViewportSize({width:435,height:640});
      }
      await p.reload();await start();
      assert.equal((await winter())[key],0);
      assert.equal(await p.evaluate(()=>__game.P.inv.wood),7);
      if(!term){
        await p.waitForSelector('#quest:has-text("Next: Violet")');
        await shot('portrait-chimes');
        await p.tap('#useMore button:has-text("Violet")');
        await p.tap('#bUse:has-text("Amber")');
        await p.waitForSelector('#quest:has-text("Brace the door")');
        assert.deepEqual([(await winter()).index,(await winter()).step],[6,2]);
        assert.ok(await p.evaluate(()=>!__game.P.stats.great?.[1]&&!__game.G3.enemies.some(e=>e.great)));
      }
      assert.deepEqual(errors,[]);
      console.log(term?'College roll and reload passed':'Tea, return, wrong note, rotation, reload and chimes passed');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
