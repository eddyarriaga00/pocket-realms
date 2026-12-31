// Run with the same isolated Playwright setup as ward-delivery.cjs.
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8203';
const portrait={width:435,height:640},landscape={width:640,height:435};
async function test(browser,route){
  const [stage,mode]=route.split('-'),focus=mode==='focus',calm=mode==='calm';
  const page=await browser.newPage({viewport:portrait,isMobile:true,hasTouch:true,serviceWorkers:'block'});
  try{
    // Seek only this page. A real page turn restores the ordinary clock.
    await page.addInitScript(()=>{
      window.sampleWardTime=(d,read)=>{
        const start=d.pageStart;
        Object.defineProperty(d,'visibleTime',{
          configurable:true,get:read,set(value){
            if(d.pageStart!==start)Object.defineProperty(this,'visibleTime',{configurable:true,writable:true,value});
          }
        });
      };
    });
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
    await page.route('https://**',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
    await page.addInitScript(({stage,focus,calm})=>{
      const key='pocketrealms.save.v2';
      if(localStorage.getItem(key))return;
      if(focus)localStorage.setItem('pocketrealms.focusHud','1');
      if(calm)localStorage.setItem('pocketrealms.settings',JSON.stringify({reduceMotion:true}));
      const road=stage==='road',place=stage==='place';
      const seen={railHome:true,rest:'shoulder',safeRoad:true,boundary:'promise',shelter:'drip',linen:'trade'};
      if(!road)Object.assign(seen,{cuffs:'blue',handle:'pair',shadowMark:'leo'});
      if(!road&&!place)seen.place=true;
      const lostForest={campaign:true,edition:1,age:road?12:15,mode:'standard',dawn:{intro:1,road:1,trust:{}},
        step:road||place?13:14,line:road?1:0,keepsake:'thread',awakened:true,defeated:true,seen,
        ...(place&&{interlude:true,dialogueStop:'place'})};
      const [x,y]=road?[418.5,202.5]:place?[416.6,199.7]:[414.5,196.5];
      localStorage.setItem(key,JSON.stringify({v:3,wv:3,name:'Aster',x:x*16,y:y*16,hp:100,maxHp:100,
        food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
    },{stage,focus,calm});
    async function start(){
      await page.tap('#start.ready #tapGo',{timeout:120000});
      await page.waitForSelector('#forestScene[open] p');
      await page.waitForFunction(()=>window.__r3?.camera);
    }
    const next=async(i=0)=>{
      await page.locator('#forestScene footer button').nth(i).tap();
      // Hero answers play over the previous shot before the signature.
      await page.waitForFunction(()=>!document.querySelector('#forestScene')?.answering);
    };
    async function rotate(){
      await page.setViewportSize(landscape);
      await page.waitForFunction(()=>Math.abs(__r3.camera.aspect-innerWidth/innerHeight)<.025);
    }
    const shot=id=>process.env.SHOTS&&page.screenshot({path:process.env.SHOTS+'/'+route+'-'+id+'.jpg',quality:92});
    const move=(x,z)=>page.evaluate(([x,z])=>Object.assign(__game.P,{x:x*16,y:z*16}),[x,z]);
    const story=()=>page.evaluate(()=>__game.P.stats.lostForest);
    // A good contact at the end can still hide a wrist flip on the way in.
    async function motion(){
      const peak=await page.evaluate(async()=>{
        const d=document.querySelector('#forestScene'),last=new Map();
        let t=0,peak=0;
        window.sampleWardTime(d,()=>t/1000);
        for(let i=0;i<90;i++){
          t=i*20;
          await new Promise(requestAnimationFrame);
          for(const {ch} of __r3.chars.values()){
            if(!ch.root.visible)continue;
            for(const side of ['L','R'])for(const part of ['upper_arm','forearm','hand']){
              const b=ch.bones['DEF-'+part+side],q=b.quaternion;
              if(last.has(b))peak=Math.max(peak,last.get(b).angleTo(q));
              last.set(b,q.clone().normalize());
            }
          }
        }
        return peak*180/Math.PI;
      });
      assert.ok(peak<16,route+' arm snapped by '+peak+' degrees');
    }
    async function check(id,name,seconds){
      const result=await page.evaluate(async({id,seconds})=>{
        const d=document.querySelector('#forestScene');
        window.sampleWardTime(d,()=>seconds);
        // The cast walks and sits on render ticks, even with the cue frozen.
        // Allow a direct resume to cover the full approach before checking contact.
        const end=performance.now()+((id==='ask'||id==='time'||id==='elias'||id==='accept')?1900:1050);
        do{await new Promise(requestAnimationFrame)}while(performance.now()<end);
        const {scene,chars,camera}=__r3,p=__game.P,rigs={};
        for(const [actor,{ch}] of chars)if(ch.root.visible)rigs[actor===p?'hero':actor.name]=ch;
        const point=(x,y,z)=>camera.position.clone().set(x,y,z);
        const palm=(a,s)=>rigs[a].bones['DEF-hand'+s].localToWorld(point(0,.09,.02));
        const obj=n=>scene.getObjectByName(n),gaps=[];
        const match=(a,s,n,x,y,z)=>gaps.push(palm(a,s).distanceTo(obj(n).localToWorld(point(x,y,z))));
        if(!obj('The Arlen table')?.visible)throw Error('Lost family shot');
        if(id==='fit'||id==='seam'){
          match('hero','R','Let-out stitches',.056,-.009,0);
          if(id==='fit')match('Elena','L','Let-out stitches',.019,.02,.026);
          if(id==='seam'&&!rigs.Lily)throw Error('No Lily');
        }
        if(id==='squeeze')gaps.push(Math.abs(.032-palm('hero','R').distanceTo(palm('Elena','L'))));
        if(id==='ask'||id==='sign'||id==='accept'||id==='time'||id==='elias'||id==='call'){
          if(!rigs.Daniel||!rigs.Elena||!obj('Washhouse supper')?.visible)throw Error('Lost supper cast');
          if(id==='ask')gaps.push(palm('Elena','L').distanceTo(obj('Blue quill').position));
          if(id==='sign')gaps.push(palm('Daniel','R').distanceTo(obj('Blue quill').position));
          if(id==='time'){
            if(obj('Signed line')?.visible||!obj('Register cover')?.visible)throw Error('Signed after asking for time');
            match('Daniel','L','Sixth bowl',.076,.038,0);
          }
          if(id==='accept'){
            // Each thumb, not the centre of the palm, leaves the mark.
            for(const [who,side,x,z] of [['hero','R',-.093,.047],['Daniel','L',.04,.057]]){
              const thumb=rigs[who].bones['DEF-thumb03'+side].getWorldPosition(point(0,0,0));
              gaps.push(thumb.distanceTo(obj('Foster register').localToWorld(point(x,.011,z))));
            }
          }
          if(id==='elias')match('Daniel','L','Let-out stitches',0,.026,0);
        }
        const caption=d.querySelector('p'),speaker=d.querySelector('h2');
        const box=caption.getBoundingClientRect(),label=speaker.getBoundingClientRect();
        const footer=d.querySelector('footer').getBoundingClientRect();
        if(!caption.innerText.trim()||!box.height||!label.height||label.top<0||label.bottom>box.top+1||
          box.bottom>footer.top+1||box.left<0||box.right>innerWidth+1||footer.bottom>innerHeight+1||
          getComputedStyle(caption).visibility==='hidden')throw Error('Caption clipping on '+id);
        return {name:speaker.innerText.toLowerCase(),gaps,top:box.top/innerHeight};
      },{id,seconds});
      await shot(id+(await page.viewportSize()).width);
      assert.equal(result.name,name.toLowerCase());
      assert.ok(result.top<.36,route+' '+id+' '+result.top);
      assert.ok(result.gaps.every(x=>x<.03),route+' '+id+' '+result.gaps);
    }
    await page.goto(base+'/play.html');await start();
    if(stage==='road'||stage==='place'){
      if(stage==='place'){
        await motion();await check('seam','Lily',2.25);await next();
        await check('offer','Elena',2);await next();
        await check('squeeze','Elena',1.85);
        await rotate();await check('squeeze','Elena',3.6);
      }
      await next();
      await move(416.42,stage==='place'?198.39:200.55);
      await page.waitForSelector('#subs .homeCall.in',{timeout:9000});
      const pos=()=>page.evaluate(()=>[...__r3.chars].find(([a])=>a.name==='Elena')[1].ch.root.position.toArray());
      const a=await pos();await page.waitForTimeout(430);const b=await pos();
      assert.ok(b[2]<a[2]&&b[2]>195.9);
      await shot('lane');
      // Catch competing greetings as Elena slows down and turns to wait.
      const spin=await page.evaluate(async()=>{
        const c=[...__r3.chars].find(([a])=>a.name==='Elena')[1];
        let peak=0,last=c.yaw;
        for(let i=0;i<55;i++){
          await new Promise(requestAnimationFrame);
          const delta=c.yaw-last;
          peak=Math.max(peak,Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta))));
          last=c.yaw;
        }
        return peak;
      });
      assert.ok(spin<=.211,route+' turn jumped '+spin+' radians');
      await move(414.5,196.5);
      await page.tap(':is(#bUse,#useMore button):has-text("'+(stage==='road'?'Fit':'Talk')+'")');
      if(stage==='road'){
        await motion();await check('fit','Elena',1.6);await next();await check('seam','Lily',2.1);
        await rotate();await check('seam','Lily',3.7);
        await page.evaluate(()=>{
          const trail=window.fittingPath=[];
          const sample=()=>{
            const r=__r3.chars.get(__game.P)?.ch.root;
            if(r?.visible)trail.push([r.position.x,r.position.z]);
            if(!trail.done)requestAnimationFrame(sample);
          };
          sample();
        });
        await next(1);
        await page.waitForTimeout(1900);
        const path=await page.evaluate(()=>{
          const trail=window.fittingPath;trail.done=true;
          const [x,z]=trail.at(-1);
          return {end:Math.hypot(x-__game.P.x/16,z-__game.P.y/16),
            jump:Math.max(...trail.slice(1).map(([u,v],i)=>Math.hypot(u-trail[i][0],v-trail[i][1])))};
        });
        assert.ok(path.jump<.2&&path.end<.02,'leaving the fitting '+JSON.stringify(path));
        assert.equal((await story()).seen.cuffs,'blue');
        assert.equal((await story()).age,13);
      }else assert.equal((await story()).step,14);
    }else{
      if(mode!=='skip'&&!calm)await check('ask','Elena',1.45);
      await next(['accept','time','elias'].indexOf(stage));
      if(stage==='accept'&&!calm&&mode!=='skip'){await motion();await check('sign','Daniel',1.58);}
      if(mode!=='skip'){
        await check(stage,stage==='time'?'Elena':'Daniel',stage==='elias'?1.55:3.7);
        await page.reload();await start();
        assert.equal((await story()).family,stage);
        await rotate();
        await check(stage,stage==='time'?'Elena':'Daniel',stage==='elias'?1.55:3.7);
      }
      await next();
      if(mode!=='skip')await check('call','Daniel',2.7);
      await next();
      const f=await story();
      assert.deepEqual([f.family,f.step,f.age,f.seasons,f.seen.cuffs],[stage,14,15,true,'blue']);
    }
    assert.deepEqual(await page.evaluate(()=>[__game.P.inv.wood,JSON.parse(render_game_to_text()).failures]),[7,0]);
    assert.deepEqual(errors,[]);
    console.log(route,'passed');
  }finally{await page.close()}
}
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    for(const r of process.argv.length>2?process.argv.slice(2):['road-focus','place','accept-focus','time','elias-focus','accept-skip','time-calm'])await test(browser,r);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
