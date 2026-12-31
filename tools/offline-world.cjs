// Real first install from the title, cut the server, then enter unvisited areas.
// BROWSER=chromium also closes and restarts the browser with a disposable profile.
const {createServer}=require('node:http');
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const assert=require('node:assert/strict');
const name=process.env.BROWSER||'webkit', engine=require('playwright')[name];
const root=path.resolve(__dirname,'..'), manifest=require('../offline-files.json');
const types={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',webmanifest:'application/manifest+json',
  glb:'model/gltf-binary',woff2:'font/woff2',webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',json:'application/json',mp3:'audio/mpeg',ogg:'audio/ogg'};
const scope='/pocket-realms/';
let down=false,served=0,ctx,browser;
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'offline-test-'));
const server=createServer((req,res)=>{
  if(down)return req.socket.destroy();
  const url=new URL(req.url,'http://localhost');
  const file=path.resolve(root,decodeURIComponent(url.pathname.slice(scope.length)));
  if(!url.pathname.startsWith(scope)||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
    res.writeHead(404);return res.end();
  }
  if(url.searchParams.has('pack'))served++;
  res.writeHead(200,{'Content-Type':types[path.extname(file).slice(1)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port+scope;
  const tall={width:435,height:640},wide={width:640,height:435},errors=[];
  const start=async()=>{
    const layout={viewport:tall,hasTouch:true,isMobile:true};
    if(name==='chromium')return engine.launchPersistentContext(profile,{...layout,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
    browser=await engine.launch({executablePath:process.env.WEBKIT});
    return browser.newContext(layout);
  };
  const key='pocketrealms.save.v2', {CHILD}=await import('../js/eclipse/childhood.js');
  const child={v:6,beat:CHILD.findIndex(b=>b.bugs),intro:1,i:0,said:{cricket:'Pip'}};
  const save=JSON.stringify({v:3,wv:3,name:'Robin',look:{avatar:1},x:437.5*16,y:258.5*16,hp:100,maxHp:100,
    food:96,warm:96,inv:{wood:7},lvl:4,floor:1,t:.63,day:1,stats:{lostForest:{campaign:true,edition:1,mode:'standard',step:0,age:7,child}}});
  const visit=async suffix=>{
    const p=await ctx.newPage();
    p.setDefaultTimeout(name==='chromium'?150000:45000);
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    p.on('console',m=>{if(/Game frame failed|THREE.WebGL|Could not start/.test(m.text())){console.error(m.text().slice(0,200));errors.push(m.text())}});
    p.on('requestfailed',r=>{if(down&&r.url().startsWith(base)&&!/sw\.js|pack=/.test(r.url()))console.log('failed',r.url(),r.failure())});
    await p.goto(base+'play.html?nogate&'+suffix,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#start.ready #tapGo');
    return p;
  };
  const open=async p=>{
    await p.tap('#landing [data-options=offline]');
    await p.waitForSelector('.offlineGame button:enabled');
  };
  const shot=async(p,id)=>{
    if(process.env.SHOTS)await p.waitForTimeout(250);
    if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'-'+id+'.png')});
  };
  ctx=await start();
  let p=await visit('first');
  await open(p);
  await shot(p,'before');
  const button=p.locator('.offlineGame button');
  await button.tap();
  await p.waitForFunction(()=>document.querySelector('.offlineGame progress')?.value>1000000);
  await button.tap();
  await p.getByText('Download paused',{exact:true}).waitFor();
  console.log('Paused after',served);
  await p.reload();
  await open(p);
  assert.equal(await button.innerText().then(t=>t.toLowerCase()),'resume download');
  await button.tap();
  await p.setViewportSize(wide);
  await shot(p,'resume');
  await p.tap('#options header button');
  await open(p);
  await p.waitForSelector('.offlineGame progress[hidden]',{state:'attached',timeout:240000});
  console.log('After resume',served,await p.innerText('.offlineGame'));
  assert.equal(await p.textContent('.offlineGame h3'),'Ready offline');
  await shot(p,'complete');
  await p.evaluate(([k,v])=>localStorage.setItem(k,v),[key,save]);
  down=true;
  await p.close();
  if(name==='chromium'){await ctx.close();ctx=await start()}
  // WebKit's emulated offline switch blocks even worker responses.
  // The test server has disconnected every socket in both browsers.
  if(name==='chromium')await ctx.setOffline(true);
  p=await visit('unseen-query');
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),save);
  await open(p);
  assert.equal(await p.textContent('.offlineGame h3'),'Ready offline');
  await p.tap('#options header button');
  await p.tap('#tapGo');
  await p.waitForFunction(()=>window.__game?.P.stats.lostForest?.child);
  await p.locator('button:visible').filter({hasText:/^Listen/}).first().tap();
  await p.waitForFunction(()=>{
    const r=document.querySelector('#subs .speaking:not(.passer)');
    if(!r?.clip?.live||!(r.clip.time>.03))return false;
    window.sample=r.clip;
    return r.querySelector('span').textContent==='One chirp. Follow the lights through the grass.';
  });
  await shot(p,'voice');
  await p.waitForFunction(()=>sample.time>=sample.duration-.05);
  // Test normal suspension writes without touching a real player's journey.
  await p.evaluate(()=>{
    __game.P.inv.wood=14;
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
  });
  console.log('Cold launch, saved game, narration passed');
  await p.close();
  p=await visit('check');
  assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).inv.wood,key),14);
  const broken=await p.evaluate(async files=>{
    const failed=[];
    let i=0;
    await Promise.all(Array.from({length:4},async()=>{
      while(i<files.length){
        const [file,hash]=files[i++];
        try{
          const r=await fetch(file);
          const digest=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());
          const id=[...new Uint8Array(digest,0,8)].map(b=>b.toString(16).padStart(2,'0')).join('');
          if(!r.ok||id!==hash)failed.push(file);
        }catch{failed.push(file)}
      }
    }));
    return failed;
  },manifest.files);
  assert.deepEqual(broken,[]);
  console.log('Verified offline contents of',manifest.files.length,'files');
  const range=await p.evaluate(async file=>{
    const r=await fetch(file,{headers:{Range:'bytes=7-29'}});
    return [r.status,(await r.arrayBuffer()).byteLength];
  },manifest.files.find(([file])=>file.endsWith('.mp3'))[0]);
  assert.deepEqual(range,[206,23]);
  await p.evaluate(k=>{
    const v=JSON.parse(localStorage.getItem(k));
    Object.assign(v,{x:416.6*16,y:199.7*16,stats:{lostForest:{campaign:true,edition:1,step:20,age:18,mode:'standard',
      publicExam:true,seasons:true,awakened:true,defeated:true,score:96,family:'elias',dawn:{intro:1,road:1,visits:{}},
      seen:{debate:'limits',promiseHome:'visits',review:'pairs',award:true,lastMeal:'name',farewell:'wrist'}}}});
    localStorage.setItem(k,JSON.stringify(v));
  },key);
  await p.close();
  p=await visit('later');
  await p.setViewportSize(wide);
  await p.tap('#tapGo');
  await p.waitForFunction(()=>window.__game?.P.stats.lostForest?.age===18);
  await p.waitForSelector('#boot',{state:'hidden'});
  await p.waitForTimeout(1700);
  await shot(p,'later');
  console.log('Offline save, audio range, later journey and rotation passed');
  if(name==='webkit'){
    await p.evaluate(()=>localStorage.setItem('pocketrealms.slot','2'));
    await p.close();
    p=await visit('new');
    await p.tap('#tapGo');
    await p.tap('#enter');
    await p.waitForSelector('#chronicle.in');
    await p.waitForFunction(()=>document.querySelector('#chronicle .ch-art img')?.naturalWidth>0);
    await shot(p,'intro');
    console.log('Fresh offline journey and prologue passed');
  }
  assert.deepEqual(errors,[]);
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
  await ctx?.close();await browser?.close();server.close();fs.rmSync(profile,{recursive:true,force:true});
});
