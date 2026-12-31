// Replay old slots, interrupt the exchange, then verify actual palm contact and saved choices.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const portrait={width:435,height:640},landscape={width:640,height:435};
async function run(browser,route){
  const [stage,mode]=route.split('-'),focus=mode==='focus',calm=mode==='calm';
  const page=await browser.newPage({viewport:portrait,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  // Seek only this page. A real page turn restores the ordinary clock.
  await page.addInitScript(()=>{
    window.sampleWardTime=(d,read)=>{
      const start=d.pageStart;
      Object.defineProperty(d,'visibleTime',{
        configurable:true,get:read,set(value){
          if(d.pageStart!==start)Object.defineProperty(this,'visibleTime',{configurable:true,writable:true,value});
        }
      });
    };
  });
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
  await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await page.addInitScript(({stage,calm,focus})=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    if(focus)localStorage.setItem('pocketrealms.focusHud','1');
    if(calm)localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
    const lostForest={campaign:true,edition:1,age:12,mode:'standard',dawn:{intro:1,road:1,trust:stage==="assisted"?{Daniel:1}:{}},keepsake:'thread',awakened:true,
      step:9,interlude:true,dialogueStop:stage==='assisted'?'shelter':stage,line:0,rescue:'straps',defeated:true,
      seen:{railHome:true,rest:'shoulder',safeRoad:true,...(stage!=='boundary'&&{boundary:'promise'}),...(stage==='shelter'&&{guyRope:true})}};
    const [x,y]=stage==='boundary'?[415,205.5]:stage==='guyRope'?[418.2,196.5]:[413.8,200.8];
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
  async function inspect(id,seconds){
    // Freeze only this page clock. A tap restores the usual next-page clock.
    const sample=await page.evaluate(async({seconds,id})=>{
      const d=document.querySelector('#forestScene');
      window.sampleWardTime(d,()=>seconds);
      for(let i=0;i<10;i++)await new Promise(requestAnimationFrame);
      const {scene,chars,camera}=__r3,p=__game.P,rigs={};
      for(const [actor,{ch}] of chars)if(ch.root.visible)rigs[actor===p?'hero':actor.name]=ch;
      const palm=(name,s)=>rigs[name].bones['DEF-hand'+s].localToWorld(camera.position.clone().set(0,.09,.02));
      const prop=name=>scene.getObjectByName(name);
      const point=(x,y,z)=>camera.position.clone().set(x,y,z);
      const hand=palm('hero','R');
      const who=d.scenePart==='boundary'?(d.pageIndex?'Leo':'Elena'):d.scenePart==='guyRope'?'You':'Daniel';
      const subtitle=d.querySelector('p');
      if(d.querySelector('h2').textContent!==who||!subtitle.innerText.trim()||
        !subtitle.offsetHeight||subtitle.getBoundingClientRect().bottom>d.querySelector('footer').getBoundingClientRect().top+1)
        throw Error('Missing or obscured caption for '+who);
      const ward=prop('First night in the ward');
      if(!ward.visible)throw Error('Lost the shot');
      if(d.scenePart==='boundary'){
        const y=prop('Ward resonance').position.y;
        const gaps=[hand.distanceTo(point(414.2,y+.118,206.474))];
        if(d.pageIndex||seconds>3){
          const squeeze=palm('Leo','R').distanceTo(palm('hero','L'));
          if(squeeze<.012||squeeze>.039)throw Error('Leo grip '+squeeze);
        }
        return gaps;
      }
      if(d.scenePart==='guyRope')return [hand.distanceTo(prop('Elias’s loop').position)];
      const roof=prop('Shelter in progress'),gaps=[];
      const [stand,fly,...cord]=roof.children;
      for(const o of [stand,fly]){
        if(!o.instanceMatrix.array.every(Number.isFinite))throw Error('Missing shelter supports');
      }
      // Every moving hand must coincide with both adjacent rope endpoints.
      for(const [i,[actor,side]] of [['hero','L'],['hero','R'],['Daniel','R'],['Daniel','L']].entries()){
        const grip=palm(actor,side);
        gaps.push(grip.distanceTo(cord[i].localToWorld(point(0,.5,0))),
          grip.distanceTo(cord[i+1].localToWorld(point(0,-.5,0))));
      }
      return gaps;
    },{id,seconds});
    assert.ok(sample.every(n=>n<.021),route+' '+id+' '+sample);
    await shot(id);
  }
  const group='First night in the ward';
  await page.goto(base+'/play.html');
  await start();await wait(group);
  if(mode!=='skip'){
    await inspect('reach',1.25);
    await inspect('pull',2.2);
    await page.setViewportSize(landscape);
    await inspect('settle',3.43);
  }
  if(stage==='boundary'){
    await next();
    if(mode!=='skip'){
      await inspect('grab',.93);
      await page.reload();await start();await wait(group);
      await page.setViewportSize(portrait);
      await inspect('reload',0);
      assert.match(await page.innerText('#forestScene p'),/forget/);
    }
  }
  const [key,answer,who]=stage==='boundary'?['boundary',focus?'teach':'promise',focus?'Elena':'Leo']:
    stage==='guyRope'?['guyRope',true]:['shelter',stage==='assisted'?'raise':'drip',stage==='assisted'?'Lily':'Daniel'];
  const read=()=>page.evaluate(({key,who})=>{
    const p=__game.P,f=p.stats.lostForest;
    return [f.seen[key],who?f.dawn.trust[who]:null,!!f.interlude,p.inv.wood,JSON.parse(render_game_to_text()).failures];
  },{key,who});
  await page.locator('#forestScene footer button').nth(['teach','raise'].includes(answer)?1:0).tap();
  await page.waitForFunction(n=>!__r3.scene.getObjectByName(n).visible,group);
  const expected=[answer,who?1:null,false,7,0];
  assert.deepEqual(await read(),expected);
  if(mode!=='skip'){
    await page.reload();
    await page.tap('#start.ready #tapGo');
    await page.waitForFunction(()=>window.__r3?.camera&&JSON.parse(render_game_to_text()).started);
    assert.deepEqual(await read(),expected);
    assert.equal(await page.locator('#forestScene[open]').count(),0);
  }
  assert.deepEqual(errors,[]);
  console.log(route,answer,'passed');
  await page.close();
}
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const route of process.argv.length>2?process.argv.slice(2):
        ['boundary-focus','boundary-skip','guyRope','shelter','assisted-calm'])await run(browser,route);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
