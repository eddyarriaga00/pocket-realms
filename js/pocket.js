// Shared public client config, pinned SDK loader and word filter from PocketBasketball/js/online.js.
const FIREBASE = {
  apiKey: 'AIzaSyDDKaGFZjz7IchDNgHI04v9qCfTZ2abXJ0',
  authDomain: 'pocket-realms-467fc.firebaseapp.com',
  databaseURL: 'https://pocket-realms-467fc-default-rtdb.firebaseio.com',
  projectId: 'pocket-realms-467fc',
  storageBucket: 'pocket-realms-467fc.firebasestorage.app',
  messagingSenderId: '959142463981',
  appId: '1:959142463981:web:6a0f6271328a99151f7fe4'
};

const NAME_MAX = 16, TEXT_MAX = 140, EVERY = 2500, KEEP = 50;

/* ---------- libraries, loaded on first use ---------- */
const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
const LIBS = {
  fb: [
    ['firebase/13.3.0/firebase-app-compat.min.js', 'sha512-oHf9Mxpj4w5nAfX1hYuR7S/0Lej2ss39sFE1Xf24qW3sv8S7/4zEM+OyHehoTi1WgvRFNiDcsAyw6RUVHAksVw=='],
    ['firebase/13.3.0/firebase-auth-compat.min.js', 'sha512-8vw8IBHALgT6QTxD2B51SnqO3SvxZHyhkBQjFlJno/anAWikb6/9qHg3OvuIXbSPNLFT/r0FunXFllMMYlUfSA=='],
  ],
  chat: [
    ['firebase/13.3.0/firebase-database-compat.min.js', 'sha512-SC1sn3CB7/UoeTW2YolbaA3c1yW739R1jbHLsiLIrvSadZKgUa8ZaOKU3Qqczs4ctuKXVr3zozZ/k1Hi5MhfZg==']
  ]
};
const loaded = {}, scripts = new Map();
const script = ([path, sri]) => new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = CDN + path;
  s.integrity = sri;
  s.crossOrigin = 'anonymous';
  s.referrerPolicy = 'no-referrer';
  const fail = () => {
    clearTimeout(timer);
    s.remove();
    no(new Error('could not load ' + path));
  };
  const timer = setTimeout(fail, 15000);
  s.onload = () => { clearTimeout(timer); ok(); };
  s.onerror = fail;
  document.head.appendChild(s);
});
const libs = k => (loaded[k] = loaded[k] || LIBS[k].reduce((p, f) => p.then(() => {
  if (!scripts.has(f[0])) scripts.set(f[0],script(f).catch(e=>{ scripts.delete(f[0]); throw e; }));
  return scripts.get(f[0]);
}), Promise.resolve()).catch(e => {
  loaded[k] = null;  // try again next time
  throw e;
}));

/* ---------- the word filter ----------
   Words are matched whole after undoing the usual disguises (a 3 for an e, a $ for an s, letters held down);
   a short list is also looked for inside the line with the spaces taken out ("f u c k"), only words that do not
   turn up inside ordinary ones. The list is kept encoded so the file does not read as a wall of slurs. */
