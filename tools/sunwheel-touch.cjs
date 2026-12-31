// BASE=http://127.0.0.1:48252 SHOTS=/tmp/loft node tools/sunwheel-touch.cjs
// Append --details for shutters, wear, remembrance and putting away a sword.
// Append --lights for paid crossing nights, map search and walking the last stretch.
// Append --guest for both answers at the full wayhouse, overnight and on reload.
// Append --holding for the deed, repairs, payroll and council hearing.
// Append --orders to walk the flood order, lodge receipt, appeal and reload.
// Append --physical to check the handoff and loft before the ordinary shop purchase.
// Append --doors to walk each village and roadside door in landscape.
// Isolated WebKit saves. Stage near each door and at the furniture. Use
// joystick events for crossing both thresholds and for the entire stairway.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:48252', shots=process.env.SHOTS;
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const guest=process.argv.includes('--guest');
    const lights=process.argv.includes('--lights');
    const details=process.argv.includes("--details");
    const holding=details||lights||guest||process.argv.includes('--holding');
    const orders=holding||process.argv.includes('--orders');
    const sweep=process.argv.includes('--doors');
    for(const width of sweep?[640]:[640,435]){
      const page=await browser.newPage({viewport:{width,height:1075-width},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const errors=[];
      page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      page.on('console',m=>{if(/frame failed|shader error|context lost/i.test(m.text()))errors.push(m.text())});
      await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
      await page.addInitScript(([orders,finished,holding])=>{
        if(!localStorage.getItem('pocketrealms.save.v2'))localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,floor:1,x:(holding?401.88:440.5)*16,y:(holding?255.82:214.4)*16,hp:118,maxHp:118,
          food:92,warm:99,name:'Ash',lvl:4,xp:1,day:6,t:.25,inv:holding?{wood:40,coin:200}:{wood:7,coin:50},stats:{...(holding?{charters:{iron:{guild:"work",day:3}}}:{}),festDay:new Date().toDateString(),
            lostForest:{...(holding?{roadWatch:{iron:{aid:1,held:true}}}:{}),campaign:true,edition:1,age:orders?18:7,step:finished?20:orders?15:0,child:{done:orders,v:6,intro:1,beat:2,i:0,said:{cricket:'Pip'}},mode:'standard',done:finished,away:true},
            wep:{cur:'blade',own:['blade','fist','bow','twin','charm']}}}));
      },[orders,orders&&width===435,holding]);
      await page.goto(base+'/play.html');
      await page.tap('#start.ready #tapGo');
      await page.waitForSelector('#boot',{state:'hidden'});
      await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
      await page.waitForTimeout(1600);

      const shot=async(name,delay=620)=>{
        await page.waitForTimeout(delay);
        const snap=await page.evaluate(()=>{
          if(__game.room.inside && __game.G3.rings.some(x=>x.col==='#bcd8f0'&&x.x>460*16&&x.y<22*16))throw Error('Indoor raindrops');
          const g=__game,p=g.P,r=__r3,v=g.room.view(),c=r.chars.get(p)?.ch?.root;
          return [v?.L.name,(p.x/16-(v?.x||0)).toFixed(2),(p.y/16-(v?.y||0)).toFixed(2),c?.position.y,r.camera.position.y,g.room.action()?.k,r.R.info.render.calls];
        });
        console.log(width,name,JSON.stringify(snap));
        if(shots)await page.screenshot({path:shots+'/'+name+width+'.png'});
      };
      const teleport=(id,dist=0)=>page.evaluate(([id,d])=>{
        const g=__game,p=g.P,r=__r3,o=g.world.sites.find(o=>o.type==='relay'&&o.id===id);
        window.go=(x,z)=>{const v=g.room.view();Object.assign(p,{x:(v.x+x)*16,y:(v.y+z)*16})};
        Object.assign(p,{x:o.door.x,y:o.door.y+d*16,angle:-Math.PI/2,face:'up'});
        r.stage(-Math.PI/2,true,.31);
        return [o.name,o.door,g.room.kindOf(o,[])];
      },[id,dist]);
      const at=async(x,z,name)=>{await page.evaluate(([x,z])=>go(x,z),[x,z]);await shot(name)};
      const walk=async(key,goal)=>console.log(await page.evaluate(async ([key,goal])=>{
        const g=__game,p=g.P,r=__r3;
        const finger=(type,y)=>{
          const target=r.canvas,pt={identifier:1,clientX:innerWidth*.21,clientY:innerHeight*y,target};
          target.dispatchEvent(Object.assign(new Event('touch'+type,{bubbles:true,cancelable:true}),{touches:type==='end'?[]:[pt],changedTouches:[pt]}));
        };
        const event=type=>{if(type==='keydown'){finger('start',.74);finger('move',key==='w'?.4:1)}else finger('end',.74)};
        const loc=()=>{const v=g.room.view();return [!!v,p.x/16-(v?.x||0),p.y/16-(v?.y||0),r.chars.get(p)?.ch?.root.position.y]};
        const path=[];event('keydown');
        const start=performance.now();let loop=0;
        while(performance.now()-start<8500){
          await new Promise(requestAnimationFrame);
          const [inside,x,z,h]=loc();
          if(loop++%15===0)path.push([x.toFixed(1),z.toFixed(1),h?.toFixed(1)]);
          if(goal===0?!inside:inside&&z<goal)break;
        }
        event('keyup');
        const [inside,,z]=loc();
        if(goal===0?inside:!inside||z>=goal)throw Error('Failed to walk to '+goal+' from '+JSON.stringify(path.slice(-5)));
        return [loc(),path.slice(-5)];
      },[key,goal]));
      if(details){
        // Only a disposable clock and save. Movement through the Press uses
        // the ordinary touch path. No flags are added to production renders.
        await page.evaluate(()=>{
          const g=__game,p=g.P,o=g.world.sites.find(o=>o.type==='relay'&&o.id===2);
          p.stats.wayhouse={v:1,day:5,title:5,settled:7,keeper:1,stage:3,fuel:6,purse:16,policy:'crossing',steward:6,log:[],worked:0,low:0,guard:0,crossing:0,till:0};
          g.clock.day=7;g.clock.t=.28;
          window.wet=false;
          for(const key of ['rain','snow','blizzard','intensity'])Object.defineProperty(g.clock,key,{configurable:true,
            get:()=>key==='intensity'?Number(wet):key==='rain'&&wet,set(){}});
          window.place=(x,z,angle=-Math.PI/2)=>{
            Object.assign(p,{x:x*16,y:z*16,angle,face:'up'});
            __r3.stage(angle,true,.14);
          };
          place(o.door.x/16-8.75,o.door.y/16+3.7,-.76);
          window.board=()=>__r3.scene.getObjectByName('westBoard');
          window.hero=()=>__r3.chars.get(p)?.ch;
          window.coat=()=>hero()?.mesh.material.userData.weathering;
        });
        await page.waitForFunction(()=>board()?.position.z===0);
        await shot('open',1300);
        await page.evaluate(()=>wet=true);
        await page.waitForFunction(()=>board()?.position.z>1.46&&coat()?.x>.72);
        await shot('rain');
        await page.evaluate(()=>place(395,269));
        await page.waitForTimeout(750);
        await page.keyboard.down('w');
        try{await page.waitForFunction(()=>coat().y>.02,null,{timeout:4200})}
        finally{await page.keyboard.up('w')}
        assert(await page.evaluate(()=>coat().x>.6));
        await page.evaluate(()=>wet=false);
        await page.waitForFunction(()=>board()?.position.z===0);
        await page.evaluate(()=>place(450.3,296.5,-1.23));
        await shot('remembrance',1900);
        assert(await page.evaluate(()=>__r3.scene.getObjectByName('Elias · east road remembrance')?.visible));
        await page.evaluate(()=>{Object.assign(__game.P.stats.lostForest,{step:20,done:true});place(440.5,202.2);__game.clock.t=.68});
        await shot('porch',2400);
        await page.evaluate(()=>{
          window.home=()=>{let room;__r3.scene.traverseVisible(o=>{if(o.userData.houseTime)room=o});return room};
        });
        await page.waitForFunction(()=>home()?.userData.relics?.length===3);
        assert(await page.evaluate(()=>home().userData.relics.every(m=>m.material.color.r<.9)));
        await page.evaluate(()=>{
          window.flame=()=>home().children.find(m=>m.isInstancedMesh&&m.material.isMeshBasicMaterial&&
            Array.from(m.instanceMatrix.array).some((n,i)=>i%16===5&&Math.abs(n-.065)<.0001));
          const m=flame()?.instanceMatrix.array;
          window.wick=m?.findIndex((n,i)=>i%16===5&&Math.abs(n-.065)<.0001)+8;
          window.first=m?.[wick];
          __game.clock.t=.96;wet=true;
        });
        await page.waitForFunction(()=>Math.abs(__r3.scene.getObjectByName('Keeper storm shutters')?.position.x)<.01);
        assert(await page.evaluate(()=>flame().instanceMatrix.array[wick]<first-.04));
        assert(await page.evaluate(()=>{
          const room=home().userData,clock=__game.clock;
          room.houseTime(clock,{step:1,age:12});
          const before=room.relics[0].material.color.r;
          room.houseTime(clock,{step:5,age:12,winter:{index:5}});
          const firstWinter=room.relics[0].material.color.r;
          room.houseTime(clock,__game.P.stats.lostForest);
          return before===1&&before>firstWinter&&firstWinter>room.relics[0].material.color.r;
        }));
        await shot('night');await page.evaluate(()=>wet=false);
        await teleport(2,.95);await page.waitForTimeout(1200);
        await walk('w',8.4);await shot('inside',980);
        console.log('inside',await page.evaluate(()=>[__game.P.wep,hero().wep]));
        assert.deepEqual(await page.evaluate(()=>[__game.P.wep,hero().wep]),['blade','fist']);
        await at(10,2.91,'counter');
        const till=()=>page.evaluate(()=>[__game.P.inv.coin,__game.P.inv.wood]);
        const before=await till();
        await page.tap('#bUse',{timeout:4000});
        await page.waitForFunction(()=>__r3.scene.getObjectByName('Vendor coin')?.visible,null,{timeout:5000});
        assert(await page.evaluate(()=>__r3.scene.getObjectByName('Vendor coin').position.y-hero().root.position.y>.73));
        await shot('count',180);
        const after=await till();
        assert.ok(after[0]<before[0]&&after[1]>before[1]);
        await page.waitForFunction(()=>!__r3.scene.getObjectByName('Vendor coin').visible);
        await page.evaluate(()=>__game.P.inv.coin=0);
        await page.tap('#bUse',{timeout:4000});await page.waitForTimeout(430);
        assert.deepEqual(await till(),[0,after[1]]);
        assert(await page.evaluate(()=>!__r3.scene.getObjectByName('Vendor coin').visible&&!__game.G3.purchase));
        await at(7,8.45,'mat');await walk('s',0);
        await page.evaluate(()=>place(451,297));
        await page.waitForFunction(()=>hero().wep==='blade');
        // Stage an unbreached family at the same site. The existing two
        // graves stay in place. Elias's marker must disappear.
        await page.evaluate(()=>Object.assign(__game.P.stats.lostForest,{done:false,step:1,away:true,age:12}));
        await page.waitForFunction(()=>!__r3.scene.getObjectByName('Elias · east road remembrance')?.visible);
        assert.deepEqual(errors,[]);
        await page.close();continue;
      }
      if(orders){
        const action=async selector=>{await page.tap(selector,{timeout:6000});await page.waitForTimeout(550)};
        const state=()=>page.evaluate(()=>__game.P.stats.timberWrit);
        const use=()=>action('#bUse'),shut=()=>action('[data-writ=shut]');
        const leave=async z=>{await at(7,z,'mat');await walk('s',0);await page.waitForTimeout(620)};
        const notice=async()=>{
          await teleport(2,.95);await page.waitForTimeout(960);await walk('w',8.4);await page.waitForTimeout(860);
          await at(12.13,6.96,'notice');await use();
          assert(await page.isVisible('#writ'));
          assert(await page.evaluate(()=>{
            const b=document.querySelector('#writ'),a=b.getBoundingClientRect(),u=document.querySelector('#bUse').getBoundingClientRect();
            return b.scrollWidth<=b.clientWidth+1&&(a.bottom<=u.top||a.right<=u.left)&&a.top>=0&&a.bottom<=innerHeight;
          }),'Notice covers Use or exceeds the viewport');
        };
        if(lights){
          await page.evaluate(()=>{
            const g=__game;
            g.P.stats.wayhouse={v:1,day:5,title:5,settled:6,keeper:1,stage:3,fuel:3,purse:12,
              policy:'',steward:6,log:[],worked:0,low:0,guard:0,crossing:0,till:0};
          });
          const route=()=>page.evaluate(()=>__game.P.stats.marks?.[1]?.field);
          const act=async k=>{
            const button=page.locator('[data-way="'+k+'"]');
            await button.evaluate(b=>b.scrollIntoView({block:'center'}));
            await page.waitForTimeout(220);
            await action('[data-way="'+k+'"]');
          };
          await notice();await act('page:ledger');await shot('deeds');
          await act('route');assert.equal(await route(),'wayhouse');
          await use();await act('page:ledger');await act('route');assert.equal(await route(),undefined);
          await use();await act('page:ledger');await act('crossing');await shut();await leave(8);
          const approach=()=>page.evaluate(()=>{
            const g=__game,o=g.world.sites.find(o=>o.type==='relay'&&o.id===2);
            Object.assign(g.P,{x:o.door.x-5.15*16,y:o.door.y+6*16,angle:-Math.PI/2,face:'up'});
            g.clock.t=.83;__r3.stage(-Math.PI/2,true,.06);
          });
          await approach();await page.waitForTimeout(850);
          await page.keyboard.press('m');await action('#mFind');
          await page.fill('#mQuery','wayhouse');
          await action('[data-place="0"]');await shot('map');
          await action('#mcard [data-mark]');await page.keyboard.press('m');
          assert.equal(await route(),'wayhouse');
          await page.waitForFunction(()=>__game.G3.route()?.pts?.length>1);
          const lamps=()=>page.evaluate(()=>{
            const mesh=__r3.scene.getObjectByName('Crossing lamps'),w=__game.P.stats.wayhouse;
            return [mesh?.count,mesh?.visible,w.purse,w.fuel,w.crossing];
          });
          for(let i=0;i<4;i++){
            await page.evaluate(n=>{__game.clock.day=6+n;__game.clock.t=.83},i);
            await shot('lamps'+i,i?1450:1000);
            assert.deepEqual(await lamps(),[i,i>0,12-4*i,3-i,i]);
          }
          assert.equal(await route(),'wayhouse');
          await page.keyboard.down('w');
          try{await page.waitForFunction(()=>!__game.P.stats.marks[1],null,{timeout:6500})}
          finally{await page.keyboard.up('w')}
          await shot('arrived');await use();
          assert.equal(await page.locator('#writ h3').filter({hasText:'Entrance lanterns · 3 of 3'}).count(),1);
          await act('resign');await shut();
          await approach();await shot('resigned',1400);
          assert.deepEqual(await lamps(),[3,true,0,0,3]);
          await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
          await page.reload();await page.tap('#start.ready #tapGo');
          await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
          await shot('restored',1500);
          assert.deepEqual(await lamps(),[3,true,0,0,3]);
          const colour=()=>page.evaluate(()=>__r3.scene.getObjectByName('Crossing lamps').material.color.getHex());
          const night=await colour();
          await page.evaluate(()=>{__game.clock.day++;__game.clock.t=.24});
          await shot('sunrise',1200);
          assert.deepEqual(await lamps(),[3,true,0,0,3]);
          assert.notEqual(await colour(),night);
          assert.deepEqual(errors,[]);await page.close();continue;
        }
        if(guest){
          // Day 7 normally has two travellers. One bed is finished.
          await page.evaluate(()=>{
            const g=__game,o=g.world.sites.find(o=>o.type==='relay'&&o.id===2);
            Object.assign(g.P,{x:o.door.x-5.15*16,y:o.door.y+1.5*16,angle:-1.67,face:'up'});
            // The charter gives two regard. Only the first sheltered guest
            // can supply the deciding third point before this hearing.
            delete g.P.stats.lostForest.roadWatch;
            g.P.stats.wayhouse={v:1,day:5,title:5,settled:7,keeper:1,stage:2,fuel:6,purse:16,
              policy:'',steward:0,log:[],worked:0,low:0,guard:0,crossing:0,till:0,petition:7};
            g.clock.day=7;g.clock.t=.74;__r3.stage(-1.67,true,.31);
          });
          const get=()=>page.evaluate(()=>[__game.P.stats.wayhouse,__game.P.inv.wood]);
          const pose=()=>page.evaluate(()=>{
            const w=__game.P.stats.wayhouse;
            const guest=[...__r3.chars].find(([k])=>k.owner===w);
            if(!guest)return null;
            const [k,a]=guest,B=a.ch.bones;
            const head=B['DEF-head'],foot=B['DEF-footL'];
            head.updateWorldMatrix(true,false);foot.updateWorldMatrix(true,false);
            return {name:k.name,height:head.matrixWorld.elements[13]-foot.matrixWorld.elements[13]};
          });
          await shot('waiting',1800);
          assert(await page.evaluate(()=>{
            const b=document.querySelector('#bSeal').getBoundingClientRect();
            return [...document.querySelectorAll('#btns .art')].every(e=>{
              const r=e.getBoundingClientRect();
              return !r.width||!b.width||b.right<=r.left||r.right<=b.left||b.bottom<=r.top||r.bottom<=b.top;
            });
          }),'seal overlaps a skill');
          const sitting=await pose();assert(sitting?.height>.44,JSON.stringify(sitting));
          await use();await shot('ask');
          const ask=page.locator('#writ .wayGuest');
          assert((await ask.textContent()).includes(sitting.name));
          assert(await ask.evaluate(e=>{
            const box=e.closest('#writ');
            return e.getBoundingClientRect().bottom<=box.getBoundingClientRect().bottom&&box.scrollWidth<=box.clientWidth+1;
          }),'decision does not fit');
          await shut();assert(!(await get())[0].visit);
          await use();
          const stay=width===640,answer=stay?'mat':'away';
          await action('[data-way="'+answer+'"]');
          assert(!await page.isVisible('#writ'));
          await shot('answer',220);
          const [w,wood]=await get();
          assert.deepEqual([w.visit.kind,w.visit.name,wood],[answer,sitting.name,stay?39:40]);
          await shot('result',stay?2100:4550);
          if(stay)assert(Math.abs((await pose()).height)<.37);else assert.equal(await pose(),null);
          await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
          await page.reload();await page.tap('#start.ready #tapGo');
          await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
          await shot('restored',1500);
          assert.deepEqual(await get(),[w,wood]);
          if(stay)assert(Math.abs((await pose()).height)<.37);else assert.equal(await pose(),null);
          await use();assert.equal(await ask.count(),0);
          await page.evaluate(()=>{__game.clock.day=8;__game.clock.t=.26});
          await shot('report',1100);
          const [next,remaining]=await get();
          assert.equal(remaining,wood);
          assert.deepEqual([next.till,next.purse,next.fuel,next.log.length,next.log[0].visit,next.log[0].visitor],[3,14,5,1,answer,sitting.name]);
          assert(next.ruling.text.includes(sitting.name));
          assert.equal(!!next.hosted,stay);
          assert.equal(next.ruling.ok,stay);
          assert.equal(!!next.steward,stay);
          const ruling=page.locator('#writ .wayRuling');
          assert((await ruling.textContent()).includes(sitting.name));
          await ruling.evaluate(e=>e.scrollIntoView({block:'center'}));
          await shot('hearing');
          assert.deepEqual(errors,[]);await page.close();continue;
        }
        if(holding){
          // A pre-deed save at the new east bunk must recover locally.
          await shot('legacy');
          assert(await page.evaluate(()=>{
            const g=__game,o=g.world.sites.find(o=>o.type==='relay'&&o.id===2);
            return Math.abs((g.P.x-o.door.x)/16+5.15)<.5&&Math.abs((g.P.y-o.door.y)/16)<2.5;
          }),'old save moved away from the wayhouse');
        }
        await notice();await shot('orders');
        if(holding){
          const deed=()=>page.evaluate(()=>__game.P.stats.wayhouse);
          const act=async key=>{
            const selector='[data-way="'+key+'"]';
            await page.locator(selector).evaluate(b=>b.scrollIntoView({block:'center'}));
            await page.waitForTimeout(210);
            await action(selector);
            assert(await page.evaluate(()=>{const b=document.querySelector('#writ');return b.scrollWidth<=b.clientWidth+1}),'ledger scrolls sideways');
          };
          await act('page:ledger');await shot('lease');assert.equal(await deed(),undefined);
          assert(await page.evaluate(()=>{
            const edge=document.querySelector('#writ').getBoundingClientRect().bottom;
            return document.querySelector('[data-way=lease]').getBoundingClientRect().bottom<=edge;
          }),'lease below the fold');
          await act('page:notice');await act('page:ledger');await act('lease');await shot('signed');
          await act('buyout');assert.equal((await deed()).title,6);
          await shut();await leave(8);
          await page.evaluate(()=>{
            const g=__game,o=g.world.sites.find(o=>o.type==='relay'&&o.id===2);
            Object.assign(g.P,{x:o.door.x-5.15*16,y:o.door.y+2*16,angle:-Math.PI/2,face:'up'});
            __r3.stage(-Math.PI/2,true,.23);
          });
          await shot('arrival',1450);await use();
          assert(await page.isVisible('#writ'));
          for(const k of ['repair1','repair2','repair3','hire','pay','fuel'])await act(k);
          await shot('paid');
          assert.deepEqual(await page.evaluate(()=>[__game.P.inv.coin,__game.P.inv.wood]),[104,24]);
          await act('petition');await shut();
          await page.evaluate(()=>{__game.clock.day=7;__game.clock.t=.74});
          await shot('night',2000);await use();await shot('morning');
          const w=await deed();
          assert.deepEqual([w.steward,w.worked,w.purse,w.fuel,w.log.length],[7,1,6,2,1]);
          await act('low');await shot('rule');
          await act('collect');await act('meal');await shut();
          const saved=await deed();
          assert.equal(saved.till,0);assert.equal(saved.policy,'low');assert.equal(saved.meal,7);
          await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
          await page.reload();await page.tap('#start.ready #tapGo');
          await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
          await shot('reopen',1450);assert.deepEqual(await deed(),saved);
          // Step inside and run into the hearth. The hero must stop before it,
          // stay outside the shop and still be able to open the ledger.
          await page.keyboard.down('w');await page.waitForTimeout(1300);await page.keyboard.up('w');
          const depth=await page.evaluate(()=>{
            const g=__game,o=g.world.sites.find(o=>o.type==='relay'&&o.id===2);
            return g.room.inside?Infinity:(g.P.y-o.door.y)/16+.03;
          });
          assert(depth>-.87&&depth<1.55,'walk to the hearth '+depth);
          await use();assert(await page.isVisible('#writ'));await shut();
          assert.deepEqual(errors,[]);await page.close();continue;
        }

        assert.equal(await page.locator('#writ details[open]').count(),0);
        await page.keyboard.press('Enter');assert.equal(await state(),undefined);
        await page.keyboard.press('Escape');assert(!await page.isVisible('#writ'));
        await use();await action('#writ details:nth-of-type(2) summary');await shot('terms');
        assert.equal(await state(),undefined);
        if(width===435){
          // Leave the page open past the clerk's shift. Old terms must
          // never sign an order under a different set of witnesses.
          for(const dark of [true,false]){
            await page.evaluate(night=>{__game.clock.t=night ? .7 : .25},dark);
            await page.waitForFunction(night=>__game.clock.night===night,dark,{timeout:4500});
            await action('[data-writ=shelter]');
            assert.equal(await state(),undefined);
            assert.match(await page.locator('#writ .writYard').textContent(),dark?/No witnesses/:/Press clerk/);
            await action('#writ details:nth-of-type(2) summary');
          }
        }
        await action('[data-writ=shelter]');
        assert.equal((await state()).choice,'shelter');
        assert.ok((await state()).saw.length);
        await shut();await leave(8);
        await page.evaluate(()=>{__game.clock.day=7;__game.clock.t=.22});
        await teleport(2,7.1);await page.evaluate(()=>{__game.P.x+=2.58*16;__r3.stage(-Math.PI/2,true,.23)});
        await shot('yard',2200);
        assert.equal(await page.evaluate(()=>__game.G3.writ.folk.filter(a=>a.role==='carter').length),5);
        await notice();await shot('charges');assert(await page.isDisabled('[data-writ=contest]'));await shut();
        await at(10,2.91,'counter');await use();
        assert.deepEqual(await page.evaluate(()=>[__game.P.inv.wood,__game.P.inv.coin]),[9,38]);
        await leave(8);await teleport(4,1.1);await shot('lamps',1450);await walk('w',9.6);
        await page.waitForTimeout(700);await walk('w',2.14);await at(11.6,1.68,'guest');await use();
        assert.equal((await state()).receipt,7);
        await leave(2);await notice();await action('[data-writ=contest]');await shot('ruling');
        await action('[data-writ=amends]');await shot('resolved');
        const result=await state();
        assert.equal(result.amends,7);assert.equal(result.contested,7);
        await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
        await page.reload();await page.tap('#start.ready #tapGo');
        await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
        assert.deepEqual(await state(),result);
        assert.deepEqual(await page.evaluate(()=>[__game.P.inv.wood,__game.P.inv.coin,__game.P.stats.lostForest.child.said.cricket]),[5,38,'Pip']);
        assert.deepEqual(errors,[]);await page.close();
        console.log('Copperleaf appeal restored',width,result);
        continue;
      }
      if(sweep){
        const doors=await page.evaluate(async()=>{
          const {villageHouses}=await import('/js/eclipse/lodgings.js');
          return [...__game.world.sites,...villageHouses].map(o=>[o.id,o.door.x,o.door.y]);
        });
        assert.equal(doors.length,26);
        const bad=[];
        for(const [id,x,y] of doors){
          console.log('Test',id,x/16,y/16);
          await page.evaluate(([x,y])=>{
            const p=__game.P;
            Object.assign(p,{x,y:y+14,angle:-Math.PI/2,face:'up'});
            __r3.stage(-Math.PI/2,true,.31);
          },[x,y]);
          await page.waitForTimeout(360);
          try{
            await walk('w',9.24);
            await page.waitForTimeout(170);
            await walk('s',0);
            await page.waitForTimeout(420);
            assert(await page.evaluate(([x,y])=>Math.hypot(__game.P.x-x,__game.P.y-y)<32,[x,y]));
          }catch(e){
            bad.push([id,x/16,y/16,e.message]);console.log('blocked',bad.at(-1));
            await shot('failure'+bad.length);
            if(await page.evaluate(()=>__game.room.inside))break;
          }
        }
        console.log('checked',doors.length,bad);
        assert.deepEqual(bad,[]);
        assert.deepEqual(errors,[]);await page.close();
        continue;
      }
      await teleport(4,1.1); await shot('street',1450);
      await walk('w',9.6);await shot('arrival',800);
      assert(await page.evaluate(()=>!!__game.room.view()));
      await walk('w',5.6);await shot('stairs');
      if(width===640){
        const before=await page.evaluate(()=>[__game.P.x,__game.P.y]);
        await page.setViewportSize({width:435,height:640});
        await shot('rotated',1200);
        await page.setViewportSize({width:640,height:435});
        await shot('returned',1200);
        assert.deepEqual(await page.evaluate(()=>[__game.P.x,__game.P.y]),before);
      }
      await walk('w',2.14);await shot('loft');
      assert(await page.evaluate(()=>__r3.chars.get(__game.P).ch.root.position.y>1.5));
      await page.evaluate(()=>__game.P.hp=50);
      await at(3.2,1.98,'bed');
      const purse=()=>page.evaluate(()=>{const p=__game.P;return [p.inv.coin,p.inv.wood,p.hp,p.maxHp,document.querySelector('#bUse').innerText]});
      const buy=async()=>{const a=await purse();await page.tap('#bUse',{timeout:2500});await page.waitForTimeout(300);const b=await purse();console.log('used',a,b);return [a[0]-b[0],b[1]-a[1],b[3]-b[2]]};
      assert.deepEqual(await buy(),[6,0,0]);await at(11,2,'desk');await at(7,2,'landing');
      await walk('s',0);await shot('outdoor',1000);
      assert(await page.evaluate(()=>!__game.room.view()));
      await teleport(2,.95);await shot('shopout',1400);
      await walk('w',8.4);await shot('press',1300);
      if(process.argv.includes('--physical')){
        await at(7.63,2.72,'proof');
        const use=async key=>{
          await page.waitForFunction(key=>document.querySelector('#bUse').innerText.toLowerCase().includes(key),key,{timeout:3000});
          await page.tap('#bUse');
        };
        await use('ask');
        await page.waitForFunction(()=>__game.G3.touch?.taken,null,{timeout:8000});
        assert.equal(await page.evaluate(()=>__game.P.stats.rooms.proof),1);
        await page.waitForFunction(()=>!__game.G3.touch);
        await at(7,8,'done');await walk('s',0);await page.waitForTimeout(800);
        await teleport(4,1.1);await page.waitForTimeout(1050);
        await walk('w',9.6);await page.waitForTimeout(600);await walk('w',2.14);
        await at(7.2,1.34,'window');
        await use('sit');
        await page.waitForFunction(()=>__game.G3.touch?.weight===1);
        await use('read');
        await shot('reading',1200);
        const seated=await page.evaluate(()=>{
          const r=__r3,ch=r.chars.get(__game.P).ch;
          const hip=ch.bones['DEF-thighL'].getWorldPosition(new r.T.Vector3());
          const page=r.scene.getObjectByName('Printed proof');
          const pad=r.scene.getObjectByName('Seat cushion');
          const top=pad.localToWorld(new r.T.Vector3(0,.1,0));
          return [hip.y-top.y,page.visible&&page.position.y>hip.y];
        });
        assert(seated[0]>0&&seated[0]<.19&&seated[1],'reader and print above the upstairs cushion');
        await use('stand');await page.waitForFunction(()=>!__game.G3.touch);
        await at(7,2,'stand');await walk('s',0);await page.waitForTimeout(840);
        await teleport(2,.95);await page.waitForTimeout(1150);
        await walk('w',8.4);await at(7.84,2.67,'repeat');await use('open');
        await page.waitForFunction(()=>__game.G3.touch?.opened);
        assert.equal(await page.evaluate(()=>__game.G3.touch.give),false);
        await page.waitForFunction(()=>!__game.G3.touch);
      }
      await at(10,2.91,'counter');assert.deepEqual(await buy(),[9,3,0]);await at(9.45,4.96,'stamp');
      await at(7,8,'exit');await walk('s',0);await shot('return',880);
      await walk('w',8.3);
      assert(await page.evaluate(()=>__game.room.inside));
      await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
      await page.reload();
      await page.tap('#start.ready #tapGo');
      await page.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
      await shot('reloaded',1100);
      const state=await page.evaluate(()=>{const g=__game,p=g.P,d=g.world.sites[2].door;return [g.room.inside,p.inv.wood,p.inv.coin,Math.hypot(p.x-d.x,p.y-d.y),p.stats.lostForest.child.said.cricket]});
      if(process.argv.includes('--physical'))assert.equal(await page.evaluate(()=>__game.P.stats.rooms.proof),1);
      console.log('reloaded',state);
      assert.deepEqual(state.slice(0,3),[false,10,35]);assert(state[3]<16);assert.equal(state[4],'Pip');
      assert.deepEqual(errors,[]);await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
