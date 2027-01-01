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
  // This early question is subtitle-only. It must keep its reading
  // time before Elias answers, even if the old Continue spot is tapped.
  assert.match(await p.innerText('#forestScene p'),/Is she mine/);
  for(let i=0;i<10;i++)await tap();
  await p.waitForFunction(()=>window.takes[3]?.elapsed>0,null,{timeout:18000});
  assert.match(await p.innerText('#forestScene p'),/whistle/);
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
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{for(const width of [435,640])for(const scene of [rail,fireside])await check(browser,width,scene)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