const [BAD, JOINED] = JSON.parse(atob('W1siZnVjayIsICJmdWNrZXIiLCAiZnVja2VycyIsICJmdWNraW5nIiwgImZ1Y2tlZCIsICJtb3RoZXJmdWNrZXIiLCAic2hpdCIsICJzaGl0cyIsICJzaGl0dHkiLCAiYnVsbHNoaXQiLCAiYml0Y2giLCAiYml0Y2hlcyIsICJiYXN0YXJkIiwgImFzc2hvbGUiLCAiYXNzaG9sZXMiLCAiYXNzIiwgImRpY2siLCAiZGlja3MiLCAiZGlja2hlYWQiLCAiY29jayIsICJjb2NrcyIsICJwdXNzeSIsICJjdW50IiwgImN1bnRzIiwgInR3YXQiLCAid2Fua2VyIiwgInNsdXQiLCAic2x1dHMiLCAid2hvcmUiLCAid2hvcmVzIiwgInBpc3MiLCAicHJpY2siLCAiZG91Y2hlIiwgImRvdWNoZWJhZyIsICJuaWdnZXIiLCAibmlnZ2VycyIsICJuaWdnYSIsICJuaWdnYXMiLCAiZmFnZ290IiwgImZhZ2dvdHMiLCAiZmFnIiwgImZhZ3MiLCAicmV0YXJkIiwgInJldGFyZHMiLCAicmV0YXJkZWQiLCAic3BpYyIsICJzcGljcyIsICJjaGluayIsICJjaGlua3MiLCAia2lrZSIsICJraWtlcyIsICJ3ZXRiYWNrIiwgIndldGJhY2tzIiwgInRyYW5ueSIsICJ0cmFubmllcyIsICJkeWtlIiwgImR5a2VzIiwgImdvb2siLCAiZ29va3MiLCAiY29vbiIsICJjb29ucyIsICJiZWFuZXIiLCAiYmVhbmVycyIsICJyYWdoZWFkIiwgInRvd2VsaGVhZCIsICJwYWtpIiwgInJhcGUiLCAicmFwZWQiLCAicmFwaXN0IiwgInBvcm4iLCAicG9ybm8iLCAiY3VtIiwgImppenoiLCAiZGlsZG8iLCAiYmxvd2pvYiIsICJoYW5kam9iIiwgImt5cyIsICJuYXppIl0sIFsiZnVjayIsICJjdW50IiwgIm5pZ2ciLCAiZmFnZ290IiwgImtpbGx5b3Vyc2VsZiIsICJraWxsdXJzZWxmIiwgIm1vdGhlcmYiLCAicmFwaXN0Il1d'));
const BADSET = new Set(BAD);
const unmask = s => s.toLowerCase().replace(/[@4]/g, 'a').replace(/3/g, 'e').replace(/[1!|]/g, 'i').replace(/0/g, 'o').replace(/[$5]/g, 's').replace(/7/g, 't');
const squeeze = w => w.replace(/(.)\1+/g, '$1');  // "shiiit" and "fuuuck"
const badWord = w => {
  if (!w) return false;
  for (const v of [w, squeeze(w)]) if (BADSET.has(v) || BADSET.has(v.replace(/(?:es|s|ed|ing|er|ers)$/, ''))) return true;
  return false;
};
/* one word as typed, its punctuation dropped ("sh!t", "f.u.c.k"); a hyphenated word is one word ("ass-istant" is fine) */
const badTok = w => {
  const t = unmask(w).replace(/[^a-z]/g, '');
  return badWord(t) || JOINED.some(j => t.includes(j) || squeeze(t).includes(squeeze(j)));
};
const SPACED = /\b([a-z])[\s._*-]+(?=[a-z]\b)/g;  // letters typed apart, "f u c k", are put back together first
const PHRASE = /k+i+l+\s*(?:y+o+u+r+|u+r+)\s*s+e+l+f/;
const dirty = s => {
  const t = unmask(s).replace(SPACED, '$1');
  return PHRASE.test(t) || t.split(/\s+/).some(badTok);
};

let ready,temporarySession=false,persistence;
function keepLocal(auth){
  // Focus, visibility and online can arrive together when iOS wakes up.
  return persistence ||= (async()=>{
    try{
      await auth.setPersistence(window.firebase.auth.Auth.Persistence.LOCAL);
      temporarySession=false;
    }catch{
      // Keep the active session. A transient storage failure can clear on resume.
      temporarySession=true;
    }
    account.querySelector('.storageWarning').hidden=!temporarySession;
  })().finally(()=>{persistence=null});
}
function connect() {
  return ready ||= libs('fb').then(async () => {
    const fb = window.firebase;
    const app = fb.apps.find(a=>a.name==='[DEFAULT]') || fb.initializeApp(FIREBASE);
    if(app.options.projectId!==FIREBASE.projectId || app.options.authDomain!==FIREBASE.authDomain ||
       app.options.databaseURL!==FIREBASE.databaseURL)throw Error('Pocket project mismatch');
    if (location.origin === 'https://eddyarriaga00.github.io') {
        await Promise.race([
          import('./attest.js').then(m => m.attest(app)).catch(() => console.warn('App Check module unavailable')),
          new Promise(done => setTimeout(done, 3500))
        ]);
      }
    const auth = app.auth();
    await new Promise((resolve,reject) => {
      const timer = setTimeout(() => { off(); reject(new Error('Session timed out')); },15000);
      const off = auth.onAuthStateChanged(() => { clearTimeout(timer); off(); resolve(); },
        error => { clearTimeout(timer); reject(error); });
    });
    // A prior tab-only login can otherwise carry its persistence into the
    // next sign-in. Finish the upgrade before enabling a provider button,
    // so Safari still opens the popup directly on the user's tap.
    await keepLocal(auth);
    sessionChanged(auth.currentUser);
    auth.onAuthStateChanged(sessionChanged);
    return auth;
  }).catch(e => { ready = null; throw e; });
}

