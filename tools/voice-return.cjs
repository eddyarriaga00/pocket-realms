// BASE=http://127.0.0.1:8203 node tools/voice-return.cjs
// Disposable fresh saves, actual WebKit decoding and the opening's real touch gate.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');

async function opening(browser,width){
  const page=await browser.newPage({viewport:{width,height:1075-width},
    isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',r=>r.abort());
  let requests=0,release;
  const pending=new Promise(resolve=>{release=resolve});
  await page.route('**/narrator/opening-1.mp3',async r=>{
    if(++requests!==1)return r.continue();
    await pending;
    await r.abort('failed').catch(()=>{}); // WebKit may have cancelled it already
  });
  // Follow just the narrator's actual buffer through to its ended event.
  await page.addInitScript(()=>{
    const read=Response.prototype.arrayBuffer, decode=AudioContext.prototype.decodeAudioData;
    const start=AudioBufferSourceNode.prototype.start,opening=new WeakSet();
    window.takes=[];
    Response.prototype.arrayBuffer=async function(){
      const bytes=await read.call(this);
      if(this.url.endsWith('/narrator/opening-1.mp3'))opening.add(bytes);
      return bytes;
    };
    AudioContext.prototype.decodeAudioData=function(bytes,...args){
      const result=decode.call(this,bytes,...args);
      if(opening.has(bytes))result.then(b=>opening.add(b),()=>{});
      return result;
    };
    AudioBufferSourceNode.prototype.start=function(...args){
      if(opening.has(this.buffer)){
        const ctx=this.context, at=ctx.currentTime, take={duration:this.buffer.duration};
        window.narratorClock=ctx;
        window.takes.push(take);
        this.addEventListener('ended',()=>{take.elapsed=ctx.currentTime-at});
      }
      return start.apply(this,args);
    };
  });
  const hide=hidden=>page.evaluate(hidden=>{
    if(hidden)Object.defineProperty(document,'hidden',{configurable:true,value:true});
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  },hidden);
  try{
    page.setDefaultTimeout(60000);
    await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
    await page.tap('#start.ready #tapGo');
    await Promise.all([page.waitForRequest('**/narrator/opening-1.mp3'),page.tap('#enter')]);
    await page.waitForSelector('#chronicle.in');
    await page.waitForFunction(()=>document.querySelector('#chronicle h2')?.textContent==='The silver mountains');
    await hide(true);
    if(width===435)release(); // other orientation simulates a request that never returns
    await page.waitForTimeout(600);
    assert.equal(requests,1);
    await hide(false);
    await page.waitForFunction(()=>takes.length>0,null,{timeout:10000});
    assert.equal(requests,2);
    release();
    await page.waitForFunction(()=>narratorClock.currentTime>.5);
    await page.keyboard.press('Enter');
    await hide(true);
    await page.waitForFunction(()=>narratorClock.state==='suspended');
    const time=await page.evaluate(()=>narratorClock.currentTime);
    await page.waitForTimeout(2300);
    assert(Math.abs(time-await page.evaluate(()=>narratorClock.currentTime))<.1);
    await hide(false);
    await page.waitForFunction(()=>narratorClock.state==='running');
    assert.equal(await page.locator('#chronicle h2').textContent(),'The silver mountains');
    await page.waitForSelector('#chronicle.read .ch-next[aria-disabled="false"]');
    const takes=await page.evaluate(()=>window.takes);
    assert.equal(takes.length,1);
    assert(takes[0].duration>1 && takes[0].elapsed>=takes[0].duration-.1);
    assert.deepEqual(errors,[]);
    console.log(width,'one complete opening after interrupted download and playback',takes[0]);
  }finally{release();await page.close()}
}
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{for(const width of [435,640])await opening(browser,width)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
