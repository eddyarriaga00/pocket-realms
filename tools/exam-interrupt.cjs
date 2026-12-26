// Isolated mobile saves. Walk up to fixtures directly and use the live buttons.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [id,state,x,y] of [
      ['revise',{step:18,age:18,answer:'count',score:95,seasons:true,line:1,dialogueStop:'revise',seen:{board:'five'}},418.2,196.5],
      ['watch',{step:19,age:18,publicExam:true,line:1,dialogueStop:'watch',seen:{cart:'wait'}},416.5,208.6],
      ['snag',{step:19,age:18,publicExam:true,interlude:true,line:1,dialogueStop:'snag',seen:{cart:'wait'}},416.5,214.4],
      ['escort',{step:19,age:18,interlude:true,line:1,dialogueStop:'escort',seen:{watch:'rope'}},416.5,208.6],
      ['review',{step:20,age:18,score:'96',seen:{promiseHome:'letters'}},418.2,196.5],
      ['stale',{step:20,age:18,score:96,seen:{review:'pairs'},line:0,interlude:true,dialogueStop:'review'},418.2,196.5],
      ['award',{step:20,age:18,score:98,seen:{review:'names'},line:1,dialogueStop:'award'},416.5,193],
      ['meal',{step:20,age:18,score:98,publicExam:true,seen:{promiseHome:'visits'},line:1,interlude:true,dialogueStop:'lastMeal'},414.5,196.5],
      ['boots',{step:20,age:18,score:96,publicExam:true,family:'accept',seen:{award:true},dawn:{intro:1,road:1,visits:{boots:1,mend:1,broth:1,watch:1}}},414.5,196.5],
      ['walk',{step:20,age:18,line:1,dialogueStop:'walk',seen:{award:true}},416.6,199.7],
    ]){
      if(process.argv[2]&&!process.argv.slice(2).includes(id))continue;
      const p=await browser.newPage({viewport:['snag','revise','review','meal'].includes(id)?{width:435,height:640}:{width:640,height:435},
        hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.setDefaultTimeout(20000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(({x,y,state})=>{
        const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,mode:'standard',age:12,cuts:3,dawn:{intro:1,road:1},...state};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:x*16,y:y*16,hp:51,maxHp:100,
          food:70,warm:80,inv:{wood:7},lvl:6,floor:1,t:.31,day:2,stats:{lostForest}}));
      },{x,y,state});
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
      };
      const read=()=>p.evaluate(()=>__game.P.stats.lostForest);
      const quest=text=>p.waitForSelector('#quest:has-text("'+text+'")');
      const use=text=>p.tap(':is(#bUse,#useMore button):has-text("'+text+'")');
      const choose=text=>p.tap('#forestScene footer button:has-text("'+text+'")');
      if(process.env.GENTLE)await p.addInitScript(()=>localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true})));
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();

      // Leo stands across the 1.65 m trestle with a stool on either side.
      const actor={snag:'Waggoner',watch:'Sen',meal:'Leo',walk:'Amelia'}[id];
      if(actor)await p.waitForFunction(name=>[...__r3.chars].some(([a,c])=>
        a.name===name&&c.ch.root.visible&&Math.hypot(c.px-__game.P.x,c.py-__game.P.y)<(name==='Leo'?2.2:2)*16),actor);
      const next=()=>p.locator('#forestScene footer button').first().tap();
      const expectLine=async pattern=>{
        await p.waitForSelector('#forestScene p');
        assert.match(await p.innerText('#forestScene p'),pattern,id);
      };
      const supper=async (beat,prop)=>{
        await p.waitForFunction(beat=>document.querySelector('#forestScene[open]')?.roomShot?.id===beat,beat);
        const sample=await p.evaluate(prop=>{
          const d=document.querySelector('#forestScene');
          d.pageStart=performance.now()-1300;
          __r3.render();
          const stage=__r3.scene.getObjectByName('Family letter');
          const save=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
          const actors=[...__r3.chars].filter(([a,c])=>c.ch.root.visible);
          const model=stage.parent.getObjectByName(prop);
          const hand=(actor,side)=>actors.find(([a])=>a.name===actor)[1].ch.bones['DEF-hand'+side].getWorldPosition(stage.position.clone());
          let gap=0;
          if(d.roomShot.id==='flip'){
            const h=stage.worldToLocal(hand('Lily','L'));
            gap=Math.hypot(Math.max(0,Math.abs(h.x)-.15),Math.max(0,Math.abs(h.y)-.185),h.z);
          }
          if(prop==='Arlen pen')gap=hand('Aster','L').distanceTo(model.getWorldPosition(stage.position.clone()));
          if(prop==='Third bell spoon')gap=hand('Elena','R').distanceTo(model.getWorldPosition(stage.position.clone()));
          return [__game.room.chapter,actors.map(([a])=>a.name).sort(),model?.visible,stage.rotation.y,
            d.scrollWidth<=d.clientWidth+1,save.x/16,save.y/16,save.stats.lostForest.line,d.pageIndex,gap];
        },prop);
        assert.deepEqual(sample.slice(0,3),['washHome',['Amelia','Aster','Daniel','Elena','Leo','Lily'],true]);
        if(beat==='flip')assert.ok(sample[3]>0&&sample[3]<Math.PI);
        else assert.equal(sample[3],Math.PI);
        assert.ok(sample[4]&&Math.hypot(sample[5]-414.5,sample[6]-196.5)<1,'supper checkpoint '+sample);
        assert.equal(sample[7],sample[8]);
        assert.ok(sample[9]<.105,'prop out of hand '+sample);
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-'+beat+'.jpg'});
      };
      if(id==='boots'){
        await use('Share');
        await supper('flip','Family letter');
        await next();await supper('leo','Arlen ink');
        await next();await supper('elena','Third bell spoon');
        await next();await supper('daniel','Arlen satchel');
        await next();await supper('watch','Six supper settings');
        await next();await supper('boots','Arlen boots');
        await p.reload();await start();await expectLine(/copper/);
        await supper('boots','Arlen coin');
        await next();await supper('sign','Arlen pen');
        await choose('Add your name');
        await quest('Half a desk');
        await p.reload();await start();await quest('Half a desk');
        const f=await read();
        assert.deepEqual([f.seen.lastMeal,f.family,f.score],['name','accept',96]);
        assert.ok(!await p.evaluate(()=>__game.room.inside));
      }else if(id==='review'){
        await use('Defend');
        await choose('roster');
        await quest('The public register');
        await p.reload();await start();
        await quest('The public register');
        const f=await read();
        assert.deepEqual([f.score,f.seen.review],[96,'names']);
      }else if(id==='stale'){
        await quest('The public register');
        assert.equal(await p.locator('#forestScene').count(),0);
        await p.evaluate(()=>Object.assign(__game.P,{x:416.5*16,y:193*16}));
        await use('Read');
        await expectLine(/One to help/);
      }else{
        await expectLine({
          revise:/Five counters/,watch:/Sen snaps/,snag:/driver lifts/,escort:/hauls in the rope/,
          award:/First overall/,meal:/left room for yours/,walk:/Sen has tucked/
        }[id]);
        const f=await read();
        assert.equal(f.dialogueStop,state.dialogueStop);
        assert.equal(f.line,1);
        if(id==='meal'){
          await supper('leo','Family letter');
          await next();await supper('elena','Arlen dumpling');
          for(let i=0;i<3;i++)await next();
          await p.reload();await start();await supper('sign','Arlen pen');
          await choose('Draw');
          await quest('Half a desk');
          assert.equal((await read()).seen.lastMeal,'draw');
        }else if(id==='watch'){
          await choose('rope');
          await quest('A sleeve in the thorns');
          assert.equal((await read()).seen.watch,'rope');
        }else if(id==='walk'){
          assert.equal(f.seen.lastMeal,undefined);
          await next();await next();
          await quest('Enter Aetheris');
        }else if(id==='award'||id==='revise'){
          await next();
          await quest(id==='award'?'One last supper':'Signal the last cart');
        }
      }
      assert.equal(await p.evaluate(()=>__game.P.inv.wood),7);
      assert.deepEqual(errors,[]);
      console.log('Restored exam',id,p.viewportSize());
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
