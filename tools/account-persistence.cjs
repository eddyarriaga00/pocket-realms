// Real pinned Firebase SDK and browser storage. Use isolated, disposable
// identities and intercept every auth request before it leaves the browser.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
async function exercise(provider,legacy){
  const apple=provider==='google.com'&&!legacy;
  const profile=await fs.mkdtemp(path.join(os.tmpdir(),'realms-auth-'));
  let context;
  const user={localId:'test-traveler',displayName:'Juniper',providerUserInfo:[{providerId:provider,federatedId:'test-player'}]};
  const label=provider==='github.com'?'GitHub':'Google';
  const errors=[];
  const now=Math.floor(Date.now()/1000);
  const fixture=val=>Buffer.from(JSON.stringify(val)).toString('base64url');
  const idToken=[fixture({alg:'none'}),fixture({sub:user.localId,iat:now,exp:now+3600,auth_time:now,firebase:{sign_in_provider:provider}}),'test'].join('.');
  let offline=false,signIns=0,dropNextScript=false;
  async function launch(){
    if(context)await context.close();
    context=await webkit.launchPersistentContext(profile,{executablePath:process.env.WEBKIT,
      ...(apple?{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'}:{}),
      isMobile:true,hasTouch:true,viewport:{width:435,height:640},serviceWorkers:'block'});
    // Send SDK calls only to the isolated test origin, including refresh.
    await context.route('**/pocket.js*',async r=>{
      const response=await r.fetch();
      let source=await response.text();
      // Exercise the Apple button locally, without touching the real provider.
      if(apple)source=source.replace("appleTouch && location.origin==='https://eddyarriaga00.github.io'",'appleTouch');
      await r.fulfill({response,body:source.replace('const auth = app.auth();',
        "const auth = app.auth();auth.useEmulator('http://127.0.0.1:9278',{disableWarnings:true});")});
    });
    await context.route(/^https:\/\/|^http:\/\/127\.0\.0\.1:9278\//,r=>{
      const url=new URL(r.request().url());
      if(url.origin===new URL(base).origin)return r.fallback();
      if(apple && url.href==='https://accounts.google.com/gsi/client')return r.fulfill({
        contentType:'text/javascript',body:`window.google={accounts:{id:{
          initialize(config){this.submit=config.callback},
          renderButton(root){
            const button=document.createElement('button');
            button.textContent='Test sign-in';
            button.onclick=()=>this.submit({credential:'test-only'});
            root.append(button);
          }
        }}};`
      });
      if(url.hostname==='cdnjs.cloudflare.com'&&/firebase-(?:app|auth)-compat\.min\.js$/.test(url.pathname)){
        if(dropNextScript){dropNextScript=false;return r.abort()}
        return offline?r.abort():r.continue();
      }
      const reply=json=>r.fulfill({json,headers:{'Access-Control-Allow-Origin':'*'}});
      if(url.pathname.includes('identitytoolkit.googleapis.com/')){
        if(url.pathname.endsWith('accounts:lookup'))return reply({users:[user]});
        if(url.pathname.endsWith('accounts:signInWithIdp')){
          signIns++;
          return reply({...user,providerId:provider,idToken,refreshToken:'test-only',expiresIn:'3600'});
        }
      }
      if(url.pathname.includes('securetoken.googleapis.com/'))return reply({access_token:idToken,refresh_token:'test-only',expires_in:'3600'});
      return r.abort();
    });
  }
  try{
    await launch();
    const open=async(account=false)=>{
      const p=await context.newPage();
      p.on('pageerror',e=>errors.push(e.message));
      p.setDefaultTimeout(16000);
      await p.goto(base+'/play.html?nogate'+(account?'&account=1':''),{waitUntil:'domcontentloaded'});
      await p.waitForSelector('#start.ready');
      return p;
    };
    const saved=JSON.stringify({v:3,wv:3,x:300,y:400,name:'Shibu',inv:{wood:7},lvl:4,stats:{lostForest:{campaign:true,age:12,step:3}}});
    const signed=p=>p.waitForFunction(label=>document.querySelector('#pocketLogin').textContent==='Signed in · '+label,label);
    let p=await open(true);
    await p.waitForSelector('#pocketAccount .github:enabled');
    await p.evaluate(data=>localStorage.setItem('pocketrealms.save.v2',data),saved);
    if(apple){
      await p.tap('.googleIdentity button');
      await signed(p);
    }else await p.evaluate(async({provider,legacy})=>{
      const auth=firebase.auth();
      if(legacy)await auth.setPersistence('session');
      const cred=provider==='google.com'?firebase.auth.GoogleAuthProvider.credential('test-only'):firebase.auth.GithubAuthProvider.credential('test-only');
      await auth.signInWithCredential(cred);
    },{provider,legacy});
    // Close the entire app straight after first sign-in, without a reload
    // that might otherwise promote session-only storage and hide a bug.
    if(!legacy){
      await launch();
      p=await open();
    }
    await signed(p);
    await p.reload();await signed(p);
    await p.close();
    offline=true;
    p=await open();
    await p.waitForFunction(()=>document.querySelector('#pocketLogin').textContent==='Account');
    offline=false;
    await p.evaluate(()=>window.dispatchEvent(new Event('online')));
    await signed(p);
    await p.tap('#pocketLogin');
    await p.waitForSelector('#pocketAccount .logout:visible');
    assert.match(await p.textContent('#pocketAccount [role=status]'),/Juniper/);
    assert.equal(await p.locator('#pocketAccount .storageWarning').isVisible(),false);
    for(const [width,height] of [[435,640],[640,435],[382,580],[669,951]]){
      await p.setViewportSize({width,height});await p.waitForTimeout(160);
      const issues=await p.evaluate(()=>{
        const root=document.querySelector('#pocketAccount');
        const bad=[];
        if(root.scrollWidth>root.clientWidth+1)bad.push('horizontal overflow');
        for(const node of root.querySelectorAll('input,select,button,[role=status],h2')){
          const r=node.getBoundingClientRect();
          if(r.width&&(r.right>innerWidth-72||r.left<0))bad.push(node.tagName);
        }
        return bad;
      });
      assert.deepEqual(issues,[]);
      if(process.env.SHOTS&&width===435)await p.screenshot({path:process.env.SHOTS+'/'+label+'.jpg'});
    }
    await p.evaluate(()=>firebase.auth().currentUser.getIdToken(true));
    // A transient first request failure need not trigger an online event.
    // Also exercise a stale, pre-upgrade hint against real browser storage.
    if(legacy)await p.evaluate(()=>localStorage.setItem('pocketrealms.sessionUsed','false'));
    dropNextScript=true;
    await launch();
    p=await open();
    await signed(p);
    assert.equal(dropNextScript,false);
    assert.equal(await p.evaluate(()=>localStorage.getItem('pocketrealms.sessionUsed')),'true');
    await p.tap('#pocketLogin');await p.tap('#pocketAccount .logout');
    await p.waitForSelector('#pocketAccount .github:enabled');
    await p.close();
    p=await open(true);await p.waitForSelector('#pocketAccount .github:enabled');
    assert.match(await p.textContent('#pocketAccount [role=status]'),/guest/);
    assert.equal(await p.evaluate(()=>localStorage.getItem('pocketrealms.save.v2')),saved);
    assert.equal(signIns,1);
    assert.deepEqual(errors,[]);
    console.log(label,legacy?'session upgrade':'local','passed reload, close, reconnect, refresh, browser restart and explicit sign-out');
  }finally{
    await context?.close();
    await fs.rm(profile,{recursive:true,force:true});
  }
}
(async()=>{
  await exercise('google.com',false);
  await exercise('google.com',true);
  await exercise('github.com',false);
})().catch(e=>{console.error(e);process.exitCode=1});
