// Use an isolated age-eight save. Toggle mid-line, rotate and reload.
// BASE=http://127.0.0.1:8317 node tools/hud-parity.cjs
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8317';
(async()=>{
 const {CHILD}=await import('../js/eclipse/childhood.js');
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  await p.route('**/js/game.js*',async r=>{
   const file=await r.fetch();
   await r.fulfill({response:file,body:await file.text()+'\nwindow.testLine=chat;'});
  });
  await p.addInitScript(beat=>{
   const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
   const child={v:6,intro:1,beat,cut7:1,i:0,said:{hare:'wide'}};
   const lostForest={campaign:true,edition:1,age:8,step:0,mode:'standard',child};
   localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:470.5*16,y:209.5*16,hp:100,maxHp:100,food:90,warm:100,day:1,t:.44,lvl:5,floor:1,inv:{},stats:{lostForest}}));
  },CHILD.findIndex(b=>b.leadHome));
  const resume=async()=>{
   await p.tap('#start.ready #tapGo');
   await p.waitForSelector('#boot',{state:'hidden'});
   await p.waitForSelector('#quest .obj');
   await p.waitForTimeout(850);
  };
  const line='Follow the path along the shore. I’m right behind you.';
  const check=async key=>{
   await p.waitForTimeout(380);
   const state=await p.evaluate(()=>{
    const one=s=>document.querySelector(s),box=e=>e.getBoundingClientRect();
    const visible=e=>box(e).width&&box(e).height&&getComputedStyle(e).visibility==='visible'&&+getComputedStyle(e).opacity;
    const text=s=>Array.from(document.querySelectorAll(s)).filter(visible).map(x=>x.innerText.trim());
    const speech=one('#subs .line:last-child'),r=box(speech);
    if(r.left<0||r.right>innerWidth+1||r.bottom>innerHeight||
       speech.scrollWidth>speech.clientWidth+1||speech.scrollHeight>speech.clientHeight+1)throw Error('Clipped subtitle');
    const overlaps=[...document.querySelectorAll('#quest,#clock,#pad,#mini,#bPhone,#bFocus,#useMore.on,#btns>button:not(.idle),#pframe')].filter(visible).filter(el=>{
     const b=box(el);
     return Math.min(r.right,b.right)-Math.max(r.left,b.left)>1&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1;
    }).map(e=>e.id);
    return {data:{quest:text('#quest .obj > b'),hint:text('#storyHint'),gps:text('#quest .gps'),speech:text('#subs .line'),actions:text('#bUse.hot,#useMore.on button'),buttons:[...document.querySelectorAll('#btns>button:not(.idle)')].filter(visible).map(e=>e.id),phase:JSON.parse(render_game_to_text()).objectiveHud},top:Math.round(r.top),height:innerHeight,overlaps,hidden:one('#bFocus').getAttribute('aria-pressed')};
   });
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+key+'.jpg'});
   console.log(key,JSON.stringify(state));return state;
  };
  await p.goto(base+'/play.html');await resume();
  const results=[];
  for(const [width,height] of [[435,640],[594,368],[640,435]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(510);
   await p.evaluate(msg=>testLine('Elias',msg),line);
   const a=await check(width+'-shown');await p.tap('#bFocus');
   const c=await check(width+'-hidden');results.push([a,c]);
   if(width!==640)await p.tap('#bFocus');
  }
  await p.reload();await resume();
  assert.equal(await p.getAttribute('#bFocus','aria-pressed'),'true');
  assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.child.said.hare),'wide');
  // A compact objective should stay compact through a toggle, and
  // opening its journal should still bring the directions back.
  await p.waitForSelector('#quest.brief',{timeout:25000});
  await p.tap('#bFocus');await p.waitForTimeout(350);
  assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).objectiveHud),'compact');
  await p.tap('#quest');await p.waitForSelector('#journal.open .jnow');await p.tap('#jClose');
  await p.waitForSelector('#quest #storyHint');
  assert.match(await p.innerText('#storyHint'),/shore/);
  for(const [a,c] of results){
   assert.equal(a.hidden,'false');assert.equal(c.hidden,'true');
   assert.deepEqual(a.data,c.data);
   assert.match(a.data.quest.join(' '),/Lead Elias home/i);
   assert.ok(a.data.speech.join(' ').includes(line));
   for(const v of [a,c]){assert.deepEqual(v.overlaps,[]);assert.ok(v.top>=0&&v.top<v.height/2)}
  }
  // The status stack and action positions change with hand
  // and UI scale. Check actual controls, not just the clock inset.
  const warning='If the forest calls your name, keep moving. Even if it sounds like me. Look for the lamplight by the birches.';
  for(const lefty of [false,true]){
   await p.evaluate(lefty=>{
    localStorage.setItem('pocketrealms.settings',JSON.stringify({ui:130,largeText:true,lefty}));
   },lefty);
   await p.reload();await resume();
   assert.ok(await p.locator('body.enlargedHud.largeText').count());
   assert.equal(await p.locator('body.lefty').count(),Number(lefty));
   for(const [width,height] of [[640,435],[594,368],[368,594],[390,620],[382,580]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(520);
    await p.screenshot(); // Flush mobile WebKit’s first paint at the new size.
    await p.evaluate(msg=>testLine('Elias',msg),warning);
    const state=await check(width+(lefty?'-left':'-right'));
    assert.equal(state.hidden,'false');
    assert.deepEqual(state.overlaps,[]);
    assert.ok(state.data.speech.join(' ').includes(warning));
    assert.ok(state.top>=0&&state.top<height/2);
   }
  }
  // Enlarged, either hand: a long line and every passing notice stay apart,
  // and the objective goes home once the speaker has finished.
  for(const lefty of [false,true]){
   const q=await b.newPage({viewport:{width:594,height:368},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   q.on('pageerror',e=>errors.push(e.message));
   await q.route('https://**',r=>r.abort());
   await q.route('**/js/game.js*',async r=>{
    const file=await r.fetch();
    await r.fulfill({response:file,body:await file.text()+'\nObject.assign(window,{testLine:chat,testBanner:banner,testSite:siteBanner,testToast:toast});'});
   });
   await q.addInitScript(({beat,lefty})=>{
    localStorage.setItem('pocketrealms.settings',JSON.stringify({ui:130,largeText:true,lefty}));
    const child={v:6,intro:1,beat,cut7:1,i:0,said:{hare:'wide'}};
    const lostForest={campaign:true,edition:1,age:8,step:0,mode:'standard',child};
    localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:470.5*16,y:209.5*16,hp:100,maxHp:100,food:90,warm:100,day:1,t:.44,lvl:5,floor:1,inv:{},stats:{lostForest}}));
   },{beat:CHILD.findIndex(b=>b.leadHome),lefty});
   await q.goto(base+'/play.html');
   await q.tap('#start.ready #tapGo');
   await q.waitForSelector('#boot',{state:'hidden'});
   await q.waitForSelector('#quest .obj');
   for(const [width,height] of [[594,368],[640,435]]){
    await q.setViewportSize({width,height});await q.waitForTimeout(600);
    const place=()=>q.locator('#quest').evaluate(e=>[e.getBoundingClientRect().x,e.getBoundingClientRect().y]);
    await q.screenshot(); // Read the new layout after WebKit has painted the rotation.
    const home=await place();
    await q.evaluate(({lefty,width})=>{
     testLine('Elias','If the forest calls your name, keep moving. Even if it sounds like me. Look for the lamplight by the birches.');
     // In the mirrored layout all three notices can arrive together.
     if(lefty||width===640)testSite('The Eastern Shore','The edge of what Elias allows');
     testBanner('DISCOVERED · 2/8','THE EASTERN SHORE','+22 XP','placeDiscovery');
     if(lefty||width===594)testToast('The Fen Maw prowls nearby. Keep to the lamplit path and stay close to Elias.');
    },{lefty,width});
    await q.waitForTimeout(700);
    const overlaps=await q.evaluate(()=>{
     const found=[...document.querySelectorAll('#subs .line:last-child,#pframe,#clock,#quest,#mini,#bPhone,#bFocus,#bUse.hot,#useMore.on>button,#btns>button:not(.idle),#banner.on,#siteBanner,#toast.on')]
      .map(e=>[e.id||e.className,e.getBoundingClientRect(),getComputedStyle(e)])
      .filter(([,b,c])=>b.width&&b.height&&c.visibility==='visible');
     const lost=found.filter(([,b])=>b.bottom>innerHeight+1||b.right>innerWidth+1).map(([a])=>'off:'+a);
     return lost.concat(found.flatMap(([a,r],i)=>found.slice(i+1).filter(([,b])=>Math.min(r.right,b.right)-Math.max(r.left,b.left)>1&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1).map(([b])=>a+'+'+b)));
    });
    assert.deepEqual(overlaps,[],width+(lefty?' lefty':''));
    await q.waitForSelector('#subs .line',{state:'detached',timeout:25000});
    await q.waitForTimeout(400);
    assert.deepEqual(await place(),home,'objective returns after speech');
   }
   await q.close();
  }
  assert.deepEqual(errors,[]);console.log('Live HUD parity, rotation and reload passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
