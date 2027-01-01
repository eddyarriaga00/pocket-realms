// BASE=http://127.0.0.1:8197 node tools/chapter-one-play.cjs
// Disposable save points. Keep the real HUD, input handlers, audio graph and timers.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  for(const test of process.argv.length>2?process.argv.slice(2):['listen','rail','chat','post','walk','tall','why']){
   const meal=test==='tall'||test==='why';
   const wide=test==='rail'||test==='chat'||test==='why',voice=[],errors=[];
   const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   const beat=CHILD.findIndex(b=>test==='listen'?b.bugs:test==='rail'?b.mare:test==='post'?b.mid==='mark':test==='walk'||meal?b.mid==='tea':b.key==='lamp');
   const at=meal?CHILD[beat].to:{listen:[437.5,258.5],rail:[441.7,206.7],post:[440.5,217.2],walk:[440,210],chat:[442,206.7]}[test];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('request',r=>{if(r.url().includes('/sounds/voice/'))voice.push(r.url().split('/').pop())});
   await p.route('https://**',r=>r.abort());
   p.setDefaultTimeout(40000);
   await p.addInitScript(({at,beat,wide,mark,hero})=>{
    const child={v:6,beat,intro:1,i:0,said:{cricket:'Pip'}};
    if(mark){
      child.said.mark=mark;
      child.dialogue={beat,part:'question',line:1};
    }
    const lostForest={campaign:true,edition:1,mode:'standard',step:0,age:7,child};
    localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Robin',look:{avatar:hero},x:at[0]*16,y:at[1]*16,hp:100,maxHp:100,food:96,warm:96,inv:{wood:7},lvl:4,floor:1,t:.63,day:1,stats:{lostForest}}));
   },{at,beat,wide,mark:meal?test:null,hero:process.env.HERO?Number(process.env.HERO):wide?6:1});
   await p.goto((process.env.BASE||'http://127.0.0.1:8197')+'/play.html');
   await p.tap('#start.ready #tapGo');
   await p.waitForFunction(()=>window.__game?.P.stats.lostForest?.child);
   if(meal){
    const key=test==='tall'?'table-stool':'table-hour';
    const {CAST_CUES}=await import('../js/eclipse/cast-cues.js');
    const cue=CAST_CUES[key];
    await p.waitForSelector('#forestScene[open]');
    const turns=[cue.first||cue.speaker,...cue.breaks.map(b=>b[2])];
    for(const name of turns){
      await p.waitForFunction(name=>{
        const d=document.querySelector('#forestScene'),clip=d?.voiceLine;
        if(!clip?.live||!(clip.time>0)||d.querySelector('h2').textContent!==name)return false;
        window.sample=clip;return true;
      },name,{timeout:14000});
    }
    assert(voice.includes(key+'.mp3'),voice.join(', '));
    assert.equal(await p.textContent('#forestScene p'),cue.text);
    console.log(test,turns.join(' -> '));
   }else{
    const tap=text=>p.locator('button:visible').filter({hasText:text}).first().tap();
    if(test==='listen')await tap(/^Listen/);
    const [speaker,words]=await (await p.waitForFunction(()=>{
     const r=document.querySelector('#subs .speaking:not(.passer)');
     if(!r?.clip?.live||!(r.clip.time>.03))return;
     window.sample=r.clip;
     return [r.querySelector('b').textContent,r.querySelector('span').textContent];
    })).jsonValue();
    console.log(test,speaker,words);
    if(test==='listen'){
     assert.equal(words,'One chirp. Follow the lights through the grass.');
     assert.equal(speaker,'northeast');
     assert(voice.includes('chirp-sing1.mp3'));
    }else if(test==='chat'){
     await p.evaluate(()=>{__game.P.x=439.9*16;__game.P.y=209.2*16});
     await p.getByText('Chat',{exact:true}).filter({visible:true}).first().tap();
     await p.getByText('Leave',{exact:true}).filter({visible:true}).first().waitFor();
    }else{
     const {to,verb}=CHILD[beat];
     await p.evaluate(([x,y])=>{__game.P.x=x*16;__game.P.y=y*16},to);
     const next=test==='rail'?'#handWork':'#forestScene[open]';
     const act=()=>tap(new RegExp('^'+verb));
     // Normal locator taps wait for aria-disabled to clear. Press the
     // on-screen coordinates to exercise an actual premature touch.
     const earlyTap=async()=>{
       const button=p.locator('button:visible').filter({hasText:new RegExp('^'+verb)}).first();
       await button.waitFor();
       const b=await button.boundingBox();
       assert(b&&b.width&&b.height);
       assert.equal(await button.getAttribute('aria-disabled'),'true',verb+' waiting for the line');
       await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
     };
     await earlyTap();
     assert(await p.evaluate(()=>sample.live),'must press before the walking line ends');
     await p.waitForFunction(()=>!sample.live);
     await p.waitForTimeout(450);
     assert.equal(await p.locator(next).count(),0,'the early tap should be forgotten');
     if(test==='walk'){
       // The warning and supper call can follow the first line with only
       // half a second between them. Wait for the actual last line, then
       // confirm that a second early tap cannot carry us through the door.
       await p.waitForFunction(words=>{
         const row=[...document.querySelectorAll('#subs .speaking')].find(r=>r.querySelector('span')?.textContent===words);
         if(!row?.clip?.live||!(row.clip.time>0))return false;
         window.supper=row.clip;
         return true;
       },CHILD[beat].say.at(-1)[1]);
       assert(voice.includes('road-trail-49.mp3'));
       await earlyTap();
       assert(await p.evaluate(()=>supper.live));
       await p.waitForFunction(()=>!supper.live);
       assert(await p.evaluate(()=>supper.time>=supper.duration-.05));
       await p.waitForTimeout(450);
       assert.equal(await p.locator(next).count(),0,'supper still requires a new tap');
     }
     await act();
     await p.waitForSelector(next);
    }
   }
   await p.waitForFunction(()=>!sample.live);
   const [t,d]=await p.evaluate(()=>[sample.time,sample.duration]);
   assert(t>0&&d>0&&t>=d-.05,JSON.stringify({t,d,voice}));
   assert.deepEqual(errors,[]);
   console.log(test,'complete',t,d);
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
