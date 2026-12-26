// Isolated WebKit fixtures. Use real touch actions, fast-forward combat
// through damage(), then verify the persisted alarm, rewards and relief.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203', shots=process.env.SHOTS;
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const width of [435,640]){
      const page=await browser.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      page.on('console',m=>{if(/frame failed|shader error|context lost/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await page.addInitScript(()=>{
        if(!localStorage.getItem('pocketrealms.save.v2'))localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:214.4*16,hp:118,maxHp:118,
          food:92,warm:99,name:'Ash',lvl:4,xp:1,day:6,t:.25,inv:{wood:7},stats:{festDay:new Date().toDateString(),
            lostForest:{campaign:true,edition:1,age:15,rescue:'bridge',step:11,awakened:true,mode:'standard',done:false,away:true,seen:{farewell:'wrist'}},
            wep:{cur:'blade',own:['blade','fist','bow','twin','charm']}}}));
      });
      await page.route('**/js/game.js*',async r=>{
        const response=await r.fetch();
        await r.fulfill({response,body:(await response.text()).replace('window.__game = {',`
          window.testWatch={
            state:()=>({day:clock.day,book:P.stats.lostForest.roadWatch,action:useAction().k,marks:markOf()?.field,
              mobs:enemies.filter(e=>e.raid&&!e.dead).map(e=>e.watchSlot),raid:!!raid,paid:P.stats.raids||0}),
            talk(id){
              const npc=npcs.find(n=>n.id===id),door=npc.post.site.door;
              Object.assign(P,{x:door.x-13,y:door.y+32,iT:0,swim:false});
              P.angle=-Math.PI/2;camRecentre();openTalk(npc);
            },
            fight(n=20){
              const wave=enemies.filter(e=>e.raid&&!e.dead);
              for(const e of wave.slice(0,n))damage(e,9999,0);
              raidTick(.03);save(true);
            },
            startRaid,save,raidTick,closeTalk,openJournal,closeJournal,use,markOf,clock,
            summary:()=>J_PAGES.tasks(), door:()=>raid.door,field:()=>raid.at,probe:()=>world.sites.slice(2).map(s=>[s.id,watchApproach(s.door)?.slots.length]), seek:()=>watch.pickPost(P.stats.lostForest,world.sites,P),
            clear:()=>endRaid(false),
          };
          window.__game = {`)});
      });
      await page.goto(base+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#boot',{state:'hidden'});
      await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
      await page.waitForTimeout(1600);
      page.setDefaultTimeout(6500);
      const tap=a=>page.tap('[data-talk="'+a+'"]');
      const state=()=>page.evaluate(()=>testWatch.state());
      const shot=async name=>{
        await page.waitForTimeout(300);
        if(shots)await page.screenshot({path:shots+'/'+width+name+'.png'});
      };
      const reload=async()=>{
        await page.reload();
        await page.tap('#start.ready #tapGo');
        await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
        await page.waitForTimeout(600);
      };
      try{
        const id=width===435?'bram':'nettle';
        await page.evaluate(id=>testWatch.talk(id),id);
        const positions=await page.evaluate(()=>testWatch.probe());
        assert.equal(positions.length,6);
        assert.ok(positions.every(([,count])=>count>=8));
        await tap('road-watch');
        await shot('offer');
        await tap('stand-watch');
        await page.waitForTimeout(620);
        await shot('signal');
        assert.equal((await state()).action,'Signal');
        await page.tap('#bUse');
        assert.equal((await state()).book.open.warned,true);
        await page.evaluate(()=>testWatch.openJournal('tasks'));
        await shot('journal');
        await page.tap('[data-watch-road="fight"]');
        await page.waitForFunction(()=>testWatch.state().marks==='roadWatch');
        await page.evaluate(()=>{
          const {x,y,slots}=testWatch.field(),P=__game.P;
          Object.assign(P,{x,y,angle:Math.atan2(slots[0].y-y,slots[0].x-x)});
          __game.recentre();testWatch.raidTick(6);
        });
        await page.waitForTimeout(600);
        await shot('combat');
        assert.equal((await state()).mobs.length,4);
        if(width===435)await page.evaluate(()=>testWatch.fight(1));
        else await page.evaluate(()=>testWatch.save(true));
        await reload();
        const s=await state();
        console.log(width,'resume',s);
        assert.equal(s.book.open.warned,true);
        assert.deepEqual(s.mobs,width===435?[1,2,3]:[0,1,2,3]);
        if(width===435){
          for(let i=1;i<=3;i++){
            const count=await page.evaluate(()=>{__game.P.iT=200;testWatch.raidTick(4);return testWatch.state().mobs.length});
            assert.equal(count,i===1?3:5);
            await page.evaluate(()=>testWatch.fight());
          }
        }else await page.evaluate(()=>testWatch.raidTick(151));
        const region=width===435?'iron':'tide',side=width===435?'work':'care';
        const resolved=await state();
        assert.equal(resolved.raid,false);
        assert.equal(resolved.paid,width===435?1:0);
        assert.equal(resolved.book[region].last.result,width===435?'held':'warned');
        assert.notEqual(resolved.marks,'roadWatch');
        await page.evaluate(id=>testWatch.talk(id),id);
        await tap('road-watch');
        await shot('relief');
        await tap('relief-'+side);
        assert.equal((await state()).book[region].vote,side);
        await reload();
        await page.evaluate(()=>testWatch.startRaid());
        const after=await state();
        assert.equal(after.raid,false);
        assert.equal(after.paid,resolved.paid);
        assert.deepEqual(after.book,{
          ...resolved.book,[region]:{...resolved.book[region],vote:side}});
        await page.evaluate(id=>testWatch.talk(id),id);
        await shot('return');
        await page.evaluate(()=>{testWatch.closeTalk();testWatch.clock.day++;testWatch.startRaid()});
        const automatic=await state();
        assert.ok(automatic.raid);
        await page.evaluate(()=>testWatch.raidTick(181));
        const departed=await state();
        assert.equal(departed.raid,false);
        assert.equal(departed.paid,resolved.paid);
        assert.equal(departed.book[region].vote,side);
        assert.equal(departed.book[region].aid.day,6);
        console.log(width,'passed',after.book);
        assert.deepEqual(errors,[]);
      }catch(e){
        console.error(await state(),await page.locator('#talk').innerText(),errors);
        await shot('problem');throw e;
      }finally{await page.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
