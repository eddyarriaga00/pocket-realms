// Isolated old checkpoints. Sample the actual skinned rigs after the camera
// has cut. A wrist near the bottle is insufficient if the palm misses it.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const portrait={width:435,height:640},landscape={width:640,height:435};
async function run(browser,supper){
  const focus=supper==='rag',calm=supper==='stool',ford=supper==='ford';
  const page=await browser.newPage({viewport:portrait,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
  await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await page.addInitScript(({supper,calm,focus,ford})=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    if(focus)localStorage.setItem('pocketrealms.focusHud','1');
    if(calm)localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
    const lostForest={campaign:true,edition:1,age:12,mode:'standard',dawn:{intro:1,road:1},keepsake:'thread',awakened:true,
      ...(ford?{step:7,line:0,seen:{railHome:true}}:{
        step:8,interlude:true,dialogueStop:'safeRoad',line:2,rescue:focus?'straps':'bridge',defeated:true,
        child:{done:true,said:{lastSupper:supper}},seen:{railHome:true,rest:focus?'shoulder':'song'}
      })};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:440.5*16,y:(ford?242:208.5)*16,hp:100,maxHp:100,
      food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
  },{supper,calm,focus,ford});
  async function start(){
    await page.tap('#start.ready #tapGo',{timeout:120000});
    await page.waitForSelector('#forestScene[open] p');
  }
  const next=()=>page.tap('#forestScene footer button');
  const wait=name=>page.waitForFunction(n=>window.__r3?.scene.getObjectByName(n)?.visible,name,{timeout:10000});
  const shot=async id=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+supper+'-'+id+'.jpg',quality:92})};
  async function inspect(id,seconds){
    // Freeze only this page clock. A tap restores the usual next-page clock.
    const sample=await page.evaluate(async({seconds,id})=>{
      const d=document.querySelector('#forestScene');
      // The safe road now advances only on visible frames. Target its own
      // clock, and let the next page reset it as usual.
      if(id==='cloth')d.visibleTime=seconds;
      Object.defineProperty(d,'pageStart',{configurable:true,get:()=>performance.now()-seconds*1000,
        set(value){Object.defineProperty(this,'pageStart',{configurable:true,writable:true,value})}});
      for(let i=0;i<10;i++)await new Promise(requestAnimationFrame);
      const {scene,chars,camera}=__r3,p=__game.P,rigs={};
      for(const [actor,{ch}] of chars)if(ch.root.visible)rigs[actor===p?'hero':actor.name]=ch;
      const palm=(name,s)=>rigs[name].bones['DEF-hand'+s].localToWorld(camera.position.clone().set(0,.09,.02));
      const prop=name=>scene.getObjectByName(name),flask=prop('Arlen tea flask');
      const handle=prop('Fever root • grip'),bag=prop('Fever root • harvest pack'),cart=prop('Arlen handcart');
      const local=(o,n,s)=>o.worldToLocal(palm(n,s));
      const point=(x,y,z)=>camera.position.clone().set(x,y,z);
      if(id==='crossing'||id==='cut')return [
        handle.position.distanceTo(palm('Daniel','L')),
        handle.position.distanceTo(bag.localToWorld(point(0,.3,0)))
      ];
      if(id==='cloth'){
        const cloth=prop('Flour bird');
        return [local(cloth,'Daniel','L').distanceTo(point(-.021,-.009,0))];
      }
      if(id==='gate')return [local(cart,'hero','R').distanceTo(point(.233,.581,.91)),
        local(cart,'Amelia','L').distanceTo(point(-.233,.581,.91))];
      if(id==='ask'||id==='answer')return [local(cart,'hero','R').distanceTo(point(.532,.693,.113))];
      if(id==='elena')return [palm('hero','R').distanceTo(palm('Elena','L'))];
      const checks=[];
      if(id==='give'||id==='take')checks.push(local(flask,'Elena','R').distanceTo(point(0,.041,-.036)));
      if(id!=='give')checks.push(local(flask,'hero','R').distanceTo(point(.055,.003,0)),
        local(flask,'hero','L').distanceTo(point(-.008,-.018,.056)));
      if(id==='steady')checks.push(local(flask,'Daniel','L').distanceTo(point(-.017,-.07,p.stats.lostForest.seen.rest==='shoulder'?0:.026)));
      return checks;
    },{seconds,id});
    console.log(supper,id,sample.map(n=>n.toFixed(4)));
    await shot(id);
    if(id==='cut')assert.ok(sample.pop()>.3);
    assert.ok(sample.every(n=>n<(id==='elena'?.043:.022)),id+' '+sample);
  }
  await page.goto(base+'/play.html');
  await start();
  if(ford){
    await wait('Fever root • grip');
    await inspect('crossing',1.03);
    await next();await next();await next();
    await page.tap('#forestScene footer button:has-text("pack")');
    await inspect('cut',.52);
    await next();
    await page.waitForFunction(()=>!__r3.scene.getObjectByName('Fever root • grip').parent.visible);
    assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.rescue),'straps');
  }else{
    const object=focus?'Flour bird':'Wheel chock';
    await wait(object);
    if(focus)await inspect('cloth',2.7);
    else await shot('wheel');
    await next();
    await wait('Arlen tea flask');
    if(focus){
      await inspect('give',.13);
      await inspect('take',1.3);
      await page.reload();await start();await wait('Arlen tea flask');
    }
    await page.setViewportSize(landscape);
    await inspect('steady',2.8);
    await next();await next();
    if(focus)await inspect('ask',3);
    await next();
    if(focus)await inspect('answer',0);
    await inspect('elena',1.72);
    await page.setViewportSize(portrait);
    await next();
    await inspect('gate',1.3);
    await next();
    await page.waitForFunction(()=>!__r3.scene.getObjectByName('Arlen handcart').visible);
    assert.deepEqual(await page.evaluate(name=>{
      const {P}=__game,f=P.stats.lostForest;
      return [P.inv.wood,f.seen.rest,f.rescue,f.child.said.lastSupper,
        [name,'Arlen tea flask'].some(n=>__r3.scene.getObjectByName(n)?.visible),
        JSON.parse(render_game_to_text()).failures];
    },object),[7,focus?'shoulder':'song',focus?'straps':'bridge',supper,false,0]);
  }
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{for(const name of process.argv.length>2?process.argv.slice(2):['rag','stool','ford'])await run(browser,name)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
