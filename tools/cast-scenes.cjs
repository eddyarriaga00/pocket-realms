// BASE=http://127.0.0.1:8000 node tools/cast-scenes.cjs [clip stems...]
// Run against real pages and audio in isolated WebKit contexts. No player saves.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8000';
const screens=process.env.SCREENS;
const mode=process.env.HARDCORE?'hardcore':'standard';
function checkpoint(CHILD,stem){
  if(stem.endsWith('-paper'))return null;
  const at=test=>CHILD.findIndex(test);
  const map=at(b=>b.game==='map'),cross=at(b=>b.cast&&b.asElias),home=at(b=>b.returnHome),lead=at(b=>b.leadHome);
  const option=(said={},extra={})=>[home,'scene',1,{said,...extra}];
  const table={
    'snow-tracks-0':[at(b=>b.tracking),'firstTracks',0],
    'snow-tracks-1':[at(b=>b.tracking),'firstTracksReply',0,{said:{firstTracks:'away'}}],
    stranger:[map,'evening',0,{boardDone:true}],
    bolts:option({door:'still'}),door:option({firstBridge:'mine'}),ferry:option({shore:'boat'}),'ferry-dots':option({shore:'boat'}),
    brick:option({},{seen:{[at(b=>b.mid==='mark')+'.0']:1}}),heel:option({},{heardStream:true}),
    invite:[lead,'walk',0,{said:{hare:'wide'}}],
    'night-nine':[cross,'walk',4],
    'hearth-46':[at(b=>b.key==='tin'),'answerReply',0,{said:{tin:'mother'}}],
    tin:[at(b=>b.key==='tin'),'answerReply',0,{said:{tin:'tin'}}],
    'kept-lit':[cross,'walk',0],'brass-bell':[cross,'walk',1],'go-north':[cross,'walk',2],
    'bring-no-light':[cross,null,0],'at-the-door':[at(b=>b.hunter&&!b.repel),'bolt',1],
    'raise-you':option(),sleeve:option({tin:'tin'}),sliver:option({tin:'mother'}),
    'river-rose':option({door:'river'}),'lower-bridge':option({firstBridge:'home'}),'heard-you':option({shore:'ears'}),
    'walk-me':[at(b=>b.eastBank),'walk',2],obliged:[lead,'walk',1],
    patience:[lead,'walk',1,{said:{hare:'wait'}}],'two-turns':[lead,'walk',1,{said:{hare:'wide'}}]
  };
  if(/^trail-h[1-6]-4$/.test(stem))table[stem]=[at(b=>b.tracking),'hare',0,{i:3}];
  if(/^trail-h[1-6]-1$/.test(stem))table[stem]=[at(b=>b.eastBank),'walk',0];
  const [beat,part,line,extra]=table[stem.replace(/^h\d-/,'')];
  assert(beat>=0);
  return {beat,i:0,v:6,intro:1,cut7:1,said:{},dialogue:part?{beat,part,line}:undefined,...extra};
}
async function run(browser,child,stem,cue,width,silent=false){
  const latch=stem.endsWith('-invite')&&mode==='hardcore';
  if(latch){
    stem=stem.replace('-invite','-latch');
    cue=(await import('../js/eclipse/cast-cues.js')).CAST_CUES[stem];
  }
  const page=await browser.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[],files=[],readings=[];
  const avatar=stem==='ferry-dots'?2:cue.avatar||4;
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
  page.on('request',r=>{if(r.url().includes('/voice/cast/'))files.push(r.url().split('/').at(-1))});
  page.on('request',r=>{if(r.url().includes('/voice/narrator/'))readings.push(r.url().split('/').at(-1))});
  await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await page.addInitScript(({child,avatar,mode})=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    const lostForest={campaign:true,edition:1,mode,...(child?{step:0,age:7,child}:
      {step:15,age:16,dawn:{intro:1,road:1},seen:{span:'28'},seasons:true,cuts:2,interlude:true,dialogueStop:'marks',line:0})};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',look:{avatar},x:(child?444:418.2)*16,y:(child?205.6:196.5)*16,
      hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
  },{child,avatar,mode});
  const d=page.locator('#forestScene'),next=d.locator('footer button').first();
  const take=suffix=>screens&&page.screenshot({path:screens+'/'+stem+'-'+width+suffix+'.jpg',quality:78});
  try{
    const open=async()=>{
      await page.tap('#start.ready #tapGo');
      if(stem.endsWith('-invite')&&!latch){
        await page.waitForSelector('#forestScene footer button:enabled');
        assert.equal(await d.evaluate(dialog=>!!dialog.voiceLine),false);
        assert.deepEqual(files,[]);
        await next.tap();
      }
      if(stem==='bring-no-light'){
        await page.waitForFunction(t=>Array.from(document.querySelectorAll('#subs .line span')).some(s=>s.textContent===t),cue.text,{timeout:18000});
        return;
      }
      if(silent){
        await page.waitForFunction(text=>document.querySelector('#forestScene p')?.textContent===text,cue.text);
        await page.waitForSelector('#forestScene footer button:enabled');
        assert.equal(await d.locator('p').innerText(),cue.text);
        assert.equal(await d.locator('h2').textContent(),'You');
        assert(!await d.evaluate(scene=>scene.voiceLine));
        assert.deepEqual(files,[],'Missing take must never borrow a different portrait');
        return;
      }
      await page.waitForFunction(text=>{
        const scene=document.querySelector('#forestScene');
        return scene?.querySelector('p')?.textContent===text&&scene.voiceLine?.time>.12;
      },cue.text,{timeout:15000});
      assert.equal(await d.locator('h2').textContent(),cue.first||cue.heading||cue.speaker);
      assert(await next.isDisabled());
    };
    const actors=!silent&&(stem==='ferry-dots'?['Narrator','Elias']:
      stem.endsWith('-heel')||stem.endsWith('-ferry')||stem.endsWith('-brick')?['You','Narrator','Elias']:
      ['kept-lit','go-north','brass-bell','at-the-door','night-nine'].includes(stem)?[cue.speaker,'Narrator']:null);
    const ferry=stem.endsWith('-ferry')||stem==='ferry-dots';
    if(actors)await page.addInitScript(ferry=>{
      // Observe the real shader input on both rigs. Ignore the brief
      // easing between speakers and keep only the peaks for each role.
      const peaks=window.jawPeaks={};
      const marks=window.ferryMarks=[];
      let role,changed;
      requestAnimationFrame(function sample(now){
        requestAnimationFrame(sample);
        const f=window.__game?.G3?.voiceFrame;
        if(!f||!window.__r3?.chars)return;
        if(ferry&&marks.length<2){
          const shot=__game.G3.storyCam;
          const mark=__r3.scene.getObjectByName(marks.length?'Second print':'First print');
          if(shot?.act==='dots'&&mark?.visible&&mark.parent.visible)
            marks.push([f.speaker,document.querySelector('#forestScene h2')?.textContent,!!shot.point]);
        }
        if(f.speaker!==role){role=f.speaker;changed=now}
        if(now-changed<180)return;
        const group=peaks[role]??={};
        for(const [actor,{ch}] of __r3.chars){
          const key=actor===__game.P?(__game.G3.child?.asElias?'Elias':'You'):actor.voiceRole;
          if(key&&ch.mantle)group[key]=Math.max(group[key]||0,ch.mantle.w);
        }
      });
    },ferry);
    await page.goto(base+'/play.html');
    await open();
    assert.deepEqual(await page.evaluate(()=>[__game.P.name,+__game.P.look.avatar,__game.P.stats.lostForest.mode]),['Aster',avatar,mode]);
    if(silent){
      assert.deepEqual(errors,[]);
      console.log('text only',stem,width);
      return;
    }
    if(stem==='h1-stranger'){
      await page.reload();await open();
    }
    if(stem!=='bring-no-light'){
      await next.evaluate(b=>{for(let i=0;i<6;i++)b.click()});
      assert.equal(await d.locator('p').textContent(),cue.text);
      for(const [,phrase,who] of cue.breaks||[]){
        await page.waitForFunction(s=>document.querySelector('#forestScene p')?.innerText.includes(s),phrase,{timeout:16000});
        if(who)assert.equal(await d.locator('h2').textContent(),who);
      }
      if(['kept-lit','go-north','brass-bell'].includes(stem)){
        const shot=await page.evaluate(()=>__game.G3.storyCam);
        assert(shot.parentClose);
        assert.equal(shot.at.x,stem==='brass-bell'?448.4:447.55);
      }
      await take('');
      await page.waitForSelector('#forestScene footer button:enabled',{timeout:20000});
      assert.equal(await d.locator('p').textContent(),cue.text);
      assert(await d.evaluate(e=>e.voiceLine.time>0&&!e.voiceLine.held()));
      if(stem==='brass-bell'||stem==='go-north'){
        const bell=stem==='brass-bell';
        await next.tap();
        assert(await next.isDisabled());
        await page.waitForFunction(()=>__game.G3.deed?.t>1.2);
        const [id,close,baby]=await page.evaluate(()=>[__game.G3.deed.id,!!__game.G3.storyCam.parentClose,!__game.G3.child.noBaby]);
        assert.deepEqual([id,close,baby],[bell?'bell':'child',false,!bell]);
        await take('-hands');
        await page.waitForSelector('#forestScene footer button:enabled');
        assert.equal(files.length,1);
        assert.deepEqual(readings,[bell?'crossing-2.mp3':'crossing-3.mp3']);
      }
      if(stem.endsWith('-paper')){
        await next.tap();
        await page.waitForSelector('#quest:has-text("Bring your marks home")');
        const f=await page.evaluate(()=>__game.P.stats.lostForest);
        assert(f.seen.marks&&f.seen.span==='28'&&f.cuts===2);
      }
      if(latch||stem.endsWith('-invite')){
        await next.tap();
        await page.waitForFunction(()=>document.querySelector('#forestScene')?.voiceLine?.time>.2);
        assert.equal(files.at(-1),latch?'obliged.mp3':'two-turns.mp3');
        await take('-answer');
      }
    }
    if(actors){
      if(ferry)assert.deepEqual(await page.evaluate(()=>window.ferryMarks),
        Array(2).fill(['Narrator','Narrator',avatar===2]),'both prints should appear during narration');
      const peaks=await page.evaluate(()=>window.jawPeaks);
      for(const role of actors){
        const seen=peaks[role];
        assert(seen&&Object.keys(seen).length,'no rig sampled for '+role);
        if(role!=='At the door'&&role!=='Narrator')assert(seen[role]>.05,role+' never speaks '+JSON.stringify(peaks));
        for(const [name,level] of Object.entries(seen))
          if(name!==role)assert(level<.05,name+' speaks over '+role+' '+level);
      }
    }
    assert(files.includes(stem+'.mp3'),JSON.stringify(files));
    assert(!files.some(f=>/^h\d-/.test(f)&&!f.startsWith('h'+avatar+'-')));
    assert.deepEqual(errors,[]);
    console.log('passed',stem,width);
  }catch(error){
    console.error('failed',stem,width,files,errors,await d.count()?await d.locator('p').innerText():'no scene',error.message.split('\n')[0]);
    await take('-failure');process.exitCode=1;
  }finally{await page.close()}
}
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const {CAST_CUES}=await import('../js/eclipse/cast-cues.js');
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const fallback=process.argv.includes('--gaps');
    const list=fallback?[]:process.argv.length>2?process.argv.slice(2):Object.keys(CAST_CUES).filter(stem=>!CAST_CUES[stem].route);
    if(fallback||process.argv.length===2){
      for(const [name,cue] of Object.entries(CAST_CUES)){
        if(!cue.avatar||cue.route)continue;
        const suffix=name.slice(2);
        if(Object.keys(CAST_CUES).find(key=>key.slice(2)===suffix)!==name)continue;
        for(let avatar=1;avatar<=6;avatar++){
          const stem='h'+avatar+suffix;
          if(CAST_CUES[stem])continue;
          if(stem==='h2-ferry'){
            // Shino points, the narrator speaks and Elias replies. No borrowed portrait.
            if(fallback)for(const width of [435,640])await run(browser,checkpoint(CHILD,stem),'ferry-dots',CAST_CUES['ferry-dots'],width);
            continue;
          }
          for(const width of [435,640])await run(browser,checkpoint(CHILD,stem),stem,{...cue,avatar},width,true);
        }
      }
    }
    for(const stem of list){
      // The hare variations require the interactive doorstep action in Standard.
      if(mode==='hardcore'&&['two-turns','patience'].includes(stem))continue;
      for(const width of [435,640])await run(browser,checkpoint(CHILD,stem),stem,CAST_CUES[stem],width);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
