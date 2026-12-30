// Use isolated slots. The lesson, reaction and practice all have different
// resume rules, and two of the prompts have the same label ("Study").
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const watch=require('./insert-helper.cjs');
const base=process.env.BASE||'http://127.0.0.1:8203';
const wide={width:640,height:435},tall={width:435,height:640};
async function run(browser,id){
  const focus=id.includes('focus'),six=id.startsWith('six'),skip=id.includes('skip'),calm=id.includes('calm');
  const p=await browser.newPage({viewport:six?tall:wide,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(20000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await p.addInitScript(({focus,calm,six})=>{
    const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
    if(focus)localStorage.setItem('pocketrealms.focusHud','1');
    if(calm)localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
    const lostForest={campaign:true,edition:1,step:14,seasons:true,age:15,mode:'standard',family:'time',
      dialogueStop:'thaw',line:0,interlude:true,awakened:true,defeated:true,
      dawn:{intro:1,road:1,trust:{Amelia:2},lessons:{shaving:six?2:1}},
      seen:{place:true,shaving:true,safeRoad:true,shadowMark:six?'chalk':'leo',shelter:'raise'}};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:415*16,y:205.5*16,hp:100,maxHp:100,
      food:90,warm:100,lvl:5,inv:{wood:7},t:.31,day:1,name:'Aster',stats:{lostForest}}));
  },{focus,calm,six});
  const tap=(i=0)=>p.locator('#forestScene footer button').nth(i).tap();
  const read=()=>p.evaluate(()=>__game.P.stats.lostForest);
  const start=async()=>{
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__r3?.heroReady()&&!document.querySelector('#boot:not(.out)'),null,{timeout:60000});
  };
  async function study(x,z){
    await p.evaluate(([x,z])=>Object.assign(__game.P,{x:x*16,y:z*16}),[x,z]);
    await p.locator('#bUse,#useMore button').filter({hasText:'Study'}).first().tap();
  }
  async function check(beat){
    await p.waitForSelector('#forestScene[open]');
    if(skip)return;
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Arlen school')?.visible);
    const snap=await p.evaluate(async({beat,calm})=>{
      let t=0,peak=0,joint='';
      const previous=new Map(),d=document.querySelector('#forestScene');
      Object.defineProperty(d,'pageStart',{configurable:true,get:()=>performance.now()-t,
        set(value){Object.defineProperty(this,'pageStart',{configurable:true,writable:true,value})}});
      const {scene,chars,T}=__r3,root=scene.getObjectByName('Arlen school');
      for(let i=-5;i<=(calm?6:168);i++){
        t=Math.max(0,i*20);await new Promise(requestAnimationFrame);
        for(const [a,{ch}] of chars)if(ch.root.visible){
          for(const name of ['head','upper_armL','forearmL','handL','upper_armR','forearmR','handR']){
            const bone=ch.bones['DEF-'+name],q=bone.quaternion.clone().normalize();
            const delta=previous.get(bone)?.angleTo(q)||0;
            if(i>0&&delta>peak){peak=delta;joint=a.name+' '+name+' '+t}
            previous.set(bone,q);
          }
        }
      }
      t=beat==='rinse'?1320:beat==='measure'?1690:2150;
      for(let n=0;n<5;n++)await new Promise(requestAnimationFrame);
      const palm=(hero,h)=>{
        const ch=[...chars].find(([a,r])=>r.ch.root.visible&&(hero?a===__game.P:a.name==='Amelia'))[1].ch;
        return ch.bones['DEF-hand'+h].localToWorld(new T.Vector3(0,.09,.02)).sub(root.position);
      };
      const prop=name=>{
        const o=root.getObjectByName(name);if(!o?.visible)throw Error('missing '+name);return o;
      };
      let gap=0;
      if(beat==='roll')prop('Spring register');
      if(beat==='rinse'){
        prop('School basin');
        if(!calm)gap=palm(true,'R').distanceTo(new T.Vector3(-.09,.795,.046));
      }
      if(beat==='measure'){
        const tip=prop('Arlen chalk');
        gap=palm(false,'L').distanceTo(new T.Vector3(.025,.16,0).applyQuaternion(tip.quaternion).add(tip.position));
        if(root.getObjectByName('School peg')?.visible)throw Error('early answer');
      }
      if(beat==='six'||beat==='seven'){
        const peg=prop('School peg');prop('School row');
        if(!calm)gap=palm(beat==='six',beat==='six'?'R':'L').distanceTo(peg.position.clone().add(new T.Vector3(0,.065,0)));
      }
      if(beat==='tie'||beat==='lesson'){
        if(!scene.getObjectByName('Blue stop knot')?.visible)throw Error('missing knot');
        if(!calm)gap=palm(false,'R').distanceTo(new T.Vector3(.088,.841,.337));
      }
      const line=d.querySelector('p').getBoundingClientRect(),f=d.querySelector('footer').getBoundingClientRect();
      if(line.top<0||line.bottom>f.top+1||f.bottom>innerHeight+1||!line.height||line.left<0||line.right>innerWidth+1)
        throw Error('subtitle overflow');
      return {peak:peak*180/Math.PI,joint,gap,top:line.top/innerHeight};
    },{beat,calm});
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-'+beat+'.jpg'});
    console.log(id,beat,snap.peak.toFixed(2),snap.gap.toFixed(3),snap.joint);
    // Both full and dimmed HUD use the same top-aligned subtitles.
    assert.ok(snap.top<.36,JSON.stringify(snap));
    assert.ok(snap.gap<.04&&snap.peak<16,JSON.stringify(snap));
  }
  async function ribbons(count){
    await p.waitForFunction(n=>{
      let red=0,blue=0;
      __r3.scene.traverseVisible(o=>{
        if(o.name==='Red practice tie')red++;
        if(o.name==='Blue stop knot')blue++;
      });
      return red===n&&blue===1;
    },count,{timeout:6000});
  }
  try{
    await p.goto(base+'/play.html');await start();await check('rinse');await tap();
    if(focus){await p.reload();await start()}
    await check('roll');await tap();
    assert.equal((await read()).age,16);
    await study(416.6,199.7);await check('measure');await tap(+!six);
    await check(six?'six':'seven');
    if(!focus)await tap();
    await p.reload();await start();
    const f=await read();
    assert.deepEqual([f.family,f.age,f.seen.homework,f.dawn.trust.Amelia,f.dialogueStop],['time',16,six?'six':'seven',2,undefined]);
    await p.setViewportSize(six?wide:tall);
    await study(418.2,196.5);await check('tie');await tap();
    if(!skip){await p.reload();await start()}
    await check('lesson');await tap();await watch(p);
    for(let n=2;n>0;n--){
      await ribbons(n);
      await p.waitForTimeout(900);
      await p.tap('#bAtk');
      await p.waitForFunction(n=>__game.P.stats.lostForest.cuts===3-n,n);
      if(n===2){await p.waitForTimeout(650);await p.reload();await start()}
    }
    await ribbons(0);
    assert.equal(await p.evaluate(()=>__game.P.inv.wood),7);
    assert.deepEqual(errors,[]);
    console.log(id,'passed');
  }finally{await p.close()}
}
(async()=>{
  const b=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const id of process.argv.length>2?process.argv.slice(2):['six-focus','seven','seven-calm','six-skip'])await run(b,id);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
