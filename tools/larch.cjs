// Optional field lesson. Exercise the live use action, notebook, re-entry
// and each of the three later winter harvests in mobile WebKit.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const compact=!!process.env.COMPACT;
    const p=await b.newPage({viewport:compact?{width:320,height:568}:{width:440,height:956},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    const snap=name=>p.screenshot({path:'/tmp/larch-'+(compact?'small-':'')+name+'.png'});
    await p.goto((process.argv[2]||'http://127.0.0.1:8183')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('PitchDrops')&&__r3.chars.get(__game.P));
    if(compact)await p.evaluate(()=>document.body.classList.add('largeText','contrast'));
    await p.waitForTimeout(1400);
    assert.doesNotMatch(await p.innerText('#bUse'),/Study/);
    if(compact){
      await p.keyboard.down('a');
      try{
        await p.waitForFunction(()=>document.querySelector('#bUse').textContent.includes('Study'),null,{timeout:3500});
      }finally{await p.keyboard.up('a')}
    }else await p.evaluate(()=>Object.assign(__game.P,{x:438.18*16,y:217.09*16,vx:0,vy:0}));
    await p.waitForTimeout(1350);
    await snap('tree');
    assert.match(await p.innerText('#bUse'),/Study/);
    if(compact)await p.tap('#bUse');
    else{
      const coords=await p.evaluate(()=>__r3.toS(437.6*16,215.8*16,11).slice(0,2));
      await p.touchscreen.tap(...coords);
    }
    const page='#journal.open .larchPlate';
    await p.waitForSelector(page,{timeout:3500});
    await p.waitForTimeout(500);await snap('study');
    await p.tap('[data-larch=bracket]');
    assert.match(await p.innerText(page),/crumbles/);
    await p.tap('[data-larch=pitch]');
    assert.match(await p.innerText(page),/soften/);
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.step),0);
    await p.tap('#jClose');await p.waitForTimeout(350);
    await p.reload();await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('PitchDrops')&&__r3.chars.get(__game.P));
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.seen.larch),'pitch');
    await p.evaluate(async()=>{
      const {populate,interact}=await import('./js/eclipse/household.js');
      const {memories}=await import('./js/eclipse/passage.js');
      const {clearingClutter,inClearing}=await import('./js/eclipse/forest.js');
      const tree={type:'tree',x:437.6*16,y:215.8*16};
      if(!clearingClutter(tree)||clearingClutter({...tree,type:'cache'})||
        inClearing({campaign:true,step:12})||inClearing({campaign:true,done:true}))throw Error('Bad clearing limits');
      const {chapterLayout}=await import('./js/eclipse/interiors.js');
      const f=structuredClone(__game.P.stats.lostForest),l=chapterLayout('keeperHome',f);
      f.seen.snare='track';
      const guide=document.createElement('div');
      guide.innerHTML=memories(f);
      if(guide.querySelectorAll('.harePlate').length!==1||guide.querySelectorAll('.larchPlate').length!==1)
        throw Error('Overlapping field notes');
      populate(l,f);interact(l,f,{resident:'Elias'});
      if(!l.house.text.includes('Pitch')||l.house.mem.peel!==1)throw Error('Missing new supper callback');
    });
    for(const [index,step,expected] of [[0,0,true],[0,1,false],[5,1,true],[5,2,false],[9,0,true],[9,1,false],[10,0,false]]){
      await p.evaluate(([index,step])=>{
        Object.assign(__game.P.stats.lostForest,{step:5,line:null,cuts:3,winter:{index,step,active:false}});
      },[index,step]);
      await p.waitForFunction(want=>__r3.scene.getObjectByName('PitchDrops').visible===want,expected,{timeout:2000});
    }
    assert.deepEqual(errors,[]);
    console.log('Split larch, notebook, supper, winter harvests and save passed');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
