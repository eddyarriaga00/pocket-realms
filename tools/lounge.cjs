// Local-only Firebase test. Run RTDB emulator at 127.0.0.1:9197 with the
// Pocket Football shared rules loaded under demo-realms-default-rtdb.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url='http://127.0.0.1:8175/play.html?nochild';
(async()=>{
  const browser=await chromium.launch();
  try {
    async function player(uid) {
      const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,serviceWorkers:'block'});
      p.setDefaultTimeout(9000);
      await p.route('**/pocket.js*',async r=>{
        const response=await r.fetch();
        const original=await response.text();
        const body=original.replace(/const FIREBASE = [\s\S]*?\n};/,`const FIREBASE = {projectId:'demo-realms',databaseURL:'http://127.0.0.1:9197?ns=demo-realms-default-rtdb'};`)
          .replace(/const auth = app.auth\(\);[\s\S]*?return auth;/,`
            const user={uid:'${uid}',isAnonymous:true};
            app.database().useEmulator('127.0.0.1',9197,{mockUserToken:{sub:user.uid}});
            return {currentUser:user,onAuthStateChanged(f){queueMicrotask(()=>f(user));return ()=>{};}};
          `);
        assert.ok(!body.includes('blockfootball') && body.includes('mockUserToken'));
        await r.fulfill({response,body});
      });
      await p.goto(url);
      await p.waitForSelector('#start.ready');
      await p.evaluate(async()=>{
        const {openLobby}=await import('./js/pocket.js');
        const host=document.querySelector('#phBody');
        document.body.replaceChildren(document.querySelector('#phone'));
        document.querySelector('#phone').classList.add('open');
        document.querySelector('#phHome').hidden=true;
        document.querySelector('#phApp').hidden=false;
        window.leave=openLobby(host);
      });
      await p.tap('.lobby .main:enabled');
      await p.fill('section input',uid);
      await p.tap('section .main');
      await p.waitForSelector('form button:enabled');
      return p;
    }
    const a=await player('Coral'), b=await player('Reef');
    const text='At the lanterns '+Date.now();
    await a.fill('form input','https://example.com');
    await a.tap('form button');
    assert.match(await a.textContent('output'),/Remove links/);
    await a.fill('form input',text);
    await a.tap('form button');
    const message=b.locator('details').filter({hasText:text});
    await message.locator('summary').tap();
    if(process.env.SHOTS)await b.screenshot({path:process.env.SHOTS+'/room.png'});
    b.once('dialog',d=>d.accept());
    await message.getByText('Report',{exact:true}).tap();
    await message.getByText('Reported',{exact:true}).waitFor();
    await message.getByText('Mute',{exact:true}).tap();
    assert.equal(await message.count(),0);
    await b.tap('.edit');
    await b.tap('.muted button');
    await b.tap('section .main');
    await message.waitFor();
    console.log('Two clients, filter, post, report, mute and unmute passed');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