function errorText(e) {
  return ({
    'auth/user-disabled':'This account is disabled. Contact Pocket support or continue as a guest.',
    'auth/user-token-expired':'Your session expired. Sign in again.',
    'auth/invalid-user-token':'Your session expired. Sign in again.',
    'auth/invalid-credential':'Google or GitHub could not verify the login. Reopen Account and try again.',
    'auth/timeout':'Sign-in timed out. Check your connection and try again.',
    'auth/missing-initial-state':'The browser lost the sign-in session. Restart from the game link below.',
    'auth/popup-blocked':'Open the game directly in Safari or Chrome and allow pop-ups for sign-in.',
    'auth/web-storage-unsupported':'Sign-in needs browser storage. Open the game in a regular browser tab with cookies enabled.',
    'auth/network-request-failed':'Sign-in lost connection. Reconnect and tap again.',
    'auth/operation-not-supported-in-this-environment':'Open the game in Safari or Chrome to sign in.',
    'auth/cancelled-popup-request':'A newer sign-in window opened. Finish there.',
    'auth/popup-closed-by-user':'Sign-in cancelled. You can still play.',
    'auth/unauthorized-domain':'Open the game on GitHub Pages to sign in.',
    'auth/account-exists-with-different-credential':'Sign in with the original method first, then link the other provider from Account.',
    'auth/operation-not-allowed':'This sign-in provider is not enabled yet. Try another method.',
    'auth/credential-already-in-use':'This login belongs to another Pocket account. Sign out to switch accounts.',
    'auth/provider-already-linked':'Already linked. Reopen Account to refresh.',
    'auth/requires-recent-login':'Sign out and sign back in before linking another login.',
    'auth/too-many-requests':'Too many attempts. Try again later.'
  })[e?.code] || 'Can’t connect. Check your connection and try again.';
}
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem('pocketrealms.'+key)) ?? fallback; } catch { return fallback; }
}
function write(key,value) {
  try { localStorage.setItem('pocketrealms.'+key,JSON.stringify(value)); } catch {}
}
const plain = (s,n) => String(s).replace(/[\x00-\x1f\x7f<>\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
const blocked = s => dirty(s) || /https?:|www\.|@\S+\.|\b\S+\.(com|net|org|gg|io)\b/i.test(s);
// Only Firebase decides who is signed in. This hint lets returning players
// restore a session without loading the SDK on every new player's first paint.
let signedIn=false;
let checking=read('sessionUsed',false)===true;
let providerLabel='';
export function accountLabel(){return checking?'Checking account…':signedIn?'Signed in'+(providerLabel?' · '+providerLabel:''):'Account';}
export function refreshAccountLabels(){
  for(const button of document.querySelectorAll('#pocketLogin,[data-app="account"],[data-pocket-account],.pocket.lobby .login')){
    const label=button.matches('[data-app]')?button.querySelector('span'):button;
    if(label)label.textContent=accountLabel();
    button.classList.toggle('connected',signedIn);
    button.setAttribute('aria-label','Pocket Realms · '+accountLabel());
  }
}
function sessionChanged(user){
  checking=false;
  signedIn=!!user?.uid && !user.isAnonymous;
  const providers=user?.providerData||[];
  providerLabel=['google.com','github.com'].filter(id=>providers.some(p=>p.providerId===id))
    .map(id=>id==='google.com'?'Google':'GitHub').join(' + ');
  // A missing user on launch is not an explicit sign-out. Keep the hint
  // so the next launch can check Firebase again.
  if(signedIn)write('sessionUsed',true);
  refreshAccountLabels();
}
// On WebKit, even opening and aborting a missing database can leave a
// database behind. Only list names. Leave the actual store to Firebase.
async function hasAuthStore(){
  let timer;
  try{
    const stores=await Promise.race([indexedDB.databases(),
      new Promise((_,reject)=>{timer=setTimeout(reject,3000,Error('Storage timed out'))})]);
    return stores.some(db=>db.name==='firebaseLocalStorageDb');
  }finally{clearTimeout(timer)}
}
// The app can close before a saved sign-in is reported back. Lift the sign-out
// marker during an attempt. Restore it only after every overlapping attempt ends
// with no user, and none failed in a way that could follow a saved session.
let signIns=0,liftedSignOut=false,unsureSignIn=false;
function beginSignIn(auth){
  const previous=read('sessionUsed',null);
  if(previous==='out')liftedSignOut=true;
  if(previous==='out'||previous===null)write('sessionUsed',false);
  signIns++;
  return code=>{
    if(!code&&auth.currentUser&&!auth.currentUser.isAnonymous){
      // A player can sign in and close the title before game.js boots.
      // Ask for durable site storage here too. Only the SDK owns the session.
      try{navigator.storage?.persist?.().catch(()=>{})}catch{}
      if(temporarySession)keepLocal(auth);
    }
    if(code&&!['auth/popup-closed-by-user','auth/popup-blocked','auth/user-cancelled','auth/cancelled-popup-request'].includes(code))unsureSignIn=true;
    if(--signIns)return;
    if(liftedSignOut&&!unsureSignIn&&!auth.currentUser&&read('sessionUsed',null)===false)write('sessionUsed','out');
    liftedSignOut=unsureSignIn=false;
  };
}
async function restorePocket(retry=true){
  if(ready)return;
  const used=read('sessionUsed',null);
  if(used==='out')return;
  // False means an interrupted attempt or a legacy missed restore.
  // Check Firebase directly even if iOS reports an empty database list.
  let restore=used===true||used===false,returning=false;
  try{
    // Older sessions may predate the hint. Only look for storage names.
    if(!restore){
      const keys=Object.keys(localStorage);
      restore=keys.some(k=>k.startsWith('firebase:authUser:'+FIREBASE.apiKey+':'));
      returning=keys.some(k=>k.startsWith('pocketrealms.save.'));
    }
  }catch{}
  try{
    if(!restore)restore=await hasAuthStore();
  }catch{
    // Also check pre-hint journeys when database listing is unavailable.
    restore=returning;
  }
  if(!restore||ready||read('sessionUsed',null)==='out')return;
  checking=true;refreshAccountLabels();
  try{await connect()}
  catch{
    // Offline launch must not discard the hint or block a local journey.
    checking=false;refreshAccountLabels();
    // A phone waking up can lose a request without ever firing "online".
    // Try once after the radio settles. Never replay a provider action.
    if(retry)setTimeout(()=>{
      if(ready||document.hidden||navigator.onLine===false)return;
      if(account.open)openAccount();
      else restorePocket(false);
    },1500);
  }
}
async function resumeAccount(){
  if(!ready)return restorePocket();
  try{
    const auth=await ready;
    if(temporarySession)await keepLocal(auth);
    sessionChanged(auth.currentUser);
  }
  catch{ /* The Account button offers another connection attempt. */ }
}
window.addEventListener('online',()=>{
  if(!ready&&account.open)openAccount();
  else resumeAccount();
});
window.addEventListener('pageshow',resumeAccount);
window.addEventListener('focus',resumeAccount);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeAccount()});
window.addEventListener('storage',e=>{
  if(e.key==='pocketrealms.sessionUsed' && !ready)restorePocket();
});
// The title is usable before window.load, especially on a slow connection.
restorePocket();

