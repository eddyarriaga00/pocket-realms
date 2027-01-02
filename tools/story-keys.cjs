// BASE=http://127.0.0.1:8203 node tools/story-keys.cjs  (CHROMIUM=path to use Chromium)
// The opening's hand lessons without a finger: keyboard, controller and held keys.
// Isolated WebKit saves only.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
(async()=>{
 const {CHILD}=await import('../js/eclipse/childhood.js');
 const browser=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}):await webkit.launch({executablePath:process.env.WEBKIT});
 const errors=[];
 async function open(beat,extra,at){
  const p=await browser.newPage({viewport:{width:640,height:435},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  p.setDefaultTimeout(60000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://**',r=>r.abort());
  if(process.env.MISSING_AUDIO)await p.route('**/sounds/voice/**',r=>r.abort());
  await p.addInitScript(({beat,extra,at})=>{
   const pad={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};
   window.pad=(i,on)=>{pad.buttons[i]={pressed:on,value:+on};navigator.getGamepads=()=>[pad]};
   if(localStorage.getItem('pocketrealms.save.v2'))return;
   const child={v:6,beat,intro:1,said:{lamp:'far',cricket:'Pip'},...extra};
   localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Robin',look:{avatar:1},x:at[0]*16,y:at[1]*16,hp:100,maxHp:100,food:96,warm:96,inv:{},lvl:4,floor:1,t:.63,day:1,
    stats:{lostForest:{campaign:true,edition:1,mode:'standard',step:0,age:7,child}}}));
  },{beat,extra,at});
  await p.goto(base+'/play.html');
  await p.tap('#start.ready #tapGo');await p.waitForSelector('#boot',{state:'hidden'});
  await p.waitForFunction(()=>window.__game?.P.stats.lostForest?.child);
  return p;
 }
 const child=(p)=>p.evaluate(()=>window.__game.P.stats.lostForest.child);
 const tapPad=async(p,i)=>{await p.evaluate(i=>window.pad(i,true),i);await p.waitForTimeout(150);await p.evaluate(i=>window.pad(i,false),i);await p.waitForTimeout(150)};

 // The flint used to answer a pointer only, so a keyboard could not light the lamp.
 {
  const beat=CHILD.findIndex(b=>b.game==='flint');
  const p=await open(beat,{practice:{beat,stage:1}},CHILD[beat].to);
  await p.waitForSelector('#flintStrike:not([hidden])');
  await p.keyboard.press('KeyP');await p.keyboard.press('Escape');
  await p.waitForTimeout(200);
  assert.equal(await p.locator('#phone.open,#ecPause').count(),0,'a menu opened over the lesson');
  const strike=async(act,hits)=>{
   // Watch the rendered ring on each frame. Selector polling can land
   // on the very last frame of a quarter-second strike window.
   await p.waitForFunction(()=>{
    const b=document.querySelector('#flintStrike.ready');
    return b&&Number(b.style.getPropertyValue('--r'))>.14;
   });
   await act();
   await p.waitForFunction(n=>window.__game.P.stats.lostForest.child.practice?.stage===n,hits);
  };
  // Under a menu the key belongs to the menu, and Escape still closes it.
  await p.evaluate(()=>window.__game.phone());
  await p.waitForSelector('#ecPause');
  await p.keyboard.press('Space');
  await p.waitForTimeout(200);
  assert.equal((await child(p)).practice.stage,1,'struck beneath a menu');
  if(await p.locator('#ecPause').count())await p.keyboard.press('Escape');
  await p.waitForSelector('#ecPause',{state:'detached'});
  await strike(()=>p.keyboard.press('Space'),2);
  await strike(()=>tapPad(p,0),3);
  await p.close();
  console.log('flint: keyboard and controller strike');
 }

 // Pouring was pointer only too, and key repeat pressed the table's buttons.
 {
  const beat=CHILD.findIndex(b=>b.mid==='tea'&&b.age===7);
  const p=await open(beat,{practice:{beat,stage:'pour'},dialogue:{beat,part:'pour',line:0}},CHILD[beat].to);
  await p.waitForSelector('#childGame .mk-hold');
  const level=()=>p.evaluate(()=>window.__tea?.lv.slice());
  const ready=()=>p.waitForFunction(()=>!document.querySelector('#childGame .cg-foot')?.inert);
  const poured=i=>p.waitForFunction(i=>window.__tea?.lv[i]>=.76,i,{polling:'raf'});
  await ready();
  // Backgrounding can swallow keyup. The first new press must work.
  await p.evaluate(()=>dispatchEvent(new KeyboardEvent('keydown',{code:'Space'})));
  await p.waitForFunction(()=>__tea.lv[0]>.1);
  await p.evaluate(()=>{
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const away=(await level())[0];
  await p.waitForTimeout(300);
  assert.equal((await level())[0],away);
  await p.evaluate(()=>{
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  // A menu opens mid-pour and the key lifts under it. The next press still works.
  await p.keyboard.down('Space');
  await p.waitForFunction(v=>window.__tea.lv[0]>v+.1,away,{timeout:4000});
  await p.evaluate(()=>window.__game.phone());
  await p.waitForSelector('#ecPause');
  await p.keyboard.up('Space');
  const left=(await level())[0];
  await p.waitForTimeout(600);
  assert.equal((await level())[0],left,'kept pouring under a menu');
  if(await p.locator('#ecPause').count())await p.keyboard.press('Escape');
  await p.waitForSelector('#ecPause',{state:'detached'});
  await p.keyboard.down('Space');await poured(0);await p.keyboard.up('Space');
  assert((await level())[0]>=.72,'cup 0');
  await ready();
  await p.evaluate(()=>window.pad(0,true));await poured(1);await p.evaluate(()=>window.pad(0,false));
  // The controller's release arrives on the next frame.
  await p.waitForFunction(()=>window.__game.P.stats.lostForest.child.practice.stage==='served',null,{timeout:5000});
  await ready();
  const tug=p.locator('#childGame button',{hasText:'Tug'});
  await tapPad(p,0); // shows the choice, takes nothing
  assert.equal(await tug.textContent(),'Tug the thread');
  assert(await tug.evaluate(b=>b===document.activeElement));
  await p.keyboard.down('Enter');
  for(let i=0;i<6;i++)await p.keyboard.down('Enter'); // auto-repeat
  await p.keyboard.up('Enter');
  assert.equal(await tug.textContent(),'Tug again','a held key tugged twice');
  await ready();
  await tapPad(p,13);await tapPad(p,13); // d-pad to Continue
  const label=await p.evaluate(()=>document.activeElement.textContent);
  if(label!=='Continue')await tapPad(p,13);
  await tapPad(p,0);
  await p.waitForSelector('#childGame',{state:'detached'});
  await p.close();
  console.log('tea: keyboard and controller pour, menu releases the pour, held key acts once');
 }

 // A controller had no way to press Retry after the Hunter's catch.
 {
  const beat=CHILD.findIndex(b=>b.hunter&&!b.noBaby);
  const p=await open(beat,{},CHILD[beat].at);
  await p.waitForFunction(()=>window.__game.P.stats.lostForest.child.chase===0);
  await p.keyboard.down('Enter'); // held from before the catch
  await p.evaluate(()=>{window.__cutK=5;window.pad(0,true)});
  await p.waitForFunction(()=>window.__game.P.stats.lostForest.child.chaseDeaths>0,null,{timeout:90000});
  await p.waitForTimeout(500);
  assert.equal(await p.locator('#lostAtNight[open]').count(),1,'a held button retried unread');
  await p.evaluate(()=>window.pad(0,false));
  await p.waitForTimeout(200);
  await p.keyboard.down('Enter');await p.keyboard.down('Enter');
  assert.equal(await p.locator('#lostAtNight').count(),1,'a held key retried unread');
  await p.keyboard.up('Enter');
  await tapPad(p,0);
  await p.waitForSelector('#lostAtNight',{state:'detached',timeout:10000});
  await p.evaluate(()=>{window.__cutK=1});
  // The same chase is running again from its checkpoint, counted once.
  await p.waitForFunction(()=>window.__game.childDbg()?.hunter&&!window.__game.paused);
  const again=await child(p);
  assert.deepEqual([again.beat,again.chase,again.chaseDeaths],[beat,0,1]);
  await p.close();
  console.log('chase: retry from the controller');
 }
 assert.deepEqual(errors,[]);
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
