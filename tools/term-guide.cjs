// A legacy graduate outside town, without the transient arrival flag.
// Exercise the real HUD and journal in a disposable WebKit context.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await browser.newPage({viewport:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  p.setDefaultTimeout(25000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(/frame failed|shader error|save could not/i.test(e.text()))errors.push(e.text())});
  await p.route('https://**',r=>r.abort());
  await p.route('**/game.js*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:await response.text()+`
      window.lessonProbe={
        cache(){
          const available=world.objects.filter(o=>o.type==='cache'&&!o.gone&&!cacheOpen(o));
          return available.sort((a,b)=>dist(a,P)-dist(b,P))[0]?.id;
        },
        read(){
          renderQuest();
          const target=questTarget();
          return [storyNow()?.id,$('#quest .obj > b')?.textContent,target?.id||target?.kind||null,P.stats.trackedQuest||null];
        },
        stage(index,active){
          const done={},on={};
          for(let i=1;i<index;i++)done['s'+i]=1;
          if(active)on['s'+index]={base:0};
          P.stats.nq={done,on};
          P.stats.k={wolf:0,slime:0};
          delete P.stats.trackedQuest;
          renderQuest();
        },
        side(){
          nq().on.i1={base:0};
          trackRequest('i1');
          save(true);
        }
      };`});
  });
  await p.addInitScript(()=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const lostForest={age:18,edition:1,campaign:true,step:21,done:true,college:true,mode:'standard',seen:{dispatch:true,measure:true}};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:6664,y:3244,hp:100,maxHp:100,food:92,warm:100,
      inv:{wood:7,tonic:2,berry:3},lvl:9,xp:26,blade:1,floor:1,t:.31,day:2,stats:{lostForest,wep:{cur:'bow'},opening:{done:false,page:1}}}));
  });
  const read=()=>p.evaluate(()=>lessonProbe.read());
  const start=async()=>{
    await p.tap('#start.ready #tapGo');
    await p.waitForSelector('body.playing #boot.out',{state:'attached'});
    await p.waitForTimeout(950);
  };
  const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg'})};
  await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
  await start();
  const offers=['ilsa','bram','pell','nettle','ilsa','bram','nettle'];
  const tasks=[/Record slime readings 0\/3/,/Set up camp/,/Gather slime gel/,/Find a hidden cache/,/Hunt rime wolves/,/Forge an Iron Blade/,/sparring partner/];
  assert.deepEqual(await read(),['s1','Meet Ilsa at the register','ilsa',null]);
  for(const [width,height] of [[435,640],[640,435]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(500);
    await shot('term-hud-'+width);
    await p.keyboard.press('b');
    await p.tap('.tabs button[data-tab=system]');
    await p.tap('[data-view=settings][data-value=help]');
    await p.tap('#bag .guideRecall summary');
    assert.match(await p.innerText('#bag .guideRecall p'),/scholarship/);
    await shot('term-guide-'+width);
    await p.tap('#bagClose');
    for(const left of [false,true]){
      await p.evaluate(left=>document.body.classList.toggle('lefty',left),left);
      await p.waitForTimeout(300);
      const overlaps=await p.evaluate(()=>{
        const all=[...document.querySelectorAll('#btns>button:not(.idle),#zoomPill button,#bPhone,#bFocus,#bEat,#bTonic,#bBoard,#hbW,#quest')].filter(e=>e.offsetWidth&&getComputedStyle(e).visibility!=='hidden');
        const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
        return all.flatMap((a,i)=>all.slice(i+1).filter(b=>overlap(a.getBoundingClientRect(),b.getBoundingClientRect())).map(b=>[a.id,b.id]));
      });
      assert.deepEqual(overlaps,[]);
    }
    await p.evaluate(()=>document.body.classList.remove('lefty'));
    await p.tap('#quest');await p.waitForSelector('#journal.open #jBody[data-page=story] .jnow');
    assert.match(await p.locator('#jBody .jnow').innerText(),/Meet Ilsa/i);
    await p.waitForTimeout(450);
    await shot('term-journal-'+width);
    await p.tap('#jClose');
  }
  for(let i=1;i<=7;i++){
    await p.evaluate(i=>lessonProbe.stage(i,false),i);
    const [id,title,npc,pin]=await read();
    assert.equal(id,'s'+i);assert.equal(npc,offers[i-1]);assert.equal(pin,null);assert.match(title,new RegExp(npc,'i'));
    await p.evaluate(i=>lessonProbe.stage(i,true),i);
    const task=await read();
    console.log(id,title,task[1]);
    assert.match(task[1],tasks[i-1]);assert.equal(task[3],null);
    if(i===4){
      // Nettle points to the nearest unopened cache on this island.
      const nearest=await p.evaluate(()=>lessonProbe.cache());
      assert.ok(Number.isInteger(nearest));
      assert.equal(task[2],nearest);
    }
    if([2,6,7].includes(i))assert.equal(task[2],null);
  }
  await p.tap('#quest');
  await p.waitForSelector('#journal.open #jBody[data-page=story] .jnow');
  assert.match(await p.locator('#jBody .jtask').innerText(),/sparring partner/i);
  await p.tap('#jBody .jnow summary');
  await p.waitForSelector('#jBody .jnow details[open] p');
  await p.tap('#jClose');
  await p.evaluate(()=>{__game.P.stats.partied=1});
  assert.match((await read())[1],/Win a duel/);
  await p.evaluate(()=>{__game.P.stats.duels=1});
  assert.deepEqual(await read(),['s7','Return to Nettle 2/2','nettle',null]);
  await p.evaluate(()=>lessonProbe.side());
  await p.reload();await start();
  const pinned=await read();
  assert.match(pinned[1],/Twelve Muddy Boots 0\/5/);assert.equal(pinned[3],'i1');
  await p.tap('#quest');await p.waitForSelector('#journal.open #jBody[data-page=tasks]');
  await p.tap('#jBody [data-jtrack=i1]');
  await p.tap('#jClose');
  assert.deepEqual(await read(),['s7','Return to Nettle 2/2','nettle',null]);
  assert.deepEqual(errors,[]);
  console.log('First-term objectives, journal, both layouts, pinned errand and return passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
