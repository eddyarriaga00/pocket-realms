// Disposable journeys. Story overlays wear the Eclipse skin and fit both orientations.
// Serve the repo, then: BASE=http://127.0.0.1:8203 node tools/story-sheets.cjs
// Runs in WebKit; set CHROMIUM to an executable to run there and also emulate a hinge.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const chrome=process.env.CHROMIUM;
  const b=await (chrome?chromium:webkit).launch({executablePath:chrome||process.env.WEBKIT,
    args:chrome?['--use-angle=metal','--enable-webgl','--ignore-gpu-blocklist']:[]});
  try{
    for(const [mode,viewport] of [['tall',{width:435,height:640}],['wide',{width:640,height:435}],['folded',{width:594,height:368}],['narrow',{width:320,height:568}]]){
      const p=await b.newPage({viewport,hasTouch:true,isMobile:true,serviceWorkers:'block'}),errors=[];
      p.setDefaultTimeout(30000);
      p.on('pageerror',e=>errors.push(e.message));
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(()=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,age:12,step:5,awakened:true,mode:'standard',away:true,
          cuts:3,seen:{farewell:'wrist'},storyPlace:{x:440.5*16,y:201.9*16,label:'Prepare for winter'}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:214.4*16,hp:80,maxHp:108,food:94,warm:97,
          name:'Ash',lvl:8,xp:1,day:4,t:.25,inv:{wood:9,stone:4,coin:98},stats:{lostForest,festDay:new Date().toDateString()}}));
      });
      const snap=async name=>{if(process.env.SHOTS)await p.screenshot({path:`${process.env.SHOTS}/${mode}-${name}.jpg`})};
      // Visible, inside the screen, square cornered and set in the story faces.
      const sheet=async(selector,name)=>{
        await p.waitForTimeout(600);
        const s=await p.evaluate(selector=>{
          const e=document.querySelector(selector),r=e.getBoundingClientRect(),c=getComputedStyle(e);
          return {radius:parseFloat(c.borderTopLeftRadius),font:c.fontFamily,l:r.left,r:r.right,t:r.top,b:r.bottom,
            w:innerWidth,h:innerHeight,spill:e.scrollWidth-e.clientWidth};
        },selector);
        await snap(name);
        assert.ok(s.radius<=3,`${mode} ${name} radius ${s.radius}`);
        assert.match(s.font,/Garamond|Cinzel/,`${mode} ${name} font`);
        assert.ok(s.l>=-1&&s.r<=s.w+1&&s.t>=-1&&s.b<=s.h+1&&s.spill<=1,`${mode} ${name} fit ${JSON.stringify(s)}`);
      };
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await p.tap('#start.ready #tapGo');
      await p.waitForSelector('#boot',{state:'hidden'});
      await p.waitForFunction(()=>window.__game&&!__game.paused&&document.body.classList.contains('tale'));
      await p.evaluate(()=>__game.openJobs({x:__game.P.x,y:__game.P.y}));
      await sheet('#jobbox','board');
      assert.ok(await p.locator('#jobList .job').count()>=3);
      assert.ok(await p.locator('#jobList .job>i svg').count()>=3);
      assert.doesNotMatch(await p.innerText('#jobbox'),/[\u{1F300}-\u{1FAFF}]|shrine|agency/iu);
      // Saved wording stays put; only the story's display changes.
      assert.equal(await p.evaluate(()=>{
        const job=__game.P.stats.jobs[1][0];job.text='Shrine fuel · deliver 10 wood';
        __game.openJobs({x:__game.P.x,y:__game.P.y});
        return job.text+'|'+document.querySelector('#jobList .job:not(.bounty) b').textContent;
      }),'Shrine fuel · deliver 10 wood|Hearth fuel · deliver 10 wood');
      await p.tap('#jobClose');
      await p.evaluate(()=>{const {P,mkPiece}=__game;mkPiece(P.x,P.y+14,'chest').inv={wood:2,stone:5}});
      await p.tap('#bUse:has-text("Chest")');
      assert.equal(await p.$eval('#subs',e=>getComputedStyle(e).visibility),'hidden');
      await sheet('#chestbox','chest');
      assert.equal(await p.locator('#chestIn button.slot').count(),2);
      await p.tap('#chestIn [data-take=stone]');
      assert.equal(await p.evaluate(()=>__game.P.inv.stone),9);
      await p.tap('#chestClose');
      await p.evaluate(()=>{
        const {P,hurt}=__game;
        Object.assign(P,{hp:3,iT:0,ward:0,breathCd:48,rollT:0,dashT:0});
        hurt(40,P.x,P.y-10,'Hunger');
      });
      await p.waitForSelector('#dead.on');
      await sheet('#dead .card','recovery');
      assert.equal(await p.locator('#deadInfo i svg').count(),3);
      assert.doesNotMatch(await p.innerText('#dead'),/[\u{1F300}-\u{1FAFF}]|shrine|hospital|agency/iu);
      assert.doesNotMatch(await p.$eval('#dead',e=>getComputedStyle(e).backgroundImage),/lantern-coast/);
      const button=await p.locator('#respawn').boundingBox();
      assert.ok(button.height>=44&&button.y>=0&&button.y+button.height<=viewport.height,`${mode} wake ${JSON.stringify(button)}`);
      // Large type on a short screen: everything stays reachable by scrolling.
      await p.evaluate(()=>document.body.classList.add('largeText'));
      for(const selector of ['#deadInfo>div:last-child','#respawn']){
        await p.locator(selector).scrollIntoViewIfNeeded();
        const r=await p.locator(selector).boundingBox();
        assert.ok(r.y>=-1&&r.y+r.height<=viewport.height+1,`${mode} large ${selector} ${JSON.stringify(r)}`);
      }
      await snap('recovery-large');
      await p.tap('#respawn');
      await p.waitForFunction(()=>!__game.P.dead);
      const woke=await p.evaluate(()=>[__game.P.hp===__game.P.maxHp,__game.P.inv.coin]);
      assert.deepEqual(woke,[true,98]);
      await p.reload();await p.tap('#start.ready #tapGo');
      await p.waitForSelector('#boot',{state:'hidden'});
      await p.waitForFunction(()=>window.__game&&!__game.paused);
      assert.deepEqual(await p.evaluate(()=>[__game.P.dead,__game.P.inv.coin,!!__game.P.stats.lostForest.fallen]),[false,98,false]);
      assert.deepEqual(errors,[]);
      console.log(mode,'board, chest and recovery passed');
      await p.close();
    }
    // One disposable journey per extra case.
    const open=async(lostForest,viewport={width:640,height:435})=>{
      const p=await b.newPage({viewport,hasTouch:true,isMobile:true,serviceWorkers:'block'});
      p.setDefaultTimeout(30000);
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(lostForest=>{
        const key='pocketrealms.save.v2';
        if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:214.4*16,
          hp:80,maxHp:108,food:94,warm:97,name:'Ash',lvl:8,xp:1,day:4,t:.25,inv:{wood:9},
          stats:{...(lostForest&&{lostForest}),festDay:new Date().toDateString()}}));
      },lostForest);
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await p.tap('#start.ready #tapGo');
      await p.waitForSelector('#boot',{state:'hidden'});
      await p.waitForFunction(()=>window.__game&&!__game.paused);
      return p;
    };
    const fall=async p=>{
      await p.evaluate(()=>{const {P,hurt}=__game;Object.assign(P,{hp:3,iT:0,ward:0,breathCd:48,rollT:0,dashT:0});hurt(40,P.x,P.y-10,'Hunger')});
      await p.waitForSelector('#dead.on');await p.waitForTimeout(600);
    };
    const story={campaign:true,edition:1,age:12,step:5,awakened:true,mode:'standard',away:true,cuts:3,seen:{farewell:'wrist'}};
    if(chrome){
      const width=951,height=585,hinge=475;
      const p=await open(story,{width,height});
      const cdp=await p.context().newCDPSession(p);
      await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true,
        displayFeature:{orientation:'vertical',offset:hinge,maskLength:1}});
      assert.ok(await p.evaluate(()=>matchMedia('(horizontal-viewport-segments:2)').matches),'hinge not emulated');
      await fall(p);
      const boxes=await p.$$eval('#dead .card,#dead .card>*',nodes=>nodes.filter(n=>n.getClientRects().length)
        .map(n=>({id:n.id||n.tagName,l:n.getBoundingClientRect().left,r:n.getBoundingClientRect().right})));
      for(const box of boxes)assert.ok(box.l>hinge&&box.r<=width+1,'crosses hinge '+JSON.stringify(box));
      // One column: the wake button sits under the details, not beside them.
      const [info,wake]=await Promise.all([p.locator('#deadInfo').boundingBox(),p.locator('#respawn').boundingBox()]);
      assert.ok(wake.y>=info.y+info.height,'second column beside the hinge');
      // Playwright's own screenshot drops the emulated hinge, so capture over CDP.
      if(process.env.SHOTS){
        const shot=await cdp.send('Page.captureScreenshot',{format:'jpeg'});
        require('node:fs').writeFileSync(`${process.env.SHOTS}/hinge-recovery.jpg`,Buffer.from(shot.data,'base64'));
        assert.ok(await p.evaluate(()=>matchMedia('(horizontal-viewport-segments:2)').matches),'hinge lost in capture');
      }
      console.log('hinged recovery stays in one column');
      await p.close();
    }else console.log('hinge not checked: needs CHROMIUM');

    const hard=await open({...story,mode:'hardcore',runId:'t'});
    await fall(hard);
    assert.match(await hard.textContent('#dead h1'),/In remembrance/);
    assert.equal(await hard.textContent('#respawn'),'Return to title');
    assert.equal(await hard.isVisible('#recoverRoute'),false);
    assert.match(await hard.$eval('#dead .card',e=>getComputedStyle(e).fontFamily),/Garamond/);
    console.log('hardcore remembrance passed');
    await hard.close();

    const classic=await open(null);
    assert.equal(await classic.evaluate(()=>document.body.classList.contains('tale')),false);
    assert.equal(await classic.textContent('#phApps .phnone'),'No app by that name.');
    await fall(classic);
    assert.match(await classic.$eval('#dead',e=>getComputedStyle(e).backgroundImage),/lantern-coast/);
    assert.equal(await classic.locator('#deadInfo i svg').count(),0);
    console.log('classic keeps its own recovery skin');
    await classic.close();

    const tale=await open(story);
    assert.equal(await tale.locator('#phFind,#phApps,#phDock').count(),0);
    await tale.tap('#bPhone');
    await tale.waitForSelector('#ecPause [data-p=journal]');
    assert.equal(await tale.isVisible('#phone'),false);
    console.log('forest pause keeps the journal and skips the handset');
    // Walk parsed top-level selectors. Nested ampersand rules inherit their
    // parent's scope, and media queries can introduce more top-level rules.
    const css=require('node:fs').readFileSync(require('node:path').join(__dirname,'..','css','eclipse.css'),'utf8');
    const start=css.indexOf('/* ---- story sheets');
    assert.ok(start>0);
    const selectors=await tale.evaluate(source=>{
      const sheet=new CSSStyleSheet();
      sheet.replaceSync(source);
      const collect=rules=>Array.from(rules,r=>r.selectorText?[r.selectorText]:r.cssRules?collect(r.cssRules):[]).flat();
      return collect(sheet.cssRules);
    },css.slice(start));
    assert.ok(selectors.some(s=>s.includes('#dead')));
    assert.ok(selectors.some(s=>s.includes('#talk')));
    for(const selector of selectors){
      // The reading gate also styles buttons in the scene-only overlays.
      if(selector.startsWith(':is(#forestScene, #storyInsert)')){
        assert.equal(selector,':is(#forestScene, #storyInsert) footer button:disabled, #fireside :is(header, section) button:disabled, #chronicle .ch-back:disabled');
      }else assert.match(selector,/\.tale\b|^body\.r3d\.storyHud\b/,'unscoped story rule: '+selector);
    }
    await tale.close();
    console.log('story rules stay scoped away from Classic');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