const account = document.createElement('dialog');
account.className='pocket';
account.id='pocketAccount';
account.setAttribute('aria-labelledby','pocketHeading');
account.innerHTML=`
  <button class="dismiss" aria-label="Close account" autofocus>×</button>
  <small>✦ &nbsp; POCKET REALMS</small><h2 id="pocketHeading">Your account</h2>
  <div role="status" aria-live="polite"></div>
  <p class="storageWarning" role="alert" hidden>Storage is restricted. You may need to sign in again after closing the game.</p>
  <form class="travelerProfile" hidden>
    <div class="profileHeading"><img width="54" height="64" alt=""><label>Traveler name<input name="traveler" maxlength="24" required autocomplete="off"></label></div>
    <label>Portrait<select name="portrait"></select></label>
    <button type="submit">Save profile</button><output aria-live="polite"></output>
  </form>
  <div class="googleIdentity" hidden></div><div class="providers"><button class="main"></button><button class="github"></button><button class="logout"></button></div>
  <p>Your profile follows your account. Characters and saves stay on this device.</p>
  <p>Use Journeys → Backup &amp; restore to take your saves with you.</p>`;
document.body.append(account);
const profile=account.querySelector('.travelerProfile');
const portraitChoice=profile.elements.portrait;
const portraitNames=['Rowan','Ember','Frost','Storm','Thorn','Dusk'];
const portraitUrl=i=>new URL('../icons/eclipse/age-18-'+(i+1)+'-face.webp',import.meta.url).href;
portraitNames.forEach((name,i)=>portraitChoice.add(new Option(name,String(i))));
function previewPortrait(){
  profile.querySelector('img').src=portraitUrl(Number(portraitChoice.value));
}
portraitChoice.onchange=previewPortrait;
account.querySelector('.dismiss').onclick=()=>account.close();
for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
  if(account.open)e.stopImmediatePropagation();
},true);

