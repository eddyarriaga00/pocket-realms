// Departure from Arlen. Only seed empty storage in isolated mobile contexts.
const assert=require('node:assert/strict');
const watch=require('./insert-helper.cjs');
const {webkit}=require('playwright');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{for(const tall of [true,false]){
  const layout=tall?'t':'w';
  const errors=[];
  const p=await b.newPage({viewport:tall?{width:435,height:640}:{width:640,height:435},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(17000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
  await p.route('https://**',r=>r.abort());
  await p.addInitScript(tall=>{
   const k='pocketrealms.save.v2';if(localStorage.getItem(k))return;
   const lostForest={campaign:true,edition:1,step:20,age:18,mode:'standard',publicExam:true,seasons:true,awakened:true,defeated:true,score:96,
   conversations:tall?{}:{Elias:{advice:{choice:1}}},family:tall?'elias':'accept',dawn:{intro:1,road:1,visits:tall?{}:{boots:1,mend:1,broth:1,stair:1,class:1,watch:1}},
   seen:{debate:'limits',promiseHome:tall?'visits':'letters',review:'pairs',award:true,lastMeal:tall?'name':'draw',farewell:'wrist'}};
   localStorage.setItem(k,JSON.stringify({v:3,wv:3,name:'Aster',x:416.6*16,y:199.7*16,hp:100,maxHp:100,food:70,warm:80,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}))
  },tall);
  const start=async()=>{
   await p.tap('#start.ready #tapGo');await p.waitForSelector('#boot',{state:'hidden'});
  };
  const next=()=>p.locator('#forestScene footer button').first().tap();
  const use=label=>p.tap(':is(#bUse,#useMore button):has-text("'+label+'")');
  const beat=async(id,time=1.12)=>{
   await p.waitForFunction(id=>document.querySelector('#forestScene[open]')?.storyShot?.beat===id,id);
   const view=await p.evaluate(({id,time})=>{
    const d=document.querySelector('#forestScene');
    d.pageStart=performance.now()-time*1000;
    __r3.render();
    const {P}=__game,root=__r3.scene;
    const actor=name=>[...__r3.chars].find(([a])=>a.name===name)?.[1].ch;
    const hero=__r3.chars.get(P).ch;
    const paper=root.getObjectByName(id==='note'?'Sen’s field book':'Letter at the gate');
    const saved=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
    const gap=['names','note'].includes(id)?Math.max(...['L','R'].map(side=>{
     const h=paper.worldToLocal(hero.bones['DEF-hand'+side].getWorldPosition(paper.position.clone()));
     const [w,v]=id==='note'?[.205,.144]:[.15,.185];
     return Math.hypot(Math.max(0,Math.abs(h.x)-w),Math.max(0,Math.abs(h.y)-v),h.z);
    })):0;
    const bag=root.getObjectByName('Arlen satchel'),ruler=root.getObjectByName('Aetheris ruler');
    const clearance=ruler?.visible?ruler.position.y-.1425*ruler.scale.y-bag.position.y:null;
    const grip=ruler?.visible?ruler.worldToLocal(actor('Amelia').bones['DEF-handR'].getWorldPosition(ruler.position.clone())):null;
    return {gap,clearance,rulerGap:grip&&Math.hypot(grip.x,grip.z,Math.max(0,Math.abs(grip.y)-.1425)),where:[P.x,P.y],hero:hero.root.position.z,amelia:actor('Amelia')?.root.position.z,
      line:saved.stats.lostForest.line,page:d.pageIndex,text:d.innerText,book:!!root.getObjectByName('Sen’s field book'),
      shown:['cord','lamp','key','envelope','ruler'].filter(k=>root.getObjectByName('Aetheris '+k)?.visible)};
   },{id,time});
   assert.equal(view.line,view.page,id);
   if(view.rulerGap!=null)assert.ok(view.rulerGap<.07,'ruler out of reach '+view.rulerGap);
   assert.ok(view.gap<.14,'hands off paper '+JSON.stringify(view));
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+layout+'-'+id+time+'.jpg'});
   return view;
  };
  await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
  await start();
  await use('Pack');
  if(!tall){await beat('steps');await next()}
  assert.deepEqual((await beat('desk',.7)).shown,tall?[]:['ruler']);
  if(!tall){
   const desk=await beat('desk',1.56);
   assert.ok(desk.clearance>0&&desk.clearance<.19,'ruler misses bag');
   assert.deepEqual((await beat('desk',2)).shown,[]);
  }
  await next();await beat('note');await next();
  const from=await beat('walk',.1),to=await beat('walk',4);
  for(const key of ['hero','amelia'])assert.ok(Math.abs(from[key]-to[key]-1.75)<.05,JSON.stringify([from,to]));
  assert.deepEqual(from.where,to.where);
  await next();
  await p.waitForSelector('#quest:has-text("Enter Aetheris")');
  await p.evaluate(()=>{Object.assign(__game.P,{x:416.5*16,y:193*16,swim:false})});
  await use('Enter');
  const names=await beat('names');
  assert.equal(names.book,false);
  assert.match(names.text,tall?/signatures/i:/bowls/i);
  await next();assert.match((await beat('promise')).text,tall?/First snow/i:/Market day/i);
  await next();
  const light=await beat('light');
  assert.deepEqual(light.shown,tall?['cord']:['lamp']);
  assert.match(light.text,tall?/tugs/i:/lamp/i);
  if(!tall)await next();
  await p.reload();await start();
  if(tall){assert.deepEqual((await beat('light')).shown,['cord']);await next()}
  assert.deepEqual((await beat('seal',3.6)).shown,['key','envelope']);
  await next();await watch(p);
  await p.waitForFunction(()=>__game.room.chapter==='starHall');
  const result=await p.evaluate(()=>{
    const {P}=__game,f=P.stats.lostForest;
    return [f.score,f.seen.promiseHome,f.seen.lastMeal,P.inv.wood,!!__r3.scene.getObjectByName('Aetheris key')];
  });
  assert.deepEqual(result,[96,tall?'visits':'letters',tall?'name':'draw',7,false]);
  assert.deepEqual(errors,[]);
  console.log('Departure and restored threshold passed',layout);
  await p.close();
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
