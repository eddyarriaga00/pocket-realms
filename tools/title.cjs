// Run with Playwright and a local server. Set SHOTS to capture each screen.
const engine = require('playwright')[process.env.BROWSER || 'chromium'];
const assert = require('node:assert/strict');
(async () => {
  const browser = await engine.launch(process.env.WEBKIT ? {executablePath:process.env.WEBKIT} : {});
  try {
    for (const [width,height] of [[390,844],[320,568]]) {
      const p = await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
      const key = 'pocketrealms.save.v2';
      const data = JSON.stringify({v:3, name:'Wanderer-yuj',lvl:19,floor:1,day:9,blade:1,look:{avatar:4},inv:{coin:17},x:50,y:40,maxHp:100,hp:95});
      const issues = [];
      let loads = 0;
      p.on('framenavigated',()=>loads++);
      p.on('pageerror',e=>issues.push(e.message));
      p.on('request',r=>{ if (/world3d|\/models\//.test(r.url())) issues.push(r.url()); });
      await p.addInitScript(([k,d])=>localStorage.setItem(k,d),[key,data]);
      await p.goto((process.argv[2] || 'http://127.0.0.1:8175')+'/play.html?nochild');
      await p.waitForSelector('#start.ready');
      const shot = async id => {
        // Portrait sources are assigned only when the picker opens.
        await p.evaluate(()=>Promise.all([...document.querySelectorAll('#start section:not([hidden]) img')].map(i=>i.decode())));
        if (process.env.SHOTS) await p.screenshot({path:process.env.SHOTS+'/'+id+width+'.png'});
      };
      await shot('home');
      await p.tap('#bSaves');
      await shot('slots');
      await p.locator('.saveEntry').nth(1).locator('button').first().tap();
      await shot('picker');
      assert.equal(await p.locator('#optAvatar img').count(),6);
      assert.equal(await p.locator('#optAvatar canvas').count(),0);
      for (let i=1;i<=6;i++) {
        await p.tap('[data-hero="'+i+'"]');
        assert.equal(await p.getAttribute('#optAvatar [aria-pressed=true]','data-hero'),String(i));
      }
      assert.equal(await p.inputValue('#name'),'Fumiriya');
      await p.tap('#pickBack');
      await p.tap('#bSaves');
      await p.locator('.saveEntry').first().locator('button').first().tap();
      await p.tap('#editLook');
      assert.equal(await p.inputValue('#name'),'Wanderer-yuj');
      assert.equal(await p.getAttribute('#optAvatar [aria-pressed=true]','data-hero'),'4');
      await p.tap('#pickBack');
      await p.tap('#bHelp');
      await shot('help');
      await p.tap('#helpPop [data-back]');
      assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),data);
      assert.equal(await p.evaluate(k=>localStorage.getItem(k+'.s2'),key),null);
      assert.equal(loads,1);
      assert.deepEqual(issues,[]);
      // Interrupt the transition before the renderer can start. The draft
      // should survive, without creating a checkpoint or auto-retrying.
      await p.tap('#bSaves');
      await p.locator('.saveEntry').nth(1).locator('button').first().tap();
      await p.tap('[data-hero="5"]');
      assert.equal(await p.inputValue('#name'),'Seren');
      await p.tap('[data-hero="6"]');
      assert.equal(await p.inputValue('#name'),'Fumiriya');
      await p.evaluate(() => {
        window.requestAnimationFrame = () => 0;
        document.querySelector('#enter').click();
      });
      await p.reload();
      await p.waitForSelector('#start.ready');
      assert.equal(await p.textContent('#tapTxt'),'Review your hero');
      assert.equal(await p.getAttribute('#start','data-chapter'),'forest');
      assert.ok(await p.locator('#landing').evaluate(el=>getComputedStyle(el.closest('#start')).backgroundImage.includes('home.webp') &&
        el.scrollHeight<=el.clientHeight+1));
      await shot('forest');
      await p.tap('#tapGo');
      assert.equal(await p.inputValue('#name'),'Fumiriya');
      assert.equal(await p.getAttribute('#optAvatar [aria-pressed=true]','data-hero'),'6');
      assert.equal(await p.evaluate(k=>localStorage.getItem(k+'.s2'),key),null);
      assert.equal(loads,2);
      assert.deepEqual(issues,[]);
      console.log(width,'OK');
      await p.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
