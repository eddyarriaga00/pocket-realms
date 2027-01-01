// Disposable held saves with old or incomplete dialogue cursors. Walk off,
// inspect the journal, rotate, resume at the pin and reload the reply.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  const base=process.env.BASE||'http://127.0.0.1:8239';
  const portrait={width:435,height:640},wide={width:640,height:435};
  try{
    for(const [id,answer] of [['hare','wide'],['ferry','tide'],['lamp','why'],['mare','mine'],['mark','tall'],['lastSupper','rag']]){
      if(process.argv[2]&&!process.argv.slice(2).includes(id))continue;
      const ferry=id==='ferry',hare=id==='hare';
      const beat=CHILD.findIndex(b=>hare?b.tracking:b.key===id),b=CHILD[beat];
      const target=ferry?[472.2,217.2]:hare?b.pts[3]:b.to;
      const expected=ferry?'Five steps':hare?'a way out':b.reply[answer][2];
      const old=id==='mark',index=old?'1':String(beat);
      const child={v:old?'2':'6',beat:index,intro:1,i:0,cut7:1,seen:{[old?'1.0':'2.0']:1},
        said:{cricket:'Pip',[id]:answer,...(hare?{firstTracks:'door'}:{})}};
      if(id!=='mare')child.dialogue={beat:index,part:hare?'hare':'question',line:'0'};
      const forest={campaign:true,edition:1,mode:'standard',away:true,
        ...(ferry?{age:12,step:5,line:1,dialogueStop:'wreck',interlude:true,seen:{mareWater:true},
          dawn:{intro:1,road:1,trust:{Kasumi:1}}}:{age:b.age,step:0,child})};
      const p=await browser.newPage({viewport:portrait,isMobile:true,hasTouch:true,serviceWorkers:'block'});
      p.setDefaultTimeout(22000);
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await p.addInitScript(lostForest=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:441*16,y:222*16,
          hp:100,maxHp:100,food:90,warm:100,day:2,t:.31,lvl:5,floor:1,inv:{wood:7},
          stats:{lostForest,marks:{1:{field:'storyRoad',x:401,y:260}}}}));
      },forest);
      const start=async size=>{
        if(size){await p.setViewportSize(size);await p.reload()}
        else await p.goto(base+'/play.html');
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
      };
      const read=()=>p.evaluate(()=>__game.P.stats.lostForest);
      try{
        await start();
        await p.waitForSelector('#quest .returnGoal');
        const at=await p.evaluate(()=>[__game.P.x,__game.P.y]);
        await p.keyboard.down('s');
        try{await p.waitForFunction(([x,y])=>Math.hypot(__game.P.x-x,__game.P.y-y)>3,at)}
        finally{await p.keyboard.up('s')}
        await p.tap('#quest');
        await p.waitForSelector('#journal.open .jnow');
        await p.evaluate(()=>__game.closeJournal());
        await start(wide);
        const held=await read(),pin=held.storyPlace;
        assert.ok(held.away);
        assert.ok(Math.hypot(pin.x/16-target[0],pin.y/16-target[1])<1.5,JSON.stringify(pin));
        if(ferry)assert.equal(held.line,1);
        else assert.equal(held.child.seen['2.0'],1);
        await p.evaluate(({x,y})=>{Object.assign(__game.P,{x,y,swim:false})},pin);
        if(ferry){
          await p.evaluate(()=>Object.assign(__game.clock,{day:2,t:.53,raidRoll:true}));
          await p.waitForFunction(()=>__game.clock.storm&&__r3.rainDbg().vis);
        }
        await p.tap('#bUse:has-text("Resume story")');
        for(const size of [null,portrait]){
          if(size)await start(size);
          if(ferry||hare){
            await p.waitForFunction(s=>document.querySelector('#forestScene[open] p')?.innerText.includes(s),expected);
          }else{
            // Voice captions reveal one phrase at a time. The full line stays
            // in the text node, including the previous and following phrases.
            await p.waitForFunction(s=>{
              const dialog=document.querySelector('#forestScene[open]'),clip=dialog?.voiceLine;
              if(!clip?.live||clip.time<=0||dialog.querySelector('p')?.textContent!==s)return false;
              window.audibleReply=clip;
              return true;
            },expected);
            await p.waitForFunction(()=>!audibleReply.live);
            const [t,d]=await p.evaluate(()=>[audibleReply.time,audibleReply.duration]);
            assert.ok(d>0&&t>=d-.05,id+' reply interrupted');
            console.log(id,'voice completed',t,d);
          }
          const f=await read();
          assert.ok(!f.away&&!f.storyPlace);
          if(ferry){
            assert.deepEqual(await p.evaluate(()=>{
              const c=__game.clock;
              return [c.season,c.front?.kind,c.storm,__r3.rainDbg().vis];
            }),['Winter','Snow',false,false],'Keep the first frost during the interrupted ferry choice');
          }
          if(!ferry){
            assert.equal(f.child.beat,beat);
            assert.equal(f.child.said[id],answer);
            assert.equal(f.child.said.cricket,'Pip');
            assert.equal(await p.locator('#forestScene footer button').count(),1);
          }
          // Wait for the letterbox and subtitle fade before checking layout.
          await p.waitForTimeout(450);
          const layout=await p.evaluate(()=>{
            const lines=document.querySelector('#forestScene p').getBoundingClientRect();
            const buttons=[...document.querySelectorAll('#forestScene footer button')];
            return lines.left>=0&&lines.right<=innerWidth+1&&lines.height>0&&buttons.every(button=>{
              const r=button.getBoundingClientRect();
              return r.top>=lines.bottom-1&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1;
            });
          });
          assert.ok(layout,'Keep captions above the controls and inside the viewport');
          if(ferry){
            // The fifth step and the crouching reader share the frame.
            const checkLanding=async()=>{
              const points=await p.evaluate(async()=>{
                for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
                const {T,chars,camera,scene}=__r3;
                const hero=chars.get(__game.P).ch.bones;
                const last=scene.getObjectByName('Ferry landing • five low steps');
                return [hero['DEF-head'].getWorldPosition(new T.Vector3()),
                  hero['DEF-hips'].getWorldPosition(new T.Vector3()),
                  last.localToWorld(new T.Vector3(1.3,-.13,.35))].map(v=>v.project(camera).toArray());
              });
              assert.ok(points.every(([x,y,z])=>Math.abs(x)<.9&&y>-.22&&y<.78&&Math.abs(z)<1),JSON.stringify(points));
            };
            await checkLanding();
            if(size){
              await p.setViewportSize({width:390,height:844});
              await checkLanding();
              await p.setViewportSize(size);
              await checkLanding();
            }
          }
          if(id==='lastSupper'){
            const edge=await p.locator('#forestScene header span').evaluate(el=>innerWidth-el.getBoundingClientRect().right);
            assert.ok(edge>=72,'Keep the page count clear of the Duo clock: '+edge);
            // Both the interrupted reply and its cold restore must bring
            // back the finished drawing without requiring another choice.
            const bird=await p.evaluate(()=>{
              const {scene,camera,T}=__r3;
              const cloth=scene.getObjectByName('Flour bird');
              if(!cloth?.visible)return null;
              // Project the drawn vertices. A rotated world-space box can
              // reach into the captions even when the owl itself is clear.
              const pos=cloth.geometry.attributes.position;
              const rect=new T.Box3(),v=new T.Vector3();
              for(let i=0;i<pos.count;i++)
                rect.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(cloth.matrixWorld).project(camera));
              const caption=document.querySelector('#forestScene p').getBoundingClientRect().bottom;
              const controls=document.querySelector('#forestScene footer').getBoundingClientRect().top;
              const top=(1-rect.max.y)*innerHeight*.5,bottom=(1-rect.min.y)*innerHeight*.5;
              return {done:cloth.geometry.drawRange.count>=pos.count,
                inside:rect.min.x>-.98&&rect.max.x<.98&&rect.min.z>=-1&&rect.max.z<=1&&top>caption&&bottom<controls,
                top,bottom,caption,controls,width:(rect.max.x-rect.min.x)*innerWidth*.5};
            });
            assert.ok(bird?.done&&bird.inside&&bird.width>80,'Visible flour owl: '+JSON.stringify(bird));
          }
          if(process.env.PROFILE)console.log(id,size?'portrait':'wide',await p.evaluate(async()=>{
            const frames=[],info=__r3.renderer.info;
            const before={...info.memory};
            let t=await new Promise(requestAnimationFrame);
            for(let i=0;i<100;i++){
              const next=await new Promise(requestAnimationFrame);
              frames.push(next-t);
              t=next;
            }
            frames.sort((a,b)=>a-b);
            return {median:frames[50],p95:frames[94],before,after:{...info.memory}};
          }));
          if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/held-'+id+'-'+(size?'portrait':'wide')+'.png'});
        }
        await p.locator('#forestScene footer button').nth(ferry?1:0).tap();
        if(ferry){
          await p.waitForFunction(()=>__game.P.stats.lostForest.seen.wreck==='tide'&&__game.G3.storyCam?.ink>0);
          const drawing=await p.evaluate(()=>{
            Object.defineProperty(document,'hidden',{value:true,configurable:true});
            document.dispatchEvent(new Event('visibilitychange'));
            return __game.G3.storyCam.ink;
          });
          // Longer than the entire reaction. Keep the tip on its last stroke.
          await p.waitForTimeout(4750);
          assert.equal(await p.evaluate(()=>{
            const ink=__game.G3.storyCam?.ink;
            delete document.hidden;
            document.dispatchEvent(new Event('visibilitychange'));
            return ink;
          }),drawing);
          await p.waitForFunction(()=>__game.G3.storyCam?.ink>=1);
          await p.tap('#forestScene footer button:has-text("Fold the page")');
          await p.waitForSelector('#forestScene',{state:'detached'});
          const head=await p.evaluate(async()=>{
            await new Promise(requestAnimationFrame);
            const {chars,T,camera}=__r3;
            return chars.get(__game.P).ch.bones['DEF-head'].getWorldPosition(new T.Vector3()).project(camera).toArray();
          });
          assert.ok(Math.abs(head[0])<.5&&Math.abs(head[1])<.5,'Return to the player after the sketch '+head);
          await p.waitForSelector('#quest:has-text("Bring Kasumi back")');
          assert.equal((await read()).dawn.trust.Daniel,1);
        }else await p.waitForFunction(n=>__game.P.stats.lostForest.child.beat===n,beat+1);
        assert.deepEqual(await p.evaluate(()=>[__game.P.lvl,__game.P.inv.wood,JSON.parse(render_game_to_text()).failures]),[5,7,0]);
        assert.deepEqual(errors,[]);
        console.log(id,'detour, rotation, reply and continuation passed');
      }catch(err){
        console.error(id,await read(),errors);
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/failure-'+id+'.png'});
        throw err;
      }finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
