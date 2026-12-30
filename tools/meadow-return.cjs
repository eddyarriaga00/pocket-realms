// Resume a held cricket hunt from a disposable older save. Stage only the
// target and long walks. Use the touch HUD for attacks, care and choices.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const wide of [false,true]){
      const layout=wide?'wide':'tall';
      if(process.argv[2]&&process.argv[2]!==layout)continue;
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        isMobile:true,hasTouch:true,serviceWorkers:'block'});
      p.setDefaultTimeout(22000);
      const errors=[];
      p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
      p.on('console',m=>{if(/frame failed|checkpoint failed|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(process.env.BASE+'/')?r.continue():r.abort());
      await p.route('**/js/game.js*',async r=>{
        const response=await r.fetch();
        const game=await response.text();
        await r.fulfill({response,body:game+`
          window.meadowTest={
            target(){
              const foe=mkEnemy('slime',P.x+16,P.y);
              // Stage a summoned foe so daylight cannot retire it before the attack.
              Object.assign(foe,{hp:500,max:500,fade:1,frozen:90,fromBoss:true});
              enemies.push(foe);this.foe=foe;
              $('#bUse').addEventListener('pointerdown',()=>{
                makeRare(foe);
                if(innerWidth>innerHeight)toast('Reward saved');
              },{once:true,capture:true});
            },
            spot(x,z){forestPlace(x*T,z*T)},
            clear(){return !enemies.includes(this.foe)&&!P.target&&!P.art&&!slashes.length&&!impacts.length&&!chain.n&&wepId()==='fist'}
          };`});
      });
      await p.addInitScript(wide=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const child={v:'6',intro:1,beat:'1',i:wide?'3':'2',o:[0],keptJar:true,said:[],seen:[]};
        const lostForest={campaign:true,edition:1,step:0,age:7,mode:'standard',away:true,child};
        const stats={lostForest,festDay:new Date().toDateString(),wep:{cur:'blade',own:['blade','fist']},
          trailBonds:{dog:{name:'Rowan',signal:'hand',level:2,adopted:true,order:'follow',affection:3}}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,name:'Ren',x:438.4*16,y:239.4*16,
          hp:100,maxHp:100,food:90,warm:94,lvl:4,xp:12,day:4,t:.17,inv:{berry:3,cooked:2},stats}));
      },wide);
      const boot=async reload=>{
        if(reload)await p.reload();else await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.meadowTest&&window.__r3);
      };
      const snap=async id=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+layout+'-'+id+'.jpg'})};
      const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
      const use=verb=>p.locator('#bUse').filter({hasText:verb}).tap();
      const choose=()=>p.locator('#forestScene.choice footer button').nth(+wide).tap();
      const spot=(x,z)=>p.evaluate(([x,z])=>meadowTest.spot(x,z),[x,z]);
      const name=wide?'Thimble':'Pip';
      try{
        await boot(false);
        await p.waitForFunction(()=>__r3.nearbyPets.dog);
        await p.tap('#bPhone');await p.tap('#ecPause [data-p=pets]');
        await p.tap('[data-act=feed]');
        assert.equal((await saved()).inv.cooked,1);
        await p.evaluate(()=>meadowTest.target());
        await p.tap('#bAtk');
        await p.waitForFunction(()=>meadowTest.foe.hp<500);
        await use('Resume story');
        assert.ok(await p.evaluate(()=>meadowTest.clear()));
        assert.equal(await p.locator('#hbName.on').count(),0);
        assert.deepEqual(await p.locator('#toast.on').allTextContents(),wide?['Reward saved']:[]);
        console.log(layout,'fed hound, hit foe and resumed');
        if(!wide){
          await use('Catch');
          await p.tap('#handSkip');
          await p.waitForFunction(()=>__game.P.stats.lostForest.child.i===3);
          await boot(true);
        }
        await p.waitForSelector('#forestScene.choice');
        const hold=async action=>{
          await p.waitForFunction(a=>__game.G3.storyCam?.action===a,action);
          const clock=()=>p.evaluate(()=>{const d=document.getElementById('forestScene'),s=__game.G3.storyCam;
            return [s.action,s.elapsed,s.yaw,s.dist,d.knocks,d.pageIndex]});
          const toggle=hidden=>p.evaluate(hidden=>{
            Object.defineProperty(document,'hidden',{value:hidden,configurable:true});
            document.dispatchEvent(new Event('visibilitychange'));
          },hidden);
          await toggle(true);const frozen=await clock();
          await p.waitForTimeout(950);const after=await clock();
          await toggle(false);
          const resumed=await clock();
          console.log(layout,action,JSON.stringify([frozen,after,resumed]));
          assert.deepEqual(after,frozen,'camera, gesture and sound must wait while hidden');
          assert.ok(resumed[1]>=after[1]&&resumed[1]-after[1]<.25,'skip on resume');
          await p.waitForFunction(t=>__game.G3.storyCam.elapsed>t+.12,after[1]);
        };
        // Pin only the rendered page for the two landscape grip checks.
        const pose=t=>p.evaluate(t=>{
          const page=document.getElementById('forestScene');
          Object.defineProperty(page,'visibleTime',{get:()=>t,set(){},configurable:true});
        },t);
        await hold('jarSong');
        if(wide){
          // Pin the animation clock only, leaving playback and the input gate live.
          await p.evaluate(()=>{
            const clip=document.getElementById('forestScene').voiceLine;
            const clock=Object.getOwnPropertyDescriptor(clip,'actionTime');
            window.unpinJar=()=>Object.defineProperty(clip,'actionTime',clock);
            Object.defineProperty(clip,'actionTime',{get:()=>.72,configurable:true});
          });
          await p.waitForFunction(()=>{
            const cap=__r3._jar?.userData.cap;
            const finger=__r3.chars.get(__game.P)?.ch.bones['DEF-f_index02R'];
            if(!cap||!finger)return false;
            const v=cap.worldToLocal(finger.getWorldPosition(cap.position.clone()));
            return Math.hypot(v.x,v.z)<.054&&Math.abs(v.y-.015)<.015;
          },null,{timeout:4500});
        }else await p.waitForTimeout(700);
        await snap('name');
        if(wide)await p.evaluate(()=>{window.unpinJar()});
        await choose();
        await p.waitForFunction(()=>__game.P.stats.lostForest.child.beat===2);
        assert.equal((await saved()).stats.lostForest.child.said.cricket,name);
        await spot(440.5,223.35);await use('Listen');
        assert.ok((await p.innerText('#subs')).includes(name));
        await spot(440.5,216.5);await use('Look');await choose();
        if(!wide)await p.tap('#handSkip');
        await p.waitForFunction(()=>__game.P.stats.lostForest.child.said.banner);
        await boot(true);
        const s=await saved(),c=s.stats.lostForest.child;
        assert.equal(c.beat,2);
        assert.deepEqual(c.said,{cricket:name,banner:wide?'loose':'tuck'});
        assert.ok(c.heardStream&&c.seen['2.2']&&c.seen['2.3']);
        assert.equal(s.stats.looked,2);
        assert.deepEqual([s.name,s.lvl,s.inv.cooked,s.stats.trailBonds.dog.affection],['Ren',4,1,4]);
        await spot(441,206.7);await use('Stand straight');
        assert.ok((await p.innerText('#forestScene p')).includes(name));
        await p.tap('#forestScene footer button');
        await p.waitForFunction(()=>document.querySelector('#forestScene')?.textContent.includes('long way'));
        await boot(true);
        await p.waitForFunction(()=>document.querySelector('#forestScene')?.textContent.includes('long way'));
        await hold('burr');
        if(wide){
          await pose(.92);
          await p.waitForFunction(()=>{
            const seed=__r3.scene.getObjectByName('Meadow burr');
            if(!seed?.visible)return false;
            const elias=[...__r3.chars].find(([a])=>a.name==='Elias')?.[1].ch;
            const tip=elias?.bones['DEF-f_index03R'];
            return tip&&tip.getWorldPosition(seed.position.clone()).distanceTo(seed.position)<.05;
          },null,{timeout:4500});
        }else await p.waitForTimeout(950);
        await snap('post');
        await p.tap('#forestScene footer button');
        await p.waitForFunction(()=>!__r3.scene.getObjectByName('Meadow burr')?.visible);
        assert.deepEqual(errors,[]);
        console.log(layout,name,'bridge, banner, reload and second post page passed');
      }catch(e){
        console.log(await p.evaluate(()=>[__game.P.stats.lostForest.child,document.querySelector('#bUse')?.innerText,document.querySelector('#forestScene')?.innerText]));
        await snap('failed');throw e;
      }finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
