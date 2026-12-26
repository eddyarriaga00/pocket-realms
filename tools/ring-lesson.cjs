// Drive each lesson to both contact frames on isolated old slots. Let the
// real game render every pose. Only the demonstration's clock is stepped.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const wide of [false,true]){
      const layout=wide?'wide':'tall';
      if(process.argv[2]&&process.argv[2]!==layout)continue;
      const p=await browser.newPage({viewport:wide?{width:640,height:435}:{width:435,height:640},
        hasTouch:true,isMobile:true,serviceWorkers:'block'});
      p.setDefaultTimeout(18000);
      const errors=[];
      p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
      p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      await p.route('**/js/game.js*',async r=>{
        const response=await r.fetch();
        await r.fulfill({response,body:(await response.text()).replace('roadRing?.tick(frame);','if(roadRing&&window.step>0){roadRing.tick(.04);window.step--}')+'\nwindow.lesson=()=>roadRing;'});
      });
      await p.addInitScript(()=>{
        const lostForest={campaign:true,edition:1,step:11,age:15,defeated:true,awakened:true,away:true,seen:{farewell:'wrist'}};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,name:'Ren',x:7090,y:3516,hp:100,maxHp:100,
          food:90,warm:94,lvl:8,xp:12,day:4,t:.17,inv:{berry:3},stats:{lostForest,footwork:{xp:15},wep:{cur:'fist',own:['fist','blade']}}}));
      });
      try{
        await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.lesson&&document.body.classList.contains('eclipseRoam'));
        const begin=async id=>{
          await p.evaluate(id=>{
            const {P}=__game,n=__game.npcs().find(n=>n.id===id);
            if(!n)throw Error('Missing actor '+id);
            Object.assign(P,{x:n.x+4,y:n.y,iT:60});
            __game.openTalk(n);
          },id);
          await p.tap('[data-talk=practice]',{timeout:3900});
          await p.waitForSelector('#roadRing');
          await p.waitForTimeout(880);
          await p.waitForFunction(()=>lesson()?.pair.every(a=>__r3.chars.get(a)?.ch?.bones?.['DEF-head']));
        };
        for(const id of ['ilsa','bram']){
          await begin(id);
          const sample=async (tag,n=0)=>{
            const result=await p.evaluate(async n=>{
              window.step=n;
              while(window.step>0)await new Promise(requestAnimationFrame);
              await new Promise(requestAnimationFrame);
              const {chars,camera,T}=__r3;
              return lesson().pair.map(a=>{
                const ch=chars.get(a).ch,v=new T.Vector3();
                for(const key of ['head','footR','footL']){
                  ch.bones['DEF-'+key].getWorldPosition(v).project(camera);
                  if(!(Math.abs(v.x)<1&&Math.abs(v.y)<.72&&Math.abs(v.z)<1))throw Error(a.name+' '+key+' out of frame '+v.toArray());
                }
                return {phase:a.u,rig:1-(a.weapon==='blade'?ch.swingT:ch.hookT),points:a.points};
              });
            },n);
            if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+layout+'-'+id+tag+'.jpg'});
            return result;
          };
          await sample('read');
          const buttons=p.locator('#roadRing nav button'),points=[0,0];
          const path=id==='ilsa'?[0,1]:wide?[1,1,1]:[0,1];
          for(const [i,choice] of path.entries()){
            await buttons.nth(choice).tap();
            const winner=choice===i%2?0:1;
            const first=await sample('r'+i+'-26',26);
            assert.ok(first[1].phase>0&&Math.abs(first[1].rig-first[1].phase)<.001);
            assert.equal(first[0].points,points[0]);
            const reply=await sample('r'+i+'-38',12);
            if(!winner)assert.ok(reply[0].phase>0&&Math.abs(reply[0].rig-reply[0].phase)<.001);
            points[winner]++;
            assert.deepEqual(reply.map(a=>a.points),points);
            const reset=await sample('r'+i+'-68',30);
            assert.deepEqual(reset.map(a=>a.points),points);
            if(points[winner]===2)assert.match(await p.innerText('#roadRing p'),winner?/Osric wins/:/Rin wins/);
            await buttons.first().tap();
          }
          await p.waitForFunction(()=>!lesson()&&!__game.paused);
        }
        await begin('bram');
        await p.tap('#roadRing nav button:first-child');
        await p.evaluate(()=>window.step=15);
        await p.waitForFunction(()=>!window.step);
        await p.tap('#roadRing header button');
        await p.waitForFunction(()=>!lesson()&&!__game.paused&&!document.body.classList.contains('watchRing'));
        assert.deepEqual(await p.evaluate(()=>[__game.P.wep,__game.P.stats.footwork.xp]),['fist',15]);
        assert.deepEqual(errors,[]);
        console.log(layout,'hand and sword contacts, score, framing and mid-swing withdrawal passed');
      }finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
