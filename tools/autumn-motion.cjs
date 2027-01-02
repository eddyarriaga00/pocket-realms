// Drive both routes on isolated phone saves. Reactions are transient, results are resumable.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const watchMotion=require('./motion-watch.cjs');
const base=process.env.BASE||'http://127.0.0.1:8203';
const wide={width:640,height:435},tall={width:435,height:640};
const avatars={'rope-focus':1,exact:2,seven:4,'rope-calm':5,'seven-skip':6};
const pages={span:/how many paces/,exact:/Twenty-eight paces\. Seven gaps/,long:/puts the last post/,
  correction:/first post/,seven:/Seven gaps times/,rope:/Pull it tight/,marks:/last paper/,
  register:/first answer|Leo’s boots|last dot|school register/,
  report:/Mathematics/,invite:/scholarship would pay/};
async function run(browser,id){
  const avatar=avatars[id]||3,raw=id.startsWith('raw');
  const focus=id.includes('focus'),retry=!id.startsWith('exact'),rope=id.includes('rope'),skip=id.includes('skip'),calm=id.includes('calm');
  const p=await browser.newPage({viewport:retry?tall:wide,deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(60000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  if(raw)await watchMotion.uncap(p);
  await p.addInitScript(({focus,calm,retry,avatar})=>{
    const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
    if(focus)localStorage.setItem('pocketrealms.focusHud','1');
    if(calm)localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
    const lostForest={campaign:true,edition:1,step:15,cuts:2,seasons:true,age:16,mode:'standard',family:'time',
      dialogueStop:'span',line:0,interlude:true,awakened:true,defeated:true,
      dawn:{intro:1,road:1,trust:{Amelia:2},lessons:{shaving:1}},
      seen:{place:true,shaving:true,safeRoad:true,thaw:true,homework:retry?'six':'seven',shelter:'raise'}};
    localStorage.setItem(key,JSON.stringify({v:3,look:{avatar},wv:3,floor:1,x:416.6*16,y:199.7*16,hp:100,maxHp:100,
      food:90,warm:100,lvl:5,inv:{wood:7},t:.31,day:1,name:'Aster',stats:{lostForest}}));
  },{focus,calm,retry,avatar});
  const tap=(i=0)=>p.locator('#forestScene footer button').nth(i).tap();
  const read=()=>p.evaluate(()=>__game.P.stats.lostForest);
  const start=async()=>{
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__r3?.heroReady()&&!document.querySelector('#boot:not(.out)'),null,{timeout:60000});
    await watchMotion(p,'Autumn survey',calm);
  };
  async function use(x,z,verb){
    await p.evaluate(([x,z])=>Object.assign(__game.P,{x:x*16,y:z*16}),[x,z]);
    await p.locator('#bUse,#useMore button').filter({hasText:verb}).first().tap();
  }
  async function check(beat){
    await p.waitForSelector('#forestScene[open]');
    if(skip)return;
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Autumn survey')?.visible);
    // The intended page, past its last movement, on the real clock.
    const at=beat==='invite'?3650:2450;
    await p.waitForFunction(({words,at})=>{
      const d=document.querySelector('#forestScene[open]');
      return d&&!d.answering&&words.test(d.querySelector('p').textContent)&&
        d.querySelector('footer button')?.getClientRects().length&&performance.now()-d.pageStart>at;
    },{words:pages[beat],at},{timeout:60000});
    const snap=await p.evaluate(async({beat,calm})=>{
      const d=document.querySelector('#forestScene');
      const {chars,T}=__r3,root=__r3.scene.getObjectByName('Autumn survey');
      const palm=(hero,h)=>{
        const ch=[...chars].find(([a,r])=>r.ch.root.visible&&(hero?a===__game.P:['Amelia','Leo','Lily'].includes(a.name)))[1].ch;
        return ch.bones['DEF-hand'+h].localToWorld(new T.Vector3(0,.09,.02)).sub(root.position);
      };
      const prop=name=>{
        const o=root.getObjectByName(name);if(!o?.visible)throw Error('missing '+name);return o;
      };
      let gap=0;
      if(['span','exact','long','correction','rope','seven'].includes(beat)){
        const cord=prop('Seven lengths');
        for(const sign of [-1,1]){
          const end=cord.localToWorld(new T.Vector3(0,sign*.5,0)).sub(root.position);
          gap=Math.max(gap,palm(sign<0,sign<0?'R':'L').distanceTo(end));
        }
        if(root.getObjectByName('Counting knot').visible!==(beat==='seven'||beat==='exact'))throw Error('wrong count');
      }else{
        prop('Arlen paper');
        if(beat==='invite')gap=Math.abs(palm(true,'R').distanceTo(palm(false,'L'))-.047);
      }
      const line=d.querySelector('p').getBoundingClientRect(),f=d.querySelector('footer').getBoundingClientRect();
      if(line.top<0||line.bottom>f.top+1||f.bottom>innerHeight+1||!line.height||line.left<0||line.right>innerWidth+1)
        throw Error('subtitle overflow');
      const seen={...window.__motion};
      Object.assign(window.__motion,{peak:0,joint:'',world:0,move:0,raw:0,held:0});
      return {...seen,gap,top:line.top/innerHeight};
    },{beat,calm});
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-'+beat+'.jpg'});
    console.log(id,beat,snap.peak.toFixed(2),snap.world.toFixed(1),snap.move.toFixed(3),snap.raw.toFixed(1),snap.held.toFixed(3),snap.gap.toFixed(3),snap.joint);
    // HUD dimming changes opacity only. Both modes keep speech at the top.
    assert.ok(snap.top<.36,JSON.stringify(snap));
    assert.ok(snap.gap<.04&&snap.held<.04&&snap.frames>0,JSON.stringify(snap));
    // Uncapped, a roll flip is about 137 degrees. Short solver blips of up to
    // about 40 on the chalk page are left to the cap.
    if(raw)assert.ok(await p.evaluate(()=>window.__uncapped)&&snap.raw<60,'uncapped '+JSON.stringify(snap));
    else assert.ok(snap.peak<16&&snap.world<32&&snap.move<.1,JSON.stringify(snap));
  }
  async function reload(){
    await p.reload();await start();
  }
  try{
    await p.goto(base+'/play.html');await start();await check('span');
    // Leaving while the answer is being spoken returns to the same question.
    await tap(+retry);await reload();
    assert.equal((await read()).seen.span,undefined);
    if(!await p.$('#forestScene[open]'))await use(416.6,199.7,'Lay out');
    await check('span');await tap(+retry);
    await check(retry?'long':'exact');
    if(retry||skip)await tap();else await reload();
    assert.equal((await read()).seen.span,retry?'32':'28');
    if(retry){
      await use(415,205.5,'Pace');await check('correction');await tap(+rope);
      await check(rope?'rope':'seven');
      if(rope&&!skip)await reload();else await tap();
      assert.equal((await read()).seen.correction,rope?'rope':'seven');
    }
    await use(418.2,196.5,'Submit');await check('marks');await tap();
    await p.setViewportSize(retry?wide:tall);
    await use(414.5,196.5,'Report');await check('register');await tap();
    if(!skip){
      await p.waitForFunction(()=>__game.P.stats.lostForest.line===1);
      await p.waitForTimeout(500);await reload();
    }
    await check('report');
    assert.match(await p.innerText('#forestScene p'),retry?/Mathematics 97/:/Mathematics 100/);
    await tap();await check('invite');await tap();
    await p.waitForSelector('#forestScene',{state:'detached'});
    const f=await read();
    assert.deepEqual([f.step,f.age,f.seen.marks,f.dawn.trust.Amelia,f.dawn.trust.Leo||0],[16,17,true,retry?2:3,+retry]);
    assert.equal(await p.evaluate(()=>__game.P.inv.wood),7);
    assert.deepEqual(errors,[]);
    console.log(id,'passed');
  }finally{await p.close()}
}
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const id of process.argv.length>2?process.argv.slice(2):['rope-focus','exact','seven','rope-calm','seven-skip','raw-rope'])await run(b,id);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
