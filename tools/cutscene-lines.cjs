// Exercise actual scene input and frame callbacks in a blank same-origin tab.
const {webkit}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try {
  const p=await b.newPage({viewport:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const base=process.env.BASE||'http://127.0.0.1:8673';
  await p.route(base+'/test-cuts',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Input fixture</title>'}));
  await p.goto(base+'/test-cuts');
  const result=await p.evaluate(async()=>{
   const {initCuts}=await import('/js/cutscene.js');
   const $=s=>document.querySelector(s), P={x:1,y:2,name:'Seren',stats:{opening:{page:4}}};
   let completed=0, held=false, hidden=false;
   Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden});
   const cuts=initCuts({P,$,sfx(){},babble(){},hold:on=>held=on,heroName:()=>P.name});
   const key=(code,repeat=false)=>dispatchEvent(new KeyboardEvent('keydown',{code,repeat,cancelable:true}));
   const advance=t=>{ for(let i=0;i<t*60;i++)cuts.tick(1/60) };
   const spam=()=>{
    for(const code of ['Escape','Enter','Space','ArrowRight','Digit2','KeyJ'])key(code);
    for(const sel of ['#cutTap','#cutSkip','#opening [data-next]','#opening [data-pick="1"]'])$(sel)?.click();
   };
   const state=[];
   cuts.play('firstAlarm',{gate:{x:5,y:5},after:()=>completed++});
   hidden=true;advance(60);hidden=false;
   for(let i=0;i<2;i++){
    advance(.3);spam();
    state.push([cuts.view()?.id,held,$('#cutSkip').hidden]);
    for(let n=0;n<600&&cuts.view()?.id==='firstAlarm'+i;n++)cuts.tick(1/60);
   }
   state.push([completed,held]);
   cuts.play('opening',{ilsa:{x:0,y:1},save(){},after:()=>completed++});
   const r=P.stats.opening;
   hidden=true;advance(60);hidden=false;spam();
   state.push([r.page,r.memory??null,!!$('#opening [data-skip]')]);
   advance(25);key('Digit2',true);state.push([r.page,r.memory??null]);
   key('Digit2');spam();state.push([r.page,r.memory??null]);
   for(let i=0;i<12&&cuts.on;i++){
    advance(30);
    if($('#opening [data-next]').hidden)key('Digit1');
    else key('ArrowRight');
   }
   state.push([completed,held,r.done,r.skipped,r.memory,r.supply]);
   return state;
  });
  assert.deepEqual(errors,[]);
  assert.deepEqual(result,[['firstAlarm0',true,true],['firstAlarm1',true,true],[1,false],[4,null,false],[4,null],[5,1],[2,false,true,false,1,0]]);
  // A hero can share a name with a voice. Only the marked lines are theirs.
  const voices=await p.evaluate(async()=>{
   const {initCuts}=await import('/js/cutscene.js');
   const out={};
   for(const name of ['Seren','The Choir','One voice','Three voices','A voice beyond the stones']){
    const P={x:1,y:2,name,look:{avatar:1},stats:{}},heard=[];
    let bells=0,pitch;
    document.querySelector('#cutUI')?.remove();
    const cuts=initCuts({P,$:s=>document.querySelector(s),sfx:k=>{if(k==='bell')bells++},babble:v=>pitch=v,hold(){},heroName:()=>name});
    for(const id of ['rollCall','splitPine','noonBell','threeCrosses']){
     pitch=null;
     cuts.play(id,{gate:{x:5,y:5}});
     for(let shot;(shot=cuts.view());){
      for(let n=0;n<900&&cuts.view()?.id===shot.id&&!pitch;n++)cuts.tick(1/60);
      heard.push([shot.id,shot.talk,shot.ring,pitch]);
      // The next shot must report its own voice.
      for(let n=0;n<900&&cuts.view()?.id===shot.id;n++){pitch=null;cuts.tick(1/60)}
     }
    }
    out[name]={heard,bells};
   }
   return out;
  });
  const own=['rollCall1','splitPine1','splitPine2','noonBell0','threeCrosses1'];
  const rings=['rollCall2','noonBell1'];
  for(const [name,{heard,bells}] of Object.entries(voices)){
   assert.equal(heard.length,10,name);
   assert.equal(bells,3,name);
   for(const [id,talk,ring,pitch] of heard)
    assert.deepEqual([talk,ring,pitch],[own.includes(id),rings.includes(id),own.includes(id)?330:240],name+' '+id);
  }
  await p.clock.install();
  await p.goto(base+'/forest.html');
  const press=()=>p.evaluate(()=>document.querySelector('#actions button').click());
  const beat=()=>p.evaluate(()=>JSON.parse(render_game_to_text()).beat);
  await press();
  assert.equal(await p.getByText(/Skip history/).count(),0);
  await press();
  assert.equal(await beat(),0);
  await p.evaluate(()=>document.querySelector('#recap').click());
  await p.clock.fastForward(30000);
  await p.evaluate(()=>document.querySelector('#history').close());
  await press();
  assert.equal(await beat(),0);
  await p.clock.fastForward(12000);
  await press();await press();
  assert.equal(await beat(),1);
  assert.deepEqual(errors,[]);
  console.log('Gate dialogue, resumed Classic prologue and standalone reader passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
