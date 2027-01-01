// Every door through the live prompt, on isolated browser storage.
// BASE=http://127.0.0.1:48252 node tools/lodgings-doors.cjs
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:48252';

async function open(browser,{floor=1,story=true,mode='standard',step=5,age=12,away=true,done=false}={}){
  const page=await browser.newPage({viewport:floor%2===0||step===12?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  page.setDefaultTimeout(60000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',r=>r.abort());
  await page.route('**/game.js*',async r=>{
    const res=await r.fetch();
    await r.fulfill({response:res,body:await res.text()+`
      window.probe={offers(){const a=useAction();return [a,...useMore(a)]},take:a=>use(a),
        get walking(){return !!(doorWalk||matWalk)||performance.now()<doorTapGuard},get skate(){return SKATE}};`});
  });
  const lostForest=story?{campaign:true,edition:1,mode,step,age,away,done,dawn:{intro:1,road:1},child:{done:true,said:{}},seen:{}}:undefined;
  await page.addInitScript(save=>{
    const key='pocketrealms.save.v2';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(save));
  },{v:3,wv:3,name:'Aster',x:440.5*16,y:203*16,hp:100,maxHp:100,food:90,warm:100,inv:{wood:7,coin:50},
    lvl:4,floor,maxFloor:floor,t:.31,day:1,stats:{lostForest}});
  await page.goto(base+'/play.html?nogate');
  const resume=async()=>{
    await page.tap('#start.ready #tapGo');
    await page.waitForSelector('body.playing #boot.out',{state:'attached'});
  };
  await resume();
  return {page,errors,resume};
}

// Stand on each doorstep, take the offered prompt, then take the offered exit.
const sweep=(page,classic)=>page.evaluate(async classic=>{
  const {facadeHouses,villageHouses}=await import('/js/eclipse/lodgings.js');
  const {inWard,inClearing}=await import('/js/eclipse/forest.js');
  const {buildingDoor}=await import('/js/footprints.js');
  const g=__game,f=g.P.stats.lostForest,w=g.world,bad=[];
  const doors=g.FLOOR===1?[...w.sites,...(inClearing(f)?villageHouses:[]),
      ...facadeHouses.filter(o=>(f?.away||f?.done)&&o.ward===!!inWard(f))]:
    w.objects.filter(o=>o.rect);
  // The keeper's home uses the actual steps over the mat in both directions.
  async function settle(){
    const end=performance.now()+5000;
    while(probe.walking&&performance.now()<end)await new Promise(requestAnimationFrame);
    if(probe.walking)throw Error('Door crossing stalled');
  }
  for(const o of doors){
    const d=o.door||buildingDoor(o,16);
    const own=classic&&(o.kind==='home'||o.kind==='store');
    const inside=()=>own?(o.kind==='home'?g.HOME.inside:g.KON.inside):g.room.inside;
    g.P.x=d.x;g.P.y=d.y;
    const offers=probe.offers(),want=own?(o.kind==='home'?['Tour','Home']:['Shop']):['Enter'];
    const action=offers.find(a=>want.includes(a.k));
    if(!action){bad.push([o.kind||o.name||o.type,'not offered',offers.map(a=>a.k)]);continue}
    probe.take(action);if(probe.walking)await settle();
    if(!inside()){bad.push([o.kind||o.name||o.type,'did not open']);continue}
    if(own&&o.kind==='store'){g.KON.leave();}
    else{
      const room=own?g.HOME:g.room,out=room.exitPoint;
      g.P.x=out.x;g.P.y=out.y-12;
      const leave=probe.offers().find(a=>a.k==='Leave');
      if(!leave){bad.push([o.kind||o.name||o.type,'no exit']);room.leave();continue}
      probe.take(leave);if(probe.walking)await settle();
    }
    if(inside()||Math.hypot(g.P.x-d.x,g.P.y-d.y)>24)bad.push([o.kind||o.name||o.type,'exit elsewhere',g.P.x-d.x,g.P.y-d.y]);
  }
  return {count:doors.length,bad};
},classic);

async function run(browser,label,options,min,then){
  const t=await open(browser,options);
  const {count,bad}=await sweep(t.page,options.story===false);
  assert.deepEqual(bad,[],label);
  assert.ok(count>=min,label+' only '+count);
  if(then)await then(t);
  assert.deepEqual(t.errors,[],label);
  console.log('ok',label,count,'doors');
  await t.page.close();
}

const village={x:403*16,y:130.35*16};
const stand=(page,d)=>page.evaluate(d=>{__game.P.x=d.x;__game.P.y=d.y;__game.recentre()},d);
const enterButton=page=>page.locator('#bUse:has-text("Enter"), #useMore button:has-text("Enter")').first();

// A held key neither bounces the traveller back out nor back in; a reload keeps the doorstep.
async function heldAndReload({page,resume}){
  await stand(page,village);
  await enterButton(page).waitFor();
  // A deliberate tap still releases a held direction. Dispatch in one frame
  // so a walk through the automatic threshold cannot race the tap.
  await page.evaluate(()=>{
    window.dispatchEvent(new KeyboardEvent('keydown',{key:'w',code:'KeyW',bubbles:true}));
    probe.take(probe.offers().find(a=>a.k==='Enter'));
  });
  await page.waitForTimeout(800);
  assert.ok(await page.evaluate(()=>__game.room.inside&&Math.abs(__game.P.y-(__game.room.exitPoint.y-12.8))<1),'held up stays on the mat');
  await page.keyboard.up('KeyW');
  await stand(page,await page.evaluate(()=>{const e=__game.room.exitPoint;return {x:e.x,y:e.y-14}}));
  await page.keyboard.down('KeyS');
  await page.waitForFunction(()=>!__game.room.inside,null,{timeout:6000});
  // A walking exit carries the hero past the doorstep, without bouncing back.
  await page.waitForFunction(d=>!__game.room.inside&&__game.P.y>d.y+2,village,{timeout:4000});
  assert.ok(await page.evaluate(d=>Math.abs(__game.P.x-d.x)<5,village),'walked out in the doorway lane');
  await page.keyboard.up('KeyS');
  await stand(page,village);
  await enterButton(page).tap();
  await page.waitForFunction(()=>__game.room.inside);
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  await page.reload();await resume();
  const after=await page.evaluate(()=>({inside:__game.room.inside,x:__game.P.x,y:__game.P.y}));
  assert.ok(!after.inside&&Math.hypot(after.x-village.x,after.y-village.y)<16,JSON.stringify(after));
}

// Someone on the doorstep takes the big button; the door stays stacked above it.
async function occupied({page}){
  const door=await page.evaluate(()=>__game.world.sites[0].door);
  await stand(page,door);
  // The actual roadside resident supplies the Chat prompt.
  await page.waitForSelector('#bUse:has-text("Chat")');
  await page.locator('#useMore button:has-text("Enter")').tap();
  await page.waitForFunction(()=>__game.room.inside);
}

async function boarding({page}){
  const door=await page.evaluate(()=>__game.world.sites[2].door);
  await stand(page,door);
  assert.ok(await page.evaluate(()=>{probe.skate.toggle(true);return probe.skate.on&&!!__game.P.board}),'board did not mount');
  await page.evaluate(()=>probe.take(probe.offers().find(a=>a.k==='Enter')));
  assert.deepEqual(await page.evaluate(()=>[__game.room.inside,probe.skate.on,__game.P.board]),[true,false,null]);
}

// The ward rows lie past the walk limit. Stepping over it leaves the story, which hides them.
async function wardEdge({page}){
  await stand(page,{x:414.5*16,y:196.5*16});
  assert.equal(await page.evaluate(()=>probe.offers().some(a=>a.k==='Enter')),false,'story door replaced');
  assert.ok(await page.evaluate(()=>probe.offers().some(a=>a.chapterRoom==='washHome')),'story door missing');
  // Keys follow the camera, so try each until one heads west over the limit.
  for(const key of ['KeyA','KeyS','KeyD','KeyW']){
    await stand(page,{x:413.1*16,y:207*16});
    await page.keyboard.down(key);
    await page.waitForTimeout(900);
    await page.keyboard.up(key);
    const state=await page.evaluate(()=>[__game.P.x/16,!!__game.P.stats.lostForest.away]);
    assert.ok(state[0]>=412.95||state[1],'reached the rows on the story path '+state);
    if(state[1])break;
  }
  const at=await page.evaluate(()=>[__game.P.x/16,!!__game.P.stats.lostForest.away]);
  assert.ok(at[1],'never walked over the limit '+at);
}

(async()=>{
  const engine=process.env.BIN||!process.env.WEBKIT?chromium:webkit;
  const browser=await engine.launch({executablePath:process.env.BIN||process.env.WEBKIT});
  try{
    await run(browser,'forest story',{},27,heldAndReload);
    await run(browser,'forest hardcore',{mode:'hardcore'},27,heldAndReload);
    await run(browser,'forest finished free roam',{step:21,age:18,away:false,done:true},9);
    await run(browser,'ward free roam',{step:12,age:14},11,occupied);
    await run(browser,'ward story edge',{step:12,age:14,away:false},8,wardEdge);
    await run(browser,'forest Classic',{story:false},8,boarding);
    for(let floor=2;floor<=5;floor++){
      await run(browser,'floor '+floor+' story',{floor,step:20,age:18},50);
      await run(browser,'floor '+floor+' Classic',{floor,story:false},50);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
