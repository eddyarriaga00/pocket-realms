// Disposable mobile slots. Only stage distances, time and damage. Use the real
// buttons, cinematics, defeat processing, original save codec and reload path.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const readTalk=require('./read-talk.cjs');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const width of [435,640]){
      if(process.argv[2]&&width!==+process.argv[2])continue;
      const p=await browser.newPage({viewport:{width,height:width===435?640:435},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
      p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
      p.setDefaultTimeout(15000);
      await p.route('https://**',r=>r.abort());
      await p.route('**/game.js*',async r=>{
        const response=await r.fetch();
        await r.fulfill({response,body:await response.text()+`
          const gatePack=()=>enemies.filter(e=>e.west&&!e.dead);
          window.gateTest={
            stage(y=31,t=.29){
              const g=westSite();
              clock.t=t;Object.assign(P,{x:g.x,y:g.y+y,angle:-Math.PI/2});r3.recentre();
            },
            seen:{},
            loot(){RELIC.drop(1,'Gate reward')},
            faceVey(){
              const boss=rift.boss;
              P.x=boss.x;P.y=boss.y+12;P.angle=-Math.PI/2;
            },
            down(n){for(const e of gatePack().slice(0,n))damage(e,9999,0,{noEl:true,quiet:true})},
            state(){
              const s=P.stats,q=storyNow();
              return {id:q?.id,state:questState(q),rift:s.riftEnc,raid:s.raids,active:rift?.west,
                hurt:rift?.boss?.hp<rift?.boss?.max,count:gatePack().length,record:s.nq.on,done:s.nq.done,inv:P.inv,sign:s.lostForest.signature,
                cut:CUTS.id,shot:CUTS.view()?.id,hidden:__r3.cineDbg().hide,action:useAction()?.k,card:document.querySelector('#quest').innerText};
            }
          };
          const watchFilm=()=>{
            const v=CUTS?.view();
            if(v)gateTest.seen[v.id]={t:v.t,text:document.querySelector('#cutSub span').textContent};
            requestAnimationFrame(watchFilm);
          };
          watchFilm();
        `});
      });
      if(process.env.GENTLE)await p.addInitScript(()=>localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true})));
      await p.addInitScript(width=>{
        const key='pocketrealms.save.v2';
        if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
          v:3,wv:3,name:'Aster',x:2984,y:2942,hp:170,maxHp:170,food:90,warm:100,inv:{wood:7,tonic:3},
          lvl:7,floor:1,blade:3,t:.28,day:3,stats:{raids:2,lostForest:{campaign:true,edition:1,mode:'standard',
            age:18,step:21,done:true,college:true,seen:{dispatch:'line'},signature:'moon'},
            nq:{done:{s7:1},on:{errand:{base:8},...(width===435?{s8:true}:{})}}}}));
      },width);
      const state=()=>p.evaluate(()=>gateTest.state());
      const snap=async id=>{
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+width+'-'+id+'.png'});
      };
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
      };
      const talk=async(actor,id,st)=>{
        await p.evaluate(actor=>{
          const n=__game.npcs().find(n=>n.id===actor);
          Object.assign(__game.P,{x:n.x+16,y:n.y+15});
          __game.openTalk(n);
        },actor);
        assert.deepEqual(await p.evaluate(()=>__game.cineS),{q:id,st});
        await readTalk(p);
        const before=await state();
        await p.tap('#talkBtns [data-talk='+(st==='offer'?'accept':'done')+']');
        if(st==='ready'){
          const after=await state();
          assert.equal(after.done[id],1);
          assert.equal(after.inv.tonic-before.inv.tonic,id==='s8'?1:2);
          await p.locator('#talkBtns button').filter({hasText:'Continue'}).tap({timeout:30000});
        }
      };
      const stage=async(y=31,t=.29)=>{
        await p.evaluate(([y,t])=>gateTest.stage(y,t),[y,t]);
        await p.waitForTimeout(750);
      };
      const tap=async k=>{
        assert.equal((await state()).action,k);
        await p.tap('#bUse');
      };
      // The authored words. Each stays up for its reading time, whatever is pressed.
      const script={
        rollCall:['Ilsa?','She sent me. Who’s taking the roll?','One voice in her place. Step forward.'],
        splitPine:['Tell Ilsa I kept her shield.','The pine on the rubbing. Even the bend in that branch.','I’m taking this back to her.'],
        noonBell:['Pell, keep your eyes on that page.','Strike out the living. Call back the dead.'],
        threeCrosses:['Corin. Ansel. Rue.','Three names. Did you get them, Pell?']
      };
      const film=async id=>{
        await p.waitForSelector('body.westFilm #cutSkip',{state:'attached'});
        assert.equal((await state()).cut,id);
        if(id==='splitPine'){
          await p.evaluate(()=>gateTest.loot());
          assert.equal(await p.isVisible('#relicPop.on'),false);
        }
        // Early taps and keys leave each spoken line where it is.
        for(let shot;(shot=(await state()).shot);){
          assert.equal(await p.locator('#cutSkip').isVisible(),false);
          const box=await p.locator('#cutTap').boundingBox();
          await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
          for(const key of ['Escape','Space','Enter','j'])await p.keyboard.press(key);
          assert.equal((await state()).shot,shot);
          await p.waitForTimeout(1500);
          await snap(shot);
          assert.ok(await p.evaluate(()=>document.querySelector('#cutSub').getBoundingClientRect().bottom<=innerHeight*.87));
          await p.waitForFunction(shot=>gateTest.state().shot!==shot,shot,{timeout:60000});
        }
        assert.equal((await state()).cut,null);
        const seen=await p.evaluate(()=>gateTest.seen);
        script[id].forEach((text,i)=>{
          const got=seen[id+i];
          assert.equal(got?.text,text,id+i+' caption');
          // The last sampled frame can fall just short of the cut.
          assert.ok(got.t>=Math.max(2.8,1+text.length/24)-.15,id+i+' lasted '+got.t);
        });
        if(id==='splitPine')await p.waitForSelector('#noticeStack #relicPop.on:has-text("Gate reward")');
      };
      const wave=async n=>{
        await p.waitForFunction(n=>gateTest.state().count===n,n);
        const s=await state();
        console.log(width,s.id,s.count,s.card);
      };
      const down=n=>p.evaluate(n=>gateTest.down(n),n);
      try{
        await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await start();
        if(width===640)await talk('ilsa','s8','offer');
        await stage();await tap('Answer');await film('rollCall');
        await wave(4);
        const cost=await p.evaluate(()=>{
          const g=__r3.scene.getObjectByName('West gate');
          const faces=g.children.reduce((n,o)=>n+o.geometry.attributes.position.count/3,0);
          return [g.children.filter(o=>o.visible).length,faces];
        });
        console.log('Visible arch meshes and total incl shield triangles',cost);
        assert.equal(cost[0],3);assert.ok(cost[1]<5000);
        await p.waitForTimeout(1100);await snap('battle');await down(1);
        await p.reload();await start();
        assert.equal((await state()).record.s8.watch.mask,1);
        await stage();await tap('Resume');await wave(3);
        await down();await wave(5);await down(2);
        await stage(131);assert.equal((await state()).count,0);
        await stage();await tap('Resume');await wave(3);
        await down();await wave(1);await p.waitForTimeout(350);await snap('vey');
        await p.evaluate(()=>gateTest.faceVey());
        await p.tap('#bAtk');
        await p.waitForFunction(()=>gateTest.state().hurt);
        await down();
        await film('splitPine');assert.equal((await state()).rift,1);
        await talk('ilsa','s8','ready');await talk('pell','s9','offer');
        await stage(31,.19);await tap('Listen');assert.equal((await state()).active,undefined);
        await stage();await tap('Defend');await film('noonBell');
        await wave(4);await down();await wave(5);await down(2);
        await p.reload();await start();await stage(31,.19);
        await tap('Resume');await wave(3);await down();
        await wave(5);await down();await film('threeCrosses');
        await talk('pell','s9','ready');
        await p.reload();await start();
        const s=await state();
        assert.deepEqual([s.sign,s.record,s.id,s.done.s8,s.done.s9,s.rift,s.raid],['moon',{errand:{base:8}},'s10',1,1,1,3]);
        assert.deepEqual(errors,[]);
        console.log(width,'Both encounters, retreat, partial waves, timed films and turn-ins passed.');
      }catch(e){console.error(e,await state().catch(()=>null));await snap('fail');throw e}
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
