// Disposable mobile saves. Only stage the combatants and their attacks in
// the test page. Use the real combat tick, controls, story return and save.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const mode of ['resume','boss','retry']){
      if(process.argv[2]&&process.argv[2]!==mode)continue;
      const wide=mode==='boss';
      const page=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>errors.push('page '+e.message));
      page.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push('console '+m.text())});
      page.setDefaultTimeout(16000);
      await page.route('https://**',r=>r.abort());
      await page.route('**/js/game.js*',async r=>{
        const res=await r.fetch();
        await r.fulfill({response:res,body:await res.text()+`
          window.rally={
            start(){
              enemies.length=0;
              spawnT=90;
              Object.assign(P,{iT:0,ward:0,rollT:0,aimT:0,angle:0,stam:100,atkCd:0});
            },
            incoming(){
              this.start();
              this.before=P.hp;
              $('#bUse').addEventListener('pointerdown',()=>{
                this.wolf=Object.assign(mkEnemy('wolf',P.x+28,P.y),{state:'lunge',st:.48,la:Math.PI,rare:true});
                enemies.push(this.wolf);
                P.target=this.wolf;
                orbs.push({x:P.x-54,y:P.y-12,vx:75,vy:0,life:2,dmg:12,fire:true});
              },{once:true,capture:true});
            },
            setup(){
              this.start();
              outer:for(let j=0;j<24;j++)for(let i=-5;i<=4;i++){
                const x=(440.5+i)*T,y=(214.4+j/2)*T;
                let ok=true;
                for(let dx=0;dx<110;dx+=2)for(const dy of [-18,-12,-6,0])
                  if(blocked(x+dx,y+dy,4))ok=false;
                if(ok&&!nearWard(x,y,5)){P.x=x;P.y=y;break outer}
              }
              summonBoss();
              if(!boss)throw Error('No open ground');
              this.foe=boss;this.bag=P.stats.relics?.bag?.length||0;
              Object.assign(boss,{x:P.x+52,y:P.y+8,hp:200,max:200,atkT:90});
            },
            retry(){
              // Cross the ward with an active ring, then return after the
              // retreat delay. Only the boss's own projectiles should vanish.
              const {x,y}=P,zone=world.wards.zones[0];
              hitBoss(101);hitBoss(1);
              const adds=enemies.filter(e=>e.fromBoss).length;
              fireRing(6,1);
              const ember={x,y,vx:0,vy:0,fire:true,life:1};
              orbs.push(ember);
              P.x=zone.x*T;P.y=zone.y*T;updateClock(0);
              const retreated=!boss&&orbs.length===1&&orbs[0]===ember&&clock.hollowAt>time;
              P.x=x;P.y=y;orbs.length=enemies.length=0;
              clock.hollowAt=time-.01;updateClock(0);
              this.foe=boss;
              return {retreated,adds,health:boss?.hp,max:boss?.max,rage:boss?.rage,kills:P.bossKills};
            },
            charm(){
              this.start();
              equip('charm',true);
              Object.assign(boss,{x:P.x+42,y:P.y+8,charge:{kind:'ring',t:90,max:90}});
              hitBoss(boss.hp-1);
              enemies.length=0;
            },
            lineUp(){
              this.start();
              this.front=Object.assign(mkEnemy('slime',P.x+22,P.y-6,true),{hp:200,max:200,stun:60});
              enemies.push(this.front);
              Object.assign(boss,{x:P.x+52,y:P.y+8,charge:{kind:'slam',t:90,max:90}});
            },
            finish(){
              enemies.length=0;
              fireRing(4,1,0);
              hitBoss(500);
              return this.read();
            },
            read(){
              const b=this.foe;
              return {button:document.querySelector("#bAtk").className,hp:P.hp,before:this.before,tracked:!!P.target&&P.target===this.wolf,
                wolf:!!this.wolf&&enemies.includes(this.wolf),away:P.stats.lostForest.away,
                phase:b?.phase,hollow:b?.hp,rage:b?.rage,front:this.front?.hp,adds:enemies.filter(e=>e.fromBoss).length,
                grant:(P.stats.relics?.bag?.length||0)-(this.bag||0),damage:b?.meter?.you,orbs:orbs.length,bossKills:P.bossKills,shots:P.stats.shots,draw:P.bowT,
                blocked:blocked(P.x,P.y,4),ward:warded(),weapon:wepId()};
            }
          };`});
      });
      await page.addInitScript(wide=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const f={campaign:true,edition:1,age:12,mode:'standard',step:wide?5:2,away:true,
          seen:{measure:true},dawn:{intro:1,road:1},household:{response:'warn',escape:'outside',tug:true}};
        if(wide)Object.assign(f,{awakened:true,defeated:true,seen:{measure:true,farewell:'wick'}});
        const stats={lostForest:f,relics:{bag:[],eq:{},seeded:true,nid:1,applied:0,shine:600},wep:{cur:'bow',own:['fist','blade','bow','charm']},festDay:new Date().toDateString()};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.45*16,y:210.5*16,hp:118,maxHp:118,
          food:96,warm:98,name:'Ash',lvl:4,xp:1,day:1,t:.25,inv:{wood:7},stats}));
      },mode!=='resume');
      const start=async()=>{
        await page.tap('#start.ready #tapGo');
        await page.waitForSelector('#boot',{state:'hidden'});
        await page.waitForFunction(()=>window.rally&&!__game.paused);
        await page.waitForTimeout(450);
      };
      const state=()=>page.evaluate(()=>rally.read());
      const shot=async id=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+mode+'-'+id+'.jpg'})};
      try{
        await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await start();
        if(mode==='resume'){
          await page.evaluate(()=>rally.incoming());
          await page.tap('#bUse:has-text("Resume story")');
          await page.waitForFunction(()=>!__game.P.stats.lostForest.away);
          await page.waitForTimeout(1250);
          const after=await state();console.log(mode,after);await shot('after');
          assert.equal(after.hp,after.before);
          assert.ok(!after.wolf&&!after.tracked&&!after.orbs);
          assert.match(await page.innerText('#quest'),/Tug once more/i);
          await page.reload();await start();
          assert.match(await page.innerText('#quest'),/Tug once more/i);
          assert.equal((await state()).hp,after.before);
        }else if(mode==='retry'){
          await page.evaluate(()=>rally.setup());
          await page.waitForFunction(()=>rally.read().phase==='fight');
          const retry=await page.evaluate(()=>rally.retry());
          console.log('retry',retry);
          assert.equal(retry.adds,3);
          assert.equal(retry.retreated,true);
          assert.ok(retry.max>0&&retry.health===retry.max);
          assert.equal(retry.rage,false);
          assert.equal(retry.kills,0);
          await page.waitForFunction(()=>rally.read().phase==='fight');
          await page.evaluate(()=>rally.charm());
          await page.waitForTimeout(650);
          await page.tap('#bAtk');
          await page.waitForFunction(()=>rally.read().phase==='fade');
          await shot('fade');
          await page.waitForFunction(()=>rally.read().bossKills===1);
          await page.waitForTimeout(2900);
          assert.equal((await state()).grant,1);
          assert.match(await page.innerText('#relicPop'),/Boss reward/i);
        }else{
          await page.evaluate(()=>rally.setup());
          await page.waitForFunction(()=>rally.read().phase==='fight');
          await page.waitForTimeout(600);
          await page.evaluate(()=>rally.lineUp());
          await shot('aim');
          await page.keyboard.down('j');
          try{await page.waitForFunction(()=>rally.read().draw>1.1)}
          finally{await page.keyboard.up('j')}
          await page.waitForFunction(()=>rally.read().shots>0);
          await page.waitForTimeout(500);
          const hit=await state();console.log(mode,hit);await shot('pierce');
          assert.ok(hit.hollow<200&&hit.front<200);
          assert.equal(hit.hollow,hit.front);
          const end=await page.evaluate(()=>rally.finish());console.log(mode,end);
          await page.waitForFunction(()=>rally.read().bossKills===1);
          const cleared=await state();
          await page.reload();await start();
          const saved=await state();console.log('reloaded',saved);
          assert.equal(end.phase,'fade');
          assert.equal(end.hollow,0);
          assert.equal(end.damage,200);
          assert.equal(end.rage,false);
          assert.equal(end.adds,0);
          assert.equal(end.orbs,0);
          assert.equal(saved.bossKills,1);
          assert.equal(cleared.grant,1);
          assert.equal(saved.grant,1);
          assert.doesNotMatch(hit.button,/ctr|fin/);
        }
        assert.deepEqual(errors,[]);console.log(mode,'passed');
      }catch(e){console.error(mode,e,errors,await state());await shot('failure');process.exitCode=1}
      finally{await page.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
