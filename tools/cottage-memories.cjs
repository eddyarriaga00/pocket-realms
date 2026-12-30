// Return to an old cottage on a disposable winter slot. Only the approach
// positions are staged. Entrances, inspection, journal writes and exit are real.
const { webkit } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const b = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    const p = await b.newPage({
      viewport: { width: 435, height: 640 },
      isMobile: true,
      hasTouch: true,
      serviceWorkers: 'block',
    });
    const errors = [];
    p.on('pageerror', (e) => {
      console.error(e);
      errors.push(e.message);
    });
    p.on('console', (m) => {
      if (/frame failed|shader error|checkpoint failed/i.test(m.text())) errors.push(m.text());
    });
    p.setDefaultTimeout(16000);
    await p.route('https://**', r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
    const bowlTest=process.argv.includes('--bowl');
    const traded=!process.argv.includes('--plain');
    await p.addInitScript(({bowlTest,traded}) => {
      const key = 'pocketrealms.save.v2';
      if (localStorage.getItem(key)) return;
      const lostForest = {
        campaign: true,
        edition: 1,
        age: 12,
        step: 5,
        mode: 'standard',
        seen: { farewell: 'wrist' },
        dawn: { intro: 1, road: 1 },
        household: { slack: true, tug: true, goodBowl: true },
        // Exercise daytime Rest. The default winter hour now offers Sleep.
        sky: { key: 5, season: 'Winter', days: 0, t: .24 },
        winter: { index: 8, step: 1, beat: 0, active: true },
      };
      if(bowlTest){
        lostForest.household.goodBowl=traded;
        lostForest.roomNotes={'keeperHome:supper':true};
      }
      localStorage.setItem(
        key,
        JSON.stringify({
          v: 3,
          wv: 3,
          name: 'Shibu',
          x: 440.5 * 16,
          y: 201.9 * 16,
          hp: 100,
          maxHp: 100,
          food: 92,
          warm: 100,
          inv: { wood: 7, tonic: 2, berry: 3 },
          lvl: 9,
          xp: 26,
          blade: 1,
          floor: 1,
          t: 0.31,
          day: 2,
          stats: { lostForest, trailBonds: {
            dog: { adopted: true, name: 'Rowan', order: 'follow', level: 3, signal: 'tap' },
            cat: { adopted: true, name: 'Moss', order: 'home', level: 3, signal: 'blink' },
          } },
        }),
      );
    },{bowlTest,traded});
    const snap = async (id) => {
      if (!process.env.SHOTS) return;
      await p.waitForTimeout(500);
      await p.screenshot({ path: process.env.SHOTS + '/' + id + '.png' });
    };
    // The Duo can report no insets even while its clock covers the right
    // edge. Check actual hit targets with the door or hearth in reach.
    const checkEdges = async () => {
      const errors = await p.evaluate(() => {
        const bad = [];
        const edge = innerWidth - Math.max(72, Math.min(84, .17 * Math.min(innerWidth,innerHeight)));
        const visible = [];
        for (const el of document.querySelectorAll('#quest,.miniwrap,#bFocus,#bPhone,#bUse.hot,#useMore.on button')) {
          const r = el.getBoundingClientRect();
          if (!r.width || getComputedStyle(el).visibility === 'hidden') continue;
          const label = el.id || el.className;
          if (r.top < 225 && r.right > edge + 1) bad.push(label + ' under clock');
          if (!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))) bad.push(label + ' blocked');
          for (const other of visible) {
            if (r.left < other.right && r.right > other.left && r.top < other.bottom && r.bottom > other.top)
              bad.push(label + ' overlaps');
          }
          visible.push(r);
        }
        return bad;
      });
      assert.deepEqual(errors,[],JSON.stringify(p.viewportSize()));
    };
    const tap = async (text) =>
      p.locator('#bUse,#useMore button').filter({ hasText: text }).first().tap();
    const enter = async () => {
      await p.tap('#start.ready #tapGo');
      await p.waitForSelector('body.playing #boot.out', { state: 'attached' });
      await inside();
    };
    const inside = async () => {
      await p.evaluate(() => Object.assign(__game.P, { x: 440.5 * 16, y: 201.9 * 16, vx: 0, vy: 0 }));
      await tap('Inside');
      await p.waitForFunction(() => __game.ROOM.chapter === 'keeperHome');
      await p.waitForTimeout(950);
    };
    const spot = async (x, z) => {
      await p.evaluate(
        ([x, z]) => {
          const r = __game.ROOM.view();
          Object.assign(__game.P, { x: 16 * (r.x + x), y: 16 * (r.y + z), vx: 0, vy: 0 });
        },
        [x, z],
      );
      await p.waitForTimeout(500);
    };
    await p.goto((process.env.BASE || 'http://127.0.0.1:8203') + '/play.html');
    await enter();
    const next = () => p.tap('#forestScene footer button');
    const saved = () => p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.lostForest);
    if(bowlTest){
      // This slot already looked at supper at seven. The winter animation
      // must survive an interruption without consuming that earlier entry.
      const inspect=async()=>{
        await spot(4,6.27);
        await tap('Supper');
        await p.waitForSelector('#forestScene[open]');
      };
      const angle=()=>p.evaluate(()=>__r3.scene.getObjectByName('One setting • the chipped bowl').rotation.y);
      await inspect();
      await p.waitForFunction(()=>document.querySelector('#forestScene')?.visibleTime>1);
      assert.ok(await angle()>0);
      assert.match(await p.innerText('#forestScene'),/update notebook/i);
      assert.equal((await saved()).bowlTurned,undefined);
      await p.reload();await enter();
      assert.equal(await angle(),0);
      await inspect();
      assert.match(await p.innerText('#forestScene'),traded?/traded bowls/:/second spoon/);
      await next();
      await p.waitForSelector('#forestScene',{state:'detached'});
      await p.waitForFunction(()=>__r3.scene.getObjectByName('One setting • the chipped bowl').rotation.y===2.38);
      const f=await saved();
      assert.equal(f.bowlTurned,true);
      assert.equal(f.winter.index,8);
      assert.deepEqual(Object.keys(f.roomNotes),['keeperHome:supper']);
      await p.setViewportSize(traded?{width:640,height:435}:{width:435,height:640});
      await p.reload();await enter();await inspect();
      await snap('bowl-return-'+traded);
      assert.equal(await angle(),2.38);
      assert.match(await p.innerText('#forestScene'),/facing his chair/);
      await next();
      console.log('Saved bowl, interrupted inspection and early skip passed',traded);
      assert.deepEqual(errors,[]);
      return;
    }
    // A full bar shouldn't consume the one use of the bed. An interrupted
    // second page must remain separate from the outdoor winter quest.
    await spot(1.3,4.12);
    await p.evaluate(()=>{const {P}=__game;P.hp=P.maxHp;P.warm=100});
    await p.evaluate(()=>{__game.P.food=100});
    await p.tap('#bKit');await p.tap('#bEat');
    assert.equal(await p.evaluate(()=>__game.P.inv.berry),3,'Keep food when nothing can improve');
    await p.evaluate(()=>{__game.P.food=54});
    await p.tap('#bKit');await p.tap('#bEat');
    assert.deepEqual(await p.evaluate(()=>{
      const slot=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
      return [__game.P.inv.berry,slot.inv.berry,slot.food];
    }),[2,2,68],'Checkpoint one useful bite before leaving the cottage');
    await tap('Rest');
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.cottageRest?.Rest),undefined);
    await p.evaluate(()=>Object.assign(__game.P,{hp:60,warm:53}));
    await tap('Rest');
    assert.equal((await saved()).cottageRest.Rest,true);
    assert.ok(await p.evaluate(()=>__game.P.hp>=72&&__game.P.warm>=73));
    await p.evaluate(()=>{__game.P.inv.cooked=2});
    // Crouch between the companions, then use both actions at the fire.
    await spot(7,3.5);
    await p.waitForFunction(()=>__game.ROOM.house.pets.time>6.5);
    await snap('hearth');
    await p.tap('#bCrouch');
    await spot(6.78,2.27);
    await p.waitForSelector('#bUse:has-text("Care")');
    await p.waitForSelector('#useMore button:has-text("Warm")');
    await snap('care-and-warm');
    for (const [width,height] of [[382,580],[594,368],[640,435],[435,640]]) {
      await p.setViewportSize({width,height});
      await p.waitForTimeout(230);
      await checkEdges();
      await p.evaluate(()=>document.body.classList.add('lefty'));
      await checkEdges();
      await p.evaluate(()=>document.body.classList.remove('lefty'));
    }
    await p.waitForTimeout(250);
    await p.evaluate(()=>{const {P}=__game;P.hp=P.maxHp;P.warm=100});
    await tap('Warm');
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.cottageRest.Warm),undefined);
    await p.evaluate(()=>{__game.P.warm=68});
    await tap('Warm');
    assert.equal((await saved()).cottageRest.Warm,true);
    assert.ok(await p.evaluate(()=>__game.P.warm>=88));
    const care=async action=>p.tap('.petBook [data-act="'+action+'"]');
    // Both names fill the limit. Typing movement and pause keys in the
    // field must leave Care open and the outdoor quest alone.
    const names={dog:'Pepper Mint Winter',cat:'WillowWillowWillow'};
    const xpBeforeCare=await p.evaluate(()=>__game.P.xp);
    await tap('Care');
    for(const [kind,name] of Object.entries(names)){
      await care(kind);
      const field=p.locator('.petBook input');
      await field.fill('');
      await field.pressSequentially(name);
      await field.press('Enter');
      assert.equal(await p.textContent('.petBook [data-act="'+kind+'"]'),name);
    }
    await care('dog');
    const checkBook=async()=>{
      const issues=await p.evaluate(()=>{
        const d=document.getElementById('ecPause');
        const edge=innerWidth-Math.max(72,Math.min(84,.17*Math.min(innerWidth,innerHeight)));
        const bad=[];
        if(d.scrollWidth>d.clientWidth)bad.push('horizontal scroll');
        for(const el of d.querySelectorAll('button,input')){
          const r=el.getBoundingClientRect();
          if(r.left<0||r.right>edge+1||r.width<44||r.height<44)
            bad.push(el.innerText||el.value);
          if(el.dataset.act==='close'&&r.height>46)bad.push('Done wraps');
        }
        return bad;
      });
      assert.deepEqual(issues,[],JSON.stringify(p.viewportSize()));
    };
    for(const [width,height] of [[320,480],[480,320],[594,368],[382,580],[640,435],[435,640]]){
      await p.setViewportSize({width,height});
      await p.waitForTimeout(250);
      await checkBook();
    }
    await snap('rename');
    await care('feed');
    await p.waitForFunction(()=>__game.P.inv.cooked===1);
    await p.waitForFunction(()=>__game.ROOM.house.pets.dog.response<1.3);
    await snap('fed');
    const weapon=()=>p.evaluate(()=>[__game.P.wep,__r3.chars.get(__game.P).ch.wep]);
    assert.deepEqual(await weapon(),['blade','fist'],'Keep the sword away from the hound');
    await p.tap('#bCrouch');
    await spot(11.98,4.29);
    await tap('Elias’s bed');await next();
    const bookmark=await saved();
    assert.equal(bookmark.cottagePage,'moon');
    assert.equal(bookmark.roomNotes?.['keeperHome:quilt'],undefined);
    assert.equal(bookmark.line,undefined);
    await p.reload();
    await p.setViewportSize({width:640,height:435});
    await p.tap('#start.ready #tapGo');
    await p.waitForSelector('body.playing #boot.out', { state: 'attached' });
    await p.tap('#quest');
    await p.waitForSelector('#journal.open');
    assert.match(await p.innerText('#jBody'),/Choose Resume by Elias’s bed/);
    await p.tap('#jClose');
    await inside();
    assert.equal(await p.evaluate(()=>__game.P.inv.berry),2);
    await p.waitForSelector('#quest:has-text("From his pillow")');
    await p.tap('#bPhone');
    await p.tap('#ecPause [data-p=guide]');
    assert.match(await p.innerText('.trailHelp'),/Resume by Elias’s bed/);
    assert.match(await p.innerText('.trailHelp'),/second page is marked/);
    await snap('guide-bookmark');
    await p.tap('.trailHelp [data-p=resume]');
    assert.equal((await saved()).cottagePage,'moon');
    await spot(7,3.5);
    await p.waitForFunction(()=>__game.ROOM.house.pets.time>6.5);
    if(!await p.evaluate(()=>!!__game.P.stance))await p.tap('#bCrouch');
    await tap('Care');await care('dog');
    assert.equal(await p.isDisabled('.petBook [data-act="feed"]'),true);
    for(const [kind,name] of Object.entries(names))
      assert.equal(await p.textContent('.petBook [data-act="'+kind+'"]'),name);
    assert.equal(await p.evaluate(()=>__game.P.xp),xpBeforeCare);
    await checkBook();
    await snap('fed-after-reload');
    await care('close');
    assert.deepEqual(await p.evaluate(()=>{
      const {inv,stats:{trailBonds:b}}=__game.P;
      return [inv.cooked,b.dog.affection,b.dog.order,b.cat.order];
    }),[1,1,'follow','home']);
    await p.tap('#bCrouch');
    await spot(1.3,4.12);
    assert.equal(await p.evaluate(()=>__game.ROOM.action()?.k),undefined);
    await spot(11.98,4.29);await snap('resume-bed');
    await checkEdges();
    await tap('Resume');
    await p.waitForSelector('#forestScene:has-text("watching me")');
    // The cut across the room should wait for the reader on a suspended phone.
    const pausedAt=await p.evaluate(()=>{
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
      return __game.G3.storyCam.elapsed;
    });
    await p.waitForTimeout(450);
    const held=await p.evaluate(()=>{
      const elapsed=__game.G3.storyCam.elapsed;
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
      return elapsed;
    });
    assert.equal(held,pausedAt);
    await p.waitForFunction(t=>__game.G3.storyCam.elapsed>t+.1,held);
    await snap('resumed-pillow');
    assert.ok(await p.evaluate(()=>!__r3.petTags.dog&&!__r3.petTags.cat&&!__r3.nearbyPets.dog&&!__r3.nearbyPets.cat));
    await next();
    const kept=await saved();
    assert.equal(kept.cottagePage,undefined);
    assert.equal(kept.pillowRead,true);
    assert.equal(kept.roomNotes['keeperHome:quilt'],true);
    assert.deepEqual(kept.winter,bookmark.winter);
    await p.setViewportSize({width:435,height:640});
    console.log('Rest, interruption, return, notebook and winter task passed');
    const bowlAngle=()=>p.evaluate(()=>__r3.scene.getObjectByName('One setting • the chipped bowl').rotation.y);
    for (const mode of ['tall', 'wide']) {
      if (mode === 'wide') {
        await p.setViewportSize({ width: 640, height: 435 });
        await p.reload();
        await enter();
      }
      await spot(6.6, 6.6);
      await snap(mode + '-room');
      await p.waitForSelector('body.quietCottage');
      assert.equal(await p.locator('#bAtk,#hbW,#btns .art').filter({ visible: true }).count(), 0);
      assert.ok(await p.locator('#bCrouch').isVisible());
      assert.match(await p.innerText('#quest'), mode === 'wide' ? /Five memories/i : /west shelf/i);
      const origin = await p.evaluate(() => [
        __game.P.xp,
        __game.P.stats.lostForest.step,
        __game.P.stats.lostForest.winter.index,
      ]);

      for (const [id, x, z, label] of [
        ['shelf', 2.18, 7.54, /Shelf|Field guide/i],
        ['study', 10.42, 8.87, /Field notes|North window/i],
        ['quilt', 11.98, 4.29, /Elias’s bed/],
        ['supper', 4, 6.27, /Supper|bowl/i],
        ['brew', 10.21, 5.96, /Apothecary|root/i],
      ]) {
        await spot(x, z);
        if(id==='supper')assert.equal(await bowlAngle(),mode==='wide'?2.38:0);
        console.log(mode, id, await p.locator('#bUse,#useMore').allTextContents());
        await tap(label);
        await p.waitForSelector('#forestScene[open]');
        await p.waitForTimeout(1380);
        assert.equal(await p.evaluate(() => __r3.chars.get(__game.P).ch.wep), 'fist');
        await snap(mode + '-' + id);
        const dialog = p.locator('#forestScene');
        assert.ok(await dialog.locator('header span').evaluate(el=>
          el.getBoundingClientRect().right<=innerWidth-72),'memory page count clear of Duo clock');
        assert.ok(
          await dialog.evaluate(
            (d) => d.classList.contains('keepsake') && !d.querySelector('img').getClientRects().length,
          ),
        );
        assert.equal(await dialog.evaluate((d) => d.memory), 'keeperHome:' + id);
        if (id === 'shelf')
          await p.waitForFunction(
            () => __r3.scene.getObjectByName('Field guide • first snare')?.visible,
          );
        if (id === 'study') {
          await p.waitForFunction(
            () => __r3.scene.getObjectByName('Birch signal • tracing thread')?.visible,
          );
          assert.match(await dialog.innerText(), /answer should have been/);
        }
        if (id === 'quilt') {
          const first = await p.evaluate(() => __r3.camera.position.toArray());
          assert.match(await dialog.innerText(), /patched that boot/);
          await next();
          await p.waitForTimeout(1450);
          await snap(mode + '-moon');
          const second = await p.evaluate(() => __r3.camera.position.toArray());
          assert.ok(first[0] - second[0] > 4);
          assert.match(await dialog.innerText(), /watching me/);
        }
        if (id === 'brew')
          await p.waitForFunction(() => __r3.scene.getObjectByName('CitrusRibbon')?.visible);
        if (id === 'supper')
          await p.waitForFunction(
            () => __r3.scene.getObjectByName('One setting • the chipped bowl')?.rotation.y > 1.7,
          );
        if (id === 'supper'){
          assert.match(await dialog.innerText(), /traded bowls/);
          if(mode==='wide')assert.equal(await bowlAngle(),2.38,'reading again must not replay the turn');
        }
        assert.match(
          await dialog.locator('footer button').innerText(),
          mode === 'wide'||id==='quilt' ? /close notebook/i : /keep in notebook/i,
        );
        assert.ok(
          await dialog.evaluate((d) => {
            const rect = d.querySelector('button').getBoundingClientRect();
            return rect.bottom <= innerHeight + 1 && rect.right <= innerWidth + 1 && rect.height >= 43;
          }),
        );
        if (id === 'shelf' && mode === 'tall') {
          assert.equal(
            await p.evaluate(() => !!__game.P.stats.lostForest.roomNotes?.['keeperHome:shelf']),
            false,
          );
          await p.reload();
          await enter();
          await spot(x, z);
          await tap(label);
          await p.waitForSelector('#forestScene[open]');
        }
        await next();
        await p.waitForSelector('#forestScene', { state: 'detached' });
        if(id==='supper'){
          assert.equal((await saved()).bowlTurned,true);
          assert.equal(await bowlAngle(),2.38);
        }
        assert.ok(await p.evaluate((id) => __game.P.stats.lostForest.roomNotes['keeperHome:' + id], id));
      }
      await spot(7, 9.23);
      await tap('Leave');
      await p.waitForFunction(() => !__game.ROOM.inside);
      await p.waitForFunction(() => !document.body.classList.contains('quietCottage'));
      assert.deepEqual(
        await p.evaluate(() => [
          __game.P.xp,
          __game.P.stats.lostForest.step,
          __game.P.stats.lostForest.winter.index,
        ]),
        origin,
      );
      assert.equal(await p.evaluate(() => Object.keys(__game.P.stats.lostForest.roomNotes).length), 5);
      await p.waitForFunction(()=>__r3.chars.get(__game.P)?.ch.wep==='blade');
      assert.deepEqual(await weapon(),['blade','blade']);
      console.log(mode, 'five memories, controls, exit and winter checkpoint passed');
    }
    // Re-stage the earlier chapter in memory. Reading must not consume
    // Elias's cooking errand or show the later view from his empty bed.
    await p.evaluate(() => {
      const { P } = __game;
      Object.assign(P.stats.lostForest, {
        step: 0,
        dawn: null,
        winter: null,
        seen: {},
        roomNotes: {},
        household: { peel: 1 },
      });
      Object.assign(P, { x: 440.5 * 16, y: 201.9 * 16, vx: 0, vy: 0 });
    });
    await tap('Inside');
    await p.waitForFunction(() => __game.ROOM.chapter === 'keeperHome');
    await spot(11.98, 4.29);
    await tap('Elias’s bed');
    await next();
    await p.waitForTimeout(1500);
    await snap('wide-dawn');
    assert.match(await p.innerText('#forestScene p'), /sun is coming up/);
    await next();
    await spot(10.21, 5.96);
    await tap('Apothecary');
    await next();
    await tap('Take peel');
    assert.equal(await p.evaluate(() => __game.P.stats.lostForest.household.peel), 2);
    assert.equal(await p.evaluate(() => __game.ROOM.quietHome), false);
    console.log('Earlier visit, opposite bed, and orange peel passed');
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
