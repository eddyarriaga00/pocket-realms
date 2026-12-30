// Isolated partial school saves. Stage the doorway positions, then use
// the normal walk-off, room controls, cutscene buttons and reloads.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [id,state,x,y] of [
      ['spring',{step:14,age:16,family:'time',seasons:true,line:0,dialogueStop:'homework'},416.6,199.7],
      ['correction',{step:15,age:16,cuts:0,line:0,dialogueStop:'correction'},415,205.5],
      ['watch',{step:16,age:17,seasons:true,line:0,dialogueStop:'fever'},414.5,196.5],
      ['cover',{step:16,age:17,seasons:true,line:0,dialogueStop:'fever'},414.5,196.5],
      ['stale',{step:16,age:17,seasons:true,line:1,interlude:true,dialogueStop:'fever',seen:{fever:'watch'}},414.5,196.5],
      ['remedy',{step:16,age:17,seasons:true,interlude:true,line:0,dialogueStop:'remedy'},418.5,202.5],
      ['vigil',{step:16,age:16,seasons:true,line:1,dialogueStop:'vigil',seen:{remedy:'second'}},414.5,196.5],
      ['shift',{step:16,age:17,seasons:true,line:1,dialogueStop:'shift',interlude:true,seen:{fever:'cover',remedy:'second'}},415.4,205.5],
      ['fee',{step:17,age:17,line:1,dialogueStop:'fee',seen:{fever:'watch',shift:true}},414.5,196.5]
    ]){
      if(process.argv[2]&&!process.argv.slice(2).includes(id))continue;
      const p=await browser.newPage({viewport:['spring','remedy','shift','watch'].includes(id)?{width:435,height:640}:{width:640,height:435},
        hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.setDefaultTimeout(20000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(({x,y,state})=>{
        const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,mode:'standard',dawn:{intro:1,road:1},...state};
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
      const next=(text='')=>p.tap('#forestScene footer button'+(text?':has-text("'+text+'")':''));
      const move=(x,y)=>p.evaluate(([x,y])=>{Object.assign(__game.P,{x:x*16,y:y*16,swim:false})},[x,y]);
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();
      const actor={spring:'Amelia',correction:'Leo',remedy:'Elena',shift:'Amelia'}[id];
      if(actor)await p.waitForFunction(name=>[...__r3.chars].some(([a,c])=>
        a.name===name&&c.ch.root.visible&&Math.hypot(c.px-__game.P.x,c.py-__game.P.y)<2*16),actor);
      try{
        if(id==='watch'||id==='cover'){
          const watch=id==='watch';
          const stage=async (name,prop,actor,hand)=>{
            await p.waitForFunction(([name,prop])=>{
              const d=document.querySelector('#forestScene');
              return d?.roomShot?.id===name&&d.roomShot.elapsed>.12&&
                (!prop||__r3.scene.getObjectByName(prop)?.visible);
            },[name,prop]);
            const sample=await p.evaluate(([prop,actor,hand])=>{
              const r=__r3,d=document.querySelector('#forestScene');
              const c=[...r.chars].find(([a,c])=>a.name===actor&&c.ch.root.visible)?.[1];
              const a=new r.T.Vector3(),b=a.clone();
              if(prop){
                r.scene.getObjectByName(prop).getWorldPosition(a);
                c.ch.bones['DEF-hand'+hand].getWorldPosition(b);
              }
              const save=JSON.parse(localStorage.getItem('pocketrealms.save.v2'));
              return [__game.room.chapter,d.scrollWidth<=d.clientWidth+1,!!c,a.distanceTo(b),save.x/16,save.y/16];
            },[prop,actor,hand]);
            assert.deepEqual(sample.slice(0,3),[name==='remedy'?'herbHall':'washHome',true,true]);
            assert.ok(sample[3]<.11,'prop lost its grip '+sample);
            assert.ok(Math.hypot(sample[4]-(name==='remedy'?418.5:414.5),sample[5]-(name==='remedy'?202.5:196.5))<1,'indoor checkpoint '+sample);
            if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-'+name+'.jpg'});
          };
          await stage('cloth','Lily’s folded linen','Lily','L');
          await next();
          if(watch){await p.reload();await start()}
          await stage('joke',null,'Leo');
          await next(watch?'Stay until':'Take Lily');
          await quest('A measured dose');
          await move(418.5,202.5);await use('Fetch');
          if(!watch){await p.reload();await start()}
          await stage('remedy','Elena’s bell medicine','Elena','R');
          await next(watch?'third bell':'second bell');await quest('The third bell');
          await move(414.5,196.5);await use('Sit');
          await stage('spoon','Third bell spoon','Aster','L');
          assert.match(await p.innerText('#forestScene p'),watch?/boots.*both wait/:/changing the sheets.*stops you/);
          await next();
          if(watch){await p.reload();await start()}
          await stage('crust',null,'Leo');
          await next();await quest('Start the night shift');
          await p.reload();await start();await quest('Start the night shift');
          const f=await read();
          assert.deepEqual([f.seen.fever,f.seen.remedy,f.seen.vigil],[id,watch?'third':'second',true]);
          assert.deepEqual(f.dawn.trust,watch?{Leo:1,Elena:1}:{Lily:1});
          assert.equal(await p.evaluate(()=>!!__game.room.chapter),false);
        }else if(id==='spring'){
          await next('Seven posts');await next('Meet at the red post');await quest('Study with Amelia');
          const f=await read();
          assert.deepEqual([f.family,f.seen.homework,f.seen.bench],['time','seven',undefined]);
        }else if(id==='correction'){
          await next('lengths of cord');await next();await quest('The last paper');
          await p.reload();await start();
          const f=await read();
          assert.deepEqual([f.cuts,f.seen.correction,f.seen.span,f.dawn.trust.Leo],[2,'rope',undefined,1]);
          await move(418.2,196.5);await use('Submit');await next();
          await quest('Bring your marks home');
        }else if(id==='stale'){
          await quest('A measured dose');
          assert.equal(await p.locator('#forestScene').count(),0);
          await use('Inside');await quest('Choose Fetch');
          await p.reload();await start();
          await move(418.5,202.5);
          // Let the room prompt switch from the washhouse to the clinic.
          await p.tap('#useMore button:has-text("Infirmary")');await quest('Choose Fetch');
          await p.evaluate(()=>{
            const r=__game.room.view(),a=r.L.house.people.find(a=>a.name==='Elena');
            Object.assign(__game.P,{x:(r.x+a.x+.4)*16,y:(r.y+a.z)*16});
          });
          await use('Elena');
          // Room speech has its own caption. It must leave the objective up.
          await p.waitForSelector('#hearthVoice:has-text("front step")');
          assert.match(await p.innerText('#hearthVoice'),/Elena/);
          assert.match(await p.textContent('#quest'),/Choose Fetch/);
          await p.reload();await start();await use('Fetch');await next('third bell');
          await quest('The third bell');
          assert.equal((await read()).dawn.trust.Elena,1);
        }else if(id==='remedy'){
          await next('second bell');await quest('The third bell');
          await move(416.5,207.98);
          await p.keyboard.down('s');
          try{await p.waitForFunction(()=>__game.P.stats.lostForest.away)}
          finally{await p.keyboard.up('s')}
          await p.reload();await start();
          assert.equal((await read()).storyPlace.label,'The third bell');
          await move(414.5,196.5);await use('Resume story');await use('Sit');
          assert.match(await p.innerText('#forestScene p'),/Lily stops you/);
          await next();await next();await quest('Start the night shift');
          const f=await read();
          assert.deepEqual([f.seen.fever,f.seen.remedy,f.seen.vigil,f.dawn.trust],[undefined,'second',true,undefined]);
        }else if(id==='vigil'){
          assert.equal(await p.evaluate(()=>__game.room.chapter),'washHome');
          assert.match(await p.innerText('#forestScene p'),/crust/);
          await next();await quest('Start the night shift');
          assert.equal((await read()).age,17);
        }else if(id==='shift'){
          assert.match(await p.innerText('#forestScene p'),/other handle/);
          await next();await quest('Earn the examination fee');
          await move(414.5,196.5);await use('Inside');await quest('choose Help');
          assert.equal(await p.evaluate(()=>__game.room.view().L.house.ill),false);
          await p.reload();await start();await move(418.5,202.5);await use('Help');
          assert.match(await p.innerText('#forestScene p'),/morning chores/);
          await next();await next();await quest('Collect the exam fee');
        }else{
          assert.match(await p.innerText('#forestScene p'),/bridge drawings/);
          await next();await next();await quest('Sit the scholarship exam');
          await p.reload();await start();const f=await read();
          assert.deepEqual([f.age,f.seen.fee,f.dialogueStop],[18,true,undefined]);
        }
        assert.equal(await p.evaluate(()=>__game.P.inv.wood),7);
        assert.deepEqual(errors,[]);
        console.log(id,'passed');
      }catch(e){
        console.error(id,errors,await p.evaluate(()=>['#quest','#bUse','#useMore','#forestScene'].map(s=>document.querySelector(s)?.innerText)));
        throw e;
      }
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
