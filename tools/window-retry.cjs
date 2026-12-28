// Disposable save at the cottage window practice. Held touches through the
// vault, a failed six-count and a reload. Run against a local build.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8175';
(async()=>{
  const {CHILD}=await import('../js/eclipse/childhood.js');
  const beat=CHILD.findIndex(b=>b.drill);
  const browser=process.env.CHROMIUM
    ?await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-angle=metal']})
    :await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const mode of process.argv.length>2?process.argv.slice(2):['stick','look','gentle']){
      const p=await browser.newPage({viewport:{width:435,height:640},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      p.setDefaultTimeout(45000);
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
      if(process.env.LOG)p.on('console',m=>console.log(m.type(),m.text().slice(0,300)));
      await p.route('https://**',r=>r.abort());
      await p.addInitScript(({beat,age,gentle})=>{
        const key='pocketrealms.save.v2';
        if(localStorage.getItem(key))return;
        if(gentle)localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
        const child={beat,v:6,intro:1,cut7:1,said:{cricket:'Pip'},practice:{beat,stage:'open'}};
        localStorage.setItem(key,JSON.stringify({v:3,wv:3,floor:1,x:440.5*16,y:202*16,name:'Aster',
          hp:100,maxHp:100,food:90,warm:100,inv:{},lvl:4,t:.31,day:1,
          stats:{lostForest:{campaign:true,edition:1,mode:'standard',step:0,age,child}}}));
      },{beat,age:CHILD[beat].age,gentle:mode==='gentle'});
      const boot=async()=>{
        await p.tap('#start.ready #tapGo');
        await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.__r3?.heroReady()&&!__game.paused);
        await p.evaluate(()=>{
          const fingers=new Map();
          const send=(type,id,x,y)=>{
            const target=fingers.get(id)?.target||document.elementFromPoint(x,y);
            const e=new Event('touch'+type,{bubbles:true,cancelable:true});
            const t={clientX:x,clientY:y,identifier:id,target};
            if(type==='end')fingers.delete(id);else fingers.set(id,t);
            Object.assign(e,{touches:[...fingers.values()],changedTouches:[t]});target.dispatchEvent(e);
          };
          const x=innerWidth*.24,y=innerHeight*.67,cx=innerWidth*.62,cy=innerHeight*.48;
          window.push=()=>{send('start',77,x,y);send('move',77,x,y-47)};
          window.lift=()=>send('end',77,x,y);
          window.look=(type,dx=0)=>send(type,78,cx+dx,cy);
        });
      };
      const read=()=>p.evaluate(()=>{
        const {P,G3}=__game,{camera,cam,T}=__r3,d=camera.getWorldDirection(new T.Vector3());
        return {x:P.x/16,y:P.y/16,input:Math.hypot(G3.input.x,G3.input.y),yaw:cam.yaw,drag:!!cam.drag,
          lamp:Math.cos(Math.atan2(d.z,d.x)-1.85),inside:__game.room.inside,landing:!!G3.windowLanding};
      });
      const outside=()=>p.waitForFunction(()=>!__game.room.inside&&!__game.G3.windowLanding);
      const walks=async label=>{
        const a=await read();
        await p.waitForFunction(a=>Math.hypot(__game.P.x/16-a.x,__game.P.y/16-a.y)>.3,a,{timeout:4000})
          .catch(()=>assert.fail(label));
        const b=await read();
        assert.ok(b.input>.5,label);
        return {a,b};
      };

      await p.goto(base+'/play.html');await boot();
      await p.locator('#bUse').filter({hasText:'Climb out'}).tap();
      if(mode==='stick'){
        await p.waitForTimeout(150);await p.evaluate(()=>push());
        assert.ok((await read()).inside,'thumb went down during the climb');
        await outside();await walks('thumb survives the vault and drop');
      }else if(mode==='look'){
        await p.waitForTimeout(150);await p.evaluate(()=>look('start'));
        const down=await read();assert.ok(down.inside&&down.drag,'look began during the climb '+JSON.stringify(down));
        await outside();
        const a=await read();assert.ok(a.drag,'look survives the vault and drop');
        await p.evaluate(()=>look('move',60));await p.waitForTimeout(300);
        assert.ok(Math.abs((await read()).yaw-a.yaw)>.2,'the same finger still turns the view');
        await p.evaluate(()=>look('end',60));
      }else{
        await outside();await p.evaluate(()=>push());await walks('gentle: thumb after the vault');
      }
      await p.evaluate(()=>{window.lift();window.look?.('end')});

      // Miss the count standing still. The retry starts again facing the lamp.
      await p.waitForFunction(()=>document.querySelector('#storyFade'),null,{timeout:20000});
      await p.waitForSelector('#storyFade',{state:'detached'});
      const retry=await read();
      assert.ok(retry.lamp>.9,'retry faces the lamp '+retry.lamp);
      await p.evaluate(()=>push());
      const run=await walks('a new press walks');
      assert.ok(run.b.y>run.a.y,'forward is toward the lamp');
      await p.evaluate(()=>lift());

      // Reopen mid-run: no view was stored, so the arrival bearing applies.
      await p.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
      const slot=await p.evaluate(()=>JSON.parse(localStorage.getItem('pocketrealms.save.v2')));
      assert.equal(slot.stats.lostForest.child.practice.stage,'run');
      assert.equal(slot.view,undefined,'practice never stores a view');
      await p.reload();await boot();await p.waitForTimeout(600);
      assert.ok((await read()).lamp>.9,'reload faces the lamp');
      assert.deepEqual(errors,[]);
      console.log(mode,'passed');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
