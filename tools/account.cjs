// Use real provider constructors and simulate Firebase's session notifications
// in a disposable profile. No Google or GitHub credentials or live writes.
const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=process.env.CHROMIUM?await chromium.launch({executablePath:process.env.CHROMIUM}):await webkit.launch({executablePath:process.env.WEBKIT});
 try{
 const base=process.env.BASE||'http://127.0.0.1:8175';
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:568},serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 p.setDefaultTimeout(60000);
 await p.route('**/world3d.js*',r=>r.fulfill({contentType:'text/javascript',body:'export function createR3D(){return new Promise(()=>{})}'}));
 await p.route('**/game.js*',async r=>{
   const response=await r.fetch();
   await r.fulfill({response,body:await response.text()+'\nwindow.fixture={toggleBag,setTab};'});
 });
 await p.route('**/pocket.js*',async r=>{
   const response=await r.fetch();
   const body=(await response.text()).replace('const auth = app.auth();',`
     const listeners=new Set();
     const auth=window.testAuth={
       currentUser:null,
       async setPersistence(mode){this.mode=mode;},
       change(id){
         this.currentUser=id?{
           displayName:'Test <player>',uid:'test',providerData:[{providerId:id}],
           async updateProfile(changes){Object.assign(this,changes)},
           linkWithPopup(provider){this.providerData.push({providerId:provider.providerId});}
         }:null;
         if(id)sessionStorage.setItem('testUser',id);
         else sessionStorage.removeItem('testUser');
         for(const cb of listeners)cb(this.currentUser);
       },
       onAuthStateChanged(cb){
         listeners.add(cb);queueMicrotask(()=>listeners.has(cb)&&cb(this.currentUser));
         return ()=>listeners.delete(cb);
       },
       signInWithPopup(provider){
         this.method=provider.providerId;
         if(this.failure)throw {code:this.failure};
         return new Promise(resolve=>{this.finish=()=>{this.change(this.method);resolve();}});
       },
       signOut(){this.change(null);}
     };
     auth.change(sessionStorage.getItem('testUser'));
   `);
   await r.fulfill({response,body});
 });
 await p.goto(base+'/play.html?nodive&account=1');
 await p.waitForSelector('#pocketAccount .main:enabled');
 assert.equal(await p.locator('.travelerProfile').isVisible(),false);
 assert.equal(await p.evaluate(()=>testAuth.mode),'local');
 assert.ok(!p.url().includes('account='));
 await p.evaluate(()=>{
   const original=Storage.prototype.setItem;
   window.restoreTestStorage=()=>{Storage.prototype.setItem=original};
   Storage.prototype.setItem=function(k,v){
     if(this===sessionStorage&&k==='pocketrealms.sessionProbe')throw new Error('Blocked');
     return original.call(this,k,v);
   };
 });
 await p.tap('#pocketAccount .main');
 assert.match(await p.textContent('#pocketAccount [role=status]'),/storage is unavailable/);
 assert.equal(await p.evaluate(()=>testAuth.method),undefined);
 assert.equal(await p.inputValue('.loginHelp input'),base+'/play.html?account=1');
 await p.evaluate(()=>restoreTestStorage());
 await p.tap('#pocketAccount .dismiss');
 const waitSigned=()=>p.waitForFunction(()=>['#pocketLogin'].every(s=>document.querySelector(s)?.textContent.startsWith('Signed in · ')));
 await p.waitForSelector('#start.ready');
 await p.tap('#pocketLogin');
 await p.waitForSelector('#pocketAccount .github:enabled');
 await p.screenshot({path:'/tmp/realms-login.png'});
 for(const [code,message] of [['auth/missing-initial-state',/lost the sign-in session/],['auth/popup-blocked',/allow pop-ups/],['auth/popup-closed-by-user',/cancelled/],['auth/network-request-failed',/Reconnect/]]){
   await p.evaluate(code=>testAuth.failure=code,code);
   await p.tap('#pocketAccount .main');
   assert.match(await p.textContent('#pocketAccount [role=status]'),message);
   assert.equal(await p.textContent('#pocketLogin'),'Account');
 }
 // Safari may resume the game after Firebase updates its user.
 await p.evaluate(()=>{
   testAuth.currentUser={uid:'resume',displayName:'Returning player',providerData:[{providerId:'google.com'}]};
   window.dispatchEvent(new Event('focus'));
 });
 await p.waitForFunction(()=>document.querySelector('#pocketLogin').textContent==='Signed in · Google');
 assert.match(await p.textContent('#pocketAccount [role=status]'),/Returning player/);
 await p.evaluate(()=>testAuth.change(null));
 await p.evaluate(()=>testAuth.failure=null);
 await p.tap('#pocketAccount .main');
 assert.equal(await p.evaluate(()=>testAuth.method),'google.com');
 await p.tap('#pocketAccount .dismiss');
 await p.evaluate(()=>testAuth.finish());
 await waitSigned();
 await p.reload();await p.waitForSelector('#start.ready');
 await waitSigned();
 await p.tap('#pocketLogin');
 for(const [width,height] of [[669,951],[320,568]]){
   await p.setViewportSize({width,height});
   assert.ok(await p.locator('.travelerProfile').evaluate(form=>{
     const portrait=form.elements.portrait.getBoundingClientRect();
     const save=form.querySelector('button').getBoundingClientRect();
     return portrait.width>=150 && save.top>=portrait.bottom && form.scrollWidth<=form.clientWidth+1;
   }));
 }
 await p.fill('.travelerProfile input','Ash');
 await p.selectOption('.travelerProfile select','4');
 await p.tap('.travelerProfile button');
 await p.waitForFunction(()=>document.querySelector('.travelerProfile output').textContent==='Profile saved.');
 assert.match(await p.textContent('#pocketAccount [role=status]'),/Ash/);
 assert.match(await p.evaluate(()=>testAuth.currentUser.photoURL),/age-18-5-face.webp$/);
 await p.tap('#pocketAccount .github');
 await p.waitForFunction(()=>document.querySelector('#pocketAccount [role=status]').textContent.includes('Google + GitHub'));
 assert.equal(await p.locator('#pocketAccount player').count(),0);
 await p.screenshot({path:'/tmp/realms-linked.png'});
 await p.tap('#pocketAccount .logout');
 await p.waitForSelector('#pocketAccount .main:enabled');
 assert.equal(await p.locator('.travelerProfile').isVisible(),false);
 assert.equal(await p.textContent('#pocketLogin'),'Account');
 await p.tap('#pocketAccount .github');
 assert.equal(await p.evaluate(()=>testAuth.method),'github.com');
 await p.evaluate(()=>testAuth.finish());
 await waitSigned();
 await p.tap('#pocketAccount .dismiss');
 await p.tap('#tapGo');await p.tap('#enter');
 await p.waitForFunction(()=>!!window.fixture);
 await p.evaluate(()=>{fixture.toggleBag(true);fixture.setTab('system')});
 assert.equal(await p.textContent('[data-pocket-account]'),'Signed in · GitHub');
 await p.evaluate(()=>testAuth.change(null));
 assert.equal(await p.textContent('[data-pocket-account]'),'Account');
 assert.deepEqual(errors,[]);
 console.log('Late Google popup, session restore, linking, sign-out, GitHub provider, title and settings passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
