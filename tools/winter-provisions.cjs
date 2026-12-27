// Only this new WebKit context gets the partial save. Resume a notebook page
// while the black edge errand is active, with no record of the basket choice.
const {webkit}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.setDefaultTimeout(60000);
    const errors=[],base=process.env.BASE||'http://127.0.0.1:8203';
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/frame failed|shader error|checkpoint failed|save could not/i.test(m.text()))errors.push(m.text())});
    await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    await p.addInitScript(()=>{
      const key='pocketrealms.save.v2';
      if(localStorage.getItem(key))return;
      const lostForest={campaign:true,edition:1,age:12,step:5,cottagePage:'moon',keepsake:'book',cuts:3,
        mode:'standard',seen:{farewell:'wrist',railHome:true},dawn:{intro:1,road:1},household:{slack:true,tug:true},
        winter:{tea:'2',bread:'1',index:8,step:1,beat:0,active:true}};
      localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Shibu',x:440.5*16,y:201.9*16,hp:100,maxHp:100,
        food:92,warm:100,inv:{wood:7,tonic:2,berry:3},lvl:9,xp:26,blade:1,floor:1,t:.31,day:2,stats:{lostForest}}));
    });
    const shot=async name=>{
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'});
    };
    const start=async()=>{
      await p.tap('#start.ready #tapGo');
      await p.waitForSelector('body.playing #boot.out',{state:'attached'});
    };
    const open=async()=>{
      await p.evaluate(()=>__game.openJournal('story'));
      await p.waitForSelector('#journal.open');
      assert.doesNotMatch(await p.innerText('#jBody'),/covered basket|packed both rolls|left a roll/);
    };
    const card=p.locator('#jBody .winterSupplies'),tea=card.locator('[data-winter=tea]'),bread=card.locator('[data-winter=bread]');
    const center=async()=>{
      await card.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
      await p.waitForTimeout(300);
    };
    const check=async(hp,tea,bread)=>{
      const actual=await p.evaluate(()=>{
        const s=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
        return [s,__game.P].map(player=>{
          const f=player.stats.lostForest,w=f.winter;
          return [player.hp,w.tea,w.bread,w.index,w.step,w.active,f.cottagePage,w.gift||null];
        });
      });
      for(const a of actual)assert.deepEqual(a,[hp,tea,bread,8,1,true,'moon',null]);
    };
    await p.goto(base+'/play.html');
    await start();
    await p.evaluate(()=>Object.assign(__game.P,{x:440.5*16,y:201.9*16,vx:0,vy:0}));
    await p.locator('#bUse,#useMore button').filter({hasText:'Inside'}).first().tap();
    await p.waitForFunction(()=>__game.ROOM.chapter==='keeperHome');
    await p.waitForTimeout(950);
    await open();await center();
    assert.match(await card.innerText(),/Full health/);
    assert.ok(await tea.isDisabled()&&await bread.isDisabled());
    await tea.tap({force:true});await check(100,2,1);
    await shot('full');
    await p.tap('#jClose');
    await p.setViewportSize({width:640,height:435});
    await p.evaluate(()=>__game.P.hp=70);
    await open();
    const notes=p.locator('#jBody details').first();
    await notes.locator('summary').first().tap();await center();
    assert.match(await bread.innerText(),/\+17 HP/);
    const box=await bread.boundingBox();
    await bread.tap();
    await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
    await check(87,2,0);
    assert.equal(await bread.count(),0);
    assert.equal(await notes.evaluate(el=>el.open),true);
    assert.match(await tea.innerText(),/\+13 HP/);
    await shot('bread');
    await tea.tap();await check(100,1,0);
    assert.match(await card.innerText(),/\+13 HP · Full health/);
    await shot('tea');
    await p.evaluate(()=>{
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await p.reload();await start();await check(100,1,0);
    await p.evaluate(()=>Object.assign(__game.P,{x:439.5*16,y:211.3*16,hp:62,vx:0,vy:0}));
    await p.waitForTimeout(750);
    assert.doesNotMatch(await p.innerText('#hud'),/Unwrap/i);
    await open();await center();await tea.tap();
    await check(91,0,0);
    assert.match(await card.innerText(),/No fever tea left/);
    assert.equal(await tea.count(),0);
    await shot('empty');
    await p.reload();await start();await check(91,0,0);await open();
    assert.equal(await card.count(),0);
    assert.deepEqual(errors,[]);
    console.log('Winter provisions passed in both views with two reloads');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
