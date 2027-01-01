// Use a disposable WebKit context with an existing journey. No external login.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    p.setDefaultTimeout(7000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('https://**',r=>r.abort());
    const save=JSON.stringify({v:3,wv:3,name:'Juniper',x:300,y:400,lvl:6,inv:{},look:{avatar:1},stats:{lostForest:{campaign:true,age:12,step:2}}});
    await p.addInitScript(save=>{
      if(!sessionStorage.seeded){
        localStorage.setItem('pocketrealms.save.v2',save);
        sessionStorage.seeded='yes';
      }
    },save);
    const url=(process.env.BASE||'http://127.0.0.1:8203')+'/play.html';
    await p.goto(url+'?gate');
    await p.waitForSelector('#start.ready #titleGate');
    await p.keyboard.press('Tab');
    assert.ok(await p.isVisible('#titleGate'));
    await p.keyboard.press('Enter');
    await p.waitForSelector('#tapGo:focus');
    await p.waitForTimeout(1150);
    assert.equal(await p.textContent('#editLook'),'Edit hero');
    await p.focus('#editLook');
    await p.keyboard.press('Enter');
    await p.waitForSelector('#pickBack:focus');
    assert.equal(await p.isVisible('#name'),false);
    await p.keyboard.press('Enter');
    await p.waitForSelector('#editLook:focus');
    const access='#landing [data-options=access]';
    await p.tap(access);
    // Setting checkboxes only. The Game sound button is a switch of its own.
    const switches=p.locator('#options fieldset').getByRole('switch');
    const sound=p.getByRole('switch',{name:'Game sound'});
    const mode=name=>p.locator('#options').getByRole('button',{name,exact:true});
    assert.equal(await sound.getAttribute('aria-checked'),'true');
    await sound.tap();
    assert.equal(await sound.getAttribute('aria-checked'),'false');
    assert.equal(await sound.textContent(),'Sound off');
    // Reach each control by Tab from the Close button, in reading order.
    const tabTo=async target=>{
      await p.keyboard.press('Alt+Tab');
      assert.ok(await target.evaluate(e=>e===document.activeElement&&getComputedStyle(e).outlineStyle!=='none'));
    };
    await p.focus('#options header button');
    await tabTo(sound);
    await p.keyboard.press('Enter');
    assert.equal(await sound.getAttribute('aria-checked'),'true');
    await mode('Voices only').tap();
    assert.equal(await mode('Voices only').getAttribute('aria-pressed'),'true');
    await sound.focus();
    await tabTo(mode('Both'));
    await tabTo(mode('Subtitles only'));
    await p.keyboard.press('Space');
    assert.equal(await mode('Subtitles only').getAttribute('aria-pressed'),'true');
    await tabTo(mode('Voices only'));
    await p.keyboard.press('Alt+Shift+Tab');
    await p.keyboard.press('Alt+Shift+Tab');
    await p.keyboard.press('Enter');
    assert.equal(await mode('Both').getAttribute('aria-pressed'),'true');
    for(const b of [sound,mode('Both'),mode('Subtitles only'),mode('Voices only')])
      assert.ok((await b.boundingBox()).height>=43.9);
    assert.ok(await switches.count()>0);
    assert.ok(await switches.evaluateAll(nodes=>nodes.every(n=>n.getAttribute('aria-label')&&
      document.getElementById(n.getAttribute('aria-describedby'))?.textContent&&
      n.nextElementSibling.textContent===(n.checked?'On':'Off'))));
    await switches.first().focus();
    await p.keyboard.press('Space');
    await p.tap('#hint-contrast');
    for(const k of ['largeText','contrast']){
      assert.equal(await p.locator('#options [name='+k+'] + span').textContent(),'On');
    }
    await p.keyboard.press('Escape');
    await p.waitForSelector(access+':focus');
    await p.goto(url+'?nogate');
    await p.waitForSelector('body.largeText.contrast #start.ready');
    for(const [width,height] of [[435,640],[640,435],[594,368],[382,580],[669,951],[951,669]]){
      await p.setViewportSize({width,height});
      await p.waitForTimeout(250);
      const issues=await p.locator('#landing .menuList button').evaluateAll(nodes=>nodes.filter(n=>{
        const r=n.getBoundingClientRect();
        return r.height<43.9||r.left<0||r.right>innerWidth||n.scrollWidth>n.clientWidth+1;
      }).map(n=>n.textContent));
      assert.deepEqual(issues,[],String(width));
      await p.tap(access);
      assert.ok(await switches.first().isChecked());
      assert.ok(await switches.nth(1).isChecked());
      await switches.last().tap();
      await p.tap('#options header button');
    }
    assert.equal(await p.evaluate(()=>localStorage.getItem('pocketrealms.save.v2')),save);
    assert.deepEqual(errors,[]);
    console.log('Title, hero editor, keyboard focus, switch descriptions, touch targets, persistent settings and existing save passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
