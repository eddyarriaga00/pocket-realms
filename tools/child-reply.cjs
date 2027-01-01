// Resume isolated saves at the question, choose, then reload during Elias's answer.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const lineWait=require('./line-wait.cjs');
async function interruptHare(page,tag,value){
  const position=()=>page.evaluate(()=>{
    const hare=__r3.scene.getObjectByName('FrostHare');
    return [hare.visible,...hare.position.toArray()];
  });
  const hide=hidden=>page.evaluate(hidden=>{
    if(hidden)Object.defineProperty(document,'hidden',{value:true,configurable:true});
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  },hidden);
  await page.waitForFunction(()=>__r3.scene.getObjectByName('FrostHare')?.visible);
  if(tag==='rail'){
    // Check the ground on all five bounds even if an entire hop falls
    // between two browser samples. The west run used to hit on hop four.
    const clear=await page.evaluate(wait=>{
      for(let i=0;i<=100;i++){
        const t=i/20;
        if(__game.blk(448.3+t*(wait?.82:-1),203.4-t*(wait?.36:.21)))return false;
      }
      return true;
    },value==='wait');
    assert.ok(clear,'blocked rail path '+value);
  }
  await hide(true);
  const start=await position();
  await page.waitForTimeout(4500);
  const held=await position();
  assert.ok(Math.hypot(held[1]-start[1],held[3]-start[3])<.5,'The hare moved in a suspended tab');
  // Bound each frame after the return, so a slow frame rate cannot look like a jump.
  const {end,worst}=await page.evaluate(async()=>{
    const hare=__r3.scene.getObjectByName('FrostHare');
    let last=hare.position.clone(),worst=0;
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    for(let i=0;i<3;i++){
      await new Promise(requestAnimationFrame);
      worst=Math.max(worst,Math.hypot(hare.position.x-last.x,hare.position.z-last.z));
      last=hare.position.clone();
    }
    return {end:[hare.visible,...last.toArray()],worst};
  });
  console.log(tag,value,start,end,worst);
  if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+tag+'-'+value+'.jpg'});
  assert.ok(end[0]&&worst<.5,'A suspended tab skipped the hare’s departure');
  await page.waitForFunction(()=>{
    const hare=__r3.scene.getObjectByName('FrostHare');
    if(!hare.visible)return true;
    const {x,z}=hare.position;
    if(__game.blk(x,z))throw Error('Hare crossed an obstacle at '+x+', '+z);
    return false;
  },null,{timeout:7000});
}

