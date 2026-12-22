const browserType=require('playwright')[process.env.WEBKIT?'webkit':'chromium'],assert=require('node:assert/strict');
(async()=>{
 const {archiveRun}=await import('../js/eclipse/archive.js');
 for(const oath of ['people','glass']){
   const f={hall:{oath}},r=archiveRun(f);
   r.phase='run';
   for(let i=0;i<4;i++){r.choice=r.getTarget();assert.ok(r.tick(r.duration()))}
   for(let i=0;i<3;i++)assert.equal(r.tick(r.duration()),false);
   assert.equal(r.phase,'caught');r.restart();assert.equal(r.index,4);
   while(r.phase==='run'){r.choice=r.getTarget();r.tick(r.duration())}
   assert.equal(r.phase,'seal');
   assert.ok(archiveRun(f,true).duration()>r.duration());
 }
 const b=await browserType.launch(process.env.WEBKIT?{}:{executablePath:process.env.CHROMIUM});
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(6000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('https://**',r=>r.abort());
  await p.route('**/js/launch.js',r=>r.fulfill({contentType:'text/javascript',body:'export const choice=new Promise(()=>{});'}));
  await p.goto('http://127.0.0.1:8175/play.html');
  await p.evaluate(async()=>{
    const {archive}=await import('./js/eclipse/archive.js');
    let time=0,frame;
    window.requestAnimationFrame=cb=>{frame=cb;return 1};
    window.cancelAnimationFrame=()=>frame=null;
    window.advance=seconds=>{
      time=Math.max(time,performance.now());
      for(let i=0;i<seconds*10&&frame;i++){time+=100;frame(time)}
    };
    window.cues=[];window.begin=archiveCheckpoint=>archive({archiveCheckpoint,hall:{oath:'people'}},{calm:!!archiveCheckpoint,checkpoint:c=>window.saved=c,sound:name=>cues.push(name),finish:choice=>window.result=choice});
  });
  for(const [width,height] of [[435,640],[320,568],[594,368],[951,585]]){
    await p.setViewportSize({width,height});
    await p.evaluate(()=>begin());
    const click=async name=>p.locator('#archiveRun').getByRole('button',{name,exact:true}).tap();
    const step=async seconds=>p.evaluate(s=>advance(s),seconds);
    const fits=async()=>assert.ok(await p.locator('#archiveRun').evaluate(d=>{
      const r=q=>d.querySelector(q).getBoundingClientRect();
      return r('section').top>=r('header').bottom&&r('footer').bottom<=innerHeight&&d.scrollWidth<=d.clientWidth;
    }));
    await fits();
    const previous=await p.evaluate(()=>window.saved);
    await click('Practice');await fits();
    await click('Back');await click('Practice');
    await click('Right');await step(20);
    assert.match(await p.locator('#archiveRun p').innerText(),/Listen again/);
    assert.equal(await p.evaluate(()=>cues.at(-1)),'archiveLeft');
    await click('Left');await fits();
    assert.equal(await p.evaluate(()=>cues.at(-1)),'archiveRight');
    await click('Right');await fits();
    assert.equal(await p.evaluate(()=>cues.at(-1)),'hunterInhale');
    if(width===435){
      await p.screenshot({path:'/tmp/archive-practice.png'});
      await p.mouse.move(180,160);await p.mouse.down();
      await p.mouse.move(180,220);await p.mouse.up();
    }else await click('Silence');
    await fits();
    assert.equal(await p.locator('#archiveRun strong').innerText(),'A fourth sound');
    assert.deepEqual(await p.evaluate(()=>window.saved),previous);
    await click('Run');
    assert.match(await p.locator('#archiveRun header').innerText(),/1 \/ 8/);
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await click('Resume');
    await step(6);
    await fits();
    if(width===435)await p.screenshot({path:'/tmp/archive-run.png'});
    await step(4.6);
    await fits();
    assert.match(await p.locator('#archiveRun p').innerText(),/Two high chimes/);
    assert.ok(await p.evaluate(()=>cues.includes('archiveCatch')));
    if(width===435)await p.screenshot({path:'/tmp/archive-caught.png'});
    await click('Slower');
    for(let i=0;i<8;i++){
      if(i===4)assert.deepEqual(await p.evaluate(()=>window.saved),{stage:'shelf',slow:true});
      const cue=await p.locator('#archiveRun strong').innerText();
      const side=cue==='Left lantern'?0:cue==='Right lantern'?1:2;
      assert.equal(await p.evaluate(()=>cues.filter(n=>['archiveLeft','archiveRight','hunterInhale'].includes(n)).at(-1)),['archiveLeft','archiveRight','hunterInhale'][side]);
      if(width===435){
        await p.mouse.move(180,160);await p.mouse.down();
        await p.mouse.move([120,240,180][side],side===2?220:160);await p.mouse.up();
        assert.equal(await p.locator('footer button[aria-pressed=true]').innerText(),['Left','Right','Silence'][side]);
      }else await click(cue==='Hold your breath'?'Silence':cue.split(' ')[0]);
      await step(cue==='Hold your breath'?5.5:4.9);
    }
    await fits();
    assert.deepEqual(await p.evaluate(()=>window.saved),{stage:'gate'});
    if(width===435)await p.screenshot({path:'/tmp/archive-door.png'});
    await click('Drop the rubbing');
    const committed=await p.evaluate(()=>window.saved);
    assert.deepEqual(committed,{stage:'gate',choice:'paper'});
    await click('Find Sen');
    await p.evaluate(c=>begin(c),committed);
    assert.equal(await p.locator('#archiveRun strong').innerText(),'On the steps');
    await click('Find Sen');
    await p.evaluate(()=>begin({stage:'gate'}));
    await click('Cut the cuff');await click('Find Sen');
    assert.equal(await p.evaluate(()=>window.result),'cuff');
    await p.evaluate(()=>begin({stage:'shelf',slow:true}));
    await click('Resume');
    if(width===435){
      const hits=()=>p.evaluate(()=>cues.filter(c=>c==='archiveCatch').length);
      const before=await hits();
      await step(16);
      assert.equal(await hits(),before);
      assert.match(await p.locator('#archiveRun p').innerText(),/shelf four/);
      await click('Retry');
    }
    assert.match(await p.locator('#archiveRun header').innerText(),/5 \/ 8/);
    for(let i=4;i<8;i++){
      const cue=await p.locator('#archiveRun strong').innerText();
      await click(cue==='Hold your breath'?'Silence':cue.split(' ')[0]);
      await step(cue==='Hold your breath'?5.5:4.9);
    }
    await click('Drop the rubbing');await click('Find Sen');
    assert.equal(await p.evaluate(()=>window.result),'paper');
    console.log(width,'caught, paused, retried and escaped');
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
