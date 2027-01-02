// Exercise the real title menu, worker and installer with a small, isolated release.
const {createServer} = require('node:http');
const {mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join, dirname, extname} = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const {buildManifest,buildMarker} = await import('./offline-manifest.mjs');
  const root = mkdtempSync(join(tmpdir(), 'wifi-'));
  const put = (file, body) => {
    mkdirSync(dirname(join(root, file)), {recursive:true});
    writeFileSync(join(root, file), body);
  };
  // The title imports audio preferences, which pull in the story cast.
  // Copy their local modules as well so startup tests exercise real settings.
  const copied=new Set();
  function include(file) {
    if(copied.has(file))return;
    copied.add(file);
    const source=readFileSync(join(__dirname,'..',file),'utf8');
    put(file,source);
    for(const [,dep] of source.matchAll(/(?:from\s*|import\s*)['"](\.{1,2}\/[^'"]+\.js)['"]/g)){
      include(join(dirname(file),dep));
    }
  }
  for(const file of ['sw.js','js/options.js','js/offline-pack.js'])include(file);
  put('play.html', `<!doctype html><meta name="viewport" content="width=device-width">
    <div id="landing"><button data-options="offline">Play offline</button></div>
    <dialog id="options"><header><button>Close</button><h2></h2></header><article></article></dialog>
    <script type="module">
      import {installOptions} from './js/options.js';
      const settings=JSON.parse(localStorage.getItem('test-settings')||'{}');
      installOptions(settings,'PocketRealms v1',()=>{
        localStorage.setItem('test-settings',JSON.stringify(settings));
        return true;
      });
      window.started=true;
    </script>`);
  put('models/stable.glb','unchanged model');
  put('sounds/stable.mp3','unchanged voice');
  const changed='sounds/voice/cast/leo.mp3';
  const requested=[];
  let slow=false;
  const server=createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const path=url.pathname.slice('/pocket-realms/'.length);
    if(url.searchParams.has('pack'))requested.push(path);
    if(!url.pathname.startsWith('/pocket-realms/'))return res.writeHead(404).end();
    let body;
    try{body=readFileSync(join(root,path))}catch{return res.writeHead(404).end()}
    const types={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
    res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream','Cache-Control':'no-store'});
    if(slow && path===changed)return setTimeout(()=>res.end(body),2000);
    res.end(body);
  });
  const engine = process.env.BROWSER || 'webkit';
  let browser;
  try {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const base='http://127.0.0.1:'+server.address().port+'/pocket-realms/';
    browser=await require('playwright')[engine].launch({executablePath:engine==='webkit'?process.env.WEBKIT:undefined});
    const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true});
    p.setDefaultTimeout(12000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      const link=Object.assign(new EventTarget(),{type:new URL(location.href).searchParams.get('net'),effectiveType:'4g'});
      Object.defineProperty(navigator,'connection',{value:link});
      window.network=(type,saveData=false)=>{
        Object.assign(link,{type,saveData});
        link.dispatchEvent(new Event('change'));
      };
    });
    async function open(net) {
      await p.goto(base+'play.html?net='+net);
      await p.waitForFunction(()=>window.started);
    }
    const active=()=>p.evaluate(async()=> (await (await caches.match('pack-active.json'))?.json())?.id);
    async function waitForPack(id) {
      for(let i=0;i<100;i++){
        if(await active()===id)return;
        await p.waitForTimeout(100);
      }
      assert.equal(await active(),id);
    }
    const assets=()=>requested.filter(f=>/^(sounds|models)\//.test(f));
    const publish=body=>{
      put(changed,body);
      const text=buildManifest(root);
      put('offline-files.json',text);
      put('offline-version.json',buildMarker(text));
      requested.length=0;
      return JSON.parse(text).id;
    };
    const one=publish('first voice');
    await open('wifi');
    await p.waitForTimeout(1000);
    assert.deepEqual(assets(),[]);
    assert.equal(await active(),undefined);
    await p.tap('[data-options=offline]');
    await p.tap('.offlineGame button:enabled');
    await p.getByText('Ready offline',{exact:true}).waitFor();
    await waitForPack(one);
    await p.evaluate(()=>localStorage.setItem('pocketrealms.save.v2','sentinel'));
    const two=publish('new voice');
    await open('cellular');
    await p.waitForTimeout(1000);
    assert.deepEqual(assets(),[]);
    assert.equal(await active(),one);
    await p.evaluate(()=>network('wifi',true));
    await p.waitForTimeout(400);
    assert.deepEqual(assets(),[]);
    await p.evaluate(()=>network('wifi'));
    await waitForPack(two);
    assert.deepEqual(assets(),[changed]);
    console.log('First install stays manual. Reconnecting to Wi-Fi updated just the changed voice.');
    requested.length=0;
    await open('wifi');
    await p.waitForTimeout(1400);
    assert.deepEqual(assets(),[]);
    await p.evaluate(()=>network('wifi'));
    await p.waitForTimeout(300);
    assert.deepEqual(requested,['offline-version.json']);
    const three=publish('third voice');
    slow=true;
    const pending=p.waitForRequest(r=>r.url().includes(changed));
    await open('wifi');
    await pending;
    await p.evaluate(()=>network('cellular'));
    await p.waitForTimeout(2200);
    assert.equal(await active(),two);
    slow=false;
    requested.length=0;
    await open('wifi');
    await waitForPack(three);
    assert.deepEqual(assets(),[changed]);
    // With no reported network, require explicit consent. The setting survives a restart.
    const four=publish('fourth voice');
    await open('unknown');
    await p.waitForTimeout(700);
    assert.deepEqual(assets(),[]);
    await p.tap('[data-options=offline]');
    await p.getByText('Update available',{exact:true}).waitFor();
    assert.equal(await p.textContent('.offlineGame div'),'Changes · 1 KB');
    await p.tap('.offlineGame input');
    await waitForPack(four);
    assert.deepEqual(assets(),[changed]);
    await p.getByText('Ready offline',{exact:true}).waitFor();
    const five=publish('fifth voice');
    await open('unknown');
    await waitForPack(five);
    assert.deepEqual(assets(),[changed]);
    const six=publish('sixth voice');
    await open('cellular');
    await p.waitForTimeout(1000);
    assert.deepEqual(assets(),[]);
    assert.equal(await active(),five);
    // Reproduce older WebKit losing the page-only index but retaining the shared assets.
    await p.evaluate(async()=>{
      const meta=await caches.open('pocketrealms-pack-meta');
      await meta.delete('pack-active.json');
    });
    await open('wifi');
    await waitForPack(six);
    assert.deepEqual(assets(),[changed]);
    await p.waitForTimeout(400);
    // A stale preference after all offline data was cleared must not reinstall the world.
    await p.evaluate(async()=>{
      for (const key of await caches.keys()) await caches.delete(key);
    });
    requested.length=0;
    await open('wifi');
    await p.waitForTimeout(800);
    assert.deepEqual(requested,[]);
    assert.equal(await active(),undefined);
    assert.equal(await p.evaluate(()=>localStorage.getItem('pocketrealms.save.v2')),'sentinel');
    assert.deepEqual(errors,[]);
    console.log('Opening on Wi-Fi, unchanged release, data saver, mid-download cellular switch and original save passed');
  } finally {
    await browser?.close();
    server.close();
    rmSync(root,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
