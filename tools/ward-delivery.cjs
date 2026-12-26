// Replay old slots, interrupt the exchange, then verify actual palm contact and saved choices.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const portrait={width:435,height:640},landscape={width:640,height:435};
async function run(browser,route){
  const [stage,mode]=route.split('-'),focus=mode==='focus',calm=mode==='calm';
  const page=await browser.newPage({viewport:portrait,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
  await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await page.addInitScript(({stage,calm,focus})=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    if(focus)localStorage.setItem('pocketrealms.focusHud','1');
    if(calm)localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
    const lostForest={campaign:true,edition:1,age:12,mode:'standard',dawn:{intro:1,road:1,trust:{}},keepsake:'thread',awakened:true,
      step:stage==='pour'?13:stage==='clinic'?11:stage==='pump'?12:10, line:stage==='basket'?2:0,
      ...(stage==='sort'?{interlude:true,dialogueStop:'linen'}:{}),rescue:focus?'straps':'bridge',defeated:true,
      seen:{railHome:true,rest:'shoulder',safeRoad:true,boundary:'promise',shelter:'drip',...(['clinic','pump','pour'].includes(stage)&&{linen:focus?'trade':'bridge'})}};
    const [x,y]=stage==='basket'?[414.5,196.5]:stage==='sort'?[416.6,199.7]:['clinic','pour'].includes(stage)?[418.5,202.5]:[415,205.5];
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:x*16,y:y*16,hp:100,maxHp:100,
      food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
  },{stage,calm,focus});
  async function start(){
    await page.tap('#start.ready #tapGo',{timeout:120000});
    await page.waitForSelector('#forestScene[open] p');
  }
  const next=()=>page.tap('#forestScene footer button');
  const wait=name=>page.waitForFunction(n=>window.__r3?.scene.getObjectByName(n)?.visible,name,{timeout:10000});
  const shot=async id=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+route+'-'+id+'.jpg',quality:92})};
  async function inspect(id,seconds,expectedSpeaker){
    // Reduced motion starts at the resting pose, after the handoff.
    if(calm)seconds=4;
    // Freeze only this page clock. A tap restores the usual next-page clock.
    const sample=await page.evaluate(async({seconds,id})=>{
      const d=document.querySelector('#forestScene');
      Object.defineProperty(d,'pageStart',{configurable:true,get:()=>performance.now()-seconds*1000,
        set(value){Object.defineProperty(this,'pageStart',{configurable:true,writable:true,value})}});
      for(let i=0;i<10;i++)await new Promise(requestAnimationFrame);
      const {scene,chars,camera}=__r3,p=__game.P,rigs={};
      for(const [actor,{ch}] of chars)if(ch.root.visible)rigs[actor===p?'hero':actor.name]=ch;
      const palm=(name,s)=>rigs[name].bones['DEF-hand'+s].localToWorld(camera.position.clone().set(0,.09,.02));
      const prop=name=>scene.getObjectByName(name);
      const point=(x,y,z)=>camera.position.clone().set(x,y,z);
      const g=prop('First delivery'),errors=[];
      const match=(name,side,mesh,x,y,z)=>errors.push(+palm(name,side).distanceTo(prop(mesh).localToWorld(point(x,y,z))).toFixed(3));
      if(!g?.visible)throw Error('Lost the delivery shot');
      const pitcher='Fever ward pitcher';
      if(prop('Fever cot')?.visible){
        if(!rigs.Patient||prop('Water for the infirmary')?.visible)throw Error('Wrong bedside cast or duplicate jug');
        if(d.pageIndex===0){
          for(const [side,sign] of [['R',-1],['L',1]]){
            match('hero',side,pitcher,.127*sign,0,0);
            match('Patient',side,'Blue rim cup',0,.003,.056*sign);
          }
          if(seconds===4.2){
            const lip=rigs.Patient.face.localToWorld(point(0,1.83,.183));
            errors.push(lip.distanceTo(prop('Blue rim cup').localToWorld(point(.058,.054,-.02))));
          }
        }else{
          if(!prop('Ward coverlet')?.visible)throw Error('Missing evening bedding');
          if(seconds>=3)errors.push(palm('Elena','L').distanceTo(
            rigs.hero.bones['DEF-upper_armR'].localToWorld(point(0,-.013,0))));
        }
      }else if(prop('Washhouse basket')?.visible){
        if(p.stats.lostForest.step!==11||seconds<1.69)match('hero','R','Washhouse basket',-.19,0,0);
        match(p.stats.lostForest.step===11?'Elena':'Amelia','L','Washhouse basket',.19,0,0);
        if(p.stats.lostForest.step===11||d.scenePart==='linen')match(p.stats.lostForest.step===11?'Elena':'Amelia','R','Two blue stitches',.089,.007,-.045);
      }else if(d.dataset.shot==='river'&&prop('Sticking pump handle')?.visible){
        match('hero','R','Sticking pump handle',-.15,0,.23);
        match('Leo','L','Sticking pump handle',.15,0,.23);
      }else{
        match('hero','R',pitcher,-.127,0,0);
        if(p.stats.lostForest.step===12||seconds<1.66)match(p.stats.lostForest.step===12?'Leo':'Amelia','L',pitcher,.127,0,0);
      }
      const caption=d.querySelector('p'),speaker=d.querySelector('h2');
      const box=caption.getBoundingClientRect(),label=speaker.getBoundingClientRect();
      const footer=d.querySelector('footer').getBoundingClientRect();
      if(!caption.innerText.trim()||!box.height||!label.height||label.top<0||label.bottom>box.top+1||
        box.bottom>footer.top+1||box.left<0||box.right>innerWidth+1||footer.bottom>innerHeight+1||
        getComputedStyle(caption).visibility==='hidden')throw Error('Caption clipping on '+id);
      return {name:speaker.innerText,text:caption.innerText,gaps:errors,top:box.top/innerHeight};
    },{id,seconds});
    const who=stage==='pour'?(id.startsWith('0')?'The boy':'Elena'):stage==='pump'?'Leo':stage==='clinic'&&id.startsWith('0')?'Elena':'Amelia';
    assert.equal(sample.name.toLowerCase(),(expectedSpeaker||who).toLowerCase());
    assert.equal(sample.top<.36,focus,route+' '+id+' '+sample.top);
    assert.ok(sample.gaps.every(n=>n<.025),route+' '+id+' '+sample.gaps);
    if(stage==='clinic'&&id.startsWith('1'))assert.match(sample.text,focus?/sums/:/bridge/);
    await shot(id);
  }
  await page.goto(base+'/play.html');
  await start();await wait('First delivery');
  for(let i=0;i<(['pump','clinic','pour'].includes(stage)?2:1);i++){
    if(i){
      await next();
      if(stage==='clinic'||stage==='pour'){await page.reload();await start();await wait('First delivery')}
    }
    if(mode==='skip'&&!i)continue;
    await page.setViewportSize(portrait);await inspect(i+'a',.73);await inspect(i+'p',1.55);
    if(stage==='pour'&&!i&&!calm)await inspect('0sip',4.2);
    await page.setViewportSize(landscape);await inspect(i+'l',2.63);await inspect(i+'b',3.5);
    if(stage==='pour'&&!i&&!calm)await inspect('0drink',4.2);
  }
  await page.locator('#forestScene footer button').nth(stage==='sort'&&focus?1:0).tap();
  await page.waitForFunction(()=>!__r3.scene.getObjectByName('First night in the ward').visible);
  if(stage==='pump'){
    await wait('Water for the infirmary');
    const walk=async()=>{
      const contact=await page.evaluate(()=>{
        const {scene,chars,camera}=__r3;
        const hero=chars.get(__game.P).ch,jug=scene.getObjectByName('Water for the infirmary');
        if(!jug.visible)return Infinity;
        return Math.max(...['R','L'].map(side=>{
          const hand=hero.bones['DEF-hand'+side].localToWorld(camera.position.clone().set(0,.09,.02));
          return hand.distanceTo(jug.localToWorld(camera.position.clone().set(side==='R'?-.127:.127,0,0)));
        }));
      });
      assert.ok(contact<.038,'Walking grip '+contact);
    };
    await walk();
    for(const key of ['w','d']){
      await page.keyboard.down(key);await page.waitForTimeout(235);
      await walk();await page.keyboard.up(key);
    }
    await page.evaluate(()=>Object.assign(__game.P,{x:418.5*16,y:202.5*16,vx:0,vy:0}));
    await page.tap(':is(#bUse,#useMore button):has-text("Pour")');
    await wait('Fever cot');
    await inspect('0arrive',1.58,'The boy');
    await next();await next();
    await page.waitForFunction(()=>!__r3.scene.getObjectByName('First night in the ward').visible);
  }
  if(stage==='pour'||stage==='pump'){
    const state=await page.evaluate(()=>{
      const p=__game.P,f=p.stats.lostForest;
      return [f.step,f.age,f.line==null,f.seen.linen,p.inv.wood,JSON.parse(render_game_to_text()).failures];
    });
    assert.deepEqual(state,[13,12,true,focus?'trade':'bridge',7,0]);
  }
  if(stage==='sort'){
    await page.reload();
    await page.tap('#start.ready #tapGo');
    await page.waitForFunction(()=>window.__r3?.camera&&JSON.parse(render_game_to_text()).started);
    assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.seen.linen),focus?'trade':'bridge');
  }
  assert.deepEqual(errors,[]);
  console.log(route,'passed');
  await page.close();
}
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const route of process.argv.length>2?process.argv.slice(2):
        ['pour-focus','pour','pour-skip','pour-calm','basket','basket-focus','sort-focus','sort','clinic','clinic-focus','pump-focus','pump','pump-skip','clinic-calm'])await run(browser,route);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
