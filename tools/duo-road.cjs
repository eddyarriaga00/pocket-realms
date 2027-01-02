const { webkit } = require('playwright');
(async () => {
  const b = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    const p = await b.newPage({
      viewport: { width: 720, height: 410 },
      isMobile: true,
      hasTouch: true,
      serviceWorkers: 'block',
    });
    const err = [];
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
            'window.road={setMark,updateClock,startRaid,raidAt,gates:()=>({floor:FLOOR,indoor:G3.indoor,run:!!run,boss:!!boss,raid:!!raid,trial:!!trial,duel:!!duel,traveling:!!traveling,race:RACE.on,stars:WANTED.stars,work:!!WORK.status(),skip:!!useSkip}),keepToForest,MENU,clock,bots,regions,openSocial,roadGreeting,coastHint,coast:()=>world.coast,npcs,openTalk,closeTalk,collectPins,J_PAGES,nq,markStoryRoad,markOf,roadOrders,pack,roadStops,roadStopNear,use,useAction,sites:()=>world.sites,openJournal,closeJournal};window.__game = {',
          )
          .replace(
            'child={beat:0}',
            'child={beat:CHILD.findIndex(b=>b.mid==="mark"),i:0,v:6,intro:1}',
          ),
      });
    });
    await p.goto((process.argv[2] || 'http://localhost:8175') + '/play.html', {
      waitUntil: 'domcontentloaded',
    });
    await p.tap('#start.ready #tapGo');
    await p.tap('#enter');
    await p.waitForFunction(
      () => window.__game?.childDbg()?.kind === 'walk' && window.__r3?.camera,
    );
    await p.waitForTimeout(4800);
    const assert = require('node:assert/strict');
    p.setDefaultTimeout(16000);
    await p.evaluate(() =>
      Object.assign(__game.P, { x: 482 * 16, y: 203 * 16, iT: 120 }),
    );
    await p.keyboard.down('w');
    await p.waitForFunction(() => __game.P.stats.lostForest.away);
    await p.keyboard.up('w');
    await p.waitForFunction(() =>
      document.body.classList.contains('eclipseRoam'),
    );
    if(process.argv.includes('--night-return')){
      // Resume after dusk, while the ambient boss is still approaching.
      const custom=process.argv.includes('--custom');
      const pin=await p.evaluate(custom=>{
        const g=road,P=__game.P,f=P.stats.lostForest;
        P.x=f.storyPlace.x;P.y=f.storyPlace.y;
        Object.assign(g.clock,{day:3,t:.94,night:false,raidRoll:true});
        g.updateClock(.01);
        if(!g.clock.hollowAt)throw Error('Missing Hollow warning');
        const pin=custom?{x:32,y:40}:{x:32,y:40,label:'Beyond the ward',bell:true};
        g.setMark(pin);
        return pin;
      },custom);
      await p.waitForFunction(()=>road.useAction().resumeChapter);
      const result=await p.evaluate(()=>{
        road.use();
        return [__game.P.stats.lostForest.away,road.clock.hollowAt,road.markOf()];
      });
      assert.deepEqual(result,[false,0,custom?pin:null]);
      assert.deepEqual(err,[]);
      console.log('night return passed',custom?'custom marker preserved':'alarm cleared');
      return;
    }
    if(process.argv.includes('--ward-return')){
      const cases=await p.evaluate(()=>{
        const P=__game.P;
        __r3.render=()=>{};
        return [
          [19,{cart:'wait',watch:'lamp'},416.5,214.4,418,214.4],
          [21,{soundPost:true,wellTest:'shade',echo:true},416.5,193,416.5,192.49],
          [21,{soundPost:true},415.4,205.5,415.6,205.8]
        ].map(([step,seen,x,z,u,v])=>{
          const f=P.stats.lostForest={campaign:true,edition:1,age:18,step,dawn:{},publicExam:true,
            hall:step===21?{oath:'glass'}:undefined,seen,away:true,storyPlace:{x:x*16,y:z*16}};
          Object.assign(P,{x:u*16,y:v*16,moving:true,vx:1,vy:0,swim:false,jz:0,pk:null});
          const blocked=__game.blk(u,v);
          if(!road.useAction().resumeChapter)throw Error('Missing return prompt at '+u+','+v);
          road.use();
          road.keepToForest();
          return {blocked,step,away:f.away,at:[P.x/16,P.y/16],quest:document.querySelector('#quest').innerText};
        });
      });
      console.log(cases);
      for(const c of cases){
        assert.equal(c.blocked,false);
        assert.equal(c.away,false);
      }
      assert.ok(cases[0].at[0]<=417.55);
      assert.ok(cases[1].at[1]>=192.5);
      assert.match(cases[0].quest,/Choose Free/);
      assert.match(cases[1].quest,/report/i);
      assert.match(cases[2].quest,/Choose Compare/);
      assert.deepEqual(cases[2].at,[415.6,205.8]);
      assert.deepEqual(err,[]);
      return;
    }
    // Inspect held objectives without ever writing the synthetic cases to a slot.
    const held=await p.evaluate(()=>{
      const stats=__game.P.stats,original=stats.lostForest;
      try{
        return [
          {step:0,dawn:{road:1}},
          {step:1,dawn:{}},
          {step:2,dawn:{},household:{escape:'outside',tug:1}},
          {step:5,seen:{winter:true},cuts:3,winter:{active:true,index:2,step:2}},
          {step:21,age:18,hall:{oath:'glass'},seen:{soundPost:1}},
        ].map(fields=>{
          stats.lostForest={edition:1,campaign:true,away:true,age:12,seen:{},...fields};
          const card=document.createElement('div');
          card.innerHTML=road.J_PAGES.story();
          return card.querySelector('.jnow h3').textContent;
        });
      }finally{stats.lostForest=original}
    });
    assert.deepEqual(held,['Under the cedars','Find the twelfth notch','Tug once more','A bell for the living · 3/3','The seventh shadow']);
    await p.evaluate(()=>road.openJournal('story'));
    assert.ok(await p.locator('#jBody [data-story-road]').isVisible());
    assert.match(await p.innerText('#jBody .jnow .jq'),/seventh mark/);
    await p.waitForTimeout(450);
    await p.screenshot({path:'/tmp/held-journal.png'});
    await p.evaluate(()=>road.closeJournal());
    await p.evaluate(() => road.openJournal('tasks'));
    for (const [width, height] of [
      [450, 640],
      [640, 450],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(300);
      await p.screenshot({ path: '/tmp/road-' + width + '.png' });
      assert.equal(
        await p.evaluate(
          () => document.querySelectorAll('#jBody [data-meet]:not(.rivalBook *)').length,
        ),
        6,
      );
      assert.deepEqual(
        await p.locator('#jBody .rivalBook [data-meet]').evaluateAll(nodes => nodes.map(n => n.dataset.meet)),
        ['ilsa', 'bram', 'pell'],
      );
    }
    await p.evaluate(() => road.closeJournal());
    // An order can leave its own pin. Confirm replacing it when we
    // mark the way back to the story, as the player would.
    p.on('dialog', async d => {
      if (d.type()==='confirm' && d.message().startsWith('Replace your map mark with ')) await d.accept();
      else await d.dismiss();
    });
    const result = await p.evaluate(async () => {
      const g = window.road,
        P = __game.P,
        start = P.stats.lostForest.child?.beat;
      // Each voiced exchange runs in real time. Avoid the third-night
      // Hollow, which would prevent the separate raid exercise below.
      Object.assign(g.clock,{day:1,t:.12,raidRoll:true});
      // A greeting can lead straight into the order. Let both recordings
      // finish before choosing, collecting a reward or walking away.
      const ready = async () => {
        const start=performance.now();
        while(document.querySelector('#talkBtns').inert) {
          if(performance.now()-start>45000)throw Error('Talk stalled '+document.querySelector('#talkText').textContent);
          await new Promise(requestAnimationFrame);
        }
      };
      const click = async (a) => {
        await ready();
        const btn = document.querySelector('[data-talk="' + a + '"]');
        if (!btn) throw Error(a + document.querySelector('#talk').innerText);
        btn.click();
      };
      if (
        g
          .collectPins()
          .some((pin) => /Motors|Replay|Garage|ATM|Metro/.test(pin[3]))
      )
        throw Error('city pin');
      if (!g.sites().length) throw Error('missing stops');
      for (const o of g.sites()) {
        P.x = o.door.x;
        P.y = o.door.y;
        const a = g.useAction();
        if (a.roadStop !== o) throw Error('door: ' + o.id + ' ' + a.k);
        const [, item, n] = g.roadStops[o.id],
          before = P.inv[item] || 0;
        g.use(a);
        g.use(a);
        if (P.inv[item] !== before + n || g.roadStopNear())
          throw Error('duplicate or missing gift');
      }
      for (const q of g.roadOrders) {
        const n = g.npcs.find((n) => n.id === q.from);
        P.x = n.x + 4;
        P.y = n.y;
        g.openTalk(n);
        await click('memory');
        await click('echoBack');
        await click('accept');
        await ready();
        g.closeTalk();
        if (q.kit) g.pack(q.kit, q.n);
        else P.inv[q.key] = q.n;
        g.openTalk(n);
        await click('done');
        if (document.querySelector('#talkText').textContent !== q.done)
          throw Error('missing ending');
        if(q.from==='ilsa'){
          const before=P.inv.coin;
          await click('give');
          if(P.inv.coin!==before-5||!P.stats.houseWord?.ilsa?.gift)throw Error('gift from pay');
        }
        await ready();
        g.closeTalk();
        if (!g.nq().done[q.id]) throw Error(q.id);
      }
      if (
        g.regions().some((q) => /Downtown|Neon Row|Station Square/.test(q.name))
      )
        throw Error('old district');
      const porter = g.roadGreeting(
        'Kiln porter',
        P.stats,
        g.clock,
        'fallback',
        0,
      );
      if (!porter.includes('splints')) throw Error('missing follow-up');
      const cape = g.coast()[7];
      P.stats.coastStops = { 1: 128 };
      if (
        !g.coastHint(cape.name).includes('Recorded') ||
        !g.J_PAGES.story().includes('bottom one is Elias')
      )
        throw Error('missing shore note');
      Object.assign(g.clock,{day:g.clock.day+1,t:.25,raidRoll:true});
      let gifts = 0;
      for (const o of g.sites()) {
        P.x = o.door.x;
        P.y = o.door.y;
        const [, key, n] = g.roadStops[o.id],
          before = P.inv[key] || 0;
        g.use(g.useAction());
        const bonus = P.inv[key] - before - n;
        if (bonus !== ([0, 2, 4, 5, 6, 7].includes(o.id) ? 1 : 0))
          throw Error('wrong favor ' + o.id);
        gifts += bonus;
      }
      if (gifts !== 6 || !g.J_PAGES.tasks().includes('Collected today'))
        throw Error('missing favors');
      const settings = g.MENU.system();
      if (!settings.includes('Trail greetings') || settings.includes('City conversations'))
        throw Error('outdated settings');
      if (!g.MENU.status().includes('Promises kept')) throw Error('missing record');
      g.openJournal('story');
      document.querySelector('#jBody [data-story-road]').click();
      return [
        g.J_PAGES.story().includes('6 / 6'),
        g.J_PAGES.tasks().includes('undefined'),
        g.markOf()?.field,
        start === P.stats.lostForest.child?.beat,
      ];
    });
    assert.deepEqual(result, [true, false, 'storyRoad', true]);
    // Finish the traveler's asynchronous conversation before approaching Ilsa.
    await p.evaluate(()=>{
      const g=road,P=__game.P;
      const friend = g.bots[1];
      P.x = friend.x;
      P.y = friend.y;
      g.openSocial(friend);
      if (document.querySelector('#pmenu.open') || !friend.roadTurn)
        throw Error('party panel');
    });
    await p.tap('#fireside header button');
    await p.waitForSelector('#fireside',{state:'detached'});
    await p.evaluate(()=>{
      const g=road,P=__game.P,n=g.npcs.find(a=>a.id==='ilsa');
      Object.assign(P,{x:n.x+4,y:n.y,iT:100});
      Object.assign(P.inv,{wood:8,iron:2,coin:100});
      g.openTalk(n);
    });
    const press=async action=>{
      await p.waitForFunction(()=>!document.querySelector('#talkBtns').inert,null,{timeout:45000});
      await p.tap('[data-talk="'+action+'"]');
    };
    await press('charter');
    const checkCourt=async()=> {
      assert.ok(await p.locator('#talk').evaluate(el=>el.scrollWidth<=el.clientWidth+1 &&
        el.querySelectorAll('.courtNote dt').length>=2 &&
        [...el.querySelectorAll('#talkBtns button')].every(b=>b.offsetHeight>=44)));
    };
    await press('bid-work');
    await checkCourt();
    await p.screenshot({path:'/tmp/guild-offer.png'});
    await press('fund-work');
    assert.deepEqual(await p.evaluate(()=>[__game.P.inv.wood,__game.P.inv.iron,__game.P.stats.charters.lantern.guild]),[4,1,'work']);
    await press('oath');
    await p.setViewportSize({width:450,height:640});
    await p.waitForTimeout(350);
    await checkCourt();
    await p.screenshot({path:'/tmp/house-oath.png'});
    await press('seal');
    assert.equal(await p.evaluate(()=>__game.P.stats.patron),'lantern');
    await press('bye');
    await p.evaluate(()=>{
      const n=road.npcs.find(a=>a.id==='ilsa'),bram=road.npcs.find(a=>a.id==='bram');
      Object.assign(bram,{x:n.x+5,y:n.y});
      road.openTalk(n);
    });
    await press('house');await press('warn');await press('take');
    assert.ok(await p.evaluate(()=>__game.P.stats.testimony.ilsa.take.seen.includes('bram')));
    await press('echoBack');
    assert.match(await p.innerText('[data-talk=charter]'),/wanted/i);
    await press('house');await press('repay');await press('echoBack');
    assert.doesNotMatch(await p.innerText('[data-talk=charter]'),/wanted/i);
    await press('bye');
    await p.evaluate(()=>{
      const g=road,P=__game.P,o=g.sites().find(o=>o.id===5);
      g.clock.day++;P.x=o.door.x;P.y=o.door.y;
      const before=P.inv.gel||0;
      g.use(g.useAction());
      if(P.inv.gel-before!==5)throw Error('missing project / house goods');
      if(!g.J_PAGES.tasks().includes('Lantern March'))throw Error('missing district');
    });
    await p.evaluate(() => {
      const P = __game.P,
        f = P.stats.lostForest;
      P.x = f.storyPlace.x;
      P.y = f.storyPlace.y;
      road.startRaid();
      if(!road.gates().raid)throw Error('remote raid not started '+JSON.stringify([road.gates(),road.clock.day,road.clock.t,road.clock.hollowAt]));
      const spot=f.storyPlace;
      try{
        f.storyPlace=road.raidAt();P.x=f.storyPlace.x;P.y=f.storyPlace.y;
        if(road.useAction().resumeChapter)throw Error('local raid bypassed');
      }finally{
        f.storyPlace=spot;P.x=spot.x;P.y=spot.y;
      }
    });
    // Let the terrain and grounded state settle after moving from the shore.
    await p.waitForFunction(()=>road.useAction().resumeChapter,null,{timeout:6000}).catch(async err=>{
      console.log(await p.evaluate(()=>{const {x,y,pk,jz,swim,dead}=__game.P;return {x,y,pk,jz,swim,dead,action:road.useAction().k,away:__game.P.stats.lostForest.away,...road.gates()}}));
      throw err;
    });
    await p.evaluate(()=>{
      const f=__game.P.stats.lostForest;
      const rewards=__game.P.stats.raids;
      road.use();
      if(road.gates().raid||__game.P.stats.raids!==rewards)throw Error('raid not abandoned cleanly');
      if (f.away || road.markOf()) throw Error('return failed');
    });
    assert.deepEqual(err, []);
    console.log('road passed');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
