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
    const overlaps=[...document.querySelectorAll('#quest,#mini,#bPhone,#bFocus,#useMore.on,#btns>button:not(.idle),#pframe')].filter(visible).filter(el=>{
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
  for(const width of [435,640]){
   await p.setViewportSize({width,height:1075-width});await p.waitForTimeout(510);
   await p.evaluate(msg=>testLine('Elias',msg),line);
   const a=await check(width+'-shown');await p.tap('#bFocus');
   const c=await check(width+'-hidden');results.push([a,c]);
   if(width===435)await p.tap('#bFocus');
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
  assert.deepEqual(errors,[]);console.log('Live HUD parity, rotation and reload passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
