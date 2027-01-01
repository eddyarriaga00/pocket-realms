// BASE points to tools/serve.py. Exercise a saved conversation with real touch
// events, delayed downloads and actual decoded sound, in a fresh WebKit context.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
async function check(browser,width,scene){
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width,height:1075-width},serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://**',r=>r.abort());
  await p.addInitScript(()=>{
    const read=Response.prototype.arrayBuffer, decode=AudioContext.prototype.decodeAudioData;
    const start=AudioBufferSourceNode.prototype.start, urls=new WeakMap();
    window.takes=[];
    Response.prototype.arrayBuffer=async function(){
      const bytes=await read.call(this);
      if(this.url.includes('/sounds/voice/'))urls.set(bytes,this.url.split('/voice/')[1]);
      return bytes;
    };
    AudioContext.prototype.decodeAudioData=function(bytes,...args){
      const result=decode.call(this,bytes,...args);
      if(urls.has(bytes))result.then(b=>urls.set(b,urls.get(bytes)),()=>{});
      return result;
    };
    AudioBufferSourceNode.prototype.start=function(...args){
      if(urls.has(this.buffer)){
        const ctx=this.context,at=ctx.currentTime, take={path:urls.get(this.buffer),duration:this.buffer.duration,at};
        takes.push(take);
        this.addEventListener('ended',()=>{take.elapsed=ctx.currentTime-at});
      }
      return start.apply(this,args);
    };
  });
  try{
    const paths=await scene(p,width);
    const takes=await p.evaluate(()=>window.takes);
    assert.deepEqual(takes.map(t=>t.path),paths);
    for(const [i,t] of takes.entries()){
      assert(t.duration>0 && t.elapsed>=t.duration-.12,t.path+' cut short');
      if(i)assert(t.at>=takes[i-1].at+takes[i-1].duration-.1,'overlap');
    }
    assert.deepEqual(errors,[]);
    console.log(width,scene.name,'complete, ordered recordings',takes.length);
  }catch(err){
    console.error(width,errors,await p.evaluate(()=>[window.takes,document.querySelector('dialog[open]')?.innerText]));
    throw err;
  }finally{await p.close()}
}

async function rail(p,width){
  await p.route('**/narrator/kasumi-rail.mp3',async r=>{
    await new Promise(resolve=>setTimeout(resolve,1450));
    await r.continue().catch(()=>{});
  });
  await p.addInitScript(()=>{
    const child={beat:3,v:6,intro:1,cut7:1,i:0,said:{},dialogue:{beat:3,part:'question',line:0}};
    const lostForest={edition:1,campaign:true,mode:'standard',step:0,age:7,child};
    localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:443.9*16,y:205.6*16,hp:100,maxHp:100,
      name:'Aster',food:90,warm:100,inv:{wood:7},lvl:4,t:.31,day:1,stats:{lostForest}}));
  });
  const buttons=p.locator('#forestScene footer button');
  await p.goto(base+'/play.html');
  await p.tap('#start.ready #tapGo');
  await buttons.first().waitFor({timeout:18000});
  const box=await buttons.first().boundingBox();
  const tap=()=>p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
  const until=Date.now()+70000;
  let count=0;
  while(await buttons.count()===1 && Date.now()<until){
    await tap();
    if(++count%6===0)await p.keyboard.press('Enter');
    await p.waitForTimeout(68);
  }
  assert.equal(await buttons.count(),2);
  for(let i=0;i<8;i++)await buttons.first().tap({force:true});
  assert(await buttons.last().isDisabled());
  await p.waitForFunction(()=>window.takes[2]?.elapsed>0);
  await p.waitForSelector('#forestScene footer button:enabled');
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/mare-'+width+'.jpg'});
  assert.equal(await buttons.count(),2);
  await buttons.last().tap();
  // No silent hero page: the choice opens Elias's recorded answer, and
  // tapping the old Continue spot cannot carry past it.
  assert.match(await p.innerText('#forestScene p'),/She is nobody/);
  assert.equal(await p.textContent('#forestScene h2'),'Elias');
  for(let i=0;i<10;i++)await tap();
  await p.waitForFunction(()=>window.takes[3]?.elapsed>0,null,{timeout:18000});
  assert.match(await p.innerText('#forestScene p'),/whistle/);
  assert.deepEqual(await p.evaluate(()=>{const c=__game.P.stats.lostForest.child;return [c.beat,c.said.mare,c.dialogue.part]}),[3,'mine','answerReply']);
  console.log(width,count,'rapid taps');
  return ['narrator/kasumi-rail.mp3','elias/flat.mp3','elias/trough.mp3','elias/mine.mp3'];
}

