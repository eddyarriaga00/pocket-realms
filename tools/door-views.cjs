// Exercise real room transfers on an isolated slot, including an entry
// from a steep reverse orbit. Stage distant doors and furniture positions.
const { webkit } = require('playwright'),
  assert = require('node:assert/strict');
(async () => {
  const b = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    for(const wide of [false,true]){
      const p = await b.newPage({
        viewport: wide ? {width:640,height:435} : { width: 435, height: 640 },
        isMobile: true,
        hasTouch: true,
        serviceWorkers: 'block',
      });
      const errors = [];
      p.on('pageerror', (e) => {
        console.error(e);
        errors.push(e.message);
      });
      p.on('console', (m) => {
        if (/frame failed|shader error|checkpoint failed/i.test(m.text())) errors.push(m.text());
      });
      p.setDefaultTimeout(45000);
      await p.route('https://**', (r) => r.abort());
      await p.addInitScript(() => {
        const key = 'pocketrealms.save.v2';
        if (localStorage.getItem(key)) return;
        const lostForest = {
          campaign: true,
          edition: 1,
          age: 12,
          step: 5,
          mode: 'standard',
          seen: { farewell: 'wrist' },
          dawn: { intro: 1, road: 1 },
          household: { slack: true, tug: true, goodBowl: true },
          winter: { index: 8, step: 1, beat: 0, active: true },
        };
        localStorage.setItem(
          key,
          JSON.stringify({
            v: 3,
            wv: 3,
            name: 'Shibu',
            x: 440.5 * 16,
            y: 201.9 * 16,
            hp: 100,
            maxHp: 100,
            food: 92,
            warm: 100,
            inv: { wood: 7, tonic: 2, berry: 3 },
            lvl: 9,
            xp: 26,
            blade: 1,
            floor: 1,
            t: 0.31,
            day: 1, // Day two can roll a raid that closes the old store.
            stats: { lostForest },
          }),
        );
      });
      const layout=wide?'wide':'tall';
      const shot=async name=>{
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+layout+'-'+name+'.jpg'});
      };
      await p.goto((process.env.BASE||'http://127.0.0.1:8203')+'/play.html');
      await p.tap('#start.ready #tapGo');
      await p.waitForSelector('body.playing #boot.out',{state:'attached'});
      await p.evaluate(()=>{
        const r=__r3,draw=r.render,c=r.camera,d=c.position.clone(),feet=d.clone();
        __game.clock.raidRoll=true;
        window.samples=[];
        r.render=(...args)=>{
          draw(...args);
          if(samples.length>90)return;
          const {P,ROOM,HOME,KON}=__game;
          const v=ROOM.view()||HOME.view()||KON.view();
          c.getWorldDirection(d);
          feet.set(P.x/16,r.gy(P.x,P.y),P.y/16).project(c);
          const [dx,dz]=r.rot(0,-1);
          samples.push([v?(v.key||'inside'):'out',-Math.asin(d.y)*180/Math.PI,
            feet.x,feet.y,feet.z,d.z,(d.x*dx+d.z*dz)/Math.hypot(d.x,d.z)].map(a=>typeof a==='number'?+a.toFixed(3):a));
        };
      });
      const rooms=[
        ['keeperHome',440.5,201.9],['washHome',414.5,196.5],
        ['starHall',416.5,193],['herbHall',418.5,202.5],['cottage',440.5,205],
        ['mart',440.5,205],['home',440.5,205]
      ];
      const sample=async(key,inside)=>{
        await p.waitForFunction(inside=>samples.filter(a=>(a[0]!=='out')===inside).length>=12,inside);
        const frames=await p.evaluate(inside=>samples.filter(a=>(a[0]!=='out')===inside),inside);
        console.log(layout,key,frames.length,frames[0][1],frames.at(-1)[1]);
        for(const [space,pitch,x,y,z,north,stick] of frames){
          const where=layout+' '+key+' '+space;
          assert.ok(pitch>10&&pitch<32,where+' pitch '+pitch);
          assert.ok(Math.abs(x)<.5&&Math.abs(y)<.75&&Math.abs(z)<1,where+' framing '+[x,y,z]);
          assert.ok(north<-.8,where+' reversed at door '+north);
          assert.ok(stick>.995,where+' stick alignment '+stick);
        }
        await shot(key);
      };
      for(const [name,x,y] of rooms){
        if(process.argv[2]&&!process.argv.slice(2).includes(name))continue;
        const ok=await p.evaluate(([name,x,y])=>{
          const {P,ROOM,HOME,KON}=__game;
          const door={x:x*16,y:y*16};
          Object.assign(P,door,{vx:0,vy:0});
          Object.assign(__r3.cam,{yaw:2.87,pitch:1.25,pitchTo:null,yawTo:null});
          samples.length=0;
          if(name==='keeperHome')return true;
          // Legacy properties are outside the campaign ward.
          if(name==='mart'||name==='home')P.stats.lostForest.done=true;
          if(name==='mart'){
            // The campaign map no longer contains the old store. Supply its
            // door only for the synchronous call, then restore the actual map.
            if(__game.raid||__game.boss||__game.rift||P.dead)throw Error('Store closed by world event');
            const map=__game.world,town=map.town;
            try{map.town={houses:[{kind:'store',door}]};KON.enter()}
            finally{map.town=town}
            return KON.inside;
          }
          if(name==='home'){HOME.enter({door});return HOME.inside}
          if(name==='starHall')P.stats.lostForest.hall={};
          ROOM.enter({kind:name,o:{type:name==='cottage'?'house':'chapter',door}});
          return ROOM.inside;
        },[name,x,y]);
        assert.ok(ok,name+' did not open');
        if(name==='keeperHome')await p.tap(':is(#bUse,#useMore button):has-text("Inside")');
        await sample(name+'-entry',true);
        if(name==='keeperHome'||name==='starHall'||name==='washHome'){
          for(const [label,lx,lz,angle,zoom] of [
            ['middle',6.7,6.6],['side',2.2,5.3],['shelf',1.18,5.13],
            ['wall',.56,8.45,-.95,22],['near',7,9.2,.55,3],['door',7,9.2,0,9]
          ]){
            await p.evaluate(([x,z,angle,zoom])=>{
              if(zoom){
                Object.assign(__r3.cam,{yaw:angle,pitch:zoom===22?1.2:.24});
                __r3.zoom(zoom);
              }
              samples.length=0;
              const room=__game.ROOM.view();
              Object.assign(__game.P,{x:(room.x+x)*16,y:(room.y+z)*16,vx:0,vy:0});
            },[lx,lz,angle,zoom]);
            // Wait for the damped follow target after staging a new position.
            await p.waitForFunction(()=>samples.length>=10&&
              [2,3,5].every(i=>Math.abs(samples.at(-1)[i]-samples.at(-4)[i])<.01));
            const frames=await p.evaluate(()=>samples);
            for(const f of frames)assert.ok(f[1]<32&&f[6]>.995,label+' '+f);
            const [,,x,y,z]=frames.at(-1);
            assert.ok(Math.abs(x)<.55&&Math.abs(y)<.75&&Math.abs(z)<1,label+' framing '+[x,y,z]);
            if(label==='shelf'&&name!=='starHall')assert.ok(frames.at(-1)[5]>-.6,'lens stuck behind shelf');
            await shot(name+'-'+label);
          }
        }
        await p.evaluate(()=>{
          samples.length=0;
          Object.assign(__r3.cam,{spin:3,pitch:1.2,pP:.22,pY:.6});
        });
        if(name==='keeperHome')await p.tap(':is(#bUse,#useMore button):has-text("Leave")');
        else await p.evaluate(()=>{
          const {ROOM,HOME,KON}=__game;
          (ROOM.inside?ROOM:HOME.inside?HOME:KON).leave();
        });
        await sample(name+'-exit',false);
      }
      assert.deepEqual(errors,[]);
      await p.close();
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
