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
      await r.fulfill({response:res, body:await res.text() + '\nbeginJourney();window.testRelay={ROOM,roomBuildings,blocked,enterCar,exitCar,carHurt,useAction,use,markOf,openPhone,closePhone,phoneLaunch,clock,setMark,checkRegion,save,load};'});
    });
    await p.goto((process.argv[2] || 'http://127.0.0.1:8175') + '/play.html?nodive',{waitUntil:'domcontentloaded'});
    await p.click('#tapGo');
    await p.click('#enter');
    await p.waitForFunction(()=>!!window.testRelay);
    await p.evaluate(()=>{
      document.querySelector('#boot').style.display='none';
      testRelay.openPhone();
      document.querySelector('[data-app=relay]').click();
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)};
    });
    await p.locator('#phBody').screenshot({path:'/tmp/relay-app.png'});
    console.log(await p.evaluate(()=>{
      const {P,RELAY:r,world:w}=__game,t=testRelay;
      const hit=k=>document.querySelector('[data-relay="'+k+'"]').click();
      check(w.sites.length===10,'10 stops');
      t.setMark({x:430,y:167,label:'Orchard'});hit('call:-1');
      check(r.status().dispatch===7,'courtesy request');
      r.tick(5.5);
      check(!r.preview || Number.isFinite(r.preview.x+r.preview.y),'approach coordinates');
      r.tick(2);
      const car=w.objects.find(o=>o.courtesy&&!o.gone);
      check(car && car.model==='sedan','courtesy');
      t.enterCar(car);check(P.car?.courtesy,'enter');check(t.markOf()?.label==='Orchard','restore route');
      const bay=w.sites[8].bay;
      P.x=bay.x*16;P.y=bay.y*16;
      P.inv.coin=0;t.carHurt(P.car,80);
      t.use(r.action());check(P.car.hp===45,'free patch');
      P.inv.coin=200;t.use(r.action());check(P.car.hp===100 && P.inv.coin===179,'repair and charge');
      check(r.click('ride'),'accept fare');
      t.use(r.action());check(r.status().ride!==w.sites[8].name,'passenger aboard');
      const dest=w.sites.find(o=>o.name===r.status().ride);
      P.x=dest.bay.x*16;P.y=dest.bay.y*16;
      const drop=r.action();t.use(drop);t.use(drop);
      check(!r.status().ride && P.stats.relay.rides===1,'single fare');
      t.exitCar();
      P.stats.cars=[{model:'suv',hue:2,hp:67,mods:{tune:1}}];
      P.x=w.spawn.x;P.y=w.spawn.y;
      check(r.request(0),'owned request');r.click('cancel');r.tick(9);
      check(!r.status().dispatch && !w.objects.some(o=>o.mine && !o.gone),'cancel');
      check(r.request(0),'second request');r.tick(8);
      const suv=w.objects.find(o=>o.mine&&!o.gone);
      check(suv?.hp===67 && suv.mods.tune===1,'condition');
      check(!w.objects.some(o=>o.courtesy&&!o.gone),'retire courtesy');
      const visit=o=>{
        P.x=o.door.x;P.y=o.door.y;
        check(!t.blocked(P.x,P.y,5),'blocked '+o.name);
        const a=t.ROOM.near(t.roomBuildings());
        check(a?.room?.o===o,'door '+o.name);t.use(a);
        check(t.ROOM.view()?.L?.name===o.name,'interior '+o.name);
        const before=JSON.stringify(P.stats.disc);
        t.checkRegion(1);check(before===JSON.stringify(P.stats.disc),'indoor discovery');
        t.ROOM.tick(.1);t.use(t.ROOM.action());
        check(!t.ROOM.inside && P.x===o.door.x,'exit '+o.name);
      };
      for(const o of w.sites){
        P.x=o.door.x;P.y=o.door.y;
        check(r.request(-1),'dispatch from '+o.name);r.click('cancel');
        check(r.click('job:'+o.id),'accept');
        visit(o);check(r.status().job.loaded,'pickup');
        if(o.id===0){t.save();t.load();check(r.status().job.loaded,'job persistence');}
        visit(w.sites[(o.id+1)%10]);check(!r.status().job,'dropoff');
        check(!r.click('job:'+o.id),'duplicate');
      }
      check(P.stats.relay.done.length===10,'mail');
      const shop=w.sites[1];P.x=shop.bay.x*16;P.y=shop.bay.y*16;
      t.clock.t=.1;r.tick(90);if(!r.status().event)r.tick(130);
      check(r.people.some(p=>p.name==='Jun'),'shift');
      check(r.status().event,'random event');
      const a=r.people.find(p=>!p.site&&p.name!=='Rin');
      P.x=a.x;P.y=a.y;t.use(r.action());check(P.stats.relay.helps===1,'help');
      t.clock.t=.7;r.tick(1);check(!r.people.some(p=>p.name==='Jun'),'off shift');
      P.x=w.spawn.x;P.y=w.spawn.y;t.clock.t=.18;r.tick(1);
      check(r.people.length>0 && r.people.length<=5,'downtown foot traffic');
      return ['Dispatch, fares, repairs, ten shops and routes, shifts, event and save passed',P.stats.relay.calls];
    }));
    if(errors.length)throw Error(errors.join());
  }finally{await browser.close()}
})()
