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
  if(kind==='page'){
    assert.ok(await btn.evaluate(e=>e===document.activeElement),'single Continue');
    if(isMobile)await btn.tap();else await p.keyboard.press('Enter');
  }
  await p.waitForTimeout(350);
  const styles=await btn.evaluateAll(b=>b.map(e=>{
    const s=getComputedStyle(e);
    return [e===document.activeElement,s.outlineStyle,s.background,s.borderColor,s.boxShadow,s.color];
  }));
  assert.equal(styles.length,2);
  assert.equal(styles[0][0],false,kind+' starts focused');
  assert.deepEqual(styles[0],styles[1],kind+' answers start uneven');
  await p.keyboard.press('Enter');await p.keyboard.press('Space');
  assert.equal(await p.evaluate(()=>answer),null);
  if(isMobile)await btn.last().tap();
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
