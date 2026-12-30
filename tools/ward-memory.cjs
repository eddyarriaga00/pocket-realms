// Play through both outcomes in disposable pre-parcel slots. Reload with the
// reply still visible to exercise the checkpoint rather than the Leave button.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 for(const width of [435,640]){
  const accepts=width===435,name=accepts?'Lily':'Daniel';
  const p=await browser.newPage({viewport:{width,height:1075-width},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.stack));
  p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
  p.setDefaultTimeout(10000);
  await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await p.addInitScript(({name,accepts})=>{
    const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
    const lostForest={campaign:true,edition:1,mode:'standard',age:16,step:15,cuts:3,
      dawn:{intro:1,road:1,trust:{[name]:accepts?'2':1}},awakened:true,defeated:true,family:'time',
      seasons:true,rescue:accepts?'straps':'bridge',seen:{safeRoad:true,shelter:'raise',cuffs:'blue',handle:'pair',
        shadowMark:'chalk',place:true,bench:'ask',shaving:true,thaw:true,homework:'six'}};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:414.5*16,y:196.5*16,hp:90,maxHp:100,
      food:70,warm:80,inv:{wood:7},lvl:6,floor:1,t:.31,day:1,stats:{lostForest}}));
  },{name,accepts});
  const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest);
  const start=async()=>{
    await p.goto(base+'/play.html',{waitUntil:'domcontentloaded'});
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__r3?.camera&&window.__game&&!__game.paused,null,{timeout:60000});
    await p.waitForSelector('#boot',{state:'hidden',timeout:60000});
  };
  const go=async(x,z)=>{
    await p.evaluate(([x,z])=>{__game.P.x=x*16;__game.P.y=z*16},[x,z]);
    await p.waitForTimeout(550);
  };
  const use=text=>p.locator('#bUse,#useMore button').filter({hasText:text}).first().tap();
  const tap=text=>p.locator('dialog[open] button').filter({hasText:text}).first().tap({timeout:30000});
  const shot=async id=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'-'+id+'.jpg'})};
  const check=async id=>{
    await p.waitForTimeout(300);await shot(id);
    const result=await p.locator('dialog[open]').first().evaluate(d=>{
      const r=d.getBoundingClientRect();
      return [r.top>=0&&r.bottom<=innerHeight+1,d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight];
    });
    assert.deepEqual(result,[true,0,0],id+' overflows '+result);
  };
  const talk=async()=>{
    await go(414.5,196.5);await use('Inside');
    await p.waitForFunction(()=>__game.room.view()?.L.house?.people.length);
    await p.waitForTimeout(950);
    await p.evaluate(name=>{
      const r=__game.room.view(),a=r.L.house.people.find(a=>a.name===name);
      Object.assign(__game.P,{x:(r.x+a.x+.25)*16,y:(r.y+a.z)*16});
    },name);
    await use('Chat');await p.waitForSelector('#fireside');
    assert.equal(await p.textContent('#fireside strong'),name);
  };
  try{
    await start();await go(414.5,196.5);
    await use('Visit');await check('menu');await tap(/clinic run/i);await check('offer');
    assert.equal(await p.innerText('#betweenBells small'),name);
    if(accepts){
      await tap('Another time');assert.equal((await stored()).dawn.parcel,undefined);
      await talk();await check('chat');await tap('The old crossing');await check('crossing');
      assert.match(await p.innerText('#fireside p'),/Dad told me/);
      await tap('Keep talking');await tap(/clinic run/i);await tap('Take the sealed case');
    }else await tap('I can’t');
    const parcel={owner:name,state:accepts?'carried':'declined',sealed:accepts};
    assert.deepEqual((await stored()).dawn.parcel,parcel);
    await start();await go(416.5,201.5);
    if(accepts){
      await go(415,205.5);await use('Visit');await tap(/clinic run/i);
      await tap('Hand over');await check('delivery');
      assert.equal((await stored()).dawn.trust.Lily,3);
      await start();await go(415,205.5);await use('Visit');
      assert.doesNotMatch(await p.innerText('#betweenBells'),/clinic run/i);await tap('Back to the road');
    }
    await talk();await check('after');
    assert.match(await p.innerText('#fireside p'),accepts?/medicine to the well/:/said no/);
    if(!accepts){
      await tap('The old crossing');await check('crossing');
      assert.match(await p.innerText('#fireside p'),/sound of the bridge/);
    }
    await tap('Leave');await p.waitForSelector('#fireside',{state:'detached'});
    const f=await stored();
    assert.equal(f.dawn.trust[name],accepts?3:1);assert.equal(f.step,15);assert.equal(f.family,'time');
    assert.deepEqual(errors,[]);
    console.log(width,name,f.dawn.parcel,'trust',f.dawn.trust[name]);
  }catch(e){
    console.error(errors,await p.locator('#quest,#bUse,#useMore,dialog[open]').allTextContents());await shot('error');throw e;
  }finally{await p.close()}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
