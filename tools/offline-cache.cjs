// Use a private local origin and the actual service worker. Simulate storage
// failures in its scope without touching the player's browser or save data.
const {createServer}=require('node:http');
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const engine=require('playwright')[process.env.BROWSER||'chromium'];
const worker=readFileSync(require.resolve('../sw.js'),'utf8');
(async()=>{
  const browser=await engine.launch();
  let fault='',version=1,hits=0,offline=false;
  let failing='', attempts=0, status=503;
  const server=createServer((req,res)=>{
    if(offline)return req.socket.destroy();
    res.setHeader('Cache-Control','no-store');
    if(req.url==='/game/sw.js'){
      res.setHeader('Content-Type','application/javascript');
      if(fault)res.write('self.'+fault+'=async()=>{throw new DOMException("Storage blocked","QuotaExceededError")};\n');
      return res.end(worker);
    }
    if(req.url==='/game/'){
      res.setHeader('Content-Type','text/html');
      return res.end('<!doctype html><title>Cache test</title>');
    }
    if(req.url === failing && (++attempts === 1 || !req.url.includes('late'))){
      res.writeHead(status);
      return res.end('unavailable');
    }
    if(req.url.startsWith('/game/models/'))hits++;
    if(req.headers.range)res.writeHead(206,{'Content-Range':'bytes 0-0/2'});
    res.end(String(version));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const root='http://127.0.0.1:'+server.address().port+'/game/';
  try{
    for(fault of ['','caches.open','Cache.prototype.match','Cache.prototype.put','caches.keys']){
      const ctx=await browser.newContext({serviceWorkers:'allow'});
      try{
        hits=0;version=1;offline=false;
        const page=await ctx.newPage();
        await page.goto(root);
        await page.evaluate(async()=>{
          await navigator.serviceWorker.register('sw.js');
          await navigator.serviceWorker.ready;
        });
        await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:6000});
        const get=(path,range=false)=>page.evaluate(async([path,range])=>{
          const r=await fetch(path,range?{headers:{Range:'bytes=0-0'}}:{});
          return [r.status,await r.text()];
        },[path,range]);
        assert.deepEqual(await get('models/car.glb'),[200,'1']);
        assert.deepEqual(await get('js/game.js'),[200,'1']);
        if(!fault){
          await page.waitForFunction(async()=>!!await caches.match('models/car.glb'));
          assert.deepEqual(await get('fonts/menu.woff2'),[200,'1']);
          await page.waitForFunction(async()=>!!await caches.match('fonts/menu.woff2'));
          version=2;
          assert.deepEqual(await get('fonts/menu.woff2'),[200,'1']);
          assert.deepEqual(await get('models/car.glb?x=1'),[200,'1']);
          assert.equal(hits,1);
          assert.deepEqual(await get('models/car.glb',true),[206,'2']);
          assert.deepEqual(await get('js/game.js'),[200,'2']);
          await page.waitForFunction(async()=>(await (await caches.match('js/game.js'))?.text())==='2');
          for(const path of ['js/late.js','css/late.css','fonts/late.woff2','js/vendor/late.js','js/game.js','js/missing.js']){
            failing='/game/'+path;attempts=0;
            const missing=path.includes('missing');
            assert.deepEqual(await get(path),missing?[503,'unavailable']:[200,'2']);
            assert.equal(attempts,2);
          }
          status=404;attempts=0;
          assert.deepEqual(await get('js/missing.js'),[404,'unavailable']);
          assert.equal(attempts,1);
          failing='';
          const cast=['models/eclipse/arlen.glb','models/eclipse/college.glb','models/eclipse/infirmary.glb',
            'models/eclipse/cottage.glb','models/eclipse/beacon.glb','models/eclipse/post.glb','models/eclipse/knight.glb','models/eclipse/oath.glb','icons/eclipse/age-12-3.webp','icons/eclipse/age-12-3-face.webp'];
          await page.evaluate(async paths=>{
            const assets=await caches.open('pocketrealms-assets-v1');
            for(const path of paths)await assets.put(path,new Response('old'));
          },cast);
          offline=true;
          for(const path of cast)assert.deepEqual(await get(path),[200,'old']);
          offline=false;
          for(const path of cast)assert.deepEqual(await get(path),[200,'2']);
          await page.waitForFunction(async paths=>{
            const cache=await caches.open('pocketrealms-assets-v1');
            for(const path of paths){
              if(await cache.match(path))return false;
              if(await (await cache.match(path,{ignoreSearch:true}))?.text()!=='2')return false;
            }
            return true;
          },cast);
          offline=true;
          for(const path of cast)assert.deepEqual(await get(path),[200,'2']);
          assert.deepEqual(await get('js/game.js'),[200,'2']);
          assert.deepEqual(await get('models/car.glb'),[200,'1']);
        }
        console.log(fault||'offline, updates, model reuse, range','passed');
      }finally{await ctx.close()}
    }
  }finally{server.close();await browser.close()}
})();
