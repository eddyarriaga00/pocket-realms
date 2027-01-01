const watchInsert=require('./insert-helper.cjs');
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
// Elias's posed hips and boots against Kumo's pad and stirrups, in the
// horse body's own frame so slope and gait cannot hide a gap.
const assertSeated = async (page, when) => {
  await page.waitForFunction(()=>window.__r3?.scene.getObjectByName('Kumo')?.visible&&
    [...__r3.chars.values()].some(c=>c.ch.look?.relation==='Elias'&&c.ch.root.visible));
  const seat=await page.evaluate(()=>{
    const horse=__r3.scene.getObjectByName('Kumo'),spine=horse.children[0];
    const elias=[...__r3.chars.values()].map(c=>c.ch).find(c=>c.look?.relation==='Elias'&&c.root.visible);
    __r3.scene.updateMatrixWorld(true);
    const point=horse.position.clone(),bones={};
    elias.root.traverse(o=>{if(o.isBone)bones[o.name]=o});
    const local=o=>spine.worldToLocal(o.getWorldPosition(point)).clone();
    const feet=['L','R'].map(side=>{
      let sole=Infinity;
      elias.root.traverse(mesh=>{
        if(!mesh.isSkinnedMesh||!mesh.visible)return;
        const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
        for(let i=0;i<position.count;i++){
          let heavy=0;
          for(let k=1;k<4;k++)if(skinWeight.getComponent(i,k)>skinWeight.getComponent(i,heavy))heavy=k;
          const bone=mesh.skeleton.bones[skinIndex.getComponent(i,heavy)].name;
          if(bone!=='DEF-foot'+side&&bone!=='DEF-toe'+side)continue;
          mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
          sole=Math.min(sole,spine.worldToLocal(point).y);
        }
      });
      const ankle=local(bones['DEF-foot'+side]);
      return {x:Math.abs(ankle.x),z:ankle.z,sole};
    });
    return {hip:(local(bones['DEF-thighL']).y-2.19)*horse.scale.y,feet};
  });
  assert.ok(seat.hip>.01&&seat.hip<.12,when+': Elias must sit on Kumo '+JSON.stringify(seat));
  // Kumo's treads sit at x .485, y 1.32, z .08. The ankle rides behind the
  // ball of the foot and shifts fore and aft as the horse pitches.
  for(const foot of seat.feet)assert.ok(Math.abs(foot.x-.485)<.09&&foot.z>-.16&&foot.z<.22&&
    Math.abs(foot.sole-1.32)<.06,when+': boots must meet the stirrups '+JSON.stringify(seat));
};
(async () => {
  const browser = process.env.WEBKIT ? await webkit.launch({executablePath:process.env.WEBKIT.startsWith('/')?process.env.WEBKIT:undefined}) : await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:process.argv.includes('--evening')?{width:435,height:640}:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    page.setDefaultTimeout(90000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('https://**', r=>r.abort());
    await page.route('**/js/game.js*', async route=>{
      const response = await route.fetch();
      await route.fulfill({response,body:await response.text() + `
        window.testRide = {
          floors() {
            const f = P.stats.lostForest;
            f.done = true;
            f.child = null;
            const hp = P.hp;
            const home = JSON.stringify(floorData());
            const hazards = () => [strikes, spikes, tells, arrows, echoes, sealCircles, stuck];
            for (const floor of [2, 1]) {
              for (const list of hazards()) list.push({x:P.x,y:P.y});
              Object.assign(P, {jT:.3, jz:.4, vx:30, dashT:.2});
              enterFloor(floor);
              if (hazards().some(list => list.length) || P.jT || P.jz || P.vx || P.dashT)
                throw Error('Stale floor state');
              if (JSON.parse(localStorage.getItem(SAVE_KEY)).floor !== floor)
                throw Error('Checkpoint on wrong floor');
            }
            if (P.hp !== hp || JSON.stringify(floorData()) !== home) throw Error('Floor restore');
          },
          combat() {
            const wolf = mkEnemy('wolf',P.x+30,P.y);
            wolf.state = 'crouch';
            damage(wolf,1,0,{noEl:true});
            if (wolf.state !== 'recover') throw Error('Lunge was not interrupted');
            const shade = mkEnemy('shade',P.x+40,P.y);
            shade.hunter = true;
            damage(shade,100,0);
            if (shade.hp !== shade.max) throw Error('Hunter took damage');
            const kills = P.stats.kills;
            damage(wolf,100,0,{noEl:true});
            if (!wolf.dead || P.stats.kills !== kills+1) throw Error('Wolf defeat');
            P.rally = 5;
            const before = [wolf.hp,chain.n,P.stats.kills,P.hp,P.rally];
            damage(wolf,10,0,{noEl:true});
            return [before,[wolf.hp,chain.n,P.stats.kills,P.hp,P.rally]];
          },
          evening(lesson="map"){
            chapterCardEnd();
            const c=P.stats.lostForest.child;
            c.beat=CHILD.findIndex(b=>b.game===lesson);
            c.said={tin:'tin'};
            childEnter();
            if(!childReady()||!CH.elSit||!CH.stepView)throw Error('Cottage arrival');
          },
          sitDown(){
            childUse();
            const before=[P.x,P.y];
            move(P,0,-12);
            if(P.x!==before[0]||P.y!==before[1])throw Error('Moved through step');
            window.shot();
            const plank=__r3.scene.getObjectByName('Cottage lesson step');
            const ch=__r3.chars.get(P).ch,hip=ch.bones['DEF-thighL'];
            hip.updateWorldMatrix(true,false);
            const seat=hip.matrixWorld.elements[13]-plank.position.y-.33;
            if(!plank.visible||seat<.035||seat>.13)throw Error('Seat clearance '+seat);
          },
          firstLight() {
            const c=P.stats.lostForest.child;
            c.beat=CHILD.findIndex(b=>b.graves);
            P.riding=false;
            childEnter();
          },
          banks(){
            const f=P.stats.lostForest;
            const rideAcross=x=>{
              forestPlace(x*T,221*T);
              move(P,0,7*T);
              return P.y/T;
            };
            const bank=rideAcross(444.5), bridge=rideAcross(440.5);
            f.rescue='bridge';
            const broken=rideAcross(440.5);
            delete f.rescue;
            forestPlace(445*T,224*T);
            keepToForest();
            const recovered=horseGround(P.x/T,P.y/T);
            P.riding=false;
            forestPlace(445*T,224*T);
            ride(true);
            const mount=P.riding;
            P.riding=true;
            const stops=childBeat().pts.map(([x,z])=>horseGround(x,z));
            f.child.done=true;
            Object.assign(f,{edition:1,step:5,age:12,line:null,cuts:3,dawn:{},seen:{mareWater:true,mareCare:true,eastTrack:true}});
            forestPlace(472.2*T,217.2*T);
            // Recreate the cryo trail under a mounted player at the wreck.
            const el=PARTY.el;
            PARTY.el=()=> 'cryo';
            P.angle=0;
            ice.clear();
            for(let i=0;i<80;i++){iceTick(.02);move(P,.1*T,0)}
            const iceMade=ice.size;
            const coast=P.x/T;
            P.riding=false;
            forestPlace(480.2*T,217.2*T);
            iceTick(.02);
            const foot=ice.has(tkey(P.x,P.y))&&!wetAt(P.x,P.y);
            const saddle=horseGround(P.x/T,P.y/T);
            P.riding=true;
            keepToForest();
            const saved=[P.x/T,P.y/T];
            const dry=horseGround(P.x/T,P.y/T);
            ride(false);
            mountTick(1);
            const survey=forestActionReady()&&passage(f)?.verb==='Survey';
            PARTY.el=el;
            return {bank,bridge,broken,recovered,mount,stops,coast,iceMade,foot,saddle,saved,dry,survey};
          },
          ignoreBaby(){
            chapterCardEnd();
            const f=P.stats.lostForest;
            f.child.beat=CHILD.findIndex(b=>b.hunter);
            childEnter();
            for(let i=0;i<1200&&!P.dead;i++)childTick(.02);
            return [P.dead,f.memorial?.cause,JSON.parse(localStorage.getItem(SAVE_KEY))?.memorial?.cause];
          },
          async escape(){
            chapterCardEnd();
            const c=P.stats.lostForest.child;
            c.beat=CHILD.findIndex(b=>b.hunter);
            childEnter();
            CH.grace=0;
            const lights=[];
            for(const z of [281,279,266,236]){
              forestPlace(441*T,z*T);
              childTick(.016);
              window.shot();
              lights.push(__r3.scene.children.filter(o=>o.isHemisphereLight||o.isDirectionalLight)
                .map(o=>[o.intensity,o.color.getHex()]));
            }
            if(CH.cpI!==2)throw Error('Checkpoint missing');
            CH.hunter.x=P.x;CH.hunter.y=P.y+T;
            childTick(.016);
            for(let i=0;i<50;i++)childTick(.02);
            if(!CH.didBite||CH.hunter.seize<.99)throw Error('Missing Hunter lunge');
            window.shot();
            const rig=__r3.beasts.get(CH.hunter);
            if(!rig?.outer.visible)throw Error('Missing Hunter model');
            await (await import("./r3d/horrors.js")).prepareHunter();
            if(!rig.outer.getObjectByName("Mask")||!rig.outer.getObjectByName("Lower"))throw Error("Missing Blender Hunter");
            if(rig.cr.mats.some(m=>!m.userData.keepOpaque||m.__cf))throw Error('Hunter marked for camera fade');
            for(let i=0;i<25;i++)rig.cr.tick(CH.hunter,1/60,i/60,0);
            window.shot();
            for(let i=0;i<100&&!paused;i++)childTick(.02);
            if(!document.querySelector('#lostAtNight[open]'))throw Error(JSON.stringify([paused,CH.caught,CH.glance,CH.grace,CH.cpI,P.dead,document.querySelector('#lostAtNight')?.outerHTML]));
            return lights;
          },
          doorstep(){
            CH.glance=0;
            const [x,z]=childBeat().to;
            forestPlace(x*T,z*T);
            childTick(.02);
          },
          quiet(){
            if(CH.cpI!==2||!CH.hunter||paused||CH.caught||CH.decoy)throw Error('Retry state');
            CH.grace=0;CH.cryT=.01;
            childTick(.02);
            childUse();
            for(let i=0;i<90;i++)childTick(.02);
            if(CH.cry||CH.hush>0||!(CH.replyT>0))throw Error('Hush failed');
            for(let i=0;i<120;i++)childTick(.02);
            if(CH.cry||CH.replyT)throw Error('False cry triggered Hush');
            childUse();
            if(!CH.decoy)throw Error('Missing decoy');
            return P.stats.lostForest.child.chaseDeaths;
          },
          board(){
            chapterCardEnd();
            const c=P.stats.lostForest.child;
            c.beat=CHILD.findIndex(b=>b.ride);c.i=0;
            childEnter();
          },
          lastStop(){
            const c=P.stats.lostForest.child;
            c.i=childBeat().pts.length-1;
            const [x,y]=childBeat().pts[c.i];forestPlace(x*T,y*T);childUse();
          },
          shoreState(){
            const c=P.stats.lostForest.child;
            return [c.i,c.said?.shore,!!CH.shoreListen];
          },
          chapters() {
            const c=P.stats.lostForest.child;
            const enter=(key,i=0)=>{
              c.beat=CHILD.findIndex(key);
              c.i=i;
              childEnter(true);
              if(c.i!==i)throw Error('Lost step '+i);
            };
            enter(b=>b.bugs,1);
            enter(b=>b.key==='mark');
            const [x,y]=childBeat().look.find(l=>l[5]==='listen');
            forestPlace(x*T,y*T);
            childTick(.016);
            if(!childReady() || childVerb()!=='Listen')throw Error('Missing bridge prompt');
            childUse();
            if(!c.heardStream)throw Error('Missed stream');
            enter(b=>b.graves,2);
            enter(b=>b.hunter);
            CH.grace=0;
            for(const [x,y] of childBeat().cps.slice(1)){
              forestPlace(x*T,y*T);
              childTick(.016);
            }
            if(c.chase!==2)throw Error('Missing checkpoint '+c.chase);
          },
          resumed(){
            return [CH.cpI,P.x/T,P.y/T,P.stats.lostForest.child.heardStream];
          },
          calendar(){
            chapterCardEnd();
            const f=P.stats.lostForest;
            f.child.done=true;
            Object.assign(f,{step:14,seasons:true,seen:{},line:null,age:15});
            updateClock(0);
            const hour=clock.t;
            updateClock(60);
            if(dayLength()!==720||!G3.lightWeather||Math.abs(clock.t-hour-1/12)>1e-6)throw Error('Long day');
            const local=clock.t;
            save();
            f.sky=JSON.parse(localStorage.getItem(SAVE_KEY)).stats.lostForest.sky;
            updateClock(0);
            if(clock.t!==local||clock.season!=='Summer')throw Error('Time restore');
            f.seen.brace=true;updateClock(1);
            if(!clock.snow||clock.rain||clock.season!=='Winter')throw Error('Winter lesson');
            f.step=19;updateClock(1);
            const exam=clock.t;
            updateClock(150);
            if(clock.t!==exam)throw Error('Exam');
            f.step=21;updateClock(0);updateClock(240);
            if(!clock.night)throw Error('College night');
            f.done=true;
            clock.t=.999;clock.day=21;updateClock(1);
            if(clock.day!==22||clock.season!=='Winter'||clock.front.scene)throw Error('Free winter dawn');
            f.done=false;clock.day=1;f.step=14;f.seen={};updateClock(60);
            forestPlace(416.5*T,198*T);save();
            return [clock.season,clock.t,clock.front.kind];
          },
          sky(){
            return [clock.season,clock.t,clock.front?.kind,dayLength(),G3.lightWeather];
          },
          cliff(){
            testRide.start();testRide.stop();
            P.riding=false;P.mount=null;
            // Query the same small area used by walking and interaction, not
            // a large search box which also intersects the cottage.
            for(const o of world.objects){
              if(o.gone||!o.solid||!clearingClutter(o))continue;
              let found=false;
              nearObjects(o.x,o.y,30,q=>{if(q===o)found=true});
              if(found)throw Error('Hidden obstacle '+o.type+' '+o.x+','+o.y);
            }
            forestPlace(458*T,207.4*T);
            if(!nearRock()||blocked(P.x,P.y,4))throw Error('Approach '+JSON.stringify([useAction().k,childRideOk(),blocked(P.x,P.y,4),P.stats.lostForest.line]));
            use();
            for(let i=0;i<130;i++)update(1/60);
            use();
            const u=P.pk.u;
            rockTick(.2);
            if(u!==P.pk.u||!u)throw Error('Cannot hang');
            save();
            const saved=JSON.parse(localStorage.getItem(SAVE_KEY));
            if(saved.x!==P.pk.sx||saved.y!==P.pk.sy)throw Error('Unsafe cliff save');
            renderUsePrompt();shot();
          },
          summit(){
            use();
            for(let i=0;i<220;i++)update(1/60);
            if(!P.pk.top||useAction().k!=='Descend')throw Error('No summit');
            P.pk.view=1;
            renderUsePrompt();shot();
          },
          back(){
            use();
            for(let i=0;i<300&&P.pk;i++)update(1/60);
            if(P.pk||P.x!==458*T||P.y!==207.4*T)throw Error('Descent');
            const f=P.stats.lostForest;
            f.child.done=true;f.age=12;f.step=4;f.seen={safeRoad:true,farewell:'wick'};
            forestPlace(439.8*T,214.85*T);
            Object.assign(__r3.cam,{yaw:0,pitch:.52,yawTo:null,pitchTo:null,manualAt:performance.now()});
            renderUsePrompt();shot();
          },
          start() {
            chapterCardEnd();
            const c = P.stats.lostForest.child;
            c.beat = CHILD.findIndex(b => b.ride);
            c.i = 0;
            childEnter();
            P.mount = null;
          },
          stop() {
            const c = P.stats.lostForest.child;
            const [x,y] = childBeat().pts[c.i];
            forestPlace(x*T,y*T);
            if (!childReady()) throw Error('Waypoint unavailable');
            childUse();
          },
          state() {
            const c = P.stats.lostForest.child;
            return [c.beat,c.i,P.stats.rides,P.riding,Math.round(P.x),Math.round(P.y)];
          }
        };`});
    });
    await page.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html');
    if(process.argv.includes('--calendar')){
      await page.waitForSelector('#start.ready');
      await page.evaluate(()=>document.querySelector('[data-options=access]').click());
      for(const key of ['longDays','lightWeather'])await page.locator('#options input[name='+key+']').check();
      await page.evaluate(()=>document.querySelector('#options').close());
    }
    await page.tap('#start.ready #tapGo');
    if(process.argv.includes('--hard-chase')){
      page.once('dialog',d=>d.accept());
      await page.tap('#difficulty');
    }
    await page.tap('#enter');
    await page.waitForSelector('#chronicle',{timeout:180000});
    await page.keyboard.press('b');
    assert.equal(await page.locator('#bag.open').count(), 0);
    if(process.argv.includes('--cliff')||process.argv.includes('--shore')||process.argv.includes('--evening')||process.argv.includes('--escape')||process.argv.includes('--hard-chase'))await page.evaluate(()=>{window.shot=__r3.render;__r3.render=()=>{}});
    await require('./read-intro.cjs')(page);
    await page.waitForSelector('#chronicle',{state:'detached'});
    if(process.argv.includes('--hard-chase')){
      await page.waitForSelector('body.meadowHunt');
      const result=await page.evaluate(()=>testRide.ignoreBaby());
      console.log(result);
      assert.ok(result[0]&&result[1]?.includes('Hunter')&&result[1]===result[2]);
      assert.deepEqual(errors,[]);
      return;
    }
    if(process.argv.includes('--dialogue')){
      await page.waitForSelector('body.meadowHunt');
      const scene=page.locator('#forestScene[open]');
      const reload=async()=>{
        await page.reload();
        await page.tap('#start.ready #tapGo');
        await scene.waitFor();
      };
      const beat=await page.evaluate(()=>{
        testRide.start();
        testRide.stop();testRide.stop();testRide.stop();
        return testRide.state()[0];
      });
      await scene.waitFor();
      await page.evaluate(()=>{
        const d=document.querySelector('#forestScene');
        const [old,answer]=d.querySelectorAll('footer button');
        d.querySelector('p').click();
        answer.click();old.click();
      });
      await reload();
      assert.match(await scene.innerText(),/chain under the water/);
      await scene.locator('footer button').tap();
      assert.equal(await page.evaluate(()=>testRide.state()[1]),3);
      await page.evaluate(()=>testRide.stop());
      await scene.waitFor();
      await page.evaluate(()=>{
        const d=document.querySelector('#forestScene'),old=d.querySelector('footer button');
        d.querySelector('p').click();old.click();
      });
      assert.match(await scene.innerText(),/Whistle when you need her/);
      await reload();
      assert.match(await scene.innerText(),/Whistle when you need her/);
      await scene.locator('footer button').tap();
      assert.equal(await page.evaluate(()=>testRide.state()[0]),beat+1);
      await page.waitForFunction(()=>__r3.scene.getObjectByName('Elias • road lantern')?.visible);
      // Outrun the guide while he's waiting at the rail. He must come
      // to the child before the story can offer the lamp conversation.
      await page.waitForTimeout(1400);
      const ready=await page.evaluate(()=>{
        const {P,childDbg}=__game;
        const {goal}=childDbg();
        Object.assign(P,{x:goal.x,y:goal.y});
        return childDbg().ready;
      });
      assert.equal(ready,false);
      await page.waitForFunction(()=>__game.childDbg().ready);
      const gap=await page.evaluate(()=>{
        const {el,goal}=__game.childDbg();
        return Math.hypot(el.x-goal.x/16,el.y-goal.y/16);
      });
      assert.ok(gap<1.4);
      await page.locator('#bUse').filter({hasText:'Catch up'}).tap();
      await scene.waitFor();
      assert.match(await scene.innerText(),/soot/);
      assert.deepEqual(errors,[]);
      console.log('Skipped intro, shore choice, stale taps and both ride reloads passed');
      return;
    }
    if(process.argv.includes('--escape')){
      await page.waitForSelector('body.meadowHunt');
      const lights=await page.evaluate(async()=>{
        await (await import("./js/r3d/horrors.js")).prepareHunter();
        return testRide.escape();
      });
      console.log(lights);
      assert.ok(lights[0].length>=2);
      assert.deepEqual(lights[0],lights[1]);assert.deepEqual(lights[1],lights[2]);assert.deepEqual(lights[2],lights[3]);
      await page.waitForSelector('#lostAtNight[open]',{timeout:35000});
      await page.screenshot({path:'/tmp/night-death.jpg'});
      await page.tap('#lostAtNight button');
      assert.equal(await page.evaluate(()=>testRide.quiet()),1);
      await page.evaluate(()=>testRide.doorstep());
      const next=page.locator('#forestScene footer button');
      await next.first().tap();
      for(let j=0;j<6;j++)await next.first().tap();
      await next.nth(1).tap();
      await next.first().tap();
      await next.first().tap();
      await page.waitForSelector('body.griefDawn',{timeout:10000});
      assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.child.said.door),'still');
      assert.deepEqual(errors,[]);
      console.log('Night lighting, death, retry, hush and decoy passed');
      return;
    }
    if(process.argv.includes('--evening')){
      await page.waitForSelector('body.meadowHunt');
      if(process.argv.includes('--book')){
        await page.evaluate(()=>{testRide.evening('anatomy');window.shot()});
        await page.evaluate(()=>{window.shot();window.shot()});
        if(process.env.SHOTS)await page.screenshot({path:'/tmp/book-step.png'});
        await page.evaluate(()=>{testRide.sitDown();testRide.sitDown()});
        await page.waitForSelector('#storyInsert[open]');
        assert.match(await page.innerText('#storyInsert header'),/practice arm/);
        await watchInsert(page,0,/last knot/);
        await page.waitForFunction(()=>__game.P.stats.lostForest.child.ageNow===10);
        assert.deepEqual(errors,[]);
        console.log('Cottage to anatomy book passed');
        return;
      }
      await page.evaluate(()=>{testRide.evening();window.shot()});
      if(process.env.SHOTS){
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        await page.evaluate(()=>{for(let i=0;i<4;i++)window.shot()});
        await page.screenshot({path:'/tmp/arrival.png'});
      }
      await page.evaluate(()=>testRide.sitDown());
      for(let i=0;i<5;i++)await watchInsert(page);
      await page.waitForSelector('#forestScene');
      if(process.env.SHOTS){await page.evaluate(()=>window.shot());await page.screenshot({path:'/tmp/evening.jpg'})}
      await page.evaluate(()=>{
        for(let i=0;i<3;i++)document.querySelector('#forestScene footer button').click();
      });
      if(process.argv.includes('--reload-reply')){
        await page.reload();
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('#forestScene[open]');
        assert.match(await page.locator('#forestScene p').innerText(),/only hold one finger/);
      }
      await page.evaluate(()=>{
        for(let i=0;i<2;i++)document.querySelector('#forestScene footer button').click();
      });
      await page.waitForSelector('#chapCard');
      assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.child.said.evening),'hand');
      assert.deepEqual(errors,[]);
      console.log('Flour board to Chapter Two passed');
      return;
    }
    if(process.argv.includes('--floors')){
      await page.evaluate(()=>testRide.floors());
      assert.deepEqual(errors,[]);
      console.log('Round trip, cleared hazards, builds and gate checkpoint passed');
      return;
    }
    if(process.argv.includes('--combat')){
      const [before,after] = await page.evaluate(()=>testRide.combat());
      assert.deepEqual(after,before);
      assert.deepEqual(errors,[]);
      console.log('Wolf interrupt, Hunter immunity and duplicate hit passed');
      return;
    }
    if(process.argv.includes('--banks')){
      const result=await page.evaluate(()=>{testRide.start();return testRide.banks()});
      console.log(result);
      assert.ok(!result.iceMade&&result.foot&&!result.saddle&&result.coast<476);
      assert.ok(result.survey&&Math.hypot(result.saved[0]-472.2,result.saved[1]-217.2)<1);
      assert.ok(result.bank<223&&result.bridge>=227&&result.broken<223);
      assert.ok(result.recovered&&!result.mount&&result.stops.every(Boolean)&&result.dry&&result.coast<480);
      assert.deepEqual(errors,[]);
      return;
    }
    if(process.argv.includes('--calendar')){
      const before=await page.evaluate(()=>testRide.calendar());
      await page.reload();
      await page.tap('#start.ready #tapGo');
      await page.waitForFunction(()=>window.testRide&&testRide.sky()[0]==='Summer');
      const after=await page.evaluate(()=>testRide.sky());
      assert.ok(Math.abs(before[1]-after[1])<.02);
      assert.deepEqual(after.slice(2),[before[2],720,true]);
      console.log('Settings, seasons, story clock and reload',before,after);
      assert.deepEqual(errors,[]);
      return;
    }
    if(process.argv.includes('--cliff')){
      await page.setViewportSize({width:435,height:640});
      for(const phase of ['cliff','summit','back']){
        await page.evaluate(key=>testRide[key](),phase);
        await page.evaluate(()=>{shot();shot()});
        if(process.env.SHOTS)await page.screenshot({path:'/tmp/gull-'+phase+'.jpg'});
        console.log(phase);
      }
      assert.deepEqual(errors,[]);
      return;
    }
    if(process.argv.includes('--ridge')){
      await page.evaluate(()=>{testRide.start();testRide.stop()});
      const samples=await page.evaluate(()=>Array.from({length:30},(_,i)=>{
        const x=444+i,z=207+(x-444)*.19;
        return [x,...__heightAt(x,z).slice(0,1).map(v=>+v.toFixed(2))];
      }));
      assert.ok(samples[15][1]>samples[0][1]+2.5);
      assert.ok(samples[15][1]>samples[29][1]+3.5);
      await page.setViewportSize({width:844,height:390});
      await page.evaluate(()=>{
        testRide.stop();
        Object.assign(__r3.cam,{yaw:-1.67,yawTo:null,pitch:.1,pitchTo:null,manualAt:performance.now(),follow:0});
      });
      await page.waitForTimeout(3200);
      console.log(await page.evaluate(()=>{
        const {camera,scene,cam}=__r3,res={pitch:cam.pitch,dir:camera.getWorldDirection(camera.position.clone()).toArray()};
        scene.traverse(o=>{if(o.userData.far)res.ranges=[o.visible,o.children.filter(m=>m.visible).length,o.parent.visible]});
        return res;
      }));
      await page.screenshot({path:'/tmp/ridge-'+(process.env.RUN||'new')+'.jpg'});
      assert.deepEqual(errors,[]);
      return;
    }
    if(process.argv.includes('--seat')){
      const reload=async()=>{
        await page.reload();
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('#forestScene[open]');
        await page.waitForTimeout(2500);
      };
      await page.evaluate(()=>testRide.board());
      // He is in the saddle from two seconds; the mount shot runs past three.
      await page.waitForFunction(()=>__game.P.mount?.board&&__game.P.mount.t>2.2,null,{polling:'raf'});
      await assertSeated(page,'Boarding');
      await page.waitForFunction(()=>!__game.P.mount);
      await page.evaluate(()=>{testRide.stop();testRide.stop();});
      const choice=page.locator('#forestScene footer button').first();
      // A stop waits for the trail line before it will open the shore.
      for(let i=0;i<40&&!await choice.isVisible();i++){
        await page.waitForTimeout(3000);
        await page.evaluate(()=>{if(!document.querySelector('#forestScene'))testRide.stop()});
      }
      await choice.waitFor();
      await page.waitForTimeout(1500);
      await assertSeated(page,'Shore');
      await reload();
      await assertSeated(page,'Shore reload');
      await choice.click();
      await page.waitForTimeout(1500);
      await assertSeated(page,'Boat reply');
      for(let i=0;i<20&&await page.locator('#forestScene').count();i++){
        await page.locator('#forestScene footer button').last().evaluate(b=>b.click()).catch(()=>{});
        await page.waitForTimeout(700);
      }
      await page.evaluate(()=>testRide.lastStop());
      await page.waitForSelector('#forestScene[open]');
      await page.waitForTimeout(2500);
      await assertSeated(page,'Ride end');
      await reload();
      await assertSeated(page,'Ride end reload');
      assert.deepEqual(errors,[]);
      console.log('Elias stayed seated through boarding, shore, ride end and reloads');
      return;
    }
    if(process.argv.includes('--shore')){
      const buttons=page.locator('#forestScene footer button');
      await page.evaluate(()=>{
        testRide.start();
        for(let i=0;i<3;i++)testRide.stop();
      });
      await buttons.nth(1).click();
      assert.deepEqual(await page.evaluate(()=>testRide.shoreState()),[2,'ears',true]);
      if(process.env.SHOTS)await page.screenshot({path:'/tmp/duo-shore.jpg'});
      await buttons.first().evaluate(b=>b.click());
      assert.deepEqual(await page.evaluate(()=>testRide.shoreState()),[3,'ears',false]);
      await page.evaluate(()=>testRide.firstLight());
      for(let i=0;i<3;i++){
        if(i<2)assert.ok(await page.evaluate(i=>{
          window.shot();
          return __r3.scene.getObjectByName(i?'Digging stone':'East road scarf')?.visible;
        },i));
        await page.evaluate(()=>testRide.stop());
        if(i===2){
          await buttons.first().tap();
          await buttons.nth(1).tap();
          await buttons.first().tap();
        }
        if(i===2 && process.env.SHOTS)await page.screenshot({path:'/tmp/duo-stones.jpg'});
        await buttons.first().evaluate(b=>b.click());
      }
      assert.match(await page.locator('#forestScene p').innerText(),/names/);
      assert.deepEqual(errors,[]);
      console.log('Shore choice, return leg and three first-light actions passed');
      return;
    }
    if(process.argv.includes('--chapters')){
      await page.evaluate(()=>testRide.chapters());
      await page.reload();
      await page.tap('#start.ready #tapGo');
      await page.waitForFunction(()=>window.testRide && testRide.resumed()[0]===2);
      const state=await page.evaluate(()=>testRide.resumed());
      assert.deepEqual(state,[2,441,236,true]);
      assert.deepEqual(errors,[]);
      console.log('Bridge, cricket and burial steps, chase reload passed',state);
      return;
    }
    const before = await page.evaluate(()=>{
      testRide.start();
      testRide.stop();
      return testRide.state();
    });
    console.log('Before',before);
    await page.reload();
    await page.tap('#start.ready #tapGo');
    await page.waitForFunction(()=>window.testRide && window.__game?.P.riding);
    const after = await page.evaluate(()=>testRide.state());
    console.log('After',after);
    assert.deepEqual(after,before);
    await page.waitForFunction(()=>window.__r3?.scene.getObjectByName('Kumo')?.visible);
    assert.equal(await page.evaluate(()=>__r3.scene.getObjectByName('keeperHome')?.userData.birchBackdrop?.visible),false,'Interior scenery stays hidden on the ride');
    const distance=await page.evaluate(()=>{
      const horse=__r3.scene.getObjectByName('Kumo');
      const {x,z}=horse.position;
      return Math.hypot(x-__game.P.x/16,z-__game.P.y/16);
    });
    assert.ok(distance>1 && distance<4,'Elias must resume alongside Kasumi');
    await assertSeated(page,'Reload on the trail');
    if(process.env.SHOTS){
      await page.evaluate(()=>{__r3.dbgCam={yaw:3.42,pitch:.32,dist:5.3,fade:true}});
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      await page.screenshot({path:'/tmp/kumo.jpg'});
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
