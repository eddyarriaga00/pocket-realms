// Pick a keepsake from an interrupted cottage visit. Stay on the forest road
// and check both the saved answer and notebook after a cold return.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 for(const [route,kind] of [['walk','book'],['skip','thread'],['calm','bell'],['old','thread'],['wrist','thread'],['wick','thread'],['wrist','book'],['wick','bell']]){
  if(process.argv.length>2&&!process.argv.includes(route))continue;
  const wide=route==='wrist'||route==='skip',fresh=['walk','skip','calm'].includes(route);
  const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/Game frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
  p.setDefaultTimeout(18000);
  await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
  await p.addInitScript(route=>{
    const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
    const f={campaign:true,edition:1,age:12,step:5,mode:'standard',dawn:{intro:1,road:1},seen:{railHome:true},
      household:{tug:true},roomNotes:{'keeperHome:study':true},line:'1',dialogueStop:'winterChoice',winter:{index:3,tea:1}};
    if(['walk','skip','calm'].includes(route)){
      delete f.dialogueStop;delete f.line;f.cuts=3;f.seen.wreck='steps';f.seen.farewell='wick';f.household.escape='safe';
    }else if(route!=='old'){f.seen.farewell=route;f.household.escape='safe'}
    if(route==='wick')f.away=true;
    if(route==='wrist'){
      f.line='0';
      localStorage.setItem('pocketrealms.focusHud','1');
    }
    localStorage.setItem('pocketrealms.settings',JSON.stringify({largeText:true,contrast:true,reduceMotion:route==='calm'}));
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,name:'Ren',x:(route==='old'?472.2:route==='wrist'?439.5:440.5)*16,y:(route==='old'?217.2:!f.dialogueStop?203.22:202.6)*16,hp:91,maxHp:100,
      food:78,warm:88,lvl:5,xp:13,day:2,t:.3,inv:{wood:7},stats:{lostForest:f}}));
  },route);
  const start=async()=>{
    await p.tap('#start.ready #tapGo');
    await p.waitForSelector('body.playing #boot.out',{state:'attached'});
    await p.waitForSelector('#boot',{state:'hidden'});
  };
  const snap=async label=>{
    await p.waitForTimeout(450);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+route+'-'+kind+'-'+label+'.jpg'});
  };
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest);
  await p.goto((process.env.BASE||'http://127.0.0.1:8239')+'/play.html');await start();
  if(route==='wick')await p.tap('#bUse:has-text("Resume story")');
  const atDoor=async()=>assert.ok(await p.evaluate(()=>{
    const {x,y}=__game.P;
    return Math.hypot(x/16-440.5,y/16-201.9)<1.52;
  }),'Interrupted keepsake should reopen on the step');
  if(fresh){
    await p.locator('#bUse,#useMore button').filter({hasText:'Pack'}).first().tap();
    if(route!=='calm'){
      await p.waitForSelector('#sceneCue');
      await p.waitForFunction(()=>__game.P.moving&&Math.abs(__game.P.x/16-440.5)>.13);
      if(route==='skip')await p.tap('#sceneCue');
      else await snap('approach');
    }
    await p.waitForSelector('#forestScene:has-text("salvage")');
    assert.equal(await p.locator('#sceneCue:visible').count(),0);
    assert.deepEqual(await p.evaluate(()=>[__game.P.x/16,__game.P.y/16]),[440.5,202.6]);
    await p.tap('#forestScene footer button');
  }
  await atDoor();
  if(route==='wrist'){
    await p.waitForSelector('#forestScene:has-text("salvage")');
    assert.equal(await p.evaluate(()=>__game.P.x/16),439.5,'Keep the original west approach');
    await snap('step');
    await p.tap('#forestScene footer button');
  }
  await p.waitForSelector('#forestScene.choice');
  await snap('choice');
  const layout=()=>p.evaluate(()=>__r3.scene.children.filter(o=>o.visible&&o.name==='The last bundle')
    .map(o=>[o.userData.kind,...o.position.toArray()]));
  const initial=await layout();
  assert.deepEqual(initial.map(row=>row[0]),['bell','thread','book']);
  const text=await p.innerText('#forestScene p');
  assert.match(text,route==='old'?/white measuring thread/:(fresh||route==='wick')?/spare spool/:/from your wrist/);
  if(route==='old')assert.doesNotMatch(text,/spare|wrist/);
  await p.tap('#forestScene p');
  assert.equal((await saved()).keepsake,undefined);
  const frame=async()=>{
    const clearance=await p.evaluate(()=>{
      const {chars,T,camera}=__r3;
      const head=chars.get(__game.P).ch.bones['DEF-head'].getWorldPosition(new T.Vector3()).project(camera);
      const y=innerHeight*(1-head.y)/2;
      const article=document.querySelector('#forestScene article').getBoundingClientRect();
      const footer=document.querySelector('#forestScene footer').getBoundingClientRect();
      // A visible face alone isn't enough. On old west-approach saves the
      // second row of choices could completely cover the objects.
      if(document.querySelectorAll('#forestScene footer button').length===3){
        for(const item of __r3.scene.children){
          if(!item.visible||item.name!=='The last bundle')continue;
          const pt=item.getWorldPosition(new T.Vector3()).project(camera);
          const cy=innerHeight*(1-pt.y)/2;
          if(Math.abs(pt.x)>.94||cy<article.bottom+4||cy>footer.top-4)
            throw Error('Hidden '+item.userData.kind+' at '+cy+' between '+article.bottom+' and '+footer.top);
        }
      }
      return [Math.max(article.top-y,y-article.bottom),footer.top-y,y,head.x];
    });
    assert.ok(clearance[0]>15&&clearance[1]>25&&clearance[2]>40&&Math.abs(clearance[3])<.78,'Face clear of captions '+clearance);
  };
  await frame();
  if(!fresh){await p.setViewportSize({width:568,height:320});await snap('short');await frame()}
  const buttons=p.locator('#forestScene footer button');
  const grip=async()=>{
    const contact=await p.evaluate(kind=>{
      const {T,chars,scene}=__r3,ch=chars.get(__game.P).ch;
      const prop=scene.children.find(o=>o.name==='The last bundle'&&o.userData.kind===kind);
      if(!prop?.visible)return;
      return [prop.userData.kind,...['L','R'].map(side=>prop.worldToLocal(
        ch.bones['DEF-hand'+side].localToWorld(new T.Vector3(0,.09,.02))).toArray())];
    },kind);
    assert.equal(contact?.[0],kind);
    const keepsake=kind==='book'?/thumbprint/:kind==='bell'?/single note/:(fresh||route==='wick')?/left in the lamp/:route==='wrist'?/curve of your wrist/:/between your palms/;
    assert.match(await p.innerText('#forestScene p'),keepsake);
    for(const i of [1,2]){
      const [x,y,z]=contact[i],width={book:.079,thread:.045,bell:.051}[kind];
      assert.ok(Math.hypot(x-(i===1?width:-width),y+(kind==='book'?.036:.015),z)<.032,'hand contact '+contact);
    }
  };
  await buttons.nth(['bell','thread','book'].indexOf(kind)).tap();
  await p.waitForSelector('#forestScene:has-text("Pack for the settlement")');
  if(route!=='calm'){
    await p.waitForFunction(([kind,start])=>__r3.scene.children.some(o=>o.visible&&o.userData.kind===kind&&o.position.y>start+.04),[kind,initial.find(row=>row[0]===kind)[2]]);
    await p.waitForFunction(()=>document.getElementById('forestScene').coverage.elapsed>1.7);
  }
  await snap('kept');await frame();await grip();
  const held=await layout();
  assert.equal(held.length,3);
  held.forEach(([item,x,y,z],i)=>{
    const [,ax,ay,az]=initial[i];
    if(item===kind)assert.ok(y>ay+.08,'only chosen object should rise');
    else assert.ok(Math.hypot(x-ax,y-ay,z-az)<.001,'unchosen object moved');
  });
  assert.equal((await saved()).keepsake,kind);
  await p.setViewportSize(wide?{width:435,height:640}:{width:640,height:435});
  await p.reload();await start();
  await p.waitForSelector('#forestScene:has-text("Pack for the settlement")');
  await snap('after');await atDoor();await frame();await grip();
  await buttons.first().tap();
  await p.waitForSelector('#journal.open');
  const body=p.locator('#jBody');
  for(const name of ['My notebook','Found indoors']){
    await body.locator('summary').filter({hasText:name}).tap();
    await body.locator('details[open]').filter({hasText:name}).scrollIntoViewIfNeeded();
    await snap(name.split(' ')[0]);
  }
  const notes=await body.innerText();
  assert.match(notes,kind==='book'?/kept the anatomy book/:kind==='bell'?/kept the brass bell/:route==='old'?/kept Elias’s measuring spool/:(fresh||route==='wick')?/kept the spare spool/:/thread from my wrist/);
  assert.match(notes,route==='old'?/pull of the cord/:/Two pulls by the birches/);
  const f=await saved();
  assert.equal(f.keepsake,kind);
  assert.equal(f.line,undefined);
  assert.equal(f.seen.farewell,route==='old'?undefined:fresh?'wick':route);
  assert.equal(f.winter.tea,1);
  assert.equal(f.cuts,3);
  assert.equal(f.step,5);
  // Drawing stops under the journal. Check the first return to the world.
  await p.tap('#jClose');
  await p.waitForFunction(()=>!__r3.scene.children.some(o=>o.visible&&['The last bundle','Keepsake cloth'].includes(o.name)));
  assert.deepEqual(errors,[]);
  console.log(route,kind,'passed');
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