// The hosted Firebase callback cannot recover state lost when iOS moves
// a popup into another browser. Start a clean attempt from the game URL.
function sessionAvailable(){
  const key='pocketrealms.sessionProbe';
  try{
    sessionStorage.setItem(key,'1');
    const ok=sessionStorage.getItem(key)==='1';
    sessionStorage.removeItem(key);
    return ok;
  }catch{return false}
}
const appleTouch=/iPhone|iPad|iPod/.test(navigator.userAgent)||
  (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const help=document.createElement('details');
help.className='loginHelp';
help.innerHTML='<summary>Sign-in help</summary>'+
  '<p>Close the failed window. Copy the game link, paste it into a regular Safari or Chrome tab, then start sign-in there. Stay in that browser until the game confirms sign-in.</p>'+
  '<button type="button">Copy game link</button><input hidden readonly aria-label="Game link">'+
  '<p>Always reopen the game in the same app or browser you used to sign in. Keep this game installed. Saves stay in the original browser or app. Do not clear website data.</p>';
account.querySelector('.providers').after(help);
const link=help.querySelector('input'),copy=help.querySelector('button');
link.value=new URL('play.html?account=1',location.href).href;
copy.onclick=async()=>{
  try{
    await navigator.clipboard.writeText(link.value);
    copy.textContent='Copied · Paste in browser';
  }catch{
    link.hidden=false;link.focus();link.select();link.setSelectionRange(0,link.value.length);
    copy.textContent='Select and copy the link below';
  }
};

// Google supplies a signed ID token directly to the page that drew its button.
let identityLibrary;
function loadGoogleIdentity(){
  return identityLibrary ||= new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://accounts.google.com/gsi/client';
    script.async=true;
    script.onload=()=>resolve(window.google.accounts.id);
    script.onerror=()=>{identityLibrary=null;script.remove();reject(Error('Google unavailable'))};
    document.head.append(script);
  });
}
let accountVisit=0, stopVisit;
export async function openAccount(){
  if(!account.open)account.showModal();
  stopVisit?.();
  profile.hidden=true;
  profile.onsubmit=null;
  const visit=++accountVisit;
  const active=()=>account.open && visit===accountVisit;
  const status=account.querySelector('[role=status]');
  const identityButton=account.querySelector('.googleIdentity');
  identityButton.hidden=true;
  identityButton.replaceChildren();
  let identityGeneration=0;
  const [google,github,logout]=account.querySelectorAll('.providers button');
  const busy=value=>{for(const b of [google,github,logout])b.disabled=value;};
  help.hidden=false;help.open=false;link.hidden=true;copy.textContent='Copy game link';
  status.textContent='Checking your session…';
  google.hidden=github.hidden=logout.hidden=true;
  let attempt=0,timer,off;
  const close=()=>{
    clearTimeout(timer);off?.();
    account.removeEventListener('close',close);
    if(stopVisit===close)stopVisit=null;
  };
  stopVisit=close;
  account.addEventListener('close',close);
  try{
    const auth=await connect();
    if(!active())return;
    const show=user=>{
      if(!active())return;
      ++attempt;clearTimeout(timer);busy(false);
      const signed=!!user?.uid && !user.isAnonymous;
      const ids=new Set(user?.providerData?.map(p=>p.providerId));
      const methods=[ids.has('google.com')?'Google':'',ids.has('github.com')?'GitHub':''].filter(Boolean);
      status.textContent=signed?'Signed in · '+(user.displayName || user.email || 'Pocket player')+
        (methods.length?' · '+methods.join(' + '):''):'Playing as a guest';
      profile.hidden=!signed;
      if(signed){
        profile.elements.traveler.value=user.displayName||'';
        portraitChoice.value=String(Math.max(0,portraitNames.findIndex((_,i)=>portraitUrl(i)===user.photoURL)));
        previewPortrait();
        const feedback=profile.querySelector('output'),save=profile.querySelector('button');
        feedback.textContent='';
        save.disabled=false;
        profile.onsubmit=async event=>{
          event.preventDefault();
          if(!active()||auth.currentUser!==user||save.disabled)return;
          const name=plain(profile.elements.traveler.value,24);
          if(!name){feedback.textContent='Enter a traveler name.';return}
          save.disabled=true;
          try{
            await user.updateProfile({displayName:name,photoURL:portraitUrl(Number(portraitChoice.value))});
            if(active()&&auth.currentUser===user){
              show(user);
              feedback.textContent='Profile saved.';
            }
          }catch(error){
            if(active()&&auth.currentUser===user)feedback.textContent=errorText(error);
          }finally{if(active()&&auth.currentUser===user)save.disabled=false}
        };
      }
      help.hidden=signed&&ids.has('google.com')&&ids.has('github.com');
      help.open=false;
      const generation=++identityGeneration;
      identityButton.hidden=true;
      identityButton.replaceChildren();
      help.querySelector('[data-alternate]')?.remove();
      google.hidden=signed && ids.has('google.com');
      github.hidden=signed && ids.has('github.com');
      logout.hidden=!signed;
      google.textContent=signed?'Link Google':'Continue with Google';
      github.textContent=signed?'Link GitHub':'Continue with GitHub';
      logout.textContent='Sign out of Pocket Realms';
      const run=async method=>{
        if(!active())return;
        if(user!==auth.currentUser)return show(auth.currentUser);
        if(method&&!sessionAvailable()){
          help.open=true;
          status.textContent='Session storage is unavailable. Open the game in a regular browser tab to sign in.';
          return;
        }
        if(method&&navigator.onLine===false){
          status.textContent='You’re offline. Reconnect to sign in. Local play is still available.';
          return;
        }
        const id=++attempt;
        busy(true);
        const settle=method&&beginSignIn(auth);
        let code;
        status.textContent=method?'Finish in the '+method+' window, then return here.':'Signing out…';
        timer=setTimeout(()=>{
          if(active() && id===attempt){
            help.open=true;
            status.textContent='Still waiting. If the window shows “missing initial state”, close it and use the game link below.';
            busy(false);
          }
        },45000);
        try{
          if(!method){await auth.signOut();write('sessionUsed','out');}
          else{
            const sdk=window.firebase.auth;
            const provider=method==='Google'?new sdk.GoogleAuthProvider():new sdk.GithubAuthProvider();
            if(method==='Google')provider.setCustomParameters({prompt:'select_account'});
            // Stay on the initiating tap for Safari. Never merge two UIDs
            // based on an email address, or expose a provider token to chat.
            const result=signed?await user.linkWithPopup(provider):await auth.signInWithPopup(provider);
            sessionChanged(auth.currentUser);
            if(!active()||id!==attempt)return;
            if(result?.user&&result.user.uid!==auth.currentUser?.uid)return show(auth.currentUser);
            if(!auth.currentUser||auth.currentUser.isAnonymous)throw {code:'auth/invalid-credential'};
          }
          // Linking may leave the UID unchanged, so refresh the provider list
          // even when Firebase does not fire another auth state event.
          if(active() && id===attempt)show(auth.currentUser);
        }catch(e){
          code=e?.code||'unknown';
          if(active() && id===attempt){
            clearTimeout(timer);
            if(auth.currentUser!==user)return show(auth.currentUser);
            if(method&&['auth/popup-closed-by-user','auth/popup-blocked','auth/web-storage-unsupported','auth/missing-initial-state'].includes(e?.code))help.open=true;
            status.textContent=errorText(e);
            busy(false);
          }
        }finally{if(settle)settle(code)}
      };
      if(appleTouch && location.origin==='https://eddyarriaga00.github.io' && !signed){
        loadGoogleIdentity().then(identity=>{
          if(!active()||generation!==identityGeneration||auth.currentUser!==user)return;
          identity.initialize({
            client_id:'959142463981-6cpl7u5qrgbr541vlts5i4n0k150r2d8.apps.googleusercontent.com',
            auto_select:false,
            callback:async response=>{
              if(!response.credential||auth.currentUser!==user)return;
              const settle=beginSignIn(auth);
              let code;
              try{
                if(active())status.textContent='Connecting your Google account…';
                const credential=window.firebase.auth.GoogleAuthProvider.credential(response.credential);
                await auth.signInWithCredential(credential);
                sessionChanged(auth.currentUser);
                if(active())show(auth.currentUser);
              }catch(error){
                code=error?.code||'unknown';
                if(active()){status.textContent=errorText(error);help.open=true}
              }finally{settle(code)}
            }
          });
          identityButton.hidden=false;
          identity.renderButton(identityButton,{theme:'filled_black',size:'large',text:'continue_with',width:Math.min(320,identityButton.clientWidth)});
          google.hidden=true;
          const alternate=document.createElement('button');
          alternate.type='button';
          alternate.textContent='Use alternate Google sign-in';
          alternate.onclick=()=>run('Google');
          help.append(alternate);
          alternate.dataset.alternate='';
        }).catch(()=>{}); // The Firebase provider button remains available.
      }
      google.onclick=()=>run('Google');
      github.onclick=()=>run('GitHub');
      logout.onclick=()=>run(null);
    };
    let displayed=auth.currentUser;
    const renderSession=user=>{displayed=user;show(user)};
    const resume=()=>{if(displayed!==auth.currentUser)renderSession(auth.currentUser)};
    window.addEventListener('focus',resume);
    document.addEventListener('visibilitychange',resume);
    const unsubscribe=auth.onAuthStateChanged(renderSession,error=>{
      if(!active())return;
      ++attempt;clearTimeout(timer);
      status.textContent=errorText(error);
      github.hidden=logout.hidden=true;
      google.hidden=google.disabled=false;
      google.textContent='Retry';
      google.onclick=openAccount;
    });
    off=()=>{unsubscribe();window.removeEventListener('focus',resume);document.removeEventListener('visibilitychange',resume)};
  }catch(e){
    if(!active())return;
    status.textContent=read('sessionUsed',null)===true
      ?'Couldn’t verify your saved sign-in. Check your connection, then tap Retry.'
      :errorText(e);
    google.hidden=google.disabled=false;
    google.textContent='Retry';
    google.onclick=openAccount;
  }
}