(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const scenes=CHILD.flatMap((b,beat)=>b.tracking?[
      {beat,age:b.age,to:b.pts[0],key:'firstTracks',choices:[['away','Show me'],['door','You hop']]},
      {beat,age:b.age,to:b.pts[3],key:'hare',choices:[['wait','Four clean prints'],['wide','a way out']]}
    ]:b.key?[{...b,beat}]:[]);
    for(const b of scenes)if(!process.env.KEYS||process.env.KEYS.split(',').includes(b.key))for(const [side,[value,fragment]] of b.choices.entries()){
      const {beat}=b;
      const page=await browser.newPage({viewport:side?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.setDefaultTimeout(30000);
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(/frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      await page.addInitScript(({beat,age,to,line,part})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:0,age,mode:'standard',
          child:{beat,v:6,intro:1,cut7:1,said:{cricket:'Pip'},i:0,dialogue:{beat,part,line}}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:to[0]*16,y:to[1]*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7,berry:3},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{beat,age:b.age,to:b.to,line:b.lines?b.lines.length-1:0,part:b.lines?'question':b.key});
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.locator('#forestScene.choice footer button').nth(side).tap();
      for(let n=0;n<2;n++){
        if(n){await page.reload();await page.tap('#start.ready #tapGo')}
        await page.waitForFunction(text=>document.querySelector('#forestScene')?.textContent.includes(text),b.reply?b.reply[value][2].slice(4,24):fragment);
        await page.waitForSelector('#boot',{state:'hidden'});
        if(b.key==='hare')assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.child.i),3);
        if(!n&&b.key==='hare')await interruptHare(page,'hollow',value);
        if(n&&process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+b.key+'-'+side+'.png'});
        assert.deepEqual(await page.evaluate(k=>{
          const {P,room}=__game,c=P.stats.lostForest.child;
          return [P.name,P.lvl,P.inv.wood,c.beat,c.said[k],c.said.cricket,room.chapter==='keeperHome'];
        },b.key),['Aster',4,7,beat,value,'Pip',!!b.inside]);
      }
      await page.tap('#forestScene footer button');
      if(b.key==='firstTracks'){
        await page.waitForFunction(()=>__game.P.stats.lostForest.child.i===1);
        assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.child.beat),beat);
      }else await page.waitForFunction(i=>__game.P.stats.lostForest.child.beat===i,beat+1);
      if(b.key==='hare'){
        // Rush the shore conversation, then interrupt the returning animal
        // on its first bound. Both versions of Elias’s callback must agree.
        const move=async([x,z])=>page.evaluate(([x,z])=>{Object.assign(__game.P,{x:x*16,y:z*16,vx:0,vy:0})},[x,z]);
        await move(CHILD[beat+1].to);
        await page.tap('#bUse:has-text("Look out")');
        assert.match(await page.innerText('#forestScene p'),side?/round the hollow/:/neither of us sneezed/);
        // Touch plays one branch, the keyboard the other, each from a reload.
        const act=async label=>{
          if(value==='wait')await page.tap('#forestScene footer button:has-text("'+label+'")');
          else await page.press('#forestScene footer button:enabled:has-text("'+label+'")','Enter');
        };
        const perform=async (label,id,seconds)=>{
          await act(label);
          await page.waitForFunction(k=>__game.G3.deed?.id===k&&__game.G3.deed.t>.5,id);
          await page.reload();await page.tap('#start.ready #tapGo');
          await page.waitForSelector('#boot',{state:'hidden'});
          await page.waitForFunction(()=>__r3.chars.get(__game.P));
          await act(label);
          await page.waitForFunction(([k,s])=>__game.G3.deed?.id===k&&__game.G3.deed.t>=s,[id,seconds]);
        };
        for(let i=0;i<2;i++)await act('Continue');
        await perform('Hold out your hand','palm',5.6);
        for(let i=0;i<2;i++)await act('Continue');
        await page.waitForFunction(n=>__game.P.stats.lostForest.child.beat===n,beat+2);
        await move([448.3,207.8]);
        await page.waitForSelector('#subs .line:has-text("by the rail")');
        assert.match(await page.innerText('#subs'),side?/round again/:/waited for us/);
        const rail=await page.innerText('#subs .line:has-text("by the rail") span');
        await page.waitForFunction(()=>__r3.scene.getObjectByName('FrostHare')?.position.x<450);
        await move([448.3,side?206.3:204.6]);
        await page.waitForFunction(()=>__r3.scene.getObjectByName('FrostHare').position.z<203.38);
        await interruptHare(page,'rail',value);
        assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.child.said.hare),value);
        await move(CHILD[beat+2].to);
        // Say the rail line again at the door, where Home used to swallow the tap.
        await page.evaluate(line=>__game.chat('Elias',line),rail);
        await lineWait(page,'#bUse',()=>page.evaluate(()=>[__game.P.stats.lostForest.child.beat,
          !!document.querySelector('#forestScene'),__game.G3.storyCam?.id??null]));
        await page.tap('#bUse:has-text("Home")');
        const pose=async (name,label)=>{
          await page.waitForFunction(id=>__game.G3.storyCam?.id===id,name);
          await page.waitForTimeout(820);
          if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+label+'-'+value+'.jpg'});
        };
        await pose('welcome-door','doorstep');
        await perform('Step aside','invite',4);
        await pose('door-invite','invite');
        await act('Continue');
        await pose('welcome-bow','bow');
        await page.reload();await page.tap('#start.ready #tapGo');
        await page.waitForSelector('#boot',{state:'hidden'});
        // Both readings open with “Much obliged.” Check the visible reply
        // when the recording reaches the part specific to this choice.
        await page.waitForFunction(phrase=>document.querySelector('#forestScene p')?.innerText.includes(phrase),
          side?'a way out':'boots off');
        await page.tap('#forestScene footer button');
        await page.waitForFunction(n=>__game.P.stats.lostForest.child.beat===n,beat+3);
      }
      assert.deepEqual(errors,[]);
      console.log('Resumed',b.key,value);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