async function fireside(p,width){
  const url=base+'/reply-test';
  await p.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><button>Start</button>'}));
  const hero=width===435?1:6;
  await p.route('**/cast/reply-*-28.mp3',async r=>{
    await new Promise(resolve=>setTimeout(resolve,1200));
    return r.continue();
  });
  await p.goto(url);
  await p.evaluate(async id=>{
    const {createVoice}=await import('/js/eclipse/voice.js');
    const {openConversation}=await import('/js/eclipse/conversations.js');
    document.querySelector('button').onclick=()=>{
      const ctx=new AudioContext();
      ctx.resume();
      const voice=createVoice(()=>({ctx,bus:ctx.destination}),undefined,{hero:()=>id});
      openConversation({},'Elias',null,()=>{},null,null,1,voice);
    };
  },hero);
  await p.tap('button');
  const how=p.locator('#fireside section button').first();
  assert.equal(await how.textContent(),'How are you?');
  await p.waitForFunction(()=>takes.length===1);
  const box=await how.boundingBox();
  const tap=()=>p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
  for(let i=0;i<12;i++)await tap();
  await p.waitForSelector('#fireside section button:enabled');
  await how.tap();
  for(let i=0;i<24;i++){
    await tap();await p.keyboard.press('Escape');await p.waitForTimeout(35);
  }
  await p.waitForSelector('#fireside section button:enabled');
  assert.match(await p.innerText('#fireside p'),/A bit stiff/);
  return ['cast/meadow-2079.mp3','cast/reply-'+hero+'-28.mp3','cast/meadow-2081.mp3'];
}
async function cricket(p,width){
  const avatar=Number(process.env.HERO||1),pip=width===435,name=pip?'Pip':'Thimble';
  const {HEROES}=await import('../js/party.js');
  const key='pocketrealms.save.v2';
  await p.addInitScript(({avatar,key})=>{
    if(localStorage.getItem(key))return;
    const child={beat:1,v:6,intro:1,cut7:1,i:3,said:{}};
    const lostForest={edition:1,campaign:true,mode:'standard',step:0,age:7,child};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:437.5*16,y:247.5*16,hp:88,maxHp:100,
      look:{avatar},name:'Aster',food:90,warm:100,inv:{wood:7},lvl:4,t:.31,day:1,stats:{lostForest}}));
  },{avatar,key});
  await p.route('**/cast/reply-*.mp3',async r=>{
    await new Promise(resolve=>setTimeout(resolve,750));
    await r.continue().catch(()=>{});
  });
  await p.goto(base+'/play.html?nodive');
  await p.tap('#start.ready #tapGo');
  const button=p.locator('#forestScene footer button').filter({hasText:name});
  await button.waitFor();
  await p.waitForFunction(()=>window.takes.length);
  assert(await button.isDisabled());
  for(let i=0;i<4;i++)await button.tap({force:true});
  await p.waitForSelector('#forestScene footer button:enabled');
  await button.tap();
  await p.waitForFunction(()=>takes.length===2);
  assert.match(await p.innerText('#forestScene p'),new RegExp(name));
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/choice-'+avatar+'-'+width+'.jpg'});
  for(let i=0;i<5;i++)await p.keyboard.press('Enter');
  await p.waitForFunction(()=>takes[1]?.elapsed>0);
  await p.waitForFunction(({name,key})=>JSON.parse(localStorage.getItem(key)).stats.lostForest.child.said?.cricket===name,{name,key},{timeout:6000});
  return ['cast/jar-'+HEROES[avatar].name.toLowerCase()+'.mp3','cast/reply-'+avatar+'-'+(pip?119:120)+'.mp3'];
}

async function ferry(p,width){
  const key='pocketrealms.save.v2';
  await p.addInitScript(key=>{
    if(localStorage.getItem(key))return;
    const child={beat:4,v:6,intro:1,cut7:1,i:2,horse:1,said:{cricket:'Pip',mare:'mine'}};
    const lostForest={edition:1,campaign:true,mode:'standard',step:0,age:7,child};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:469*16,y:215*16,hp:88,maxHp:100,
      look:{avatar:1},name:'Aster',food:90,warm:100,inv:{wood:7},lvl:4,t:.61,day:1,stats:{lostForest}}));
  },key);
  await p.route('**/js/game.js*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:await response.text()+`
      window.rideQA={
        state:()=>[P.x/T,P.y/T,P.riding,CH.legTime,CH.voice?.busy?.(),P.stats.lostForest.child.coached],
        saveNow:()=>{save();return JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest.child},
        reach:()=>{const g=childGoalPx();forestPlace(g.x,g.y);renderUsePrompt()}
      };`});
  });
  await p.goto(base+'/play.html?nodive');
  const load=async()=>{
    await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.takes.length>0,null,{timeout:24000});
    assert.equal(await p.evaluate(()=>takes[0].path),'cast/road-trail-30.mp3');
  };
  try{
    await load();
    if(width===435){
      const c=await p.evaluate(()=>rideQA.saveNow());
      assert.equal(c.i,2);assert(!c.coached?.[2]);
      await p.reload();
      await load();
    }
    await p.evaluate(()=>rideQA.reach());
    const action=p.locator('#bUse').filter({hasText:'Rein in'});
    await action.waitFor({timeout:3000});
    // Locator.tap waits for aria-disabled to clear. Touch the real button
    // while the rider is still talking and verify no tap gets queued.
    await p.waitForSelector('#bUse[aria-disabled=true]',{timeout:2000});
    const box=await action.boundingBox();
    assert(box?.width && box.height);
    await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
    assert(await p.evaluate(()=>!takes[0].elapsed),'must touch before the line ends');
    assert.equal(await p.locator('#forestScene').count(),0);
    await p.waitForFunction(()=>takes[0].elapsed>0&&rideQA.state()[5]?.[2]);
    assert.equal(await p.locator('#forestScene').count(),0);
    await action.tap();
    await p.waitForFunction(()=>takes[1]?.elapsed>0);
    assert.equal(await p.locator('#forestScene footer button').count(),2);
    return ['cast/road-trail-30.mp3','cast/shore-timbers.mp3'];
  }catch(e){
    console.log(await p.evaluate(()=>[window.rideQA?.state(),document.querySelector('#bUse')?.innerText,document.querySelector('#subs')?.innerText]));
    throw e;
  }
}

(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  // --chapter-one adds the interrupted ferry ride and both cricket choices.
  // HERO=1..6 selects the portrait in the naming checkpoint.
  const scenes=process.argv.includes('--chapter-one')?[cricket,ferry,rail,fireside]:[rail,fireside];
  try{for(const width of [435,640])for(const scene of scenes)await check(browser,width,scene)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
