// Disposable saves at the fallen cedar. Let the actual chase clock run, including retries.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const name of ['portrait','wide']){
   if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue;
   const wide=name==='wide';
   const page=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block',viewport:wide?{width:640,height:435}:{width:435,height:640}});
   const errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   page.on('console',m=>{if(/Game frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
   page.setDefaultTimeout(22000);
   await page.route('https://**',r=>r.abort());
   await page.addInitScript(wide=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const seen={waking:true,lantern:'passed',berries:true,tags:'passed'};
    if(wide)seen.trunk=true;
    const f={campaign:true,edition:1,step:0,age:12,mode:'standard',dawn:{intro:1,road:1},seen};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:(wide?442:441.6)*16,y:(wide?246.85:246.05)*16,hp:118,maxHp:118,food:95,warm:98,
      day:3,t:.25,name:'Ash',inv:{wood:7},lvl:5,xp:4,stats:{lostForest:f}}));
   },wide);
   const state=()=>page.evaluate(()=>{
    const p=__game.P,f=p.stats.lostForest,h=__game.hunt.state;
    return [p.x/16,p.y/16,f.seen.trunk,h.ph,h.t,h.miss,p.hp,f.dawn.bridgeReply,document.querySelector('#quest')?.innerText,document.querySelector('#bUse')?.innerText];
   });
   const start=async()=>{
    await page.tap('#start.ready #tapGo');
    await page.waitForSelector('body.playing');
    await page.waitForSelector('#boot',{state:'hidden'});
    await page.waitForTimeout(650);
   };
   const shot=async id=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'-'+id+'.jpg'})};
   const wait=(ph,t=0)=>page.waitForFunction(([ph,t])=>__game.hunt.state.ph===ph&&__game.hunt.state.t>=t,[ph,t],{timeout:12000});
   const climb=async()=>{
    await page.locator('#bUse').filter({hasText:/climb/i}).tap({timeout:3000});
    await page.waitForFunction(()=>__game.hunt.state.vault>.3);
   };
   try{
    await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');await start();
    console.log(name,'start',await state());await shot('start');
    assert.equal((await state())[2],undefined);
    const before=await state();
    await climb();
    if(!wide){
      // Simulate app suspension before the landing, while above solid geometry.
      const save=await page.evaluate(()=>{
        Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
        return JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
      });
      assert.equal(save.stats.lostForest.seen.trunk,undefined);
      assert.deepEqual([save.x/16,save.y/16],before.slice(0,2));
      await page.reload();await start();await climb();
    }
    assert.equal(await page.evaluate(()=>__game.hunt.view().held),true);
    await shot('vault');
    await page.waitForFunction(()=>__game.hunt.state.vault>.58);
    await shot('high');
    await page.waitForFunction(()=>__game.P.stats.lostForest.seen.trunk===true);
    await shot('land');
    await page.evaluate(()=>{__r3.cam.yaw=0});
    await page.keyboard.down('w');await wait('rise');await page.keyboard.up('w');
    await wait('rise',1);await shot('rise');
    await wait('roll',.5);await shot('roll');
    await wait('down');await shot('miss');
    await wait('roll',1.17);await page.tap('#huntCue');
    await wait('cut',.32);await shot('cut');
    if(wide){
      // A mistimed second action must retry the cut without another roll.
      await page.tap('#huntCue');await wait('down');await wait('cut',.15);
      await shot('retry');
    }
    await wait('cut',wide?1.23:1.1);await page.tap('#huntCue');
    await wait('sever',.15);await shot('joint');await wait('sever',1.5);await shot('rain');
    await wait('run');const chase=await state();console.log('chase',chase);await shot('chase');
    assert.ok(Math.abs(chase[0]-440.8)<1,'Dodge carried the child off the bridge approach');
    assert.ok(chase[6]<before[6]&&chase[6]>0);
    await page.keyboard.down('w');await wait('bridge');await page.keyboard.up('w');
    assert.equal((await state())[6],chase[6],'Forward walk forced a catch before the bridge');
    assert.doesNotMatch((await state())[9],/inspect/i);
    await wait('bridge',.44);await shot('bridge');if(!wide){await page.tap('#sceneCue');await page.tap('#sceneCue');await wait('bridge',.92);await shot('listen')}
    await wait('run');await page.keyboard.down('w');await wait('watch');await page.keyboard.up('w');
    await page.waitForFunction(()=>document.querySelector('#subs .huntLine.in')?.textContent.includes('Hunter stops'));
    assert.equal(await page.locator('#subs .huntLine').count(),1);
    await wait('watch',.45);
    console.log(name,'watch',await state());await shot('watch');
    assert.equal((await state())[6],chase[6],'The approach forced an extra retry');
    assert.equal(await page.evaluate(()=>__game.hunt.held()),false);
    assert.equal((await state())[7],!wide);assert.deepEqual(errors,[]);
   }catch(e){console.log(errors,await state());await shot('err');throw e}
   finally{await page.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
