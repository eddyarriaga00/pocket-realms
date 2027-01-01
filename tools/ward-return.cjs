// Isolated mobile saves. Walk up to fixtures directly and use the live buttons.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const [id,state,x,y] of [
      ['shadow',{step:13,dialogueStop:'shadowMark',line:1},415,205.5],
      ['stale',{step:13,dialogueStop:'cuffs',line:1,interlude:true,seen:{safeRoad:true,cuffs:'blue'}},414.5,196.5],
      ['linen',{step:10,dialogueStop:'linen',line:0,seen:{safeRoad:true,shelter:'raise'}},416.6,199.7],
      ['spare',{step:10,line:0,household:{spoon:'1'},seen:{safeRoad:true,shelter:'raise'}},414.5,196.5],
      ['meal',{step:9,household:{spoon:'2',desk:true},seen:{safeRoad:true,shelter:'raise'}},414.5,196.5],
      ['spoons',{step:9,household:{},seen:{safeRoad:true,shelter:'drip',boundary:'listen'}},414.5,196.5]
    ]){
      if(process.argv[2]&&!process.argv.slice(2).includes(id))continue;
      const p=await browser.newPage({viewport:['shadow','spoons'].includes(id)?{width:435,height:640}:{width:640,height:435},
        hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.setDefaultTimeout(20000);
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|save could not|shader error/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(({x,y,state})=>{
        const key='pocketrealms.save.v2';if(localStorage.getItem(key))return;
        const lostForest={campaign:true,edition:1,mode:'standard',age:12,cuts:3,dawn:{intro:1,road:1},...state};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:x*16,y:y*16,hp:51,maxHp:100,
          food:70,warm:80,inv:{wood:7},lvl:6,floor:1,t:.31,day:2,stats:{lostForest}}));
      },{x,y,state});
      const start=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('body.playing #boot.out',{state:'attached'});
      };
      const read=()=>p.evaluate(()=>__game.P.stats.lostForest);
      const quest=text=>p.waitForSelector('#quest:has-text("'+text+'")');
      const use=text=>p.tap(':is(#bUse,#useMore button):has-text("'+text+'")');
      // Press a waiting choice repeatedly. Nothing may change, then or later.
      const pressEarly=async(text,spoon)=>{
        const button=p.locator(':is(#bUse,#useMore button)[aria-disabled="true"]').filter({hasText:text}).first();
        await button.waitFor();
        assert.match(await button.getAttribute('aria-label'),/Available when \w+ finishes speaking/);
        // Tap the screen, as a finger does. The list may redraw between presses.
        for(let pressed=0;pressed<3;){
          const box=await button.boundingBox();
          if(!box)continue;
          await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);pressed++;
        }
        assert.equal((await read()).household.spoon,spoon,text+' stayed protected');
      };
      // The spoken line covers neither end and stays off the Gear shortcut.
      const clearVoice=async()=>assert.ok(await p.evaluate(()=>{
        const v=document.querySelector('#hearthVoice').getBoundingClientRect();
        return v.left>=0&&v.right<=innerWidth&&['#bKit','#bFocus','#bPhone','.miniwrap','#quest'].every(s=>{
          const b=document.querySelector(s)?.getBoundingClientRect();
          return !b?.width||b.right<=v.left||b.left>=v.right||b.bottom<=v.top||b.top>=v.bottom;
        });
      }),'speech overlaps the HUD');
      const choose=text=>p.tap('#forestScene footer button:has-text("'+text+'")');
      const inside=async()=>{
        await use('Inside');
        await p.waitForFunction(()=>__game.room.chapter==='washHome');
      };
      const approach=name=>p.evaluate(name=>{
        const r=__game.room.view(),a=r.L.house.people.find(a=>a.name===name);
        Object.assign(__game.P,{x:(r.x+(a?a.x+.4:7))*16,y:(r.y+(a?a.z:6.24))*16});
      },name);
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await start();
      try{
        if(id==='shadow'){
          assert.equal((await read()).age,14);
          await choose('Call Leo');
          await quest('Six places');
          await p.reload();await start();
          const f=await read();
          assert.deepEqual([f.age,f.seen.shadowMark,f.seen.handle,f.seen.cuffs],[15,'leo',undefined,undefined]);
          assert.ok(await p.evaluate(()=>Math.hypot(__game.P.x/16-415,__game.P.y/16-205.5)<1.52));
        }else if(id==='stale'){
          await quest('A handle for two');
          const f=await read();
          assert.deepEqual([f.age,f.seen.cuffs,f.interlude,f.line,f.dialogueStop],[13,'blue',undefined,undefined,undefined]);
        }else if(id==='linen'){
          await choose('Trade sewing');
          await quest('Deliver the linen');
          await p.reload();await start();
          assert.equal((await read()).seen.linen,'trade');
          await quest('Deliver the linen');
        }else if(id==='spare'){
          await p.waitForSelector('#forestScene[open]');
          assert.equal(await p.textContent('#forestScene h2'),'Leo');
          assert.match(await p.innerText('#forestScene p'),/Lily sent you/);
          await p.tap('#forestScene footer button');
          assert.match(await p.innerText('#forestScene p'),/crates worked/);
          await p.tap('#forestScene footer button');
          await p.tap('#forestScene footer button');
          await quest('Sort the linen with Amelia');
        }else{
          await inside();
          if(id==='spoons'){
            await p.waitForSelector('#quest .gps:has-text("Lily")');
            await approach('Lily');await use('Lily');
            await p.waitForSelector('#quest .gps:has-text("Leo")');
            await approach('Leo');await pressEarly('Leo',1);
            await use('Leo');
            await clearVoice();
          }
          await p.waitForSelector('#quest .gps:has-text("Table")');
          await approach('Table');
          if(id==='spoons'){
            // A neighbour walking into range redraws the list under a held finger.
            await p.evaluate(()=>{for(const a of __game.room.house.people)a.wait=1e9});
            await pressEarly('Set spoon',2);
            await clearVoice();
            await p.waitForFunction(()=>__r3.scene.getObjectByName('Carried spoon')?.visible);
            // A finger held down through the end of the line must not act on release.
            // WebKit can suppress simulated mouse clicks just after a touch.
            // Send the held press directly to the live button, including click
            // detail, and require that same button to survive the whole press.
            await p.waitForFunction(()=>{
              const panel=document.querySelector('#useMore');
              if(panel.classList.contains('passingSpoon'))return false;
              const b=[...panel.querySelectorAll('button[aria-disabled="true"]')].find(b=>b.textContent.includes('Set spoon'));
              const r=b?.getBoundingClientRect();
              if(!r?.width||!r.height||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))return false;
              window.releases=0;
              window.heldSpoon=b;
              panel.addEventListener('click',()=>releases++,true);
              b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',pointerId:17}));
              return true;
            });
            await p.waitForFunction(()=>heldSpoon.isConnected&&!heldSpoon.hasAttribute('aria-disabled'));
            await p.evaluate(()=>{
              heldSpoon.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'touch',pointerId:17}));
              heldSpoon.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
            });
            assert.equal(await p.evaluate(()=>releases),1,'the held press was released on its button');
            await p.waitForTimeout(600);
            assert.equal((await read()).household.spoon,2,'an early press is not carried over');
          }
          await use('Set spoon');
          await p.waitForFunction(()=>__game.P.stats.lostForest.household.spoon===3);
          await p.reload();await start();
          await inside();
          assert.equal((await read()).household.spoon,3);
          await p.waitForFunction(()=>{
            const room=__r3.scene.getObjectByName('washHome');
            return room?.userData.keepsakes?.find(m=>m.name==='spoon').visible&&
              !room.getObjectByName('Carried spoon')?.visible;
          });
          await approach('Table');await use('Share meal');
          await p.waitForSelector('#forestScene p');
          const text=await p.innerText('#forestScene p');
          assert.match(text,id==='meal'?/shared desk.*crates worked/:/loop you tied/);
          assert.equal(await p.evaluate(()=>__game.room.chapter),'washHome');
          await p.tap('#forestScene footer button');
          await p.waitForFunction(()=>__r3.scene.getObjectByName('washHome')?.getObjectByName('Washhouse basket'));
          await p.tap('#forestScene footer button');
          // The pair finish their lift before the door.
          await p.waitForFunction(()=>!__game.room.inside);
          assert.equal(await p.evaluate(()=>__game.room.inside),false);
          await quest('Sort the linen with Amelia');
        }
        assert.equal(await p.evaluate(()=>__game.P.inv.wood),7);
        assert.deepEqual(errors,[]);
        console.log(id,'passed');
      }catch(e){
        console.error(id,errors,await p.evaluate(()=>['#quest','#bUse','#useMore','#forestScene'].map(s=>document.querySelector(s)?.innerText)));
        throw e;
      }
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
