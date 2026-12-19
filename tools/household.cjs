// Exercise the art changes without spending or changing a player's save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const b=await webkit.launch();
  try{
    const p=await b.newPage({viewport:process.env.COMPACT?{width:320,height:568}:{width:440,height:956},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/shader error|frame failed/i.test(m.text()))errors.push(m.text())});
    // Watch real Web Audio starts rather than counting downloads. Decoding
    // can finish after the player leaves the room that requested a cue.
    await p.addInitScript(()=>{
      window.movements=[];
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.loop&&this.buffer?.duration>25)movements.push(this.buffer.duration);
        return start.apply(this,args);
      };
    });
    const hear=async seconds=>p.waitForFunction(n=>Math.abs(movements.at(-1)-n)<.65,seconds,{timeout:9000});
    const offline=!!process.env.NO_KITS;
    const missing=new Set();
    if(offline)await p.route('**/models/eclipse/keeper-*.glb',route=>{
      missing.add(route.request().url());return route.abort();
    });
    await p.goto((process.argv[2]||'http://127.0.0.1:8188')+'/play.html?nochild');
    await p.tap('#start.ready #tapGo');await p.tap('#enter');
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>window.__r3?.scene.getObjectByName('WestPennant')&&__r3.chars.get(__game.P));
    // Sample all routes against actual furniture dimensions. No player
    // intervention, so only station waits and ambient lines can stop them.
    await p.evaluate(async()=>{
      const {populate,tickHouse}=await import('./js/eclipse/household.js');
      const {chapterLayout}=await import('./js/eclipse/interiors.js');
      for(const [step,key] of [[0,'keeperHome'],[1,'keeperHome'],[8,'keeperHome'],[9,'washHome'],[10,'herbHall']]){
        const f={step,edition:1,seen:{measure:true}},L=chapterLayout(key,f);
        populate(L,f);
        const moved=new Set();
        for(let i=0;i<3600;i++){
          tickHouse(L,.05,7,9.2);
          for(const a of L.house.people){
            if(a.index||a.seated&&a.beat>2)moved.add(a.name);
            for(const [id,x,z,w,d] of L.pieces){
              if(a.seated&&id==='settle')continue;
              if(Math.hypot(Math.max(0,Math.abs(x-a.x)-w/2),Math.max(0,Math.abs(z-a.z)-d/2))<.3)
                throw Error(a.name+' clips '+id);
            }
            for(const b of L.house.people)if(a!==b&&Math.hypot(a.x-b.x,a.z-b.z)<.65)
              throw Error(a.name+' walks through '+b.name);
          }
        }
        if(moved.size!==L.house.people.length)throw Error('Stalled route in '+key);
      }
    });
    const snap=async name=>p.screenshot({path:'/tmp/'+(process.env.PREFIX||'family-')+name+'.png'});
    const wait=ms=>p.waitForTimeout(ms);
    const click=async label=>{
      const el=p.locator('#bUse,#useMore button').filter({hasText:label}).first();
      try{await el.tap({timeout:4200});await wait(440)}
      catch(e){console.error(label,await p.locator('#bUse,#useMore,#quest').allTextContents(),errors.slice(0,2));await snap('error');throw e}
    };
    const enter=async(step,age,names)=>{
      await p.evaluate(([step,age])=>{
        const {P}=__game;
        Object.assign(P.stats.lostForest,{step,age,line:null,seen:{measure:true,rest:'song'},defeated:true});
        const [x,z]=step<9?[440.5,201.9]:step===16?[418.5,202.5]:[414.5,196.5];
        Object.assign(P,{x:x*16,y:z*16,vx:0,vy:0});
      },[step,age]);
      await wait(950);await click('Inside');await wait(890);
      assert.deepEqual(await p.evaluate(()=>__game.ROOM.view().L.house.people.map(a=>a.name)),names);
      await p.waitForFunction(names=>names.every(n=>[...__r3.chars].some(([a,c])=>a.name===n&&c.ch.root.visible&&c.ch.root.parent)),names,{timeout:7000});
    };
    const spot=async(x,z)=>{
      await p.evaluate(([x,z])=>{
        const room=__game.ROOM.view();
        if(typeof x==='string'){
          const a=room.L.house.people.find(a=>a.name===x);
          x=a.x+(a.x>7?-.81:.81);z=a.z;
        }
        Object.assign(__game.P,{x:(room.x+x)*16,y:(room.y+z)*16,vx:0,vy:0});
      },[x,z]);await wait(740);
    };
    const talk=async name=>{
      await spot(name);await click(name);
      assert.equal(await p.evaluate(()=>__game.ROOM.view().L.house.focus?.name),name);
    };
    const leave=async()=>{await spot(7,9.2);await click('Leave');assert.equal(await p.evaluate(()=>__game.ROOM.inside),false)};
    const prop=async(key,visible=true)=>assert.equal(await p.evaluate(k=>__r3.scene.getObjectByName(k)?.visible,key),visible);
    // Measure the actual cylinder endpoints against the animated gloves.
    // Wrist wraps intentionally stay on the wrist when the ward opens.
    const checkThread=async(wrapped=false)=>assert.ok(await p.evaluate(wrapped=>{
      const cord=__r3.scene.getObjectByName('Measuring thread');
      const elias=[...__r3.chars].find(([actor])=>actor.name==='Elias')[1].ch;
      const child=__r3.chars.get(__game.P).ch;
      const m=cord.matrix.clone();
      function error(index,direction,hand){
        cord.getMatrixAt(index,m);
        const point=cord.position.clone().set(0,direction*.5,0).applyMatrix4(m);
        const grip=hand.position.clone().set(0,wrapped?0:.09,wrapped?0:.02);
        return cord.localToWorld(point).distanceTo(hand.localToWorld(grip));
      }
      return error(0,-1,child.bones['DEF-handR'])<.005&&
        error(cord.count-1,1,elias.bones['DEF-handL'])<.005;
    },wrapped),'Thread missed a hand');
    await hear(40);
    await enter(0,12,['Elias']);
    const ladle=await p.evaluate(async()=>{
      const spoon=__r3.scene.getObjectByName('Rowan ladle');
      const hand=[...__r3.chars].find(([a])=>a.name==='Elias')[1].ch.bones['DEF-handR'];
      const sample=[];
      for(let i=0;i<16;i++){
        await new Promise(requestAnimationFrame);
        if(!spoon.userData.held)continue;
        const point=spoon.worldToLocal(hand.localToWorld(hand.position.clone().set(0,.09,.02)));
        sample.push([Math.hypot(point.x,point.z),point.y,spoon.position.x,spoon.position.z]);
      }
      return sample;
    });
    console.log('Ladle contact',ladle.length,'frames',Math.min(...ladle.map(v=>v[1])),Math.max(...ladle.map(v=>v[1])));
    assert.ok(ladle.length>2&&ladle.every(([error,y,x,z])=>error<.005&&y>.05&&y<.42&&Math.hypot(x-5.755,z-5.13)<.09),'Ladle lost contact with hand or stew');
    assert.ok(ladle.some(([, ,x,z])=>Math.hypot(x-ladle[0][2],z-ladle[0][3])>.012),'Spoon did not turn');
    await hear(36);await snap('cottage');
    if(process.env.CHORES){
      const vial=()=>p.evaluate(()=>{
        const v=__r3.scene.getObjectByName('Bitter root sample');
        const ch=[...__r3.chars].find(([e])=>e.name==='Elias')[1].ch;
        const palm=ch.bones['DEF-handL'].localToWorld(v.position.clone().set(0,.09,.02));
        return [v.position.toArray(),v.getWorldPosition(v.position.clone()).distanceTo(palm)];
      });
      const [shelf]=await vial();
      await p.waitForFunction(()=>__r3.scene.getObjectByName('Bitter root sample').userData.held&&
        __game.ROOM.view().L.house.people[0].wait<3.4,null,{timeout:55000});
      const [lifted,miss]=await vial();
      console.log('Vial shelf and inspection',shelf,lifted,miss);
      assert.ok(miss<.005&&lifted[1]>shelf[1]+.2);
      await snap('vial');
      await p.waitForFunction(()=>!__r3.scene.getObjectByName('Bitter root sample').userData.held);
      await wait(450);
      assert.deepEqual((await vial())[0],shelf);
    }
    if(offline)assert.equal(missing.size,4);
    else await p.waitForFunction(()=>__r3.scene.getObjectByName('Keeper joinery'));
    if(!offline)await p.waitForFunction(()=>__r3.scene.getObjectByName('Keeper studies')&&__r3.scene.getObjectByName('Keeper heirlooms'));
    assert.deepEqual(await p.evaluate(()=>{
      const part=id=>__r3.scene.getObjectByName(id);
      return [part('Cottage fallback').visible,!!part('CopperKettle'),!!part('BridgeBoots')?.visible,
        part('RootSample')?.parent.name||null,part('Bitter root sample').count];
    }),[offline,!offline,false,offline?null:'Bitter root sample',offline?5:0]);
    if(!offline)assert.deepEqual(await p.evaluate(()=>{
      const part=id=>__r3.scene.getObjectByName(id);
      return [part('ScarletSpool').parent.name,part('CitrusRibbon').parent.name,part('HearthMasonry').visible];
    }),['thread source','peel source',true]);
    if(!offline)assert.equal(await p.evaluate(()=>{
      const part=id=>__r3.scene.getObjectByName(id);
      return part('CopperKettle').material===part('RootSample').material&&
        part('CopperKettle').material===part('ServingBoard').material;
    }),true);
    await p.waitForFunction(()=>__r3.scene.getObjectByName('Field notes • north window'));
    await spot(10.4,8.86);await snap('desk');
    await click('Field notes');
    await p.locator('#forestScene > img').evaluate(i=>i.decode());
    assert.match(await p.getAttribute('#forestScene > img','src'),/north-window.svg/);
    await snap('map');await p.tap('#forestScene button');
    await spot(10,1.23);await click('Practice');
    await prop('Measuring thread');await click('First pull');
    await spot(7.8,3.9);await prop('Measuring thread',false);
    assert.equal(await p.evaluate(()=>!!__game.P.stats.lostForest.household.practiced),false);
    await spot(10,1.23);await click('Practice');await click('First pull');
    await snap('lesson');await checkThread();await click('Once more');await snap('heard');
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.household.practiced),true);
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.household.thread),undefined);
    await prop('Crossing • moonrise and dawn');
    await prop('Bridge moon and keeper sun');
    await spot(11.98,4.29);await snap('daybreak');
    await click('Elias’s bed');
    await p.tap('#forestScene button');
    assert.match(await p.innerText('#forestScene p'),/sun is coming up/);
    await p.tap('#forestScene button');
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.roomNotes['keeperHome:quilt']),true);
    await p.waitForFunction(()=>__game.ROOM.view().L.house.people[0].z<5,null,{timeout:30000});
    if(process.env.MARK)await p.evaluate(()=>{__game.P.stats.lostForest.seen.waymark=true});
    await talk('Elias');await wait(800);await snap('elias');
    if(process.env.MARK)assert.match(await p.evaluate(()=>__game.ROOM.view().L.house.text),/thumb healed/);
    await spot(8.62,4.92);await prop('peel source');await click('Take peel');await prop('peel source',false);
    await prop('Orange curl');await snap('carry');
    const checkGrip=async()=>assert.ok(await p.evaluate(()=>{
      const hand=__r3.chars.get(__game.P).ch.bones['DEF-handL'];
      const curl=__r3.scene.getObjectByName('Orange curl');
      return curl.getWorldPosition(curl.position.clone()).distanceTo(hand.localToWorld(hand.position.clone().set(0,.09,.02)))<.005;
    }),'Rind slipped from palm');
    await checkGrip();
    await spot(4.1,6.25);await checkGrip();await click('Season');await prop('Orange curl',false);await prop('peel');await snap('stew');
    if(!offline){
      await prop('Keeper supper');
      assert.equal(await p.evaluate(()=>__r3.scene.getObjectByName('ServingBoard')?.parent.name),'Ash turntable');
      assert.deepEqual(await p.evaluate(()=>['Mended','Whole'].map(name=>__r3.scene.getObjectByName(name).parent.name)),['Cracked bowl','Good bowl']);
    }
    const bowl=name=>p.evaluate(key=>{
      const dish=__r3.scene.getObjectByName(key),board=dish.parent;
      const pos=board.parent.worldToLocal(dish.getWorldPosition(dish.position.clone()));
      return +pos.z.toFixed(3);
    },name||'Cracked bowl');
    assert.equal(await bowl(),4.55);
    await click('Swap bowls');await p.waitForFunction(()=>__r3.scene.getObjectByName('Ash turntable').rotation.y===Math.PI);await snap('bowl');
    assert.equal(await bowl(),5.53);assert.equal(await bowl('Good bowl'),4.55);
    assert.equal(await p.evaluate(()=>__game.ROOM.household().some(a=>a.job==='goodBowl')),false);
    await leave();
    await enter(1,12,['Elias']);await prop('Breach beneath the cottage');
    assert.equal(await bowl(),5.53);await prop('Orange curl',false);
    await prop('Keeper seal');await prop('Wrist bindings',false);
    await talk('Elias');await wait(620);await snap('breach');await hear(28);
    await spot(10.45,6.68);await prop('thread source');await click('Take cord');await prop('thread source',false);
    await spot('Elias');await click('Bind');await wait(680);await snap('bind');await click('Answer');
    await prop('Measuring thread');await prop('Wrist bindings');await snap('promise');await checkThread(true);
    const promise=process.env.LIGHT?'light':'home';
    await click(promise==='light'?'Keep lit':'Thank him');
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.promise),promise);
    await spot(10,1.23);await click('Unlatch');await wait(650);await snap('window');
    await p.reload();await p.tap('#start.ready #tapGo');
    await p.waitForSelector('#bUse:has-text("Climb out")',{timeout:12000});
    await click('Climb out');await snap('climb');
    await p.waitForFunction(()=>!__game.ROOM.inside,null,{timeout:5000});
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.step),2);
    await p.evaluate(()=>Object.assign(__game.P,{x:440.5*16,y:207.4*16}));
    await wait(560);await prop('Signal to Elias');await snap('running');await hear(28);
    await p.evaluate(()=>Object.assign(__game.P,{x:440.4*16,y:210.5*16}));
    await wait(380);
    await click('Tug');await snap('tug');await click('Tug');
    await p.waitForSelector('#forestScene[open]');
    assert.match(await p.locator('#forestScene p').textContent(),/One pull.*I heard you/);
    await p.waitForFunction(()=>!__r3.scene.getObjectByName('Signal to Elias').visible);
    await p.tap('#forestScene button');await p.tap('#forestScene button');
    const wick=!!process.env.WICK;
    await p.locator('#forestScene button').nth(wick?1:0).tap();
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.seen.farewell),wick?'wick':'wrist');
    await p.waitForFunction(wick=>wick?
      __r3.scene.getObjectByName('BlanketBell').parent.userData.lamp.emissive.getHex()===0xdaf6ff:
      __r3.chars.get(__game.P).ch.gear.keepsake?.visible,wick);
    await snap('keepsake');await hear(46);
    await enter(5,12,[]);
    if(!offline){
      await p.waitForFunction(()=>__r3.scene.getObjectByName('BridgeBoots')?.visible);
      assert.ok(!await p.evaluate(()=>__r3.scene.getObjectByName('RootSample').visible));
    }
    await snap('return');await leave();
    await enter(8,15,['Daniel','Elena']);await hear(36);
    await talk('Daniel');await wait(680);await snap('bench');await prop('Window catch');
    await talk('Elena');await spot(2.2,6.75);await click('Take cups');
    await spot(4.1,6.21);await click('Pour tea');await prop('tea');await snap('tea');
    assert.match(await p.locator('#quest').textContent(),/Elias taught/);
    await spot('Daniel');await click('Stay');
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.line),1);
    for(let i=0;i<4;i++)await p.tap('#forestScene button');
    await p.waitForFunction(()=>__game.P.stats.lostForest.line==null);
    const all=['Elena','Daniel','Lily','Leo','Amelia'];
    await enter(9,15,all);await snap('supper');
    await talk('Lily');await talk('Leo');await wait(610);await snap('leo');
    await spot(7,6.26);await click('Set spoon');await prop('spoon');await snap('spoon');
    await talk('Lily');await spot(4.61,7.9);await click('Fold');
    await spot(10.52,2.6);await click('Tuck in');await prop('linen');await snap('sheet');
    for(const n of ['Daniel','Elena','Amelia'])await talk(n);
    await wait(680);await snap('amelia');
    await spot(7,6.24);await click('Share meal');
    assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.line),2);
    await p.tap('#forestScene button');
    await enter(16,17,['Elena']);await talk('Elena');await leave();
    await enter(18,18,all);await prop('spoon');await prop('linen');
    await talk('Daniel');assert.match(await p.locator('#quest').textContent(),/earned/);
    await p.reload();await p.tap('#start.ready #tapGo');
    await p.waitForFunction(()=>window.__game?.P.stats.lostForest?.household);
    assert.deepEqual(await p.evaluate(()=>__game.P.stats.lostForest.household),{practiced:true,peel:3,goodBowl:true,thread:3,escape:"safe",tug:true,tea:3,spoon:3,linen:3,desk:true});
    assert.deepEqual(errors,[]);
    console.log('Window lesson, field notes, six speakers, moving rigs, five tasks, three story handoffs, absences, age dialogue, return visits and save passed.');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
