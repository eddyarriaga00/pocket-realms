// Isolated mobile save. Stage walks to each door and service desk.
const assert=require('node:assert/strict');
const {webkit}=require('playwright');
const floor=Number(process.env.FLOOR||2),tide=floor===3,garden=floor===5,prism=floor===4;
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  for(const width of [435,640]){
   const p=await b.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   p.setDefaultTimeout(20000);
   const errors=[];
   p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
   p.on('console',m=>{if(/frame failed|shader error|Save could not load/i.test(m.text()))errors.push(m.text())});
   await p.route('https://**',r=>r.abort());
   await p.route('**/game.js*',async r=>{
    const response=await r.fetch();
    await r.fulfill({response,body:await response.text()+`
      window.vTest={
        summary(){return [gateAt(),world.town?.timber,r3.perf(),collectPins().map(v=>v[3]),gpsPlaces().map(v=>v.name)]},
        door(k){const h=world.town.houses.find(h=>h.kind===k);Object.assign(P,h.door);r3.recentre();const a=useAction();return [a?.k,a?.sub,blocked(P.x,P.y,5)]},
        exit(){const v=ROOM.view();Object.assign(P,{x:(v.x+7)*T,y:(v.y+9.2)*T,angle:-Math.PI/2})},
        inside(){return ROOM.view()?.L.kiln},
        service(k){
          const v=ROOM.view();
          const [,x,y,,d]=v.L.pieces.find(p=>p[5].act?.do===(k.startsWith('menu:')?k:'legacy:'+k));
          Object.assign(P,{x:(v.x+x)*T,y:(v.y+y+d/2+.41)*T});r3.recentre();
          return ROOM.action()?.act.do;
        },
        writ(remove){
          const e=enemies.find(e=>e.kilnWrit&&!e.dead);
          if(remove&&e){e.dead=true;CIVIC.tick()}
          return [!!e,e&&warded(e),P.stats.civic.bounty,P.stats.civic.caught||0];
        },
        resolveWrit(){
          const e=enemies.find(e=>e.kilnWrit&&!e.dead);
          if(!e)throw Error('Missing target after returning');
          damage(e,9999,0);CIVIC.tick();CIVIC.tick();
          return [P.stats.civic.caught,P.stats.civic.bounty];
        },
        testRaid(){
          if(!raid)startRaid();
          raidTick(5.1);updateEnemies(.04);
          const wave=enemies.filter(e=>e.raid&&!e.dead);
          return [!!wave.length,wave.every(e=>!warded(e)),dist(raidAt(),P)>440];
        },
        state(){return [FLOOR,!!P.stats.nq.on[FLOOR===5?"s42":FLOOR===4?"s31":FLOOR===3?"s21":"s11"],P.stats.lostForest.signature,P.stats.civic?.books]}
      };
    `});
   });
   await p.addInitScript(floor=>{
    const garden=floor===5,prism=floor===4,tide=floor===3;
    const key='pocketrealms.save.v2';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
     v:3,wv:3,name:'Aster',x:garden?2360:prism?2520:tide?2648:3240,y:garden?3734:prism?3414:tide?3814:3126,hp:170,maxHp:170,food:90,warm:100,inv:{wood:7,tonic:3},
     lvl:7,floor,blade:3,t:.28,day:3,stats:{
      lostForest:{campaign:true,edition:1,mode:'standard',age:18,step:21,done:true,college:true,seen:{dispatch:'line'},signature:'moon'},nq:{done:{[garden?"s41":prism?"s30":tide?"s20":"s10"]:1},on:{}}}}));
   },floor);
   const start=async()=>{
    await p.tap('#start.ready #tapGo');
    await p.waitForSelector('body.playing #boot.out',{state:'attached'});
   };
   const state=()=>p.evaluate(()=>vTest.state());
   const snap=async n=>{
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+width+'-'+n+'.png'});
   };
   const talk=async decline=>{
    await p.evaluate(actor=>{
      const n=__game.npcs().find(n=>n.id===actor);
      Object.assign(__game.P,{x:n.x+16,y:n.y+15});
      __game.openTalk(n);
    },garden?'ada':prism?'sable':tide?'wren':'vara');
    assert.deepEqual(await p.evaluate(()=>__game.cineS),{q:garden?'s42':prism?'s31':tide?'s21':'s11',st:'offer'});
    if(decline){await p.waitForTimeout(1350);await snap(garden?'Ada':prism?'Sable':tide?'Wren':'Vara')}
    await p.tap('#cineSkip');
    await p.tap('#talkBtns [data-talk='+(decline?'bye':'accept')+']');
    assert.equal((await state())[1],!decline);
   };
   try{
    await p.goto((process.env.BASE||'http://localhost:8203')+'/play.html');await start();
    await p.waitForTimeout(1300);
    const [gate,kiln,metrics,pins,places]=await p.evaluate(()=>vTest.summary());
    assert.ok(gate&&kiln);
    assert.ok(places.length>=8);
    assert.doesNotMatch([...pins,...places].join(' '),/\b(?:Hotel|Police|Hospital|Metro|ATM|Gas station|Garage|Bus stop|car|truck|Aozora|Sakura)\b/i);
    assert.doesNotMatch(await p.innerText('body'),/food truck|vending machine|car dealer|pickup truck|monorail|taxi rank/i);
    console.log(width,metrics.calls,'draw calls',metrics.triangles,'triangles');
    await snap('market');
    await talk(true);
    await talk(false);
    await p.reload();await start();
    assert.deepEqual((await state()).slice(0,3),[floor,true,'moon']);
    for(const k of ['guild','smith','inn','school','library','hospital','police','tower']){
      const action=await p.evaluate(k=>vTest.door(k),k);
      assert.equal(action[0],'Enter',k);
      assert.equal(action[2],false,k);
      await p.tap('#bUse');await p.waitForTimeout(425);
      await p.waitForFunction(()=>vTest.inside());
      if(['guild','smith'].includes(k))await snap('room-'+k);
      if(k==='inn'||k==='hospital'){
        const action='menu:'+(k==='hospital'?'water':garden?'pear':prism?'star':tide?'heron':'kiln');
        assert.equal(await p.evaluate(d=>vTest.service(d),action),action);
        await p.waitForTimeout(440);await p.tap('#bUse');
        await p.waitForSelector('#roomSheet.open');
        const menu=await p.innerText('#roomSheet');
        assert.match(menu,/mon/);
        assert.doesNotMatch(menu,/[$]|wallet/);
        if(k==='hospital')assert.match(menu,garden?/Balm Ward/i:prism?/Shard Ward/i:tide?/Salt Ward/i:/Burn Ward/i);
        await p.waitForTimeout(350);await snap(k+'-menu');
        assert.equal(await p.evaluate(()=>{
          const btn=document.querySelector('#roomSheet [data-r=buy]');
          const r=btn.getBoundingClientRect();
          return r.top>=0&&r.bottom<=innerHeight&&btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }),true);
        if(k==='inn'){
          await p.tap('#roomSheet [data-r=buy]');
          await p.waitForSelector('#roomSheet.open',{state:'detached'});
        }else await p.tap('#roomSheet [data-r=x]');
        await p.evaluate(()=>vTest.exit());
      }
      if(k==='library'||k==='police'){
        const desk=k==='library'?'Library':'Police';
        assert.equal(await p.evaluate(d=>vTest.service(d),desk),'legacy:'+desk);
        await p.waitForTimeout(500);
        if(k==='police')await snap('watchkeeper');
        await p.tap('#bUse');
        await p.waitForSelector('#civic .cv-card');
        assert.doesNotMatch(await p.innerText('#civic'),/Aozora|GPS|Hoshi|scooter/);
        if(k==='library'){
          await p.tap('[data-book="0"]');await p.tap('[data-book="0"]');
          assert.deepEqual((await state())[3],[0]);
          await p.tap('[data-cvx]');
        }else{
          await p.tap('[data-bounty="tusk"]');
          assert.deepEqual(await p.evaluate(()=>vTest.writ(true)),[true,false,'tusk',0]);
        }
        await p.evaluate(()=>vTest.exit());
      }
      await p.waitForTimeout(320);await p.tap('#bUse');
      await p.waitForFunction(()=>!vTest.inside());
    }
    await p.reload();await start();
    assert.deepEqual(await state(),[floor,true,'moon',[0]]);
    await p.evaluate(()=>vTest.door('police'));
    await p.waitForTimeout(450);await p.tap('#bUse');
    await p.waitForFunction(()=>vTest.inside());
    await p.evaluate(()=>vTest.service('Police'));
    await p.waitForTimeout(480);await p.tap('#bUse');await p.tap('[data-track]');
    await p.evaluate(()=>vTest.exit());
    await p.waitForTimeout(500);await p.tap('#bUse');
    await p.waitForFunction(()=>!vTest.inside());
    assert.deepEqual(await p.evaluate(()=>vTest.resolveWrit()),[1,null]);
    await p.evaluate(()=>vTest.door('smith'));
    assert.deepEqual(await p.evaluate(()=>vTest.testRaid()),[true,true,true]);
    assert.deepEqual(errors,[]);
    console.log(width,garden?'The Spire Garden':prism?'Glassreach':tide?'Tidewood':'Cinderfall','eight doors, the archive and interrupted writ passed');
   }catch(e){await snap('error');console.log(await state(),errors);throw e}
   finally{await p.close()}
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
