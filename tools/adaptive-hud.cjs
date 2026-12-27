// Exercise the real objective, journal and controls. Re-open the directions
// before measuring each layout so a compact tracker cannot hide a collision.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [age,words] of [[13,'bucket handle'],[17,'night shift']]){
      const p=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block',viewport:{width:382,height:580}});
      const errors=[];
      const snap=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+age+'-'+name+'.jpg'})};
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await p.route("**/js/game.js*",async r=>{
        const response=await r.fetch();
        await r.fulfill({response,body:(await response.text())+"\nwindow.mirror=left=>{SET.lefty=left;applyUi()};"});
      });
      await p.goto(base+'/play.html',{waitUntil:'domcontentloaded'});
      await p.tap('#start.ready #tapGo');
      await p.selectOption('#storyStart','age'+age);
      await p.tap('#enter');
      await p.waitForFunction(()=>window.__r3?.camera&&window.__game&&!__game.paused,null,{timeout:60000});
      const focus=process.env.FOCUS==='1';
      if(focus)await p.tap('#bFocus');
      const hint=p.locator('#storyHint');
      await p.waitForSelector('#quest.adaptive #storyHint');
      assert.ok((await hint.innerText()).includes(words));
      const state=()=>JSON.parse(render_game_to_text()).objectiveHud;
      assert.equal(await p.evaluate(state),'full');
      await snap('first');
      await p.tap('#bPhone');
      await p.waitForSelector('#ecPause');
      await p.waitForTimeout(7400);
      await p.tap('#ecPause [data-p=resume]');
      await p.waitForTimeout(450);
      assert.equal(await p.evaluate(state),'full');
      await p.waitForFunction(()=>document.querySelector('#quest.brief'),null,{timeout:25000});
      assert.equal(await p.evaluate(state),'compact');
      assert.ok(await hint.isHidden());
      assert.ok((await hint.textContent()).includes(words));
      assert.ok(await p.isVisible('#quest .obj b'));
      assert.ok(await p.isVisible('#quest .gps'));
      await snap('compact');
      await p.tap('#quest');await p.waitForSelector('#journal.open');
      await p.tap('#jClose');
      assert.equal(await p.evaluate(state),'full');
      const sizes=[[382,580],[594,368],[435,640],[640,435],[669,867],[951,585],[385,571],[951,669]];
      for(const [width,height] of sizes){
        await p.setViewportSize({width,height});
        await p.waitForFunction(l=>matchMedia('(orientation:landscape)').matches===l,width>height);
        await p.screenshot();
        const horizontal=width>height;
        for(const left of [false,true]){
          await p.evaluate(({horizontal,left})=>{
            const insets=horizontal?{st:0,sr:48,sl:0,sb:18}:{st:54,sr:0,sl:0,sb:23};
            for(const [name,n] of Object.entries(insets))document.documentElement.style.setProperty('--'+name,n+'px');
            window.mirror(left);
            document.querySelector('#subs').innerHTML='<div class="line in"><b>Lily</b> Take the lane north of the well. I’ll meet you at the washhouse.</div>';
          },{horizontal,left});
          await p.waitForTimeout(300);
          if(await p.evaluate(state)!=='full'){
            await p.tap('#quest');await p.tap('#jClose');await p.waitForTimeout(260);
          }
          const problems=await p.evaluate(()=>{
            const issues=[];
            const box=e=>e.getBoundingClientRect();
            const rect=e=>[e.id,...['x','y','right','bottom'].map(k=>Math.round(box(e)[k]))];
            const active=Array.from(document.querySelectorAll('#quest,#subs,#pframe,#clock,#mini,#bPhone,#bFocus,#hotbar,#btns>button:not(.idle),#useMore.on')).filter(e=>box(e).width&&box(e).height&&getComputedStyle(e).visibility==='visible'&&+getComputedStyle(e).opacity);
            const focus=document.body.classList.contains('hudFocus');
            if(focus && box(document.querySelector('#storyHint')).height)issues.push('hint still present during speech');
            for(const id of [focus?'#quest .gps':'#storyHint','#quest','#quest .obj > b','#subs .line']){
              const el=document.querySelector(id);
              if(!box(el).height||el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)issues.push(['clipped',id,rect(el)]);
            }
            for(const e of active.filter(e=>['quest','subs'].includes(e.id))){
              const a=box(e);
              if(a.left<0||a.right>innerWidth+1||a.bottom>innerHeight||a.top<0)issues.push(['edge',rect(e)]);
              for(const other of active){
                const b=box(other);
                if(other!==e&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)issues.push([rect(e),rect(other)]);
              }
            }
            return issues;
          });
          await snap(width+'x'+height+(left?'-left':'-right'));
          if(problems.length)errors.push([width,left,problems]);
        }
      }
      console.log(age,JSON.stringify(errors));
      assert.deepEqual(errors,[]);
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
