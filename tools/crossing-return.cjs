// Mobile saves interrupted either side of the irreversible crossing decision.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [name,line,rescue,choice] of [['oldPage',0,'bridge','bridge'],['missing',4,null,'straps'],['rush',0,null,'bridge'],['stale',3,'straps','straps'],['clinic',0,null,null],['ford',0,'bridge',null],['cart',0,'straps',null]]){
      if(process.argv[2]&&!process.argv.slice(2).includes(name))continue;
      const page=await browser.newPage({viewport:name==='rush'?{width:640,height:435}:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
      await page.route('https://**',r=>r.abort());
      await page.addInitScript(({line,rescue,choice})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,step:choice?7:11,age:12,mode:'standard',dawn:{intro:1,road:1},seen:{railHome:true,...(!choice&&{safeRoad:true})},
          line,...(rescue&&{rescue}),keepsake:'thread',study:'bridge',awakened:true,defeated:!choice};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:(choice?439.5:415)*16,y:(choice?242:205)*16,hp:100,maxHp:100,
          food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },{line,rescue,choice});
      const next=()=>page.tap('#forestScene footer button');
      const start=async()=>{await page.tap('#start.ready #tapGo');await page.waitForSelector('#forestScene p')};
      await page.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();
      console.log(name,await page.innerText('#forestScene p'));
      if(choice){
        if(name==='rush')for(let i=0;i<3;i++)await next();
        if(!rescue){
          await page.waitForFunction(()=>window.__r3?.scene.getObjectByName('Fever root • harvest pack')?.parent.visible);
          const props=await page.evaluate(()=>{
            const {scene,camera,beasts}=__r3;
            const pack=scene.getObjectByName('Fever root • harvest pack');
            const spray=scene.getObjectByName('East fork • white water');
            const onScreen=o=>{
              const point=o.getWorldPosition(o.position.clone()).project(camera);
              return Math.abs(point.x)<1&&Math.abs(point.y)<1&&Math.abs(point.z)<1;
            };
            const pursuer=[...beasts].some(([e,b])=>e.kind==='glassback'&&b.outer.visible&&onScreen(b.outer));
            return {ready:pursuer&&pack.visible&&onScreen(pack)&&scene.getObjectByName('Last crossing').visible,
              triangles:[pack,spray].map(mesh=>mesh.geometry.attributes.position.count/3)};
          });
          console.log(name,props);
          assert.ok(props.ready);
          assert.ok(props.triangles.every(n=>n>0&&n<1800));
          assert.equal(await page.locator('#forestScene footer button').count(),2);
          await page.locator('#forestScene footer button').nth(choice==='bridge'?0:1).tap();
        }
        const outcome=choice==='bridge'?/bridge gives way/:/straps part/;
        assert.match(await page.innerText('#forestScene p'),outcome);
        await page.reload();await start();
        assert.match(await page.innerText('#forestScene p'),outcome);
        if(name!=='rush'){
          await page.waitForFunction(()=>performance.now()-document.querySelector('#forestScene').pageStart>2400);
          assert.deepEqual(await page.evaluate(()=>{
            const {scene}=__r3, p=__game.P;
            return [scene.getObjectByName('Last crossing').visible,scene.getObjectByName('Fever root • harvest pack').visible,
              scene.getObjectByName('East fork • white water').visible,p.x/16,p.y/16,
              __game.G3.enemies.filter(e=>e.forestShade&&!e.dead).length];
          }),[choice!=='bridge',choice==='bridge',false,439.5,242,0]);
        }
        await page.screenshot({path:'/tmp/crossing-'+name+'.png'});
        await next();
        await page.waitForFunction(()=>__game.G3.enemies.some(e=>e.forestShade&&e.kind==='wolf'&&!e.dead),null,{timeout:6000});
        assert.deepEqual(await page.evaluate(()=>{
          const p=__game.P,f=p.stats.lostForest;
          return [f.rescue,f.step,f.keepsake,p.inv.wood,__game.G3.enemies.filter(e=>e.forestShade&&!e.dead).length];
        }),[choice,7,'thread',7,1]);
        if(name==='rush'||name==='missing'){
          const scene=page.locator('#forestScene[open]');
          for(let i=0;i<32&&!await scene.count();i++){
            try{await page.tap('#bAtk',{timeout:1200})}
            catch(e){if(e.name!=='TimeoutError'||!await scene.count())throw e}
            await page.waitForTimeout(230);
          }
          await scene.waitFor({timeout:3000});
          assert.match(await page.innerText('#forestScene p'),/splint/);
          await next();await next();await next();
          await page.evaluate(()=>Object.assign(__game.P,{x:440.4*16,y:210.5*16}));
          await page.tap('#bUse:has-text("Steady")');
          await page.waitForSelector('#forestScene.choice',{timeout:6000}).catch(async error=>{
            console.error(await page.evaluate(()=>[__game.P.x/16,__game.P.y/16,__game.P.stats.lostForest,document.querySelector('#forestScene')?.innerText,document.querySelector('#bUse').innerText]));
            throw error;
          });
          assert.match(await page.textContent('#forestScene h2'),/wayside lamp/i);
          await page.locator('#forestScene footer button').nth(name==='rush'?0:1).tap();
          await page.waitForSelector('#quest:has-text("The safe road")');
          // Allow the proximity tracker to sample the new landmark in game time.
          await page.evaluate(()=>new Promise(resolve=>{
            let n=0;
            const tick=()=>++n>=36?resolve():requestAnimationFrame(tick);
            requestAnimationFrame(tick);
          }));
          // Set up at a distance, then walk away under normal input.
          await page.evaluate(()=>Object.assign(__game.P,{x:438*16,y:223.9*16}));
          await page.keyboard.down('s');
          try{await page.waitForFunction(()=>__game.P.stats.lostForest.away,null,{timeout:8000})}
          finally{await page.keyboard.up('s')}
          await page.waitForTimeout(1200);
          await page.reload();await page.tap('#start.ready #tapGo');
          await page.waitForSelector('body.playing.eclipseRoam');
          const held=await page.evaluate(()=>{
            const p=__game.P,f=p.stats.lostForest;
            Object.assign(p,{x:f.storyPlace.x,y:f.storyPlace.y,swim:false});
            return [f.storyPlace.label,f.seen.rest,f.rescue];
          });
          console.log(name,held);
          assert.deepEqual(held,['The safe road',name==='rush'?'song':'shoulder',choice]);
          await page.tap('#bUse:has-text("Resume story")');
          await page.tap('#bUse:has-text("Lead")');
          await next();
          assert.match(await page.innerText('#forestScene p'),name==='rush'?/Counting with you/:/steady|turn to give/);
          for(let i=0;i<5;i++)await next();
          await page.waitForSelector('#quest:has-text("Inside the boundary")');
        }
      }else{
        assert.match(await page.innerText('#forestScene p'),rescue==='bridge'?/by the ford/:rescue==='straps'?/bridge held/:/fresh linen/);
        await next();
        assert.match(await page.innerText('#forestScene p'),/pump sticks/);
      }
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
