const { webkit } = require('playwright');
(async () => {
  const b = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    const p = await b.newPage({
      viewport: { width: 720, height: 410 },
      isMobile: true,
      hasTouch: true,
      serviceWorkers: 'block',
    });
    const err = [];
    p.on('console', (msg) => {
      if (/shader error/i.test(msg.text())) err.push(msg.text().slice(0, 500));
    });
    p.on('pageerror', (e) => err.push(e.message));
    await p.route('https://**', (r) => r.abort());
    await p.route('**/js/game.js*', async (r) => {
      const a = await r.fetch();
      await r.fulfill({
        response: a,
        body: (await a.text())
          .replace(
            'child={beat:0}',
            'child={beat:CHILD.findIndex(b=>b.bugs===1),i:0,v:6,intro:1}',
          ),
      });
    });
    await p.goto((process.argv[2] || 'http://localhost:8175') + '/play.html', {
      waitUntil: 'domcontentloaded',
    });
    await p.tap('#start.ready #tapGo');
    await p.tap('#enter');
    await p.waitForFunction(
      () => window.__game?.childDbg()?.kind === "seq" && window.__r3?.camera,
    );
    await p.evaluate(()=>Object.assign(__game.P,{x:440.5*16,y:255*16}));await p.waitForTimeout(4800);
    const assert = require('node:assert/strict');
    // The opening pins the sun at dusk. Leave the cricket quest by
    // walking toward the cottage before sampling the natural cycle.
    await p.evaluate(() => Object.assign(__game.P, {x:440.5*16,y:202.6*16}));
    await p.keyboard.down('w');
    await p.waitForFunction(() => __game.P.stats.lostForest.away);
    await p.keyboard.up('w');
    await p.waitForFunction(() => __r3.heroReady());
    const levels = {};
    for (const [name,time,rain] of [['dawn',.065,0],['noon',.29,0],['rain',.23,1],['night',.81,0]]) {
      levels[name] = await p.evaluate(async ({time,rain}) => {
        const {clock} = __game;
        const saved = Object.getOwnPropertyDescriptor(clock,'t');
        try {
          Object.defineProperty(clock,'t',{configurable:true,get:()=>time,set:()=>{}});
          for(let frame=0;frame<10;frame++){
            Object.assign(clock,{rain:!!rain,intensity:rain,storm:!!rain,blizzard:false,fog:false});
            await new Promise(requestAnimationFrame);
          }
          if(__r3.R.getContext().isContextLost())throw Error('Lost WebGL context');
          return __r3.scene.children.find(o=>o.isDirectionalLight).intensity;
        } finally {
          Object.defineProperty(clock,'t',saved);
        }
      }, {time,rain});
      if(process.env.SHOTS)await p.screenshot({path:'/tmp/forest-light-'+name+'.png'});
    }
    console.log(levels);
    assert.ok(levels.noon>levels.dawn && levels.dawn>levels.night && levels.noon>levels.rain);
    assert.deepEqual(err,[]);
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
