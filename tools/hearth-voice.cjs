// Isolated story slot. Use the real touch actions and renderer at each station.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const bridge=process.env.BRIDGE_KNOCKS;
const call=[/couldn’t hear/,/heard one/,/Just like the bridge/][bridge]||/Twice/;
const base=process.env.BASE||'http://127.0.0.1:8203';
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.stack));
 p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
 p.setDefaultTimeout(12000);
 await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 await p.addInitScript(()=>localStorage.setItem('pocketrealms.focusHud','1'));
 const shot=async id=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'.jpg'})};
 const tap=async name=>p.locator('#bUse,#useMore button').filter({hasText:name}).first().tap();
 const spot=async(x,z)=>{
   await p.evaluate(([x,z])=>{
     const r=__game.room.view();
     Object.assign(__game.P,{x:(r.x+x)*16,y:(r.y+z)*16,vx:0,vy:0});
   },[x,z]);await p.waitForTimeout(440);
 };
 const check=async id=>{
   await p.waitForTimeout(380);await shot(id);
   const result=await p.evaluate(()=>{
     const h=__game.room.house,voice=document.querySelector('#hearthVoice');
     const subs=document.querySelector('#subs');
     if(!voice)return {line:subs.innerText,count:subs.querySelectorAll('.sillCall,.lampCall').length};
     const box=voice.getBoundingClientRect();
     const overlaps=[...document.querySelectorAll('#bUse,#useMore button,#bFocus,#bPhone,.miniwrap,#quest')].some(el=>{
       const b=el.getBoundingClientRect();
       return b.width&&b.height&&b.left<box.right&&b.right>box.left&&b.top<box.bottom&&b.bottom>box.top;
     });
     return {speaker:voice.firstChild.textContent,line:voice.lastChild.textContent,expected:h?.text,
       visible:!!(box.width&&box.height&&box.top>=0&&box.left>=0&&box.right<=innerWidth+1&&box.bottom<=innerHeight&&
         !overlaps&&getComputedStyle(voice).visibility==='visible'&&voice.scrollHeight<=voice.clientHeight+1)};
   });
   console.log(id,result.speaker||'Sill',result.line);
   if(['knock','reply','landing'].includes(id)){
     assert.equal(result.count,1);
     if(process.env.FOCUS){
       const r=await p.locator('#subs .sillCall,#subs .lampCall').boundingBox();
       assert.ok(r&&r.y>=0&&r.y<90&&r.x>=0&&r.x+r.width<=640,id+' not at the top');
     }
     assert.match(result.line,{knock:call,reply:/There you are/,landing:/Two pulls/}[id]);
   }else{
     assert.equal(result.visible,true,id+' clipped, missing or obstructed');
     assert.equal(result.speaker,({help:'Daniel',hold:'At the cellar',thanks:'You'})[id]||'Elias');
     assert.equal(result.line,result.expected);
     if(['promise','wide','shown','returned'].includes(id))assert.match(result.line,/leave a light/);
   }
 };
 try{
   // Start at the storm door with no earlier walking scene still playing.
   await p.addInitScript(()=>{
     const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
     const lostForest={campaign:true,edition:1,step:1,age:12,mode:'standard',
          dawn:{intro:1,road:1},child:{done:true,said:{firstBridge:'home'}},
          seen:{measure:true,waking:true,reach:true}};
     localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:440.5*16,y:201.9*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7,berry:3},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
   });
   await p.goto(base+'/play.html');
   await p.tap('#start.ready #tapGo');
   await p.waitForSelector('#boot',{state:'hidden'});
   await p.evaluate(({door,bridge})=>{
     const f=__game.P.stats.lostForest;
     Object.assign(f,{step:1,seen:{measure:true,waking:true,reach:true}});
     if(bridge!=null){
       f.dawn.bridgeReply=bridge==='2';
       if(!f.dawn.bridgeReply)f.dawn.bridgeKnocks=Number(bridge);
     }
     if(door){
       f.child={...f.child,done:true,said:{...f.child?.said,door}};
       f.conversations={Elias:{advice:{choice:door==='river'?0:1}}};
     }
     Object.assign(__game.P,{x:440.5*16,y:201.9*16});
   },{door:process.env.DOOR,bridge});
   await tap('Enter cottage');
   await p.waitForFunction(()=>__game.room.view()?.L.house?.alarm);
   await p.waitForTimeout(3100);await check('arrival');
   await spot(7,4);await tap('Help');await check('help');
   await spot(10,6.7);await tap('Take cord');await check('desk');
   if(process.env.WAIT_HINT){
     await p.tap('#bFocus');
     await p.waitForSelector('#hearthVoice',{state:'detached',timeout:30000});
     await p.waitForTimeout(550);
     assert.ok(await p.isVisible('#quest #storyHint'));
     assert.match(await p.innerText('#quest #storyHint'),/Carry the thread/);
     await shot('objective');await p.tap('#bFocus');
   }
   await spot(7,4);await tap('Bind');await check('bind');
   await tap('Hold');await check('hold');
   await p.waitForFunction(()=>!__game.room.house.people.some(a=>a.goAt!=null&&a.z<6.7));
   await tap('Answer');await p.waitForTimeout(380);await check('promise');
   // Leave with both answers on screen. Loading must not choose one, send
   // the player outside, or replay the rescue that earned Daniel's trust.
   const trust=await p.evaluate(()=>__game.P.stats.lostForest.dawn.trust.Daniel);
   await p.reload({waitUntil:'domcontentloaded'});
   await p.tap('#start.ready #tapGo',{timeout:30000});
   await p.waitForSelector('body.playing #hearthVoice');
   await p.waitForSelector('#boot',{state:'hidden'});
   await check('question-resumed');
   assert.ok(await p.evaluate(()=>document.body.classList.contains('duoStorm')));
   assert.match(await p.innerText('#hearthVoice'),/leave a light/);
   assert.equal(await p.locator('#bUse,#useMore button').filter({hasText:/Thank him|Keep lit/}).count(),2);
   assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.dawn.trust.Daniel),trust);
   assert.ok(!await p.evaluate(()=>__game.P.stats.lostForest.promise));
   await p.tap('#bFocus');await check('portrait');
   await spot(9,6);
   assert.equal(await p.locator('#hearthVoice').count(),0);
   assert.ok(!await p.evaluate(()=>__game.P.stats.lostForest.promise));
   await spot(7,4);await tap('Answer');await check('returned');
   await p.tap('#bFocus');
   await p.setViewportSize({width:640,height:435});await check('wide');
   await p.tap('#bFocus');await check('shown');
   await tap('Thank him');await check('thanks');
   assert.match(await p.innerText('#hearthVoice'),/Every road must carry a stranger home/);
   await p.waitForFunction(()=>__game.room.house.speaker==='Elias'&&__game.room.house.promiseTurn);
   await check('window-reply');
   await p.waitForFunction(()=>!__game.room.house.promiseTurn);
   assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.promise),'home');
   await spot(10,1.3);await tap('Unlatch');await check('latch');
   if(process.env.DOOR)assert.match(await p.innerText('#hearthVoice'),process.env.DOOR==='river'?
     /Two tugs.*fooled it with a bell/:/Follow the light.*father’s voice/);
   if(process.env.FOCUS)await p.tap('#bFocus');
   await tap('Climb out');
   await p.waitForSelector('#sceneCue');
   assert.equal(await p.locator('#hearthVoice').count(),0,'the previous warning must not hide the knock');
   await check('knock');await p.tap('#sceneCue');
   await p.waitForFunction(()=>__game.room.house.farewellTime<.34);
   await p.tap('#sceneCue');
   assert.ok(await p.evaluate(()=>{
     const h=__game.room.house;
     return h.knockAt>=h.farewellTime&&h.reachScale*h.farewellTime<.34;
   }));
   await check('reply');await p.waitForFunction(()=>__game.P.stats.lostForest.step===2);await check('landing');
   assert.deepEqual(errors,[]);
 }catch(e){console.log(errors,await p.locator('#quest,#bUse,#useMore').allTextContents());await shot('error');throw e}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
