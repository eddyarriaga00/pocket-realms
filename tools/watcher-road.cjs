// Age seven, "Behind you": only the watcher stands at the banners, and the way home stays open.
// Isolated save with two party wanderers, who used to run in and stand in front of it.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const beat=CHILD.findIndex(b=>b.watcher);
  const browser=process.env.CHROMIUM?
    await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}):
    await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const page=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    page.setDefaultTimeout(60000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    await page.route('https://**',r=>r.abort());
    await page.route('**/js/game.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:await response.text()+
      '\nwindow.__road={wanderers,party:()=>bots.filter(b=>b.party).map(b=>b.name),watch:()=>CH.watch};'})});
    await page.addInitScript(beat=>{
      const key='pocketrealms.save.v2';
      if(localStorage.getItem(key))return;
      localStorage.setItem('pocketrealms.focusHud','1');
      const lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',
        child:{beat,v:6,intro:1,cut7:1,horse:1,said:{lamp:'far'},i:0}};
      localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:440.3*16,y:211.6*16,hp:100,maxHp:100,food:90,warm:100,
        inv:{},lvl:4,floor:1,t:.675,day:1,stats:{lostForest,party:['tobi_77','Kestrel'],partied:1}}));
    },beat);
    const enter=async()=>{
      await page.tap('#start.ready #tapGo');
      await page.waitForFunction(()=>window.__road&&window.__r3&&!__game.paused);
      await page.waitForTimeout(2500);
    };
    // Everyone drawn on the lane from the cottage door to the far side of the banners.
    const lane=()=>page.evaluate(()=>[...__r3.chars].filter(([,v])=>{const o=v.ch.root,p=o.position;
      return o.visible&&Math.abs(p.x-440.5)<2.5&&p.z>202&&p.z<220}).map(([k])=>k.name).sort());
    const alone=async (when,firstPerson=false)=>{
      assert.deepEqual(await lane(),firstPerson?['Elias']:['Aster','Elias'],when);
      assert.equal(await page.evaluate(()=>__r3.witnesses().some(n=>n.name==='Reed cutter')),false,when);
      assert.deepEqual(await page.evaluate(()=>[__road.wanderers().length,__road.party()]),[0,['tobi_77','Kestrel']],when);
    };
    await page.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
    await enter();
    await alone('before looking');
    await page.locator('#bUse').filter({hasText:'Look'}).tap();
    await page.waitForFunction(()=>document.querySelector('#forestScene')?.textContent.includes('Behind you'));
    for(const [width,height] of [[435,640],[640,435]]){
      await page.setViewportSize({width,height});
      await page.waitForTimeout(1200);
      await alone('during the reveal',true);
      assert.equal(await page.evaluate(()=>!!__road.watch()),true);
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/watcher-'+width+'.jpg'});
    }
    await page.waitForFunction(()=>!document.querySelector('#forestScene')?.voiceLine?.live);
    await page.evaluate(()=>{
      const c=__r3.camera,prev=c.position.clone(),d=prev.clone();
      const log=window.turnFrames=[];
      const start=performance.now();
      function frame(){
        const t=performance.now()-start;
        c.getWorldDirection(d);
        log.push({t,z:d.z,step:c.position.distanceTo(prev)});
        prev.copy(c.position);
        if(t<6500)requestAnimationFrame(frame);
      }
      frame();
    });
    await page.tap('#forestScene');
    await page.waitForFunction(()=>!__road.watch()&&!document.getElementById('forestScene'));
    await page.waitForFunction(()=>__r3.chars.get(__game.P)?.ch.root.visible);
    await page.waitForTimeout(2200);
    const frames=await page.evaluate(()=>turnFrames);
    assert.ok(frames[0].z>.8&&frames.at(-1).z<-.8,'turn from the banners toward home');
    assert.ok(frames.some(f=>Math.abs(f.z)<.45),'return has intermediate views');
    assert.ok(frames.every((f,i)=>!i||f.step<.24+.016*(f.t-frames[i-1].t)),'camera jumped beside the lamp or stall');
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/home.jpg'});
    await alone('after Continue');

    await page.reload();await enter();
    assert.equal(await page.evaluate(()=>!!__road.watch()),false,'a seen watcher returned after reload');
    await alone('after reload');
    for(const y of [210,208,206,204,203.5]){
      await page.evaluate(y=>{__game.P.x=440.5*16;__game.P.y=y*16},y);
      await page.waitForTimeout(250);
      await alone('walking home at '+y);
    }
    // Stepping away from the mission must restore both sets of actors.
    await page.evaluate(()=>{__game.P.stats.lostForest.away=true});
    await page.waitForFunction(()=>__r3.witnesses().some(n=>n.name==='Reed cutter'));
    assert.deepEqual(await page.evaluate(()=>__road.wanderers().filter(b=>b.party).map(b=>b.name)),['tobi_77','Kestrel']);
    assert.deepEqual(errors,[]);
    console.log('Banner reveal, Continue, reload, cottage approach and returning travelers passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