let lastPost = 0;
export function openLobby(host) {
  const root = document.createElement('div');
  root.className = 'pocket lobby';
  host.replaceChildren(root);
  host.parentElement.scrollTop = 0;
  const find = s => root.querySelector(s);
  let closed = false, disconnect;
  root.innerHTML = `<section><small>✦ &nbsp; POCKET REALMS</small><h2>Global lounge</h2>
    <p>Meet other Pocket Realms players. Everyone in the room can read your posts.</p>
    <p>Keep it kind. Leave out links, contact details and real names. Tap a message to mute or report.</p>
    <button class="main" disabled>Connecting…</button><button class="login">Account</button>
    <p role="status"></p></section>`;
  const join = find('.main'), status = find('[role=status]');
  find('.login').onclick = openAccount;
  refreshAccountLabels();
  async function start() {
    join.disabled = true;
    status.textContent = '';
    try {
      const auth = await connect();
      await libs('chat');
      if (closed) return;
      const off = auth.onAuthStateChanged(user=>{
        if (closed) return;
        join.textContent = user && !user.isAnonymous ? 'Join with Pocket account' : 'Join as guest';
        join.disabled = false;
      });
      disconnect = off;
      join.onclick = async () => {
        join.disabled = true;
        try {
          const user = auth.currentUser || (await auth.signInAnonymously()).user;
          if (closed) return;
          if(!user?.uid||user.uid!==auth.currentUser?.uid)throw Error('Session changed');
          off();
          disconnect = room(root,auth,user.uid);
        } catch(e) { status.textContent = errorText(e); join.disabled = false; }
      };
    } catch(e) {
      status.textContent = errorText(e);
      join.disabled = false;
      join.textContent = 'Retry';
      join.onclick = start;
    }
  }
  start();
  return () => { closed = true; disconnect?.(); root.remove(); };
}

