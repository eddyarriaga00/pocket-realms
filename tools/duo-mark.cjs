const assert=require('node:assert/strict');
const { webkit } = require('playwright');
(async () => {
  const b = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    const p = await b.newPage({
      viewport: process.env.WIDE ? {width:640,height:435} : { width: 435, height: 640 },
      isMobile: true,
      hasTouch: true,
      serviceWorkers: 'block',
    });
    const err = [],voices=[];
    p.on('request',r=>{if(r.url().includes('/sounds/voice/'))voices.push(r.url().split('/').at(-1))});
    p.on('console', (msg) => {
      if (/shader error/i.test(msg.text())) err.push(msg.text().slice(0, 500));
    });
    p.on('pageerror', (e) => err.push(e.message));
    await p.route('https://**', (r) => r.abort());
    await p.route('**/js/game.js*', async (r) => {
      const a = await r.fetch();
      await r.fulfill({
        response: a,
        body: (await a.text())
          .replace(
            'window.__game = {',
            'window.road={CH,childUse,childReady};window.__game = {',
          )
          .replace(
            'child={beat:0}',
            'child={beat:CHILD.findIndex(b=>b.mid==="mark"),i:0,v:6,intro:1,said:{cricket:"Pip"}}',
          ),
      });
    });
    await p.route('**/js/r3d/world3d.js*',async r=>{
      const file=await r.fetch();
      await r.fulfill({response:file,body:(await file.text()).replace('let markRig=null;',`
        let markRig=null;
        window.measurePost=()=>{
          const hero=chars.get(G.P).ch.bones,keeper=chars.get(elias).ch.bones;
          const tip=keeper['DEF-f_index03R'].getWorldPosition(new T.Vector3());
          const point=hero['DEF-f_index03R'].getWorldPosition(new T.Vector3());
          const {tie,thread,knife,notches}=markRig;
          const head=keeper['DEF-head'].getWorldPosition(new T.Vector3()).project(api.camera);
          return {
            count:notches.filter(n=>n.visible).length,knife:knife.visible,
            headY:(1-head.y)*G.viewportHeight/2,
            contact:tip.distanceTo(api._jar.position),
            span:point.distanceTo(thread.getWorldPosition(new T.Vector3())),
            loop:tie.visible,joining:tip.distanceTo(tie.position),
            spacing:Math.hypot(G.P.x/TS-G.child.elias.x,G.P.y/TS-G.child.elias.y)
          };
        };`)});
    });
    if(process.env.GENTLE)await p.addInitScript(()=>localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true})));
    await p.goto((process.argv[2] || 'http://localhost:8175') + '/play.html', {
      waitUntil: 'domcontentloaded',
    });
    await p.tap('#start.ready #tapGo');
    await p.tap('#enter');
    await p.waitForFunction(
      () => window.__game?.childDbg()?.kind === 'walk' && window.__r3?.camera,
    );
    await p.waitForTimeout(4800);
    const snap=async name=>{
      if(name!=='arrive'&&name!=='next'){
        assert.equal(await p.evaluate(()=>!!(__r3.trailFriend||__r3.petTags.dog||__r3.nearbyPets.dog||
          [...__r3.beasts].some(([a,r])=>r.outer.visible&&['Trail hound','Forest stag','Boathouse cat'].includes(a.name)))),false,name);
      }
      console.log(name,await p.evaluate(()=>[road.CH.mark?.ph,road.CH.mark?.k,road.childReady(),document.querySelectorAll('#markHold').length,document.querySelector('#forestScene h2')?.textContent,document.querySelector('#bUse')?.innerText]));
      await p.screenshot({path:process.env.SHOTS?process.env.SHOTS+'/'+name+'.png':(process.env.WIDE?'/tmp/wide-':'/tmp/seven-')+name+'.png'});
    };
    p.setDefaultTimeout(16000);
    await p.evaluate(()=>Object.assign(__game.P,{x:441.5*16,y:206.7*16}));
    await p.waitForTimeout(800);
    await p.evaluate(()=>__game.P.stats.trailBonds={dog:{name:'Rowan',adopted:true,order:'follow',level:2}});
    await p.waitForFunction(()=>__r3.nearbyPets.dog);
    await snap('arrive');
    await p.tap('#bUse');
    await p.waitForTimeout(500);
    await snap('intro');
    await p.waitForFunction(()=>measurePost().contact<.083&&__game.G3.storyCam?.elapsed>.83);
    const line=await p.evaluate(()=>{
      const page=document.querySelector('#forestScene');
      return [page.pageIndex,page.voiceLine.actionTime];
    });
    assert.equal(line[0],0);
    assert(line[1]>1.9&&line[1]<3.2,'contact should fall on narrated tap '+line);
    assert.equal(await p.evaluate(()=>measurePost().count),6);
    await snap('glass');
    await p.touchscreen.tap(170,175);
    assert.equal(await p.textContent('#forestScene h2'),'Narrator');
    assert.equal(await p.evaluate(()=>document.querySelector('#forestScene').pageIndex),0);
    await p.waitForSelector('#forestScene footer button:enabled');
    const margin=await p.evaluate(()=>measurePost().headY-document.querySelector('#forestScene p').getBoundingClientRect().bottom);
    assert(margin>40,'Elias behind subtitles '+margin);
    await p.tap('#forestScene footer button');
    await p.waitForTimeout(500);
    await snap('pre');
    await p.tap('#forestScene footer button');
    await p.waitForSelector('#markHold:visible');
    await snap('hold');
    await p.touchscreen.tap(213,304);
    await snap('tap');
    await p.keyboard.press('e');
    await snap('again');
    assert.equal(await p.evaluate(()=>road.childReady()),false);
    await p.evaluate(()=>road.childUse());
    assert.equal(await p.locator('#forestScene').count(),0);
    assert.equal(await p.locator('#markHold').count(),1);
    await p.locator('#markHold').dispatchEvent('pointerdown',{button:0,pointerId:71});
    await p.waitForTimeout(600);
    await p.touchscreen.tap(82,114);
    await p.waitForTimeout(220);
    assert.equal(await p.evaluate(()=>road.CH.mark.held),1);
    await p.locator('#markHold').dispatchEvent('pointercancel',{pointerId:71});
    await snap('partial');
    const partial=await p.evaluate(()=>road.CH.mark.k);
    await p.waitForTimeout(430);
    assert.equal(await p.evaluate(()=>road.CH.mark.k),partial);
    if(process.env.WIDE)await p.keyboard.down('Space');
    else {
      const box=await p.locator('#markHold').boundingBox();
      await p.mouse.move(box.x+10,box.y+10);
      await p.mouse.down();
      await p.mouse.move(16,16);
    }
    await p.waitForFunction(()=>road.CH.mark?.ph===2);
    if(process.env.WIDE)await p.keyboard.up('Space');else await p.mouse.up();
    await p.waitForTimeout(490);
    await snap('cut');
    await p.waitForFunction(()=>road.CH.mark?.ph===3);
    await p.waitForTimeout(1430);
    await snap('thread');
    const tracing=await p.evaluate(()=>measurePost());
    assert.ok(tracing.span<.125&&!tracing.knife&&tracing.count===7,JSON.stringify(tracing));
    await p.waitForSelector('#forestScene[open]');
    await p.waitForTimeout(600);
    await snap('choice');
    await p.waitForFunction(()=>{const m=measurePost();return m.loop&&m.joining<.09});
    await snap('knot');
    await p.waitForFunction(()=>document.querySelector('#forestScene')?.voiceLine?.time>.25);
    assert.equal(voices.filter(v=>v==='post-thread.mp3').length,1);
    for(const key of ['post-straight','meadow-1379','post-gap'])assert(voices.includes(key+'.mp3'),key);
    await p.waitForFunction(()=>document.querySelector('#forestScene')?.voiceLine?.time>4.4);
    await snap('compare');
    assert.ok((await p.evaluate(()=>measurePost())).loop);
    await p.tap(process.env.WIDE?'#forestScene footer button:first-child':'#forestScene footer button:nth-child(2)');
    await p.waitForTimeout(650);
    await snap('answer');
    await p.tap('#forestScene footer button');
    await p.waitForTimeout(600);
    await snap('next');
    const exit=await p.evaluate(()=>measurePost());
    assert.ok(exit.loop&&exit.spacing>.34,JSON.stringify(exit));
    await p.waitForFunction(()=>__r3.nearbyPets.dog);
    assert.equal(await p.evaluate(()=>__game.P.stats.trailBonds.dog.order),'follow');
    const c=await p.evaluate(()=>__game.P.stats.lostForest.child);
    assert.equal(c.cut7,1);
    assert.equal(c.said.mark,process.env.WIDE?'tall':'why');
    assert.equal(c.beat,3);
    assert.deepEqual(err,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
