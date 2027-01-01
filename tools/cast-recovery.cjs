// BASE=http://127.0.0.1:8000 node tools/cast-recovery.cjs
// Real WebKit playback on throwaway saves, including interruptions on a shared page.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8000';
async function test(browser,beat,cue,mode,width){
  const page=await browser.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[],files=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
  await page.route('**/sounds/voice/**',async r=>{
    files.push(r.request().url().split('/').pop());
    if(mode==='missing')return r.fulfill({status:404});
    if(mode==='broken')return r.fulfill({status:200,contentType:'audio/mpeg',body:'damaged'});
    if(mode==='slow')await new Promise(resolve=>setTimeout(resolve,4800));
    return r.continue();
  });
  await page.addInitScript(({beat,mode})=>{
    const key='pocketrealms.save.v2';
    if(localStorage.getItem(key))return;
    localStorage.setItem('pocketrealms.settings',JSON.stringify({
      longMessages:mode==='long',instant:mode==='instant',reduceMotion:mode==='gentle'}));
    if(mode==='muted')localStorage.setItem('pocketrealms.muted','1');
    const child={beat,i:0,v:6,intro:1,cut7:1,heardStream:true,said:{},dialogue:{beat,part:'scene',line:1}};
    const lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',child};
    localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Elias',look:{avatar:1},x:444*16,y:205.6*16,hp:100,maxHp:100,
      inv:{wood:7},food:90,warm:100,lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
  },{beat,mode});
  const d=page.locator('#forestScene'),button=d.locator('footer button').first();
  const original=async()=>{
    assert.equal(await d.locator('p').innerText(),cue.text);
    assert.equal(await d.locator('h2').textContent(),'You');
  };
  const waitTime=t=>page.waitForFunction(t=>document.querySelector('#forestScene')?.voiceLine?.time>=t,t,{timeout:18500});
  const hidden=value=>page.evaluate(value=>{
    if(value)Object.defineProperty(document,'hidden',{value:true,configurable:true});
    else delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  },value);
  try{
    await page.goto(base+'/play.html');
    await page.tap('#start.ready #tapGo');
    await page.waitForFunction(text=>document.querySelector('#forestScene p')?.textContent===text,cue.text);
    assert(await button.isDisabled());
    const fallback=['missing','muted','broken','slow','mute'].includes(mode);
    if(!fallback||mode==='mute'){
      await waitTime(.6);
      assert.equal(await page.evaluate(()=>__game.G3.voiceFrame.speaker),'You');
      if(mode==='rotate'){
        await hidden(true);
        await page.waitForTimeout(350);
        const before=await d.evaluate(x=>x.voiceLine.time);
        await page.waitForTimeout(1250);
        assert.equal(await d.evaluate(x=>x.voiceLine.time),before);
        await page.setViewportSize({width:1075-width,height:width});
        await hidden(false);
      }
      if(mode==='gentle')assert(await page.evaluate(()=>__game.G3.gentle));
      await waitTime(7.02);
      assert.equal(await page.evaluate(()=>__game.G3.voiceFrame.speaker),'Elias');
      // The whole caption stays visible with these options, but the heading
      // follows the speaking rig even when the words aren't revealed in parts.
      if(mode==='long'||mode==='instant')assert.equal(await d.locator('p').innerText(),cue.text);
      assert.equal(await d.locator('h2').textContent(),'Elias');
      if(mode==='mute')await page.evaluate(async()=>{
        const src=performance.getEntriesByType('resource').find(e=>e.name.split('?')[0].endsWith('/js/audio.js'));
        (await import(src.name)).setMuted(true);
      });
      await button.evaluate(b=>b.click());
      assert.equal(await d.locator('p').textContent(),cue.text);
    }
    await page.waitForSelector('#forestScene footer button:enabled',{timeout:20000});
    if(fallback){
      await original();
      assert.equal(await d.evaluate(d=>d.voiceLine?.time??null),null);
    }
    assert.deepEqual(files,mode==='muted'?[]:['h1-heel.mp3']);
    assert.equal(await page.evaluate(()=>__game.G3.voiceFrame),null);
    assert.deepEqual(errors,[]);
    console.log('passed',mode,width);
  }finally{await page.close()}
}
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const {CAST_CUES}=await import('../js/eclipse/cast-cues.js');
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const modes=process.argv.length>2?process.argv.slice(2):['mute','rotate','muted','missing','broken','slow','instant','long','gentle'];
    for(const mode of modes)for(const width of [435,640]){
      try{await test(browser,CHILD.findIndex(b=>b.returnHome),CAST_CUES['h1-heel'],mode,width)}
      catch(err){console.error('failed',mode,width,err.message.slice(0,230));process.exitCode=1}
    }
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
