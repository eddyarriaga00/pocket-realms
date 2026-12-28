// Cold-start restoration against a stand-in SDK. Every request is answered from
// this checkout or the fixture below; nothing reaches the network.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const root=path.join(__dirname,'..'),origin='http://fixture.test';

// localStorage.fixtureUser stands for the session Firebase keeps on the device;
// sessionStorage.fixtureMiss makes one launch fail to read it.
const sdk=`
indexedDB.open('firebaseLocalStorageDb');
const listeners=new Set();
const stored=()=>sessionStorage.getItem('fixtureMiss')?null:JSON.parse(localStorage.getItem('fixtureUser'));
const auth={currentUser:stored(),
  async setPersistence(mode){
    await new Promise(done=>setTimeout(done,200));
    window.persisted={mode,label:document.querySelector('#pocketLogin').textContent};
    if(sessionStorage.getItem('fixtureRestricted'))throw Error('restricted');
  },
  async signInWithPopup(provider){
    const user={uid:'test',providerData:[{providerId:provider.providerId}]};
    localStorage.setItem('fixtureUser',JSON.stringify(user));this.change(user);return {user};
  },
  onAuthStateChanged(cb){listeners.add(cb);queueMicrotask(()=>cb(this.currentUser));return ()=>listeners.delete(cb)},
  change(user){this.currentUser=user;for(const cb of listeners)cb(user)},
  async signOut(){if(window.failSignOut)throw {code:'auth/network-request-failed'};localStorage.removeItem('fixtureUser');this.change(null)}};
const app={auth:()=>auth,options:{}};
const provider=providerId=>class{providerId=providerId;setCustomParameters(){}};
window.firebase={apps:[],auth:Object.assign(()=>auth,{Auth:{Persistence:{LOCAL:'local'}},
  GoogleAuthProvider:provider('google.com'),GithubAuthProvider:provider('github.com')}),
  initializeApp(options){app.options=options;return app}};`;

(async()=>{
  const profile=await fs.mkdtemp(path.join(os.tmpdir(),'realms-restore-'));
  let context,loads=0;
  const errors=[];
  async function coldStart(){
    await context?.close();
    context=await webkit.launchPersistentContext(profile,{executablePath:process.env.WEBKIT,serviceWorkers:'block',
      isMobile:true,hasTouch:true,viewport:{width:435,height:640}});
    await context.route('**/*',async r=>{
      const url=new URL(r.request().url());
      const js=body=>r.fulfill({body,contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}});
      if(url.hostname==='cdnjs.cloudflare.com'){
        if(url.pathname.includes('firebase-app-compat')){loads++;return js(sdk)}
        return js('');
      }
      if(url.origin!==origin)return r.abort();
      // The stand-in cannot match the pinned integrity hashes.
      if(url.pathname==='/js/pocket.js')return js((await fs.readFile(process.env.POCKET||path.join(root,'js/pocket.js'),'utf8'))
        .replace('s.integrity = sri;',''));
      // The real title and its bootstrap, served from this checkout.
      const file=path.join(root,decodeURIComponent(url.pathname));
      const type={'.html':'text/html','.js':'text/javascript','.css':'text/css',
        '.json':'application/json','.svg':'image/svg+xml'}[path.extname(file)];
      try{return await r.fulfill({body:await fs.readFile(file),...(type&&{contentType:type})})}
      catch{return r.abort()}
    });
    const page=await context.newPage();
    page.setDefaultTimeout(5000);
    page.on('pageerror',e=>errors.push(e.message));
    loads=0;
    await page.goto(origin+'/play.html?nogate');
    await page.waitForSelector('#start.ready');
    return page;
  }
  const label=(page,text)=>page.waitForFunction(text=>document.querySelector('#pocketLogin').textContent===text,text);
  const hint=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.sessionUsed')));
  const settle=page=>page.waitForTimeout(500);
  const save='{"v":3,"name":"Juniper"}';
  try{
    let p=await coldStart();
    await settle(p);
    assert.equal(loads,0,'a new player does not load the SDK');
    await p.evaluate(save=>{
      localStorage.setItem('pocketrealms.save.v2',save);
      localStorage.setItem('fixtureUser',JSON.stringify({uid:'test',providerData:[{providerId:'github.com'}]}));
      localStorage.setItem('pocketrealms.sessionUsed','true');
    },save);
    p=await coldStart();
    await label(p,'Signed in · GitHub');
    assert.deepEqual(await p.evaluate(()=>persisted),{mode:'local',label:'Checking account…'},
      'LOCAL persistence is set and awaited');

    // One launch reads no user. The next must still find the stored session.
    await p.addInitScript(()=>sessionStorage.setItem('fixtureMiss','1'));
    await p.reload();
    await p.waitForFunction(()=>window.firebase);
    await settle(p);
    await label(p,'Account');
    p=await coldStart();
    await label(p,'Signed in · GitHub');

    // Older builds left false behind after such a launch.
    await p.evaluate(()=>localStorage.setItem('pocketrealms.sessionUsed','false'));
    p=await coldStart();
    await label(p,'Signed in · GitHub');

    // Without database listing, the old false hint is still enough.
    await p.addInitScript(()=>{IDBFactory.prototype.databases=()=>Promise.reject(Error('unavailable'))});
    await p.evaluate(()=>localStorage.setItem('pocketrealms.sessionUsed','false'));
    await p.reload();
    await label(p,'Signed in · GitHub');

    // Restricted storage keeps the login and says so.
    await p.addInitScript(()=>sessionStorage.setItem('fixtureRestricted','1'));
    await p.reload();
    await label(p,'Signed in · GitHub');
    await p.click('#pocketLogin');
    await p.waitForSelector('#pocketAccount .storageWarning:visible');

    // A failed sign-out must not mark the player as signed out.
    await p.evaluate(()=>{window.failSignOut=true});
    await p.click('#pocketAccount .logout');
    await p.waitForFunction(()=>/lost connection/.test(document.querySelector('#pocketAccount [role=status]').textContent));
    assert.equal(await hint(p),true);
    await p.evaluate(()=>{window.failSignOut=false});
    await p.click('#pocketAccount .logout');
    await label(p,'Account');
    await p.waitForFunction(()=>localStorage.getItem('pocketrealms.sessionUsed')==='"out"');
    p=await coldStart();
    await settle(p);
    assert.equal(loads,0,'an explicit sign-out stays signed out');
    assert.equal(await hint(p),'out');
    assert.equal(await p.textContent('#pocketLogin'),'Account');
    assert.equal(await p.evaluate(()=>localStorage.getItem('pocketrealms.save.v2')),save);

    // Signing in again clears the marker for both providers.
    for(const [button,name] of [['.main','Google'],['.github','GitHub']]){
      await p.click('#pocketLogin');
      await p.click('#pocketAccount '+button);
      await label(p,'Signed in · '+name);
      assert.equal(await hint(p),true);
      p=await coldStart();
      await label(p,'Signed in · '+name);
      await p.click('#pocketLogin');
      await p.click('#pocketAccount .logout');
      await label(p,'Account');
      await p.waitForFunction(()=>localStorage.getItem('pocketrealms.sessionUsed')==='"out"');
      p=await coldStart();
      await settle(p);
      assert.equal(loads,0);
    }
    assert.equal(await p.evaluate(()=>localStorage.getItem('pocketrealms.save.v2')),save);
    assert.deepEqual(errors,[]);
    console.log('Cold starts, missed restore, old false hint, sign-out, reauthentication and saves passed');
  }finally{
    await context?.close();
    await fs.rm(profile,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
