// Interrupt the walk to the sill on a synthetic save, and resume Elias's question.
// Serve the folder first: python3 tools/serve.py 8248, then node tools/sill-walk.cjs
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8248';
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 const errors=[];
 async function open(extra,settings){
  const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(30000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  await p.addInitScript(([extra,settings])=>{
   const key='pocketrealms.save.v2';
   if(localStorage.getItem(key))return;
   if(settings)localStorage.setItem('pocketrealms.settings',JSON.stringify(settings));
   const f={campaign:true,edition:1,step:1,age:12,mode:'standard',promise:extra.save?.cellarQuestion?undefined:'home',seen:{measure:true,waking:true,reach:true,banners:true},
     dawn:{intro:1,road:1,trust:{}},household:{response:'help',thread:3,held:true,escapeItem:'wedge',...extra.household}};
   localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:201.9*16,hp:91,maxHp:118,warm:98,food:95,day:3,t:.25,
     name:'Ash',inv:{},lvl:5,xp:4,stats:{lostForest:f},...extra.save}));
  },[extra,settings]);
  await p.goto(base+'/play.html');await load(p);
  return p;
 }
 async function load(p){
  await p.tap('#start.ready #tapGo');await p.waitForSelector('#boot',{state:'hidden'});
  await p.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused&&__game.room.house);
 }
 const at=p=>p.evaluate(()=>{const {P,room}=__game,r=room.view(),h=r.L.house,e=h.people[0];
   return {x:P.x/16-r.x,z:P.y/16-r.y,knock:h.farewellTime??null,cue:!!document.querySelector('#sceneCue'),
     call:/sill|knock/i.test(document.body.innerText),elias:[e.x,e.z],paused:__game.paused}});
 const climb=p=>p.locator('#bUse').filter({hasText:'Climb out'}).tap();
 const stand=async p=>{
   await p.evaluate(()=>{const {P}=__game,r=__game.room.view();P.x=(r.x+8.91)*16;P.y=(r.y+1.39)*16});
   await p.waitForTimeout(500);
 };
 const saved=p=>p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest));
 try{
  for(const settings of [null,{reduceMotion:true}]){
   const p=await open({household:{escape:'open'}},settings);
   const before=await saved(p);
   // A reload part way commits nothing and offers the window again.
   await stand(p);await climb(p);await p.waitForTimeout(400);
   let now=await at(p);assert.equal(now.knock,null);assert.equal(now.cue,false,'no knock before arrival');
   await p.reload();await load(p);
   assert.equal(await saved(p),before);
   await p.locator('#bUse').filter({hasText:'Climb out'}).waitFor();
   // The backpack holds the walk still; other buttons cannot steer it.
   await stand(p);await climb(p);await p.waitForTimeout(250);
   await p.keyboard.press('KeyB');await p.waitForTimeout(100);
   const held=await at(p);assert.equal(held.paused,true,'backpack opened');
   await p.waitForTimeout(700);
   now=await at(p);assert.deepEqual([now.x,now.z,now.knock],[held.x,held.z,null]);
   await p.keyboard.press('Escape');await p.waitForFunction(()=>!__game.paused);
   await p.keyboard.down('KeyS');await p.keyboard.press('Space');await p.keyboard.press('KeyX');await p.keyboard.press('KeyE');
   await p.waitForFunction(()=>__game.room.house.farewellTime!=null);
   now=await at(p);await p.keyboard.up('KeyS');
   assert.ok(Math.hypot(now.x-10,now.z-.77)<.01,'arrived on the mark '+JSON.stringify(now));
   assert.equal(now.cue,true,'the knock starts on arrival');
   assert.ok(now.knock>1.6,'the whole knock window remains '+now.knock);
   await p.close();console.log(settings?'gentle':'full motion','sill walk passed');
  }
  const p=await open({household:{},save:{cellarQuestion:true}});
  await p.locator('#bUse').filter({hasText:'Keep lit'}).waitFor();
  await p.waitForTimeout(800);
  const now=await at(p),gap=Math.hypot(now.x-now.elias[0],now.z-now.elias[1]);
  assert.ok(gap>=.65,'the child and Elias overlap: '+gap);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/question-resume.png'});
  console.log('resumed question passed, gap',gap.toFixed(2));
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
