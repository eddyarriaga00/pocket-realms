// Run against tools/serve.py. Test the actual game module with deterministic ticks.
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  try {
    // The service worker can claim HTTPS pages before the game.js test hook runs.
    const p = await browser.newPage({serviceWorkers:'block', isMobile:true, hasTouch:true, viewport:{width:390,height:844}});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route('**/world3d.js*', r => r.fulfill({contentType:'text/javascript', body:'export function createR3D(){return new Promise(()=>{})}'}));
    await p.route('**/game.js*', async r => {
      const res = await r.fetch();
      await r.fulfill({response:res, body:await res.text() + '\nbeginJourney();window.testCoast={mapRoute,gpsTick,checkRegion,save,load,findRooms,mkPiece,carRoute,navigationProfile};'});
    });
    await p.goto((process.argv[2] || 'http://127.0.0.1:8175') + '/play.html?nodive',{waitUntil:'domcontentloaded'});
    await p.click('#tapGo');
    await p.click('#enter');
    await p.waitForFunction(()=>!!window.testCoast);
    console.log(await p.evaluate(() => {
      const g=__game, t=window.testCoast, key='pocketrealms.save.v2';
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      t.save();
      const old=JSON.parse(localStorage.getItem(key));
      delete old.stats.coastAtlas;
      old.stats.disc={1:[12,120]};
      localStorage.setItem(key,JSON.stringify(old));
      for(let i=0;i<2;i++){
        check(t.load(),'load');
        check(g.P.stats.disc[1].join()==='17,170','discovery migration');
        t.save();
      }
      g.map.mark(430.5,167.5);
      const nav=()=>{
        t.mapRoute(.017);
        t.gpsTick(.25);
        return document.querySelector('#gps').textContent;
      };
      const walk=nav(), n=g.map.route.length;
      g.lendCar('sedan');
      const drive=nav();
      check(walk.includes('Walk') && drive.includes('Drive') && g.map.route.length!==n,'reroute');
      // Drive and taxi share costs. An edit between their ticks must
      // still invalidate the player's old route, even at the build limit.
      const oldRoute=g.map.route, [x,y]=oldRoute[12].map(Math.floor);
      const wall=t.mkPiece(8,8,'wall');
      t.findRooms();
      t.mapRoute(1);
      const first=g.map.route;
      check(first!==oldRoute,'initial wall edit');
      wall.gone=true;
      t.mkPiece(x*16+8,y*16+8,'wall');
      t.findRooms();
      t.carRoute(first[0],first.at(-1));
      t.mapRoute(1);
      check(first!==g.map.route,'same count wall replacement after dispatch');
      check(t.navigationProfile('Drive').cost[y*498+x]===0,'new wall must block routing');
      const after=g.map.route;
      t.mkPiece(24,24,'torch');
      t.findRooms();
      t.mapRoute(1);
      check(g.map.route===after,'cosmetic build forced a reroute');
      for(const q of g.world.coast){
        g.P.x=q.i*16;g.P.y=q.j*16;
        t.checkRegion(1);
      }
      check(JSON.parse(localStorage.getItem(key)).stats.coastStops[1]===255,'saved stamps');
      return [walk,drive,'Migration, repeat load and eight stamps passed'];
    }));
    if(errors.length) throw Error(errors.join());
  } finally {await browser.close()}
})();
