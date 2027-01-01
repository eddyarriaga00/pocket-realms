// Run against a disposable local server. Exercise the real dialogue and styles
// with no world, timers from gameplay, or player saves.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 for(const isMobile of [true,false]){
 const p=await b.newPage({isMobile,hasTouch:isMobile,viewport:isMobile?{width:435,height:640}:{width:900,height:520},serviceWorkers:'block'});
 p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://**',r=>r.abort());
 await p.route('**/play.html',async r=>{
  const res=await r.fetch(),links=(await res.text()).match(/<link rel="stylesheet"[^>]+>/g);
  await r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">'+links.join('')+'<body class="r3d storyHud forestPath playing">'});
 });
 await p.goto((process.env.BASE||'http://127.0.0.1:8317')+'/play.html');
 await p.evaluate(async()=>{
  const {forestScene}=await import('./js/eclipse/forest.js');
  const {insert}=await import('./js/eclipse/insert.js');
  window.ask=(kind)=>{
   const done=v=>window.answer=v;
   const choices=[['a','Pip'],['b','Thimble']];
   window.answer=null;
   if(kind==='insert')return insert('test','Name',['Which?'],done,{answers:choices.map(([v,l])=>[l,v]),atEnd:true});
   const lines=[['meadow','One voice left','Which?']];
   if(kind==='page')lines.unshift(['meadow','First','Listen.']);
   const s={step:-1,age:7,line:0};
   forestScene(s,()=>done(s.result),()=>{},{id:kind,lines,choices});
  };
 });
 for(const kind of ['child','page','snare','insert']){
  await p.evaluate(k=>ask(k),kind);
  const btn=p.locator('dialog[open] footer button');
  // A controller press and release. `held` carries over, as it does in play.
  const pad=(i,hold=false,covered=false)=>p.evaluate(async({i,hold,covered})=>{
    const {storyPad}=await import('./js/neutral-choice.js');
    const box=document.querySelector('#storyInsert[open]')||document.querySelector('dialog[open]');
    window.held||={};
    const poll=on=>storyPad({buttons:Array.from({length:16},(_,n)=>({pressed:on&&n===i}))},held,covered?null:box);
    poll(true);if(!hold)poll(false);
  },{i,hold,covered});
  if(kind==='page'){
    // Continue stays locked and unfocused while the line is being read.
    assert.ok(await btn.isDisabled(),'Continue waits');
    await pad(0,true);
    await p.keyboard.press('Enter');await p.keyboard.press('Space');
    assert.equal(await p.locator('dialog[open] p').textContent(),'Listen.');
    await p.waitForFunction(()=>document.activeElement?.matches('dialog[open] footer button:enabled'),null,{polling:50});
    // A press held since before it was ready does nothing.
    await pad(0,true);
    assert.equal(await p.locator('dialog[open] p').textContent(),'Listen.');
    // Held from under a chapter card into the dialogue: still not a new press.
    await p.evaluate(()=>held={});
    await pad(0,true,true);await pad(0,true);
    assert.equal(await p.locator('dialog[open] p').textContent(),'Listen.');
    // Release, then press again.
    await pad(-1);await pad(0);
    assert.equal(await p.locator('dialog[open] p').textContent(),'Which?');
  }
  await p.waitForTimeout(350);
  const styles=await btn.evaluateAll(b=>b.map(e=>{
    const s=getComputedStyle(e);
    return [e===document.activeElement,s.outlineStyle,s.background,s.borderColor,s.boxShadow,s.color];
  }));
  assert.equal(styles.length,2);
  assert.equal(styles[0][0],false,kind+' starts focused');
  assert.deepEqual(styles[0],styles[1],kind+' answers start uneven');
  await p.keyboard.press('Enter');await p.keyboard.press('Space');await pad(0);
  assert.equal(await p.evaluate(()=>answer),null);
  await p.waitForFunction(()=>[...document.querySelectorAll('dialog[open] footer button')].every(b=>!b.disabled));
  await p.keyboard.press('Enter');await pad(0);
  assert.equal(await p.evaluate(()=>answer),null,kind+' picks without a choice');
  if(kind==='snare'){
    await pad(15);await pad(15);
    assert.ok(await btn.last().evaluate(e=>e===document.activeElement),'d-pad moves between replies');
    await pad(0);
  }else if(isMobile)await btn.last().tap();
  else{
    await p.keyboard.press('Alt+Tab');
    assert.ok(await btn.first().evaluate(e=>e===document.activeElement&&getComputedStyle(e).outlineStyle!=='none'));
    await p.keyboard.press('Alt+Tab');await p.keyboard.press('Enter');
  }
  assert.equal(await p.evaluate(()=>answer),'b',kind);
  assert.deepEqual(errors,[]);
  console.log(isMobile?'Touch':'Keyboard',kind,'passed');
 }
 await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
