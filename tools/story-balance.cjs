// Compare the same story engagements after a long detour. Only the initial
// positions and save data are staged. Use actual touch controls for rewards.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const id of ['ward','winter','shade','wolf','hardcore','admission']){
      if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
      const wide=id==='ward'||id==='wolf'||id==='hardcore';
      const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block',
        viewport:wide?{width:640,height:435}:{width:435,height:640}});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/Game frame failed|Save could not|shader error/i.test(m.text()))errors.push(m.text())});
      p.setDefaultTimeout(16000);
      await p.route('https://**',r=>r.abort());
      await p.route('**/js/game.js*',async route=>{
        const response=await route.fetch();
        await route.fulfill({response,body:await response.text()+'\nwindow.probe={warded,wildHit,world,partyNear,bonus,SOC};'});
      });
      await p.addInitScript(id=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const winter=id==='winter',wolf=id==='wolf';
        const f={campaign:true,edition:1,age:12,mode:id==='hardcore'?'hardcore':'standard',
          step:winter?5:wolf?7:3,dawn:{intro:1,road:1},seen:{farewell:'wrist'},awakened:true};
        if(winter)Object.assign(f,{defeated:true,cuts:3,winter:{index:1,step:2,beat:2,active:true}});
        if(wolf)Object.assign(f,{rescue:'straps',study:'healing',keepsake:'thread'});
        if(id==='ward')Object.assign(f,{step:15,age:16,seasons:true,away:true,cuts:1});
        if(id==='admission')Object.assign(f,{step:22,age:18,publicExam:true,seen:{dispatch:true,archive:'cuff'}});
        const [x,y]=id==='admission'?[416.5,193]:winter?[437.8,204.5]:wolf?[439.5,242]:[440.5,214.4];
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,x:x*16,y:y*16,name:'Ash',floor:1,t:.31,day:120,
          lvl:winter?4:1,xp:winter?115:0,hp:91,maxHp:118,food:92,warm:92,blade:winter?'2':wolf?9:1,
          inv:{wood:7},stats:{lostForest:f,wep:{own:['blade','fist'],cur:'blade'}}}));
      },id);
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
        await p.waitForTimeout(450);
      };
      const state=()=>p.evaluate(()=>{
        const {lvl,xp,maxHp,blade,stats}=__game.P;
        const foe=__game.G3.enemies.find(e=>e.forestShade&&!e.dead);
        return [lvl,xp,maxHp,blade,stats.lostForest.step,stats.lostForest.winter?.tea,foe?.max];
      });
      const shot=async()=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'.jpg'})};
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();
      console.log(id,'loaded',await state());
      if(id==='ward'){
        const result=await p.evaluate(()=>{
          const {P}=__game,{world,warded,wildHit}=probe;
          const test=(x,y)=>{
            Object.assign(P,{x:x*16,y:y*16,iT:0});
            const before=P.hp,safe=warded();
            wildHit(10,P.x-14,P.y);
            return [safe,P.hp<before];
          };
          const zone=world.wards.zones[0];
          return [test(zone.x,zone.y),test(416.5,199),test(440.5,214.4),P.stats.lostForest.cuts];
        });
        console.log('Town, home, wild, cuts',result);
        assert.deepEqual(result,[[true,false],[true,false],[false,true],1]);
      }else if(id==='admission'){
        await shot();
        assert.match(await p.innerText('#quest'),/letter for Ilsa/i);
        await p.tap('#bUse:has-text("Collect")');
        await p.waitForSelector('#forestScene p');
        await p.tap('#forestScene footer button');
        await p.waitForFunction(()=>__game.P.stats.lostForest.done);
        const result=await state();
        await p.reload();await start();
        assert.deepEqual(await state(),result);
        assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.seen.archive),'cuff');
      }else if(id==='winter'){
        const award=await p.evaluate(()=>Math.round(18*(1+.1*probe.partyNear())*(1+(probe.bonus('xp')+probe.SOC.xpBonus())/100)));
        await p.tap('#useMore button:has-text("Heat")');
        await p.waitForFunction(()=>__game.P.stats.lostForest.winter.index===2);
        const result=await state();
        console.log(id,'reward',result);
        await p.reload();await start();await shot();
        assert.deepEqual(await state(),result);
        assert.deepEqual(result.slice(0,6),[5,award-15,124,2,5,2]);
      }else{
        await p.waitForFunction(()=>__game.G3.enemies.some(e=>e.forestShade&&!e.dead));
        await shot();
        assert.equal((await state())[6],id==='hardcore'?46:id==='wolf'?8:6);
        if(id!=='hardcore'){
          const scene=p.locator('#forestScene[open]');
          for(let i=0;i<24&&!await scene.count();i++){
            try{await p.tap('#bAtk',{timeout:1200})}
            catch(e){if(!await scene.count())throw e}
            await p.waitForTimeout(240);
          }
          await scene.waitFor({timeout:3000});
          const result=await state();
          assert.equal(result[4],id==='wolf'?8:4);
          assert.ok(result[1]>0);
          await p.reload();await start();await scene.waitFor();
          assert.deepEqual(await state(),result);
          if(id==='wolf')assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.rescue),'straps');
        }
      }
      assert.deepEqual(errors,[]);
      await p.close();
      console.log(id,'passed');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
