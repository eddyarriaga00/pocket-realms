// Mobile boot should isolate failed downloads, never auto-reload and retain drafts.
const assert = require('node:assert/strict');
const engine = require('playwright')[process.env.BROWSER || 'webkit'];
const url = (process.argv[2] || 'http://127.0.0.1:8175') + '/play.html?nodive';
(async () => {
  const browser = await engine.launch();
  try {
    for (const fail of ['launch','game','world3d','slow']) {
      const p = await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      p.setDefaultTimeout(15000);
      const errors=[],requests=[];
      let loads=0;
      p.on('framenavigated', f=>{if(f===p.mainFrame())loads++});
      p.on('pageerror',e=>errors.push(e.message));
      p.on('request',r=>requests.push(new URL(r.url()).pathname));
      if(fail==='slow'){
        // Shorten only the warning clock. Allow the same import to recover.
        await p.addInitScript(()=>{
          const timeout=window.setTimeout;
          window.setTimeout=(fn,ms,...args)=>timeout(fn,ms===15000?100:ms,...args);
        });
        await p.route('**/launch.js',async r=>{
          await new Promise(resolve=>setTimeout(resolve,900));
          await r.continue();
        });
      } else await p.route('**/'+fail+'.js',r=>r.abort('failed'),{times:1});
      await p.goto(url,{waitUntil:'commit'});
      if(fail==='game'||fail==='world3d'){
        await p.waitForSelector('#start.ready');
        assert.equal(requests.some(s=>/\/(game|world|world3d)\.js$|\/models\/|\/vendor\//.test(s)),false);
        await p.tap('#tapGo');
        await p.tap('[data-hero="6"]');
        await p.fill('#name','Cloud');
        await p.tap('#enter');
      }
      await p.waitForSelector('#bootRetry');
      assert.equal(loads,1);
      if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+fail+'.png'});
      if(fail!=='slow'){
        await Promise.all([p.waitForEvent('framenavigated'),p.tap('#bootRetry')]);
      }
      await p.waitForSelector('#start.ready');
      assert.equal(loads,fail==='slow'?1:2);
      assert.equal(await p.isVisible('#bootRetry'),false);
      if(fail==='game'||fail==='world3d'){
        await p.tap('#tapGo');
        assert.equal(await p.inputValue('#name'),'Cloud');
        assert.equal(await p.getAttribute('[aria-pressed=true][data-hero]','data-hero'),'6');
        assert.equal(await p.evaluate(()=>localStorage.getItem('pocketrealms.save.v2')),null);
      }
      assert.deepEqual(errors,[]);
      console.log(fail,'passed',loads,'navigation(s)');
      await p.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
