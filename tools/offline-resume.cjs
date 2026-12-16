// Run the game server on port 8175. Disconnect a private proxy after one
// complete start so WebKit's real service worker must restore the saved game.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');

(async()=>{
  const browser=await webkit.launch();
  let offline=false, rejected=0;
  const server=http.createServer((req,res)=>{
    if(offline){
      rejected++;
      req.socket.destroy();
      return;
    }
    const upstream=http.get({hostname:'127.0.0.1',port:8175,path:req.url},source=>{
      res.writeHead(source.statusCode,source.headers);
      source.pipe(res);
    });
    upstream.on('error',()=>res.destroy());
  });
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const base='http://127.0.0.1:'+server.address().port;
    const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
    const errors=[];
    let loads=0, saved;
    p.setDefaultTimeout(60000);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('framenavigated',f=>{if(f===p.mainFrame())loads++});
    await p.goto(base+'/play.html?nodive',{waitUntil:'domcontentloaded'});
    await p.evaluate(async()=>{
      await navigator.serviceWorker.register('sw.js');
      await navigator.serviceWorker.ready;
    });
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    for(const online of [true,false]){
      offline=!online;
      await p.reload({waitUntil:'domcontentloaded'});
      await p.waitForSelector('#start.ready');
      await p.tap('#tapGo');
      if(online)await p.tap('#enter');
      await p.waitForFunction(()=>window.__r3?.heroReady() && JSON.parse(render_game_to_text()).started);
      if(online){
        if(await p.isVisible('#cineSkip'))await p.tap('#cineSkip');
        await p.tap('[data-talk=accept]');
        await p.waitForFunction(()=>__game.P.stats.cutCity);
        if(await p.isVisible('body.cut #cutSkip'))await p.tap('#cutSkip');
        await p.waitForFunction(async()=>!!await caches.match(location.href) && !!await caches.match('js/game.js'));
      }
      await p.waitForFunction(()=>JSON.parse(render_game_to_text()).cityTraffic?.moving>0 && __r3.perf().triangles>0);
      const state=await p.evaluate(()=>({
        name:__game.P.name,active:Object.keys(__game.P.stats.nq.on).sort(),failures:JSON.parse(render_game_to_text()).failures
      }));
      assert.equal(state.failures,0);
      assert.ok(state.name && state.active.length>0);
      if(online)saved=state;
      else assert.deepEqual(state,saved);
      await p.screenshot({path:'/tmp/realms-'+(online?'online':'offline')+'.png'});
    }
    assert.ok(rejected>0);
    assert.equal(loads,3,'Unexpected navigation');
    assert.deepEqual(errors,[]);
    console.log('Saved character resumed with server disconnected');
  }finally{
    await browser.close();
    server.close();
  }
})();
