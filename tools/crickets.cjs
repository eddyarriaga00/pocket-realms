const { chromium,webkit } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage({viewport:process.env.WIDE?{width:594,height:368}:{width:382,height:580},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    page.setDefaultTimeout(90000);
    const errors = [],files=[];
    const avatar=Number(process.env.AVATAR||1);
    page.on('request',r=>{if(r.url().includes('/sounds/voice/'))files.push(r.url().split('/').at(-1))});
    page.on('pageerror', e => errors.push(e.message));
    await page.route('https://**', r=>r.abort());
    await page.route('**/js/game.js*', async route=>{
      const response = await route.fetch();
      await route.fulfill({response,body:await response.text() + `
        window.meadow={
          canMeasure:()=>!CH.voice?.busy?.()&&!CH.par?.some(q=>q.run!=null)&&!CH.heel&&childReady(),
          spot(){
            const g=childGoalPx();
            forestPlace(g.x,g.y+T);
            renderUsePrompt();
          },
          startle(){
            const g=childGoalPx();
            forestPlace(g.x,g.y+2*T);
            CH.alert=.78;
          },
          get hold(){return CH.catch?.waiting&&!CH.catch.pressed},
          cricket(){
            const U=window.__r3?._jar?.userData,at=P.stats.lostForest.child.freed;
            if(!U?.wild.visible||!at||U.caught.visible)return null;
            const {position:p,rotation:r}=U.wild;
            return {saved:at.join(),kept:U.kept.visible&&U.kept.userData.body.material!==U.wild.userData.body.material,off:Math.hypot(p.x-at[0],p.z-at[1]),
              height:p.y-__r3.gy(at[0]*16,at[1]*16),yaw:r.y};
          },
          away(){
            const x=P.x,y=P.y;forestPlace(x+14*T,y);
            window.back=()=>{forestPlace(x,y);P.angle+=2;P.face=faceAngle(P.angle)};
          },
          state(){return [CH.listen,!!CH.catch,P.stats.lostForest.child.i]},
          bridge(){
            const [x,y]=childBeat().look.find(point=>point[5]==='listen');
            forestPlace(x*T,y*T);childTick(.016);
            renderUsePrompt();
            return G3.child.jar?.n;
          },
          spookAndRestore(){
            this.spot();
            const c=P.stats.lostForest.child;
            CH.alert=.99;P.moving=true;P.vx=1;P.vy=0;
            childTick(.05);
            P.moving=false;P.vx=0;
            const before=c.o?.join();
            childEnter(true);
            return !!before&&before===c.o?.join()&&CH.fled===1;
          }
        };`});
    });
    page.on('console',m=>{if(/Game frame failed|THREE.WebGLProgram/.test(m.text()))errors.push(m.text())});
    if(process.env.QUIET)await page.addInitScript(()=>{
      localStorage.setItem('pocketrealms.muted','1');
      localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
    });
    await page.addInitScript(avatar=>{
      const key='pocketrealms.save.v2';
      if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Tester',x:437.5*16,y:258.5*16,hp:91,maxHp:100,
        food:84,warm:92,lvl:5,xp:7,floor:1,t:.58,day:2,inv:{wood:7},look:{avatar},stats:{lostForest:{campaign:true,edition:1,age:12,step:0,mode:'standard',away:false,done:false,child:{v:6,intro:1,beat:1,i:0,done:false}}}}));
    },avatar);
    await page.goto((process.env.BASE||'http://127.0.0.1:8175')+'/play.html?nodive');
    if(process.env.QUIET)await page.addStyleTag({content:'html{filter:grayscale(1)}'});
    await page.tap('#start.ready #tapGo');
    await page.waitForSelector('#boot',{state:'hidden'});
    const action=verb=>page.locator('#bUse').filter({hasText:verb}).tap({timeout:30000});
    const shot=async id=>{
      if(!process.env.SHOTS)return;
      await page.screenshot({path:(process.env.SHOTS==='1'?'/tmp':process.env.SHOTS)+'/cricket-'+id+'.jpg'});
    };
    const reopen=async()=>{
      if(process.env.WEBKIT)await page.reload({waitUntil:'domcontentloaded'});
      else{
        // Headless Chromium can fail to boot on an in-place WebGL reload.
        const url=page.url();
        await page.goto(new URL('updates.json',url).href);
        await page.waitForTimeout(3000);
        await page.goto(url);
      }
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#boot',{state:'hidden'});
    };
    let spot;
    const outside=async label=>{
      await page.waitForFunction(()=>meadow.cricket()?.off<.001,null,{timeout:30000});
      const c=await page.evaluate(()=>meadow.cricket());
      spot??=c.saved;
      assert.equal(c.saved,spot,label+': landing moved');
      assert.ok(c.kept,label+': first cricket missing from the jar');
      assert.ok(Math.abs(c.height-.15)<.001,label+': floating or sunk '+c.height);
      assert.ok(Math.abs(c.yaw-2.2)<.001,label+': turned with the player');
      console.log('Outside after',label);
    };
    for(let i=0;i<3;i++){
      await action('Listen');
      console.log('Listening',i);
      const state=await page.evaluate(()=>meadow.state());
      assert.ok(state[0]>0&&!state[1]&&state[2]===i);
      if(!i){
        await shot('listen');
        if(process.env.QUIET){
          await page.evaluate(()=>meadow.startle());
          await page.waitForSelector('#storyHint.fieldSignal:has-text("Stop")',{timeout:1800});
          await shot('quiet');
        }
        await page.evaluate(()=>meadow.spot());
        await page.waitForFunction(()=>window.__r3?._jar?.userData.wild.visible);
        const flight=await page.evaluate(async()=>{
          const {wild,hop}=__r3._jar.userData,start=wild.position.clone();
          if(!meadow.spookAndRestore())throw Error('Landing lost on restore');
          const samples=[];
          for(let i=0;i<60;i++){
            await new Promise(requestAnimationFrame);
            const distance=Math.hypot(wild.position.x-start.x,wild.position.z-start.z);
            samples.push({distance,stem:wild.userData.stem.visible});
            if(hop.jumps===1&&!hop.from)break;
          }
          return samples;
        });
        assert.ok(Math.abs(flight.at(-1).distance-3.1)<.001&&flight.at(-1).stem,'Missed the new perch');
        if(process.env.QUIET)assert.equal(flight.length,1,'Reduced motion should land at once');
        else assert.ok(flight.some(s=>s.distance>.1&&s.distance<3&&!s.stem),'Missing airborne cricket');
      }
      await page.waitForTimeout(250);
      const hint=page.locator('#storyHint');
      assert.ok(await hint.evaluate(el=>el.scrollHeight<=el.clientHeight+1),'Clipped hint '+i);
      await page.evaluate(()=>meadow.spot());
      if(process.env.QUIET){
        await page.waitForSelector('#storyHint.fieldSignal:has-text("Catch")',{timeout:1800});
        await shot('ready'+i);
      }
      await action('Catch');
      if(i===1){
        await page.waitForSelector('#handWork');
        await reopen();
        await page.waitForSelector('#handWork');
        assert.ok(await page.evaluate(()=>meadow.hold&&meadow.state()[2]===1),'Interrupted tilt should wait for fresh input');
      }
      if(i===2){
        await page.waitForSelector('#handWork');
        assert.ok(await page.evaluate(()=>{
          const {kept,caught}=__r3._jar.userData;
          return kept.visible&&caught.visible&&kept.userData.body.material!==caught.userData.body.material;
        }),'The singer and the visitor must look different before release');
      }
      // The third release is played by hand unless SKIP is set.
      await page.tap(i===2&&!process.env.SKIP?'#handWork':'#handSkip');
      if(process.env.CHECK_VOICE){
        await page.waitForFunction(n=>meadow.state()[2]===n,i+1);
        if(process.env.QUIET){
          assert.equal(await page.evaluate(()=>!!document.querySelector('#subs .me:last-child')?.clip?.live),false);
        }else{
          // Listen to the real clip on the HUD. Naming must not replace the final line.

          assert.equal(await page.evaluate(()=>Number(__game.P.look.avatar)),avatar);
          const stem=i===0?'trail'+avatar+'-0'+([1,6].includes(avatar)?'-v2':''):i===1?'path-stem':'path-leap';
          const {CAST_CUES}=await import('../js/eclipse/cast-cues.js');
          const {NARRATOR_CUES}=await import('../js/eclipse/narrator-cues.js');
          const line=(CAST_CUES[stem]||NARRATOR_CUES[stem]).text;
          await page.waitForFunction(text=>Array.from(document.querySelectorAll('#subs .me')).some(
            r=>r.clip?.live&&r.clip.time>.15&&r.querySelector('span')?.textContent===text),line,{timeout:15000});
          assert(files.includes(stem+'.mp3'),stem+' missing from '+files);
          assert.equal(await page.locator('#subs .me > span').last().textContent(),line);
          assert.equal(await page.locator('#subs .me b').last().textContent(),'Narrator');
          await shot('voice-'+avatar+'-'+i);
          if(i===0){
            const caption=page.locator('#subs .me > span').last();
            assert.equal(await caption.innerText(),line.split(' “')[0]);
            await page.waitForFunction(()=>document.querySelector('#subs .me:last-child b')?.textContent==='You'&&__game.G3.voiceFrame?.speaker==='You');
            assert.equal(await caption.innerText(),'“You can come home with me.”');
            await shot('reply-'+avatar);
          }
          if(i===2)assert.equal(await page.locator('#forestScene.live').count(),0);
        }
      }
      await page.waitForFunction(n=>meadow.state()[2]===n&&!meadow.state()[1],i+1);
      console.log('Caught',i+1);
    }
    await page.waitForSelector('#forestScene.live');
    await outside('release');
    await shot('name-before-reload');
    files.length=0; // only count the new page's requests
    await reopen();
    await page.waitForSelector('#forestScene.live');
    await outside('reload at naming');
    if(process.env.CHECK_VOICE){
      const {HEROES}=await import('../js/party.js');
      const expected='jar-'+HEROES[avatar].name.toLowerCase()+'.mp3';
      const naming=()=>files.filter(f=>f.startsWith('jar-'));
      if(process.env.QUIET)assert.deepEqual(naming(),[]);
      else{
        await page.waitForFunction(()=>{
          const d=document.querySelector('#forestScene'),cam=__game.G3.storyCam;
          return d?.voiceLine?.time>.1&&cam?.action==='jarSong'&&
            Math.abs(cam.elapsed-d.voiceLine.actionTime)<.2&&
            __game.G3.voiceFrame?.speaker==='You'&&__game.G3.voiceFrame.level>.02;
        },null,{timeout:9000});
        assert.deepEqual(naming(),[expected]);
        assert(await page.locator('#forestScene footer button').first().isDisabled());
        await page.waitForFunction(()=>document.querySelector('#forestScene').knocks===5);
        // Inspect the actual rig after the three taps and two chirps.
        // The jar wall is .056–.062 in its own coordinates. Check the
        // holding hand for penetration and for losing contact.
        const clearance=await page.evaluate(()=>{
          const glass=__r3._jar.userData.jar,bones=__r3.chars.get(__game.P).ch.bones;
          const point=glass.position.clone();
          return Math.min(...['hand','thumb02','f_index02','f_middle02','f_pinky02'].map(name=>{
            glass.worldToLocal(bones['DEF-'+name+'L'].getWorldPosition(point));
            return Math.hypot(point.x,point.z,Math.max(0,Math.abs(point.y)-.065));
          }));
        });
        assert(clearance>=.056&&clearance<=.081,'jar grip outside the glass for hero '+avatar+' at '+clearance);
      }
    }
    await shot('name');
    const name=process.env.PIP?'Pip':'Thimble';
    await page.locator('#forestScene footer button').filter({hasText:name}).tap();
    // The chosen name is spoken before the walk starts. A reload mid-reply
    // deliberately reopens the question with neither name committed.
    if(!process.env.QUIET){
      await page.waitForFunction(n=>document.querySelector('#forestScene p')?.textContent?.startsWith(n+'.'),name);
      assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.child.said?.cricket),undefined);
      if(process.env.RELOAD_REPLY){
        await reopen();
        await page.waitForSelector('#forestScene.live');
        assert.equal(await page.evaluate(()=>__game.P.stats.lostForest.child.said?.cricket),undefined);
        await page.locator('#forestScene footer button').filter({hasText:name}).tap();
      }
    }
    await page.waitForFunction(n=>__game.P.stats.lostForest.child.said?.cricket===n&&!document.querySelector('#forestScene[open]'),name);
    if(!process.env.QUIET)assert(files.includes('reply-'+avatar+'-'+(name==='Pip'?119:120)+'.mp3'));
    await outside('naming');
    await shot('walk');
    await page.evaluate(()=>meadow.away());
    await page.waitForFunction(()=>!window.__r3._jar.userData.wild.visible);
    await page.evaluate(()=>back());
    await outside('detour');
    await reopen();
    await outside('reload on the walk');
    await shot('walk-reload');
    assert.equal(await page.evaluate(()=>meadow.bridge()),1);
    await action('Listen');
    await page.locator('#subs').filter({hasText:name}).waitFor();
    await shot('bridge');
    await page.evaluate(()=>meadow.spot());
    // Taps during the bridge reading or Elias’s approach line are intentionally ignored.
    await page.waitForFunction(()=>meadow.canMeasure());
    await action('Stand straight');
    assert.ok((await page.locator('#forestScene p').innerText()).includes(name));
    assert.deepEqual(errors,[]);
    console.log('Jar choice and Elias callback passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
