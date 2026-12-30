// BASE=http://127.0.0.1:8000 node tools/passing-scenes.cjs
// Isolated old save. Trigger each HUD call independently and sample the rendered rigs.
const base=process.env.BASE||'http://127.0.0.1:8000';
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 for(const width of [435,640]){
  const avatar=width===435?3:4,files=[],errors=[];
  const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width,height:1075-width},serviceWorkers:'block'});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(r.url().includes('/voice/'))files.push(r.url().split('/').at(-1))});
  await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await p.addInitScript(avatar=>{
    const lostForest={campaign:true,edition:1,age:7,mode:'standard',seen:{},step:0,child:{beat:1,i:0,v:6,intro:1,cut7:1,said:{}}};
    const wep={own:['fist','blade','bow','twin','charm'],cur:'blade'};
    localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',look:{avatar},x:440.5*16,y:214.4*16,hp:130,maxHp:130,food:98,warm:100,inv:{wood:7},lvl:7,blade:2,floor:1,t:.31,day:2,stats:{wep,lostForest}}));
  },avatar);
  await p.goto(base+'/play.html');
  await p.tap('#start.ready #tapGo');
  await p.waitForFunction(()=>window.__game?.G3&&document.body.classList.contains('playing'));
  await p.evaluate(()=>{
    window.peaks={};
    requestAnimationFrame(function sample(){
      requestAnimationFrame(sample);
      const frame=__game.G3.voiceFrame;
      if(!frame?.speaker||!window.__r3?.chars)return;
      const group=peaks[frame.speaker]??={};
      for(const [actor,{ch}] of __r3.chars){
        const id=actor===__game.P?'You':actor.name;
        if((id==='You'||id==='Reed cutter')&&ch.mantle)group[id]=Math.max(group[id]||0,ch.mantle.w);
      }
    });
  });
  const text='Hear that whistle? Wind through the cut reeds. Scared me silly my first morning.';
  await p.waitForFunction(t=>__game.G3.greetTraveler('Reed cutter',t,1),text,{timeout:16000});
  await p.waitForFunction(()=>__game.G3.voiceFrame?.speaker==='Reed cutter'&&__game.G3.voiceFrame.level>.05,null,{timeout:7000});
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/road-'+width+'.jpg'});
  assert.equal(await p.locator('#subs .passer span').last().textContent(),text);
  assert(files.includes('passing-reed-0.mp3'));
  await p.waitForFunction(()=>__game.G3.homeCall(12),null,{timeout:14000});
  await p.waitForFunction(()=>__game.G3.voiceFrame?.speaker==='Elena'&&__game.G3.voiceFrame.level>.05,null,{timeout:6500});
  assert(files.includes('passing-elena-8.mp3'));
  assert.equal(await p.locator('#subs .homeCall span').last().textContent(),'See that light? Lily’s waiting up for us.');
  assert.equal(await p.evaluate(()=>__game.G3.homeCall(13)),false);
  await p.waitForFunction(()=>!__game.G3.voiceFrame,null,{timeout:8000});
  const hero='You watched the trees for me, Elias. I’ll watch them now.';
  await p.evaluate(t=>{__game.chat('You',t,'me')},hero);
  await p.waitForFunction(()=>__game.G3.voiceFrame?.speaker==='You'&&__game.G3.voiceFrame.level>.08,null,{timeout:6000});
  assert(files.includes('passing-h'+avatar+'-2.mp3'));
  assert.equal(await p.locator('#subs .me span').last().textContent(),hero);
  await p.waitForFunction(()=>!__game.G3.voiceFrame,null,{timeout:9500});
  // A witness in an old save sees repayment before word can spread.
  await p.evaluate(()=>{
    const s=__game.P.stats;
    s.houseWord={bram:{took:1}};
    s.testimony={bram:{take:{day:1,seen:['Reed cutter']}}};
  });
  for(const [take,line] of [[19,'I saw you take Old Bram’s coin. Keep your distance.'],
                           [20,'I watched you put the silver back in Old Bram’s hand. That took nerve.']]){
    if(take===20)await p.evaluate(()=>{
      const s=__game.P.stats;
      s.houseWord.bram.paid=2;
      s.testimony.bram.repay={day:2,seen:['Reed cutter']};
    });
    await p.waitForFunction(t=>__game.G3.greetTraveler('Reed cutter',t,0),text,{timeout:14000});
    await p.waitForFunction(()=>__game.G3.voiceFrame?.speaker==='Reed cutter'&&__game.G3.voiceFrame.level>.05,null,{timeout:7500});
    assert(files.includes('react-reed-'+take+'.mp3'));
    assert.equal(await p.locator('#subs .passer span').last().textContent(),line);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/witness-'+take+'-'+width+'.jpg'});
    await p.waitForFunction(()=>!__game.G3.voiceFrame,null,{timeout:10000});
  }
  const peaks=await p.evaluate(()=>window.peaks); console.log('peak motion',peaks);
  assert(peaks['Reed cutter']['Reed cutter']>.08&&peaks.You.You>.08);
  assert(peaks['Reed cutter'].You<.05&&peaks.You['Reed cutter']<.05);
  assert.deepEqual(errors,[]);console.log(width,'ok',files);
  await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
