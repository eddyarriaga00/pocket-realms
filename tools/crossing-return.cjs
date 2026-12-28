// Mobile saves interrupted either side of the irreversible crossing decision.
const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await (process.env.CHROMIUM?chromium:webkit).launch({executablePath:process.env.CHROMIUM||process.env.WEBKIT,
    args:process.env.CHROMIUM?['--use-angle=metal','--ignore-gpu-blocklist']:[]});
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
      const recap=async(label,expected)=>{
        await page.tap('#bPhone');
        await page.tap('#ecPause [data-p=guide]');
        await page.tap('.trailHelp .guideRecall summary');
        const text=await page.innerText('.trailHelp .guideRecall p');
        assert.match(text,expected);
        if(label==='detour'){
          const guide=await page.innerText('.trailHelp');
          assert.equal(guide.split('the bend north of the lamp').length-1,1,guide);
        }
        assert.equal(await page.evaluate(()=>JSON.parse(render_game_to_text()).guideMemory),text);
        assert.ok(await page.locator('.trailHelp').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        // The landscape run stays left of the Duo status strip.
        if(name==='rush')assert.deepEqual(await page.locator('.trailHelp').evaluate(el=>[...el.querySelectorAll('button,summary,p,h2')]
          .filter(n=>n.checkVisibility()&&n.getBoundingClientRect().right>innerWidth-72+.5).map(n=>n.innerText)),[]);
        if(process.env.SHOTS){
          await page.waitForTimeout(250);
          await page.screenshot({path:process.env.SHOTS+'/'+name+label+'.png'});
        }
        await page.tap('.trailHelp [data-p=resume]');
        await page.waitForFunction(()=>!__game.paused);
      };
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
            return [scene.getObjectByName('Old slate steps').visible,scene.getObjectByName('Last crossing').visible,
              scene.getObjectByName('Fever root • harvest pack').visible,
              scene.getObjectByName('East fork • white water').visible,p.x/16,p.y/16,
              __game.G3.enemies.filter(e=>e.forestShade&&!e.dead).length];
          }),[choice==='bridge',choice!=='bridge',choice==='bridge',false,439.5,242,0]);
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
          // The last attack must retire before we come in close. The camera
          // uses the road mark while the checkpoint remains at the battle.
          const mark=async()=>{
            await page.waitForFunction(()=>window.__r3?.scene.getObjectByName('Roadside • cut cedar')?.visible);
            return page.evaluate(()=>{
              const {camera,scene,chars}=__r3;
              const p=__game.P,hero=chars.get(p).ch;
              const brace=scene.getObjectByName('Arlen field splint');
              const point=brace.localToWorld(hero.root.position.clone().set(0,.22,0));
              const hand=hero.bones['DEF-handR'].getWorldPosition(point.clone());
              const close=point.distanceTo(hand)<.24;
              point.project(camera);
              return {visible:brace.visible&&Math.abs(point.x)<1&&Math.abs(point.y)<1&&close,
                quiet:!scene.getObjectByName('Ground items').visible&&!__game.G3.slashes.length&&
                  !__game.G3.pickupFX.length&&!Number(getComputedStyle(document.querySelector('#styleBox')).opacity),
                at:[p.x,p.y],rescue:p.stats.lostForest.rescue};
            });
          };
          const first=await mark();
          assert.ok(first.visible&&first.quiet,JSON.stringify(first));
          assert.equal(first.rescue,choice);
          if(name==='missing'){
            await next();
            await page.waitForTimeout(1100);
            assert.deepEqual(await page.evaluate(()=>[__game.P.x,__game.P.y]),first.at);
            await page.reload();await start();
            assert.match(await scene.innerText(),/bandage/i);
            assert.deepEqual(await page.evaluate(()=>[__game.P.stats.lostForest.rescue,__game.P.stats.lostForest.line]),[choice,1]);
            await next();
            assert.match(await scene.innerText(),/Lily knows the signal/);
            await next();
          }else{await next();await next();await next()}
          await page.waitForFunction(()=>!__r3.scene.getObjectByName('Roadside • cut cedar').visible&&
            __r3.scene.getObjectByName('Ground items').visible);

          // First check the actual handoff from the fight. The camera should
          // settle behind the heading the route gives the player.
          await page.waitForFunction(()=>{
            const {angle,atkT}=__game.P;
            return atkT<=0&&Math.cos(__r3.cam.yaw+angle+Math.PI/2)>.98;
          },null,{timeout:4500});
          await recap('bank',choice==='bridge'?/dropped the bridge.*long way/:/cut the pack.*can still cross/);
          // Walk north through the gap. Let the pair catch up and check
          // the actual wrist, not just the desired pose or the NPC labels.
          // Move the fixture to a different segment of trail. Face along
          // that segment rather than inheriting the angle at the wolf.
          await page.evaluate(()=>{__r3.stage(-Math.PI/2,true,.34);Object.assign(__game.P,{x:440.5*16,y:228*16})});
          await page.waitForSelector(choice==='bridge'?'#quest:has-text("pale stones")':'#quest:has-text("red banners")');
          await page.keyboard.down('w');
          try{await page.waitForFunction(()=>__game.P.y<223.3*16,null,{timeout:6500})}
          finally{await page.keyboard.up('w')}
          await page.waitForFunction(()=>{
            const {chars}=__r3;
            const get=name=>[...chars].find(([actor])=>actor.name===name)?.[1].ch;
            const d=get('Daniel'),e=get('Elena');
            if(!d?.root.visible||!e?.root.visible||Math.abs(d.root.position.z-224)>.85)return false;
            const hand=d.bones['DEF-handR'].getWorldPosition(d.root.position.clone());
            const shoulder=e.bones['DEF-upper_armL'].getWorldPosition(e.root.position.clone());
            return hand.distanceTo(shoulder)<.13&&Math.abs(e.root.position.x-440.5)>.2;
          },null,{timeout:4000});
          assert.deepEqual(await page.evaluate(()=>[!!__game.P.swim,__game.P.stats.lostForest.rescue,
            __r3.scene.getObjectByName('Old slate steps').visible]),[false,choice,choice==='bridge']);

          await page.evaluate(()=>Object.assign(__game.P,{x:440.4*16,y:210.5*16}));
          await page.tap('#bUse:has-text("Steady")');
          await page.waitForSelector('#forestScene.choice',{timeout:6000}).catch(async error=>{
            console.error(await page.evaluate(()=>[__game.P.x/16,__game.P.y/16,__game.P.stats.lostForest,document.querySelector('#forestScene')?.innerText,document.querySelector('#bUse').innerText]));
            throw error;
          });
          assert.match(await page.textContent('#forestScene small'),/wayside lamp/i);
          assert.equal(await page.textContent('#forestScene h2'),'Daniel');
          if(name==='missing'){
            // Interrupt the catch before choosing. The helpers should
            // still be holding him on return, without a default answer.
            await page.reload();await start();
            await page.waitForSelector('#forestScene.choice');
            assert.match(await page.innerText('#forestScene p'),/knee buckles/);
            await page.waitForFunction(()=>performance.now()-document.querySelector('#forestScene').pageStart>1800);
            const catchPose=await page.evaluate(()=>{
              const p=__game.P,rigs={};
              for(const [actor,{ch}] of __r3.chars){
                if(actor===p)rigs.hero=ch;
                else if(actor.name==='Daniel'||actor.name==='Elena')rigs[actor.name]=ch;
              }
              const bone=(ch,id)=>ch.bones['DEF-'+id].getWorldPosition(ch.root.position.clone());
              const {hero,Daniel,Elena}=rigs;
              return [p.stats.lostForest.seen.rest??null,
                bone(hero,'handR').distanceTo(bone(Daniel,'upper_armL')),
                bone(Daniel,'handR').distanceTo(bone(Elena,'upper_armL')),
                [hero,Daniel,Elena].every(ch=>{
                  const v=bone(ch,'head').project(__r3.camera);
                  return ch.root.visible&&Math.abs(v.x)<.9&&v.y>0&&v.y<.78&&Math.abs(v.z)<1;
                })];
            });
            assert.equal(catchPose[0],null);
            assert.ok(catchPose[1]<.2&&catchPose[2]<.2&&catchPose[3],JSON.stringify(catchPose));
          }
          await page.locator('#forestScene footer button').nth(name==='rush'?0:1).tap();
          await page.waitForSelector('#quest:has-text("The safe road")');
          // Allow the proximity tracker to sample the new landmark in game time.
          await page.evaluate(()=>new Promise(resolve=>{
            let n=0;
            const tick=()=>++n>=36?resolve():requestAnimationFrame(tick);
            requestAnimationFrame(tick);
          }));
          const contact=await page.evaluate(()=>{
            const child=__r3.chars.get(__game.P).ch;
            const man=[...__r3.chars].find(([a])=>a.name==='Daniel')[1].ch;
            const shoulder=child.bones['DEF-upper_armR'].getWorldPosition(child.root.position.clone());
            const hand=man.bones['DEF-handL'].getWorldPosition(man.root.position.clone());
            return hand.distanceTo(shoulder);
          });
          console.log(name,'hand to shoulder',contact);
          assert.ok(name==='rush'?contact>.105:contact<.105,'Lamp choice lost, wrist distance '+contact);
          // Set up at a distance, then walk away under normal input.
          await page.evaluate(()=>Object.assign(__game.P,{x:438*16,y:223.9*16}));
          await page.keyboard.down('s');
          try{await page.waitForFunction(()=>__game.P.stats.lostForest.away,null,{timeout:8000})}
          finally{await page.keyboard.up('s')}
          await page.waitForTimeout(1200);
          await page.reload();await page.tap('#start.ready #tapGo');
          await page.waitForSelector('body.playing.eclipseRoam');
          await recap('detour',name==='rush'?/counted steps/:/arm over my shoulder/);
          const held=await page.evaluate(()=>{
            const p=__game.P,f=p.stats.lostForest;
            Object.assign(p,{x:f.storyPlace.x,y:f.storyPlace.y,swim:false});
            return [f.storyPlace.label,f.seen.rest,f.rescue];
          });
          console.log(name,held);
          assert.deepEqual(held,['the bend north of the lamp',name==='rush'?'song':'shoulder',choice]);
          await page.tap('#bUse:has-text("Resume story")');
          await recap('back',name==='rush'?/counted steps/:/arm over my shoulder/);
          await page.tap('#bUse:has-text("Lead")');
          await next();
          assert.equal(await page.textContent('#forestScene h2'),'Daniel');
          assert.match(await page.innerText('#forestScene p'),name==='rush'?/Counting with you/:/steady|turn to give/);
          if(name==='missing'){
            // Reload on the handoff. The player has not entered the ward
            // yet, even when a later page previews the arrival.
            await page.reload();await start();
            await page.waitForFunction(()=>performance.now()-document.querySelector('#forestScene').pageStart>2500);
            const tea=await page.evaluate(()=>{
              const p=__game.P,f=p.stats.lostForest;
              const flask=__r3.scene.getObjectByName('Arlen tea flask');
              const actors=new Map();
              for(const [actor,{ch}] of __r3.chars)
                if(ch.root.visible&&ch.root.parent)actors.set(actor===p?'hero':actor.name,ch);
              const near=(name,hand)=>actors.get(name).bones['DEF-hand'+hand]
                .getWorldPosition(flask.position.clone()).distanceTo(flask.position);
              return [f.seen.rest,f.rescue,f.step,f.line,p.x/16>438,flask.visible,
                ['hero','Lily','Leo','Amelia','Daniel','Elena'].every(a=>actors.has(a)),
                near('hero','R'),near('Daniel','L')];
            });
            console.log('Cart handoff',tea);
            assert.deepEqual(tea.slice(0,7),['shoulder',choice,9,0,true,true,true]);
            assert.ok(tea[7]<.13&&tea[8]<.13);
            for(let i=0;i<4;i++)await next();
            await page.waitForFunction(()=>__r3.scene.getObjectByName('Arlen handcart')?.position.x<420);
            assert.equal(await page.evaluate(()=>__game.P.x/16>438),true);
            await next();
          }else for(let i=0;i<5;i++)await next();
          await page.waitForSelector('#quest:has-text("Inside the boundary")');
          await page.waitForFunction(()=>!__r3.scene.getObjectByName('Arlen handcart')?.visible);
          assert.equal(await page.evaluate(()=>__game.P.x/16<420),true);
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
