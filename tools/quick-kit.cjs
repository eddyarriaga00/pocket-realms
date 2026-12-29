// Isolated saves. The campaign quick kit: stow, draw, switch, eat, dim and fit.
// BASE=http://127.0.0.1:8317 node tools/quick-kit.cjs
const assert=require('node:assert/strict');
const engine=require('playwright')[process.env.BROWSER||'webkit'];
const base=process.env.BASE||'http://127.0.0.1:8317';
const KEY='pocketrealms.save.v2';
const slot=(mode,own,cur)=>({v:3,wv:3,name:'Aster',x:470.5*16,y:209.5*16,hp:60,maxHp:100,food:50,warm:100,day:1,t:.44,lvl:9,floor:1,inv:{berry:3,tonic:2},
 stats:{lostForest:{campaign:true,edition:1,age:15,step:11,awakened:true,mode,done:false,away:true,seen:{farewell:'wrist'}},wep:{cur,own,mag:{},res:{}}}});
async function start(b,save){
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 p.setDefaultTimeout(90000);
 p.errors=[];
 p.on('pageerror',e=>p.errors.push(e.message));
 await p.route('https://**',r=>r.abort());
 await p.route('**/js/game.js*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:await res.text()+`
    window.setHand=left=>{SET.lefty=left;applyUi()};window.leaveMeadow=()=>{
      const f=P.stats.lostForest;
      delete f.line;f.away=false;
      f.child={v:6,intro:1,ageNow:7,beat:1,cut7:1,i:0,said:{}};
      P.stats.wep.cur='fist';hotbar(true);renderQuest();
      const slots=()=>document.querySelector('#hbW').childElementCount;
      const during=slots();
      P.moving=true;P.y=221*16;keepToForest();hotbar();
      return [during,f.away,slots(),document.querySelector('#bStow').dataset.to];
    };
    window.hudIn=patch=>{
      Object.assign(P.stats.lostForest,patch);renderQuest();hotbar();
      const shown=id=>!!document.getElementById(id).getClientRects().length;
      return {weapons:[...document.querySelectorAll('#hbW [data-wep]')].map(e=>e.dataset.wep),
        shown:['bStow','bKit','pframe','fieldProgress','bCraft','mini','inv','hotbar'].filter(shown),
        stow:document.querySelector('#bStow').textContent};
    };`})});
 await p.addInitScript(([key,save])=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save))},[KEY,save]);
 await p.goto(base+'/play.html?nodive');
 await enter(p,!save.stats.lostForest);
 return p;
}
async function enter(p,classic=false){
 await p.tap('#start.ready #tapGo');
 await p.waitForSelector('#boot',{state:'hidden'});
 if(classic){
   await p.waitForSelector('body.scene #cineSkip');
   await p.tap('#cineSkip');await p.tap('[data-talk=accept]');await p.waitForTimeout(900);
   if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
 }
 await p.waitForSelector(classic?'#hotbar':'#bKit',{state:'visible'});
 await p.waitForTimeout(900);
}
// Scroll the weapon strip with the touch handler. Every weapon must be
// reachable at full size, including the ones beyond the initial three.
function checkGear(){
  const strip=document.querySelector('#hbW'),bad=[];
  const hit=t=>{
    const r=t.getBoundingClientRect();
    if(r.width<44||r.height<44||!t.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))bad.push(t.id||t.dataset.wep);
  };
  const bag=document.querySelector('#bBag').getBoundingClientRect(),craft=document.querySelector('#bCraft').getBoundingClientRect();
  if(Math.abs(bag.x-craft.x)>1||Math.abs(bag.bottom-craft.top)>10)bad.push('Bag position');
  for(const t of document.querySelectorAll('#hotbar button:not([hidden])')){
    if(!t.getClientRects().length)continue;
    if(t.dataset.wep){
      const a=t.getBoundingClientRect(),b=strip.getBoundingClientRect();
      const dx=a.left<b.left?a.left-b.left:a.right>b.right?a.right-b.right:0;
      if(Math.abs(dx)>1){
        for(const type of ['touchstart','touchmove','touchend']){
          const e=new Event(type,{bubbles:true,cancelable:true});
          const touch={identifier:87,clientX:type==='touchstart'?100:100-dx,clientY:b.top+20,target:t};
          Object.assign(e,{touches:type==='touchend'?[]:[touch],changedTouches:[touch]});
          strip.dispatchEvent(e);
        }
      }
    }
    hit(t);
  }
  return bad;
}
// Touch the former Fists and Gear positions. Follow the real stick handler,
// including release, with the drawer both open and closed.
function checkStick(){
  const left=document.body.classList.contains('lefty');
  for(const offset of [59,113]){
    const x=left?innerWidth-offset:offset,y=innerHeight-31;
    const target=document.elementFromPoint(x,y);
    if(target.closest('button,#hotbar,#quest'))return 'covered at '+x;
    for(const type of ['touchstart','touchmove','touchend']){
      const touch={identifier:819,clientX:x,clientY:type==='touchstart'?y:y-35,target};
      const event=new Event(type,{bubbles:true,cancelable:true});
      Object.assign(event,{touches:type==='touchend'?[]:[touch],changedTouches:[touch]});
      target.dispatchEvent(event);
      if(type==='touchmove'&&!document.querySelector('#pad.on.dir'))return 'drag blocked at '+x;
    }
    if(document.querySelector('#pad.on'))return 'stick held after release';
  }
  return 'ok';
}
(async()=>{
 const b=await engine.launch({executablePath:process.env.WEBKIT});
 try{
  for(const mode of ['standard','hardcore']){
   // Modern gear stays in the save but never reaches the story's kit.
   const p=await start(b,slot(mode,['fist','blade','twin','bow','charm','luna','nova','bat','pistol','rifle'],'blade'));
   assert.equal(await p.isVisible('#hotbar'),false);
   assert.deepEqual(await p.$$eval('#hbW [data-wep]',els=>els.map(e=>e.dataset.wep)),['blade','twin','bow','charm','luna','nova']);
   const held=()=>p.evaluate(()=>__game.P.wep);
   const open=()=>p.evaluate(()=>document.querySelector('#hotbar').classList.contains('open'));

   await p.tap('#bKit');await p.tap('#bStow');assert.equal(await held(),'fist');
   await p.tap('#bKit');await p.tap('#bStow');assert.equal(await held(),'blade');
   await p.tap('#bKit');assert.equal(await open(),true);
   await p.tap('#hbW [data-wep=twin]');
   assert.equal(await held(),'twin');assert.equal(await open(),false);
   await p.tap('#bKit');await p.tap('#bStow');await p.tap('#bKit');await p.tap('#bStow');assert.equal(await held(),'twin');
   const food=await p.textContent("#bEat em");
   await p.tap("#bKit");await p.tap("#bEat");
   await p.waitForFunction(n=>document.querySelector("#bEat em").textContent!==n,food);
   assert.equal(await open(),false);
   const tonic=await p.textContent('#bTonic em');
   await p.tap('#bKit');await p.tap('#bTonic');
   await p.waitForFunction(n=>+document.querySelector('#bTonic em').textContent===n-1,+tonic);
   assert.equal(await open(),false);
   await p.tap('#bKit');await p.tap('#bKit');assert.equal(await open(),false);
   // A chapter card takes the hands: the tray folds and neither button acts.
   await p.tap('#bKit');
   await p.evaluate(()=>document.body.append(Object.assign(document.createElement('i'),{id:'chapCard'})));
   await p.waitForFunction(()=>!document.querySelector('#hotbar').classList.contains('open'));
   await p.tap('#bKit');
   assert.equal(await held(),'twin');assert.equal(await open(),false);
   await p.evaluate(()=>document.querySelector('#chapCard').remove());

   for(const [width,height,lefty] of [[320,568],[390,844],[435,640],[640,435],[669,951],[951,669],[844,390],[844,390,true]]){
    await p.setViewportSize({width,height});
    await p.waitForFunction(w=>innerWidth===w,width);
    await p.screenshot(); // Flush WebKit's media queries after rotating.
    await p.evaluate(on=>setHand(on),!!lefty);
    await p.waitForTimeout(600);
    for(const wide of [false,true]){
     // Pinned, so a slow frame cannot expire it between the two checks.
     await p.evaluate(()=>{document.querySelector('#subs').innerHTML='<div class="line in"><b>Elias</b> <span>Follow the path along the shore. I am right behind you.</span></div>'});
     await p.waitForTimeout(400);
     if(wide)await p.tap('#bKit');
     const bad=await p.evaluate(wide=>{
      const box=e=>e.getBoundingClientRect(),shown=e=>box(e).width&&getComputedStyle(e).visibility==='visible'&&+getComputedStyle(e).opacity>0;
      const tiles=[...document.querySelectorAll('#hotbar button')].filter(shown),out=[];
      if(tiles.length!==(wide?11:0))out.push('tiles '+tiles.length);
      for(const t of tiles){
       const r=box(t),id=t.id||t.dataset.wep;
       if(r.width<44||r.height<44)out.push(id+' small '+Math.round(r.width)+'x'+Math.round(r.height));
       if(t.dataset.wep)continue; // checked by scrolling below
       if(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight)out.push(id+' offscreen');
       if(!t.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))out.push(id+' covered');
      }
      // Open or closed, the kit shares no space with a live control or text.
      const gear=document.querySelector('#bKit'),g=box(gear);
      if(!shown(gear)||g.width<44||g.height<44||!gear.contains(document.elementFromPoint(g.x+g.width/2,g.y+g.height/2)))out.push('gear blocked');
      if(!!shown(document.querySelector('#hotbar'))!==wide)out.push('wrong tray state');
      if(!shown(document.querySelector('#pad')))out.push('stick missing');
      const kit=wide?[document.querySelector('#hotbar')]:[gear];
      if(!document.querySelector('#subs .line'))out.push('no subtitle');
      for(const el of document.querySelectorAll('#btns>button:not(.idle),#useMore.on,#quest,#clock,#mini,#pframe,#pad,#bFocus,#bPhone,#subs .line')){
       if(!shown(el))continue;
       const o=box(el);
       for(const t of kit){
        const r=box(t);
        if(Math.min(r.right,o.right)-Math.max(r.left,o.left)>1&&Math.min(r.bottom,o.bottom)-Math.max(r.top,o.top)>1)out.push(t.id+' overlaps '+(el.id||el.className));
       }
      }
      return out;
     },wide);
     assert.deepEqual(bad,[],`${mode} ${width}x${height}${lefty?' lefty':''}${wide?' open':''}`);
     if(wide)assert.deepEqual(await p.evaluate(checkGear),[],mode+" reachable tiles");
     if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/${mode}-${width}x${height}${lefty?'-lefty':''}${wide?'-open':''}.png`});
     if(wide)await p.tap('#bKit');
    }
   }

   // The campaign's ordinary button style must not mask a latched sprint.
   const sprint=p.locator('#bSprint'),dash=p.locator('#bDash');
   assert.equal((await sprint.innerText()).trim(),'Sprint');
   assert.equal((await dash.innerText()).trim(),'Dash');
   const fill=()=>sprint.evaluate(el=>getComputedStyle(el).backgroundImage);
   const idle=await fill();
   await sprint.tap();
   assert.equal(await sprint.getAttribute('aria-pressed'),'true');
   assert.notEqual(await fill(),idle);
   await sprint.tap();
   assert.equal(await sprint.getAttribute('aria-pressed'),'false');
   assert.equal(await fill(),idle);
   const strength=()=>p.evaluate(()=>+getComputedStyle(document.querySelector('#hotbar')).opacity);
   assert.equal(await strength(),1);await p.tap('#bFocus');assert.ok(Math.abs(await strength()-.6)<.01);
   await p.tap('#bKit');assert.equal(await open(),true);
   await p.touchscreen.tap(420,150);assert.equal(await open(),false);
   await p.tap('#bKit');await p.tap('#bPhone');await p.waitForFunction(()=>!document.querySelector('#hotbar').classList.contains('open'));
   assert.deepEqual(p.errors,[]);
   await p.close();
  }
  // Even a bare campaign list is granted the story kit, so Draw always works.
  // A reload also forgets the last weapon drawn before it.
  const p=await start(b,slot('standard',['fist'],'fist'));
  await p.tap('#bKit');await p.tap('#bStow');
  const first=await p.evaluate(()=>__game.P.wep);
  assert.ok(first!=='fist');
  await p.tap('#bKit');await p.tap('#hbW [data-wep=charm]');await p.tap('#bKit');await p.tap('#bStow');
  await p.reload();await enter(p);
  await p.tap('#bKit');await p.tap('#bStow');assert.equal(await p.evaluate(()=>__game.P.wep),first);
  assert.deepEqual(p.errors,[]);
  await p.close();
  // Stepping away from the crickets unlocks the belt even with fists still selected.
  const young=slot('standard',['fist','blade','twin','bow','charm'],'fist');
  Object.assign(young,{x:440.5*16,y:231*16});
  Object.assign(young.stats.lostForest,{age:7,step:0,awakened:false,seen:{},child:{beat:0,ageNow:7,done:false}});
  const child=await start(b,young);
  assert.deepEqual(await child.evaluate(()=>leaveMeadow()),[0,true,4,'blade']);
  assert.deepEqual(child.errors,[]);
  await child.close();
  // Story, college and the crickets share the tray, vitals and XP with free roam.
  const story=await start(b,slot('standard',['fist','blade','twin','bow','charm'],'fist'));
  const hud=patch=>story.evaluate(patch=>hudIn(patch),patch);
  const common=['bKit','pframe','fieldProgress','mini'];
  for(const [patch,weapons,stow] of [
    [{away:false,step:11},['blade','twin','bow','charm'],'Draw'],
    [{away:false,step:1,age:12,awakened:false},['bow'],'Draw'],
    [{away:false,step:0,age:7,child:{v:6,intro:1,ageNow:7,beat:1,cut7:1,i:0,said:{}}},[],'Fists'],
    [{away:false,step:11,age:18,child:null,college:{},done:true},['blade','twin','bow','charm'],'Draw'],
  ]){
    const seen=await hud(patch);
    assert.deepEqual(seen.weapons,weapons,JSON.stringify(patch));
    assert.deepEqual(seen.shown,common,JSON.stringify(patch));
    assert.equal(seen.stow,stow);
  }
  // Back to the same story kit, then use a tonic and reach every tile both ways up.
  await hud({away:false,step:11,age:15,awakened:true,child:null,college:null,done:false});
  for(const [width,height,lefty] of [[435,640],[640,435],[669,951],[951,669,true]]){
    await story.setViewportSize({width,height});
    await story.evaluate(on=>setHand(on),!!lefty);
    await story.waitForTimeout(600);
    assert.equal(await story.evaluate(checkStick),'ok');
    await story.tap('#bKit');
    assert.equal(await story.evaluate(checkStick),'ok');
    assert.equal(await story.locator('#hotbar button:visible').count(),9);
    assert.deepEqual(await story.evaluate(checkGear),[],`story ${width}x${height}`);
    await story.tap('#bKit');
  }
  const stock=+await story.textContent('#bTonic em');
  await story.tap('#bKit');await story.tap('#bTonic');
  await story.waitForFunction(n=>+document.querySelector('#bTonic em').textContent===n,stock-1);
  await story.tap('#bKit');await story.tap('#bCraft');
  await story.waitForSelector('#bag .recipeBook',{state:'visible',timeout:5000});
  assert.equal(await story.getAttribute('#bKit','aria-expanded'),'false');
  assert.deepEqual(story.errors,[]);
  await story.close();
  // Classic keeps its belt and never shows the pair.
  const old=await start(b,{v:3,wv:3,name:'Coast tester',x:2984,y:2942,hp:100,maxHp:100,food:90,warm:100,inv:{berry:3},lvl:1,floor:1,t:.31,day:1,stats:{opening:{done:true,page:0}}});
  assert.equal(await old.isVisible('#bStow'),false);assert.equal(await old.isVisible('#bKit'),false);
  assert.equal(await old.isVisible('#hbW [data-wep=blade]'),true);assert.equal(await old.isVisible('#bEat'),true);
  await old.tap('#hbW [data-wep=blade]');
  assert.equal(await old.evaluate(()=>__game.P.wep),'fist');
  assert.deepEqual(old.errors,[]);
  console.log('Quick kit passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
