// Run against tools/serve.py. Test the actual game module with deterministic ticks.
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage({isMobile:true, hasTouch:true, viewport:{width:390,height:844}});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route('**/world3d.js*', r => r.fulfill({contentType:'text/javascript', body:'export function createR3D(){return new Promise(()=>{})}'}));
    await p.route('**/game.js*', async r => {
      const res = await r.fetch();
      await r.fulfill({response:res, body:await res.text() + '\nbeginJourney();window.testWard={update,warded,cityGuard,updateEnemies,wildHit,echoAct,echoTick,openTalk,closeTalk,recordHunt,markOf,closePhone,dash,summonBoss,updateClock,get boss(){return boss}};'});
    });
    // The city ward and Echo tests start at the pre-Eclipse city spawn.
    await require('./legacy-slot.cjs')(p);
    await p.goto((process.argv[2] || 'http://127.0.0.1:8175') + '/play.html?nodive',{waitUntil:'domcontentloaded'});
    await p.click('#tapGo');
    await p.waitForFunction(()=>!!window.testWard);
    console.log(await p.evaluate(() => {
      const g = window.__game, w = window.testWard, { P, BRAWL } = g;
      const check = (ok, msg) => { if (!ok) throw Error(msg); };
      P.iT = 0;
      const hp = P.hp, x = P.x, y = P.y, C = g.world.town.city;
      check(w.warded(), 'spawn protected');
      for (const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const at = d => ({x:(C.si+.5+d*a)*16,y:(C.sj+.5+d*b)*16});
        check(w.warded(at(C.EXT+1.9)) && !w.warded(at(C.EXT+2.1)), 'ward boundary');
      }
      const mob = g.mkEnemy('slime', x,y);
      g.push(mob);
      const orb = {x,y:y-12,vx:0,vy:0,life:2,dmg:15};
      g.orbs().push(orb);
      w.update(.016);
      check(!g.enemies().includes(mob) && !g.orbs().includes(orb) && P.hp === hp,'wild attack');
      check(BRAWL.spawnNow(), 'crew spawn');
      const thug = g.enemies().find(e=>e.gang && !e.dead);
      thug.x=P.x; thug.y=P.y;
      for(let i=0;i<100;i++) w.updateEnemies(.016);
      check(!BRAWL.active && P.hp===hp,'peaceful crew');
      g.damage(thug,1,0);
      check(BRAWL.active,'crew responds');
      P.x=(C.si+C.EXT+4)*16;
      w.wildHit(10,x,y);
      check(P.hp<hp,'wilds dangerous');
      P.x=x; P.y=y;
      w.echoAct('scan');
      check(!P.stats.echoStep,'remote scan denied');
      for (const id of ['pell','nettle','bram','ilsa']) {
        const n=g.npcs().find(n=>n.id===id);
        w.echoAct('track');
        check(w.markOf()?.echo && w.markOf().x===n.x/16,'route '+id);
        n.x+=4; w.echoTick(.6);
        check(w.markOf().x===n.x/16,'moving witness');
        P.x=n.x; P.y=n.y;
        g.phone('echo');
        document.querySelector('[data-echo=scan]').click();
        check(!w.markOf(),'clear marker');
        w.closePhone();
      }
      check(P.stats.echoStep===4,'four recordings');
      P.dashCd=0; w.dash(); const base=P.dashCd;
      w.echoAct('relay');
      w.echoAct('archive');
      check(P.stats.echoEnd==='relay','ending lock');
      w.openTalk(g.npcs().find(n=>n.id==='nettle'));
      document.querySelector('[data-talk=echo]').click();
      check(document.querySelector('#talkText').innerText.includes('piano'),'witness follow-up');
      document.querySelector('[data-talk=echoBack]').click();
      w.closeTalk();
      P.dashCd=0; P.iT=0;
      w.dash();
      check(base>0 && Math.abs(P.dashCd-base*.8)<.001,'dash perk '+P.dashCd+' '+base);
      P.stats.echoEnd='archive'; P.hp=30;
      const enemy=g.mkEnemy('slime',x,y);
      g.damage(enemy,40,0);
      check(P.hp===33 && P.stats.echoHunts===1,'heal perk');
      for (let i=0;i<4;i++) w.recordHunt();
      g.phone('echo');
      check(document.querySelector('#phBody').innerText.includes('Copper hunter'),'hunter promotion');
      w.closePhone();
      for(const z of g.world.wards.zones){
        P.x=z.x*16;P.y=z.y*16;P.iT=0;
        const hp=P.hp;
        const intruder=g.mkEnemy('wolf',P.x,P.y);
        g.push(intruder);w.cityGuard();w.wildHit(10,P.x,P.y);
        check(w.warded() && !g.enemies().includes(intruder) && P.hp===hp,z.name);
      }
      P.x=x;P.y=y;
      const count=g.enemies().length;
      g.WORK.start('patrol');
      for(let i=0;i<3;i++){
        const a=g.WORK.cur.at;P.x=a.x*16;P.y=a.y*16;
        for(let q=0;q<21;q++)g.WORK.tick(.1);
      }
      check(!g.WORK.cur && g.enemies().length===count,'peaceful patrol');
      P.x=x;P.y=y;w.summonBoss();
      check(!w.boss && g.clock.hollowAt,'queued bell');
      const gate=w.markOf();check(gate?.bell,'bell route');
      P.x=gate.x*16;P.y=gate.y*16;
      w.summonBoss();check(w.boss&&!w.warded(w.boss),'outdoor boss');
      P.x=x;P.y=y;w.updateClock(.016);check(!w.boss,'boss retreated');
      return 'All settlements, patrol, bell, orb, gang, wilderness, GPS, four scans, endings, perks and rank passed.';
    }));
    if(errors.length) throw Error(errors.join('\n'));
  } finally { await browser.close(); }
})();
