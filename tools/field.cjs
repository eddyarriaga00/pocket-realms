// Exercise the actual game UI in isolated saves without booting a GPU.
const assert = require('node:assert/strict');
const engine = require('playwright')[process.env.BROWSER || 'chromium'];
(async()=>{
  const browser = await engine.launch();
  try {
    for (const [width,height] of [[320,568],[390,844]]) {
      // On HTTPS the production service worker can bypass the renderer stub.
      const p = await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.setDefaultTimeout(12000);
      await p.route('**/world3d.js*',r=>r.fulfill({contentType:'text/javascript',body:'export function createR3D(){return new Promise(()=>{})}'}));
      await p.route('**/game.js*',async r=>{
        const res=await r.fetch();
        await r.fulfill({response:res,body:await res.text()+`
          beginJourney(); $('#boot').style.display='none';
          nq().on.s1={base:0};
          Object.assign(P.inv,{wood:18,stone:12});
          window.field={P,npcs,openChest,closeChest,openJobs,closeJobs,toggleBuild,openJournal,toggleBag,openTalk,closeTalk,questTarget,markOf,setMark,die,updateSurvival,get grave(){return grave;}};
          toggleBag(true,"status");`});
      });
      // New journeys open at age seven. This suite exercises an existing
      // Classic slot, including its manual checkpoint and legacy loadouts.
      await p.addInitScript(()=>localStorage.setItem('pocketrealms.save.v2',JSON.stringify({
        v:3,wv:3,floor:1,name:'Aster',x:2824,y:3020,hp:100,maxHp:100,
        food:80,warm:80,lvl:8,xp:12,day:4,t:.3,inv:{coin:50},stats:{festDay:new Date().toDateString()}
      })));
      await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
      const tap=s=>p.locator(s+":visible").first().tap();
      const snap=async name=>{
        if(process.env.SHOTS) {await p.waitForTimeout(240);await p.screenshot({path:process.env.SHOTS+'/'+name+width+'.png'});}
      };
      await tap('#start.ready #tapGo');
      await p.waitForFunction(()=>window.field);
      for(const name of ['growth','record','quests']){
        await tap('[data-value="'+name+'"]');
        assert.ok(await p.locator('#tabbody .sec:visible').count());
      }
      assert.equal(await p.locator('.qlog').count(),1);
      await tap('[data-tasks]'); await tap('[data-jtrack=s1]');
      assert.equal(await p.evaluate(()=>field.P.stats.trackedQuest),'s1');
      assert.ok(await p.evaluate(()=>!!field.questTarget()));
      await tap('[data-meet=bram]');
      assert.equal(await p.evaluate(()=>field.markOf().label),'Old Bram');
      await p.evaluate(()=>{field.setMark(null);field.toggleBag(true)});
      await tap('[data-tab=items]'); await tap('[data-value=food]');
      assert.equal(await p.locator('[data-item=wood]').count(),0);
      await tap('[data-value=all]');await tap('[data-item=wood]');
      await tap('[data-recipe=pick]'); await tap('[data-plan=pick]');
      await tap('[data-part=stone]'); await tap('[data-findmat=stone]');
      assert.equal(await p.evaluate(()=>field.markOf().field),'material');
      await p.evaluate(()=>{field.setMark(null);field.openJournal('tasks')});
      await snap('tasks');
      await tap('[data-recipe=pick]');await tap('[data-craft=pick]');
      assert.deepEqual(await p.evaluate(()=>[field.P.pick,field.P.inv.stone,!!field.P.stats.recipe]),[true,7,false]);
      await tap('[data-tab=arts]');await tap('[data-store=A]');
      await tap('[data-id=comet][data-slot="1"]'); await tap('[data-store=B]'); await tap('[data-apply=A]');
      assert.equal(await p.evaluate(()=>field.P.slots[0]),'comet');
      await tap('[data-tab=feats]');await tap('[data-value=next]');
      assert.equal(await p.locator('.feat.got').count(),0);
      await tap('[data-tab=system]');
      await tap('[data-value=controls]');await snap('controls');
      await tap('[data-value=account]');await tap('[data-checkpoint]');
      assert.match(await p.textContent('#saveState'),/Saved at/);
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')).stats.kits.B[1]),'comet');
      await p.evaluate(()=>{field.toggleBag(false);const n=field.npcs.find(n=>n.id==='pell');Object.assign(field.P,{x:n.x,y:n.y});field.openTalk(n)});
      await tap('[data-talk=shop]');await tap('[data-value=sell]');await tap('[data-sell=wood]');
      await tap('[data-value=back]');await tap('#talk [data-back=wood]');
      assert.equal(await p.evaluate(()=>field.P.inv.wood),14);
      await p.evaluate(()=>{
        field.closeTalk();
        field.box={x:field.P.x,y:field.P.y,inv:{}};
        field.openChest(field.box);
      });
      await tap('[data-value=half]');await tap('#chestBag [data-store=wood]');
      assert.equal(await p.evaluate(()=>field.box.inv.wood),7);
      await tap('[data-value=one]');await tap('[data-take=wood]');
      assert.equal(await p.evaluate(()=>field.box.inv.wood),6);
      await snap('chest');
      await tap('[data-stack=store]');
      assert.deepEqual(await p.evaluate(()=>[field.box.inv.wood,field.P.inv.stone]),[14,7]);
      await tap('[data-stack=take]');await tap('#chestClose');
      await p.evaluate(()=>field.openJobs({x:field.P.x,y:field.P.y}));
      await snap('jobs');await tap('#jobClose');
      await p.evaluate(()=>field.toggleBuild(true));
      await tap('[data-group=home]');await tap('[data-piece=remove]');await snap('build');
      assert.ok(await p.evaluate(()=>document.querySelector('[data-piece=remove]').getBoundingClientRect().right<=innerWidth));
      await tap('#buildbar [data-done]');
      await p.evaluate(()=>field.die());
      await p.waitForSelector('#dead.on');await p.waitForTimeout(400);await snap('dead');
      assert.ok(await p.evaluate(()=>document.querySelector('#respawn').getBoundingClientRect().bottom<=innerHeight));
      await tap('#respawn');
      assert.equal(await p.evaluate(()=>field.markOf()?.field),'grave');
      await p.evaluate(()=>{Object.assign(field.P,{x:field.grave.x,y:field.grave.y});field.updateSurvival(0)});
      assert.deepEqual(await p.evaluate(()=>[field.markOf(),field.P.inv.wood]),[null,14]);
      assert.equal(await p.evaluate(()=>!!window.__r3),false,'A real renderer bypassed the test stub');
      assert.equal(await p.evaluate(()=>JSON.parse(render_game_to_text()).failures),0);
      assert.deepEqual(errors,[]);
      console.log(width,'field menus, quest, crafting, loadouts, shops, save and recovery passed');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
