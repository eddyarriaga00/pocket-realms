// Real touch actions on disposable, pre-deed v3 saves. Run with BASE and WEBKIT.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  const portrait={width:435,height:640},wide={width:640,height:435};
  try{
    for(const scenario of ['crossing','skip','scarf','stones','door','latch']){
      if(process.argv.length>2&&!process.argv.slice(2).includes(scenario))continue;
      const flip=scenario==='latch'&&process.env.FLIP;
      const p=await browser.newPage({viewport:flip||['crossing','stones'].includes(scenario)?portrait:wide,hasTouch:true,isMobile:true,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/frame failed|shader error|checkpoint failed/i.test(m.text()))errors.push(m.text())});
      await p.route('https://**',r=>r.abort());
      p.setDefaultTimeout(32000);
      await p.addInitScript(id=>{
        if(localStorage.getItem('pocketrealms.save.v2'))return;
        const beat=id==='latch'?15:id==='door'?25:['scarf','stones'].includes(id)?12:10;
        const child={beat,v:6,intro:1,cut7:1,i:id==='stones'?1:0,said:{cricket:'Pip'}};
        const lostForest={campaign:true,edition:1,mode:'standard',step:0,age:beat===25?11:7,child};
        localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:450.35*16,y:292.45*16,
          hp:100,maxHp:100,food:90,warm:100,inv:{wood:7},lvl:4,floor:1,t:.31,day:1,stats:{lostForest}}));
      },scenario);
      const load=async rotate=>{
        if(rotate){await p.setViewportSize(rotate);await p.reload()}
        else await p.goto(process.env.BASE+'/play.html');
        await p.tap('#start.ready #tapGo');await p.waitForSelector('#boot',{state:'hidden'});
        await p.waitForFunction(()=>window.__r3?.heroReady());
      };
      const tap=text=>p.locator('#forestScene[open] footer button',{hasText:text}).tap();
      const action=async(text,id)=>{
        await tap(text);
        await p.waitForFunction(key=>__game.G3.deed?.id===key&&__game.G3.deed.t>.98,id);
        if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+scenario+'-'+id+'.png'});
      };
      const face=()=>p.evaluate(()=>{
        const {P,questTarget}=__game,{T,camera}=__r3,d=camera.getWorldDirection(new T.Vector3()),q=questTarget();
        return Math.cos(Math.atan2(d.z,d.x)-Math.atan2(q.y-P.y,q.x-P.x));
      });
      try{
        await load();
        // Stage only the walk to the interaction radius. Use the live prompt from there.
        const pos=({latch:[441.17,207.44],scarf:[448.47,296.14],stones:[450.35,292.45],door:[440.07,204.14]})[scenario]||[447.47,292.94];
        await p.evaluate(([x,y])=>Object.assign(__game.P,{x:x*16,y:y*16}),pos);
        const verb=({latch:'Mend',scarf:'Look',stones:'Dig',door:'Hang the bell'})[scenario]||'Take him';
        await p.locator('#bUse',{hasText:verb}).tap();
        if(scenario==='latch'){
          const bindings=()=>p.evaluate(()=>['Post latch','Lamp hook'].map(name=>{
            const fitting=__r3.scene.getObjectByName(name);
            return fitting?.visible&&fitting.children[2].visible;
          }));
          const contact=async name=>{
            const view=await p.evaluate(name=>{
              const {T,scene,chars,camera}=__r3;
              const fitting=scene.getObjectByName(name==='hook'?'Lamp hook':'Post latch');
              const point=node=>node.getWorldPosition(new T.Vector3());
              const box=new T.Box3().setFromObject(fitting.children[1]);
              const bones=chars.get(__game.P).ch.bones;
              const gaps=['L','R'].map(side=>box.distanceToPoint(point(bones['DEF-f_index02'+side])));
              return [fitting.parent.visible,...point(fitting).project(camera).toArray(),...gaps];
            },name);
            const [visible,x,y,z,left,right]=view;
            assert(visible&&Math.max(Math.abs(x),Math.abs(y))<.6&&Math.abs(z)<1,'lost '+name+' '+view);
            assert(Math.max(left,right)<.105,'lost hand contact '+name+' '+view);
            if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'});
          };
          const checkExit=async name=>{
            await p.waitForTimeout(1800);
            const pitch=await p.evaluate(()=>__r3.camera.getWorldDirection(new __r3.T.Vector3()).y);
            assert(pitch>-.75,name+' camera left overhead '+pitch);
            assert(await face()>.9,'face the next repair after '+name);
            if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'-trail.png'});
          };
          await p.waitForFunction(()=>__game.G3.deed?.id==='latch'&&__game.G3.deed.t>1.05);
          assert.deepEqual(await bindings(),[true,false]);
          assert.equal(await p.locator('#quest .gps').count(),0);
          await p.keyboard.down('ArrowDown');
          await p.waitForFunction(()=>!__game.G3.deed);
          await p.keyboard.up('ArrowDown');
          await p.waitForSelector('#quest .gps');
          assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.child.i),0);
          assert.deepEqual(await bindings(),[false,false],'cancelled wrap remained');
          await p.locator('#bUse',{hasText:verb}).tap();
          await p.waitForFunction(()=>__game.G3.deed?.id==='latch'&&__game.G3.deed.t>.96);
          await contact('latch');
          await p.waitForFunction(()=>__game.P.stats.lostForest.child.i===1);
          await checkExit('latch');
          await load(flip?wide:portrait);
          await p.waitForSelector('#quest .gps');
          assert.equal(await p.evaluate(()=>__game.P.stats.lostForest.child.i),1);
          assert.match(await p.locator('#quest').innerText(),/secure the hook/i);
          assert.deepEqual(await bindings(),[true,false],'completed latch lost on reload');
          await p.evaluate(()=>Object.assign(__game.P,{x:440.75*16,y:210.92*16}));
          await p.locator('#bUse',{hasText:verb}).tap();
          await p.waitForFunction(()=>__game.G3.deed?.id==='hook'&&__game.G3.deed.t>.85);
          await contact('hook');
          await p.waitForFunction(()=>__game.P.stats.lostForest.child.i===2);
          await checkExit('hook');
          await load(wide);
          await p.waitForSelector('#quest .gps');
          assert.deepEqual(await bindings(),[true,true],'hook or latch lost on reload');
        }else if(scenario==='scarf'){
          await tap('Continue');await p.waitForTimeout(1900);
          assert.ok(await face()>.9,'face the next stop after the scarf');
        }else if(scenario==='stones'){
          await action('Dig','dig');await load(wide);
          await tap('Skip');await p.locator('#bUse',{hasText:'Set stones'}).tap();
          await action('Set the stones','stones');await tap('Continue');await tap('Continue');
          await p.waitForFunction(()=>__game.P.stats.lostForest.child.beat===13);
        }else if(scenario==='door'){
          await action('Hold up','hang');await tap('Continue');
          await load(portrait);await tap('Continue');
          await p.waitForFunction(()=>__game.P.stats.lostForest.child.beat===26);
        }else{
          await tap('Continue');
          if(scenario==='crossing'){
            await action('Take the bell','bell');await tap('Continue');
            await action('Open your coat','child');await load(wide);
            await action('Open your coat','child');await tap('Continue');
          }else{await tap('Skip');await tap('Skip')}
          await p.waitForFunction(()=>__r3.chars.get(__game.P).ch.gear.baby?.visible);
          await tap('Continue');
          await tap('Continue'); // mother's reply after Elias asks when they'll meet again
          await p.waitForFunction(()=>__game.P.stats.lostForest.child.beat===11&&!__game.paused);
          await p.waitForTimeout(1300);assert.ok(await face()>.9,'face the escape');
        }
        assert.deepEqual(await p.evaluate(()=>[__game.P.inv.wood,__game.P.stats.lostForest.child.said.cricket]),[7,'Pip']);
        assert.deepEqual(errors,[]);console.log(scenario,'passed');
      }catch(e){
        console.error(scenario,e.message,errors,await p.locator('body').innerText().then(s=>s.slice(-300)));
        process.exitCode=1;
      }finally{await p.close()}
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