function room(root, auth, uid) {
  const db = window.firebase.database(), at = window.firebase.database.ServerValue.TIMESTAMP;
  const nickKey = 'alias.'+uid, muteKey = 'muted.'+uid;
  const muted = new Map(read(muteKey,[]));
  root.innerHTML = `
    <div class="roomBar"><b>Global</b><small role="status">Connecting…</small><button class="edit">Profile</button></div>
    <section hidden><label>Public nickname<input maxlength="16" autocomplete="off" placeholder="Pick a nickname"></label>
    <button class="main">Done</button><div class="muted"></div></section>
    <div class="posts" role="log" aria-label="Public messages"></div>
    <output aria-live="polite"></output>
    <form><input maxlength="140" aria-label="Public message" placeholder="Message everyone" enterkeyhint="send" autocomplete="off"><button disabled>Send</button></form>`;
  root.classList.add('joined');
  const find = s=>root.querySelector(s);
  const posts = find('.posts'), form = find('form'), line = find('form input'), panel = find('section');
  const nick = find('section input'), send = find('form button'), info = find('small');
  let name = read(nickKey,''), online = false, loaded = false, busy = false, stopped = false;
  const tell = text => { find('output').textContent = text; };
  const update = () => {
    send.disabled = !online || !loaded || busy || !name;
    info.textContent = online && loaded ? '● Live' : 'Connecting…';
  };
  function profile(open) {
    panel.hidden = !open;
    posts.hidden = form.hidden = open;
    find('.edit').textContent = open ? 'Read chat' : name || 'Nickname';
    nick.value = name;
    tell('');
    const list = find('.muted');
    list.replaceChildren();
    muted.forEach((label,id)=>{
      const b = document.createElement('button');
      b.textContent = 'Unmute '+label;
      b.onclick = () => { muted.delete(id); write(muteKey,[...muted]); b.remove(); draw(); };
      list.append(b);
    });
    update();
    if (!open) posts.scrollTop = posts.scrollHeight;
  }
  find('.edit').onclick = () => profile(panel.hidden);
  find('.main').onclick = () => {
    const value = plain(nick.value,NAME_MAX);
    if (!value || blocked(value)) return tell('Choose another nickname without links or profanity.');
    name = value;
    write(nickKey,name);
    profile(false);
  };
  line.onfocus = () => { if (!name) { line.blur(); profile(true); nick.focus(); } };
  profile(!name);

  const query = db.ref('chat/global').orderByChild('at').limitToLast(KEEP);
  const conn = db.ref('.info/connected');
  let rows = [];
  function draw() {
    const bottom = posts.scrollHeight - posts.scrollTop - posts.clientHeight < 45;
    const visible = new Set();
    const items = new Map([...posts.children].map(el=>[el.dataset.key,el]));
    for (const m of rows) {
      if (muted.has(m.uid)) continue;
      visible.add(m.key);
      if (items.has(m.key)) continue;
      const item = document.createElement('details');
      item.dataset.key = m.key;
      const mine = m.uid===uid;
      item.classList.toggle('mine',mine);
      const label = plain(m.name,NAME_MAX), text = plain(m.text,TEXT_MAX);
      const author = blocked(label) ? 'Player' : label;
      item.innerHTML = '<summary><b></b><time></time><span></span></summary>';
      item.querySelector('b').textContent = mine ? 'You · '+author : author;
      item.querySelector('time').textContent = new Date(m.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
      item.querySelector('span').textContent = blocked(text) ? 'Message filtered' : text;
      if (!mine) {
        const mute = document.createElement('button'), report = document.createElement('button');
        mute.textContent = 'Mute';
        mute.onclick = () => { muted.set(m.uid,author); write(muteKey,[...muted]); draw(); tell('Muted. Tap your nickname to undo.'); };
        report.textContent = 'Report';
        report.onclick = async () => {
          if (stopped || auth.currentUser?.uid!==uid || !online || !confirm('Send this message to the Pocket moderation team for review?')) return;
          report.disabled = true;
          try {
            await db.ref('reports').push({by:uid,uid:m.uid,msg:m.key,text:m.text,at});
            report.textContent = 'Reported';
            tell('Report submitted.');
          } catch { report.disabled = false; tell('Report failed. Try again later.'); }
        };
        item.append(mute,report);
      }
      posts.insertBefore(item,posts.children[visible.size-1] || null);
    }
    for (const item of [...posts.children]) if (!visible.has(item.dataset.key)) item.remove();
    if (bottom) posts.scrollTop = posts.scrollHeight;
  }
  function messages(snap) {
    rows = [];
    snap.forEach(s=>{ rows.push({...s.val(),key:s.key}); });
    loaded = true;
    draw(); update();
  }
  function connected(s) { online = !!s.val(); update(); }
  form.onsubmit = async e => {
    e.preventDefault();
    const text = plain(line.value,TEXT_MAX);
    if (!name) return profile(true);
    if (stopped || !text || send.disabled || auth.currentUser?.uid !== uid) return;
    if (blocked(text)) return tell('Remove links or offensive language first.');
    if (Date.now()-lastPost < EVERY) return tell('Give it a moment between messages.');
    busy = true; lastPost = Date.now(); update(); tell('Sending…');
    const draft = line.value, key = db.ref('chat/global').push().key;
    try {
      await db.ref().update({['chat/global/'+key]:{uid,name,text,at},['last/'+uid]:at});
      if (line.value === draft) line.value = '';
      tell(''); posts.scrollTop = posts.scrollHeight;
    } catch { tell('Couldn’t post. Wait a moment and try again.'); }
    finally { busy = false; update(); }
  };
  // Fit the composer above the iOS keyboard without resizing the game canvas.
  const phone = root.closest('#phone'), viewport = window.visualViewport;
  function fit() {
    if (!viewport || !phone) return;
    phone.style.setProperty('--room-top', viewport.offsetTop+'px');
    phone.style.setProperty('--room-height',viewport.height+'px');
    phone.classList.toggle('shortRoom', viewport.height < 480);
  }
  fit();
  viewport?.addEventListener('resize',fit);
  viewport?.addEventListener('scroll',fit);
  const visibility = () => document.hidden ? db.goOffline() : db.goOnline();
  function stop() {
    if (stopped) return;
    stopped = true;
    viewport?.removeEventListener('resize',fit);
    viewport?.removeEventListener('scroll',fit);
    phone?.classList.remove('shortRoom');
    phone?.style.removeProperty('--room-height');
    phone?.style.removeProperty('--room-top');
    document.removeEventListener('visibilitychange',visibility);
    off(); query.off('value',messages); conn.off('value',connected);
    db.goOffline();
  }
  function unavailable(message) {
    stop();
    if (root.isConnected) root.textContent = message;
  }
  const off = auth.onAuthStateChanged(u=>{
    if (u?.uid!==uid) unavailable('Account changed. Reopen Public Chat to join again.');
  });
  document.addEventListener('visibilitychange',visibility);
  visibility();
  conn.on('value',connected);
  query.on('value',messages,()=>unavailable('Room unavailable. Reopen Public Chat to retry.'));
  return stop;
}
