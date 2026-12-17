// Run against a local static server with NODE_PATH pointing to Playwright.
// Fixtures live only in the intercepted module of an isolated browser context.
const assert = require('node:assert/strict');
const engine = require('playwright')[process.env.BROWSER || 'webkit'];
(async () => {
  const browser = await engine.launch();
  try {
    const p = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors = [];
    p.on('console',m=>{if(/Game frame failed|context lost/i.test(m.text())){errors.push(m.text()); console.error(m.text())}});
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    p.setDefaultTimeout(30000);
    await p.route('**/game.js*', async route => {
      const res = await route.fetch();
      await route.fulfill({response:res,body:await res.text()+`
        window.qa = {P,SAVE_KEY,nq,nqProg,questById,openJournal,closeJournal,closeTalk,questTarget,trackRequest,storyNow,renderTalk,
          talk(id) {
            const n = npcs.find(n=>n.id===id);
            Object.assign(P,{x:n.x,y:n.y});
            openTalk(n);
          },
          finish() {
            const check = (v,msg) => { if (!v) throw Error(msg); };
            const all = [...STORY,...requests];
            check(STORY.length===50 && requests.length===50 && questById.size===100,'quest counts');
            check(new Set(all.map(q=>q.title)).size===100,'unique titles');
            check(Object.values(NPC_DEFS).flat().every(n=>n.quests.length===5),'chains');
            closeTalk();
            SET.instant = true;
            const registry = Object.values(NPC_DEFS).flat();
            const click = action => {
              if (cine) $('#cineSkip').click();
              const btn = document.querySelector('[data-talk="'+action+'"]');
              check(btn && !$('#talkBtns').hidden,'missing '+action+' at '+$('#talkName').textContent+' '+$('#talkBtns').textContent);
              btn.click();
            };
            const visit = id => {
              FLOOR = cast.get(id).floor;
              openTalk({...registry.find(n=>n.id===id),x:P.x,y:P.y});
            };
            const before = P.stats.npcDone || 0;
            P.stats.nq = {on:{},done:{}};
            for (const q of all) {
              check(q.goal && !q.goal.includes('undefined') && q.offer && q.wait && q.done && q.gift.every(([k])=>ITEM_NAMES[k]),q.id+' content');
              if(q.ch) check(storyNow()===q,q.id+' order');
              visit(q.from);
              check(npcQuest(talkNpc)===q,q.id+' selected');
              click('accept');
              check(nq().on[q.id],q.id+' active');
              if(q.ch && q.ask) {
                const state = nq().on[q.id];
                nq().on[q.id]={base:0};
                check(nqProg(q)===q.n,q.id+' existing save');
                nq().on[q.id]=state;
              }
              if(q.local) {
                const saved = FLOOR;
                FLOOR = saved===1 ? 2 : 1;
                const prev = nqProg(q);
                if(q.t==='hunt') (P.stats.k ||= {})[q.key]=(P.stats.k[q.key]||0)+1;
                else P.stats[q.local]=(P.stats[q.local]||0)+1;
                localEvent(q.local);
                check(nqProg(q)===prev,q.id+' wrong floor');
                FLOOR=saved;
              }
              if(q.ask) {
                if(q.t==='deliver') P.inv[q.key]=q.qty+1;
                check(nqProg(q)<q.n,q.id+' skipped interviews');
                for (const id of q.contacts) {
                  visit(id);
                  if(cine) $('#cineSkip').click();
                  document.querySelector('[data-request="'+q.id+'"]').click();
                  check($('#talkText').textContent===q.ask[id],q.id+' answer');
                  P.stats.nq = JSON.parse(JSON.stringify(nq()));
                  check(!interviews(talkNpc).includes(q),q.id+' duplicate');
                  closeTalk();
                }
              }
              if(q.t==='deliver') P.inv[q.key]=(q.qty||q.n)+1;
              if(q.t==='hunt') (P.stats.k ||= {})[q.key]=(P.stats.k[q.key]||0)+q.n;
              if(q.t==='build') P.stats.walls+=q.n;
              if(q.t==='survive') P.stats.nights++;
              if(q.counter) {
                check(nqProg(q)<q.n,q.id+' work skipped');
                P.stats[q.counter]=(P.stats[q.counter]||0)+q.qty;
              } else if(q.cnt) {
                const key = q.local || ({s24:'rares',s28:'walls',s36:'sentinels',s38:'raids'})[q.id];
                P.stats[key]=(P.stats[key]||0)+q.n;
              }
              Object.assign(P,{blade:5,plate:true,bossKills:1,maxFloor:5});
              Object.assign(P.stats,{stags:1,partied:true,duels:1,riftEnc:1,pets:['wisp'],trialBest:{1:42,2:42,3:42,4:42,5:42},
                caches:{1:[1,2,3,4,5,6],2:[1,2,3],5:[1,2,3]},tides:1,mirrors:1,lattice:1,rep:400,sk:{wood:200}});
              if(!fires.length) fires.push({x:P.x,y:P.y});
              if(q.id==='s1') {
                for(const piece of ['hbed','chest','plant','shelf','banner','plot','plot']) walls.push({piece,x:P.x,y:P.y});
                while(bots.length<2) bots.push({});
                bots.slice(0,2).forEach(b=>b.party=true);
              }
              visit(q.from);
              check(nqProg(q)===q.n,q.id+' progress '+nqProg(q));
              click(q.choice?'endB':'done');
              check(nq().done[q.id] && !nq().on[q.id],q.id+' completion');
              if(q.t==='deliver') check(P.inv[q.key]===1,q.id+' delivery quantity');
              if(q.choice) check(P.stats.ending==='stay' && $('#talkText').textContent===q.endB,'hold door');
              closeTalk();
            }
            check(P.stats.npcDone-before===100,'reward count');
            delete nq().done.s50;
            nq().on.s50={base:0};
            visit('ada'); click('endA');
            check(P.stats.ending==='step' && $('#talkText').textContent===STORY[49].endA,'step through');
            closeTalk();
            return all.length;
          }
        };`});
    });
    await require('./legacy-slot.cjs')(p);
    await p.goto((process.argv[2]||'http://127.0.0.1:8175')+'/play.html?nodive');
    const tap = s=>p.locator(s).tap({timeout:9000});
    await p.waitForSelector('#start.ready');
    await tap('#tapGo');
    await p.waitForSelector('body.scene');
    await tap('#cineSkip');
    const shot = async name=>{if(process.env.SHOTS){await p.waitForTimeout(420);await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})}};
    await shot('chapter');
    await tap('[data-talk=switch]');
    await tap('[data-talk=accept]');
    assert.ok(await p.evaluate(()=>!!qa.nq().on.i1));
    await p.evaluate(()=>{(qa.P.stats.k ||= {}).slime=10;qa.talk('ilsa')});
    await tap('#cineSkip');await tap('[data-talk=switch]');await tap('[data-talk=done]');
    await p.evaluate(()=>{qa.closeTalk();qa.talk('pell')});
    await tap('[data-talk=shop]');await tap('[data-talk=back]');await tap('[data-talk=accept]');
    await p.evaluate(()=>{qa.trackRequest('p1');qa.talk('bram')});
    assert.equal(await p.evaluate(()=>qa.questTarget()?.id),'bram');
    await tap('[data-request=p1]');
    await shot('interview');
    assert.deepEqual(await p.evaluate(()=>{
      const saved = JSON.parse(localStorage.getItem(qa.SAVE_KEY)).stats;
      return [saved.nq.on.p1.heard.bram,saved.nq.done.i1,saved.trackedQuest];
    }),[1,1,'p1']);
    await tap('[data-talk=bye]');
    await p.setViewportSize({width:320,height:568});
    await p.evaluate(()=>{qa.nq().done.s1=1;qa.nq().done.s2=1;qa.talk('pell')});
    await tap('#cineSkip');await shot('compact');
    await tap('[data-talk=shop]');await tap('[data-talk=back]');await tap('#cineSkip');await tap('[data-talk=switch]');
    await shot('side');
    await p.evaluate(()=>{qa.closeTalk();qa.openJournal('tasks')});
    await p.waitForSelector('#jBody [data-jtrack]');
    await shot('journal');
    await p.evaluate(()=>qa.closeJournal());
    await p.evaluate(()=>{
      qa.P.inv.wood=4;
      qa.P.inv.gel=4;
      qa.nq().on.s3={base:0};
      qa.talk('pell');
    });
    await tap('#cineSkip');
    await tap('[data-talk=switch]');
    await tap('[data-talk=done]');
    assert.deepEqual(await p.evaluate(()=>[qa.P.inv.wood,qa.P.inv.gel,qa.nq().done.p1,!!qa.nq().on.s3,!!qa.P.stats.trackedQuest]),[0,4,1,true,false]);
    await p.evaluate(()=>{qa.closeTalk();qa.talk('pell')});
    await tap('#cineSkip');
    await tap('[data-talk=done]');
    assert.deepEqual(await p.evaluate(()=>[qa.P.inv.gel,qa.nq().done.s3,qa.storyNow().id]),[0,1,'s4']);
    assert.equal(await p.evaluate(()=>qa.finish()),100);
    assert.deepEqual(errors,[]);
    console.log('100 quest hand-ins, both endings, wrong-floor checks, portrait dialogue, shop and interview tracking passed');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
