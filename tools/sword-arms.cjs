// Sword arms on the real rig at 30 and 60 fps, then three cuts by touch on an
// isolated save. Start tools/serve.py first. BASE and WEBKIT are optional.
const {webkit}=require('playwright'),assert=require('node:assert/strict');
const base=process.env.BASE||'http://127.0.0.1:8188';
const JOINTS=['upper_armL','forearmL','handL','upper_armR','forearmR','handR'];

// Contact frames of the original standing cuts: 60 Hz ticks to contact, then
// the hilt and the blade tip in the body's frame.
const CONTACT={'12:0':[7,-.04,1.123,.475,.282,1.271,1.084],'12:1':[7,-.193,1.156,.444,-.317,1.231,1.183],
  '12:2':[10,-.003,1.118,.472,.026,1.313,1.171],'18:0':[7,-.047,1.295,.541,.368,1.45,1.233],
  '18:1':[7,-.229,1.333,.513,-.373,1.397,1.362],'18:2':[10,.002,1.284,.547,.026,1.483,1.351]};

// Sampled a thousand times a second, a fast arm barely moves between samples.
// A flipped elbow or a swapped blend still jumps, however fine the sampling.
async function continuity(page){
  return page.evaluate(async JOINTS=>{
    const {makeCharacter,animate}=await import('/js/r3d/character.js');
    const {stroke,advanceStroke,registerContact}=await import('/js/eclipse/contact.js');
    const {RIGHT_POLE}=await import('/js/r3d/pose.js');
    const right=RIGHT_POLE.clone().normalize(),hz=960;
    const out={step:0,where:'',lean:0,leanAt:''};
    for(const age of [12,18])for(const speed of [0,4.5])
    for(const mode of ['hit','miss','block','parry','low','interrupt','twin','comet','flare','whirl','cross','rush']){
      const ch=makeCharacter({avatar:1,age,sword:true}),weapon=mode==='twin'?'twin':'blade';
      ch.setWep(weapon,3);
      for(let i=0;i<40;i++)animate(ch,1/60,{speed});
      let prev,label='';
      const read=cutting=>{
        const now=JOINTS.map(n=>ch.bones['DEF-'+n].quaternion.clone().normalize());
        if(prev)now.forEach((q,i)=>{
          const step=q.angleTo(prev[i])*180/Math.PI;
          if(step>out.step){out.step=step;out.where=label+' '+JOINTS[i]}
        });
        prev=now;
        // How close an authored hand comes to its elbow pole, where the elbow would flip.
        const at=ch.swingAt;
        if(cutting&&at)for(const [hand,pole] of [[at.p,right],...at.hasL?[[at.l,at.pole.clone().normalize()]]:[]]){
          const lean=Math.abs(hand.clone().normalize().dot(pole));
          if(lean>out.lean){out.lean=lean;out.leanAt=label}
        }
      };
      if(['comet','flare','whirl','cross','rush'].includes(mode)){
        const art={id:mode,ph:'pre',u:0,elapsed:0};
        for(const [ph,sec] of [['pre',1/6],['act',.4],['post',.23]])for(let i=0,n=Math.round(sec*hz);i<=n;i++){
          art.ph=ph;art.u=i/n;label=[age,speed,mode,ph,art.u.toFixed(2)].join(' ');
          animate(ch,1/hz,{speed,art,weapon});read(true);
        }
      }else{
        const p={angle:0,stats:{},moving:speed>0,stam:100};
        for(const cut of mode==='interrupt'?[0,1,2,0,0,2,2,1,0]:[0,1,2]){
          const s=stroke(p,weapon,'',cut);
          if(mode==='low')s.low=1;
          while(!s.done){
            if(advanceStroke(s,1/hz)&&mode!=='miss')registerContact(s,mode==='block'||(mode==='parry'&&cut===2)?'block':'hit');
            label=[age,speed,mode,cut,s.u.toFixed(2)].join(' ');
            animate(ch,1/hz,{speed,ring:s,weapon});read(true);
            if(mode==='interrupt'&&s.result&&s.age>s.contact)break;
            if(['hit','twin','low','parry'].includes(mode)&&cut<2&&s.age>s.contact+.08)break;
          }
        }
      }
      for(let i=0;i<hz/3;i++){animate(ch,1/hz,{speed});read(false)}
      ch.dispose();
    }
    return out;
  },JOINTS);
}

// Carry the blade through a full acceleration and deceleration. A wrist can
// flip at a single intermediate blend even when both end poses look fine.
async function stride(page){
  return page.evaluate(async()=>{
    const {makeCharacter,animate}=await import('/js/r3d/character.js');
    let peak=0;
    for(let avatar=1;avatar<=6;avatar++)for(const age of [7,12,18]){
      const ch=makeCharacter({avatar,age,sword:true});
      ch.setWep('blade',3);
      const joints=['DEF-upper_armR','DEF-forearmR','DEF-handR'].map(id=>ch.bones[id].quaternion);
      const old=joints.map(q=>q.clone());
      for(let i=0;i<=720;i++){
        animate(ch,1/120,{speed:3.3+3*Math.sin(i/720*Math.PI)});
        joints.forEach((q,j)=>{
          if(i)peak=Math.max(peak,old[j].angleTo(q.clone().normalize())*180/Math.PI);
          old[j].copy(q).normalize();
        });
      }
      ch.dispose();
    }
    return peak;
  });
}

async function contacts(page){
  return page.evaluate(async()=>{
    const {makeCharacter,animate}=await import('/js/r3d/character.js');
    const {stroke,advanceStroke,registerContact}=await import('/js/eclipse/contact.js');
    const T=await import('three'),out={};
    for(const age of [12,18])for(let cut=0;cut<3;cut++){
      const ch=makeCharacter({avatar:1,age,sword:true});ch.setWep('blade',3);
      for(let i=0;i<60;i++)animate(ch,1/60,{speed:0});
      const s=stroke({angle:0,stats:{},stam:100},'blade','',cut);
      let ticks=0,due=false;
      while(!due){
        due=advanceStroke(s,1/60);ticks++;
        if(due)registerContact(s,'hit');
        animate(ch,1/60,{speed:0,ring:s,weapon:'blade'});
      }
      ch.root.updateMatrixWorld(true);
      const m=ch.root.matrixWorld.clone().invert().multiply(ch.gear.sword.matrixWorld);
      out[age+':'+cut]=[ticks,...[0,1].flatMap(y=>new T.Vector3(0,y,0).applyMatrix4(m).toArray())];
    }
    return out;
  });
}

async function rig(page){
  await page.goto(base+'/tools/knight.html?capture');
  await page.waitForFunction(()=>window.knight);
  return page.evaluate(async JOINTS=>{
    const {makeCharacter,animate}=await import('/js/r3d/character.js');
    const {stroke,advanceStroke,registerContact,cutContact}=await import('/js/eclipse/contact.js');
    const T=await import('three');
    const runs=[];
    for(let avatar=1;avatar<=6;avatar++)for(const age of [12,18])for(const fps of [30,60])for(const speed of [0,4.5])for(const result of ['hit','miss','block']){
      const ch=makeCharacter({avatar,age,sword:true});ch.setWep('blade',3);
      for(let i=0;i<40;i++)animate(ch,1/60,{speed});
      const run={name:`hero ${avatar}, age ${age}, ${fps} fps, speed ${speed}, ${result}`,fps,step:[0,0,0,0,0,0],body:0,tip:0,grip:0,contact:[]};
      let prev;
      const read=()=>{
        ch.root.updateMatrixWorld(true);
        const into=ch.root.matrixWorld.clone().invert(),sword=ch.gear.sword;
        const now={q:JOINTS.map(n=>ch.bones['DEF-'+n].quaternion.clone().normalize()),
          // Body-relative bone directions, free of the facing and of scale shear.
          d:JOINTS.map(n=>new T.Vector3().setFromMatrixColumn(ch.bones['DEF-'+n].matrixWorld,1).transformDirection(into)),
          tip:new T.Vector3(0,1,0).applyMatrix4(sword.matrixWorld)};
        if(prev){
          now.q.forEach((q,i)=>run.step[i]=Math.max(run.step[i],q.angleTo(prev.q[i])*180/Math.PI));
          now.d.forEach((d,i)=>run.body=Math.max(run.body,d.angleTo(prev.d[i])*180/Math.PI));
          run.tip=Math.max(run.tip,now.tip.distanceTo(prev.tip));
        }
        prev=now;
      };
      read();
      const p={angle:0,stats:{},moving:speed>0,stam:100};
      for(let cut=0;cut<3;cut++){
        const s=stroke(p,'blade','',cut);
        let pending=0;
        while(!s.done){
          const due=advanceStroke(s,1/60);
          if(due&&result!=='miss')registerContact(s,result);
          pending+=1/60;
          if(due||pending>=1/fps-1e-6||s.done){
            animate(ch,pending,{speed,ring:s,weapon:'blade'});read();pending=0;
          }
          if(due){
            const line=new T.Vector3(0,1,0).transformDirection(ch.gear.sword.matrixWorld);
            run.contact.push({cut,u:+s.u.toFixed(3),want:cutContact[cut],forward:line.z,y:prev.tip.y});
          }
          if(cut===2&&s.u>=.5&&s.u<=.7){
            const grip=new T.Vector3(0,-.085,0).applyMatrix4(ch.gear.sword.matrixWorld);
            const palm=new T.Vector3(.026,.098,.004).applyMatrix4(ch.bones['DEF-handL'].matrixWorld);
            run.grip=Math.max(run.grip,palm.distanceTo(grip));
          }
          // A landed cut is answered at once, so the next one starts mid-arc.
          if(result==='hit'&&cut<2&&s.age>s.contact+.08)break;
        }
      }
      for(let i=0;i<20;i++){animate(ch,1/fps,{speed});read()}
      runs.push(run);ch.dispose();
    }
    return runs;
  },JOINTS);
}

async function touch(browser){
  const page=await browser.newPage({viewport:{width:640,height:435},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/frame failed|shader error/i.test(m.text()))errors.push(m.text())});
  await page.addInitScript(()=>{
    const lostForest={campaign:true,edition:1,mode:'standard',seen:{},dawn:{intro:1,road:1},age:12,step:5};
    localStorage.setItem('pocketrealms.save.v2',JSON.stringify({v:3,wv:3,name:'Aster',x:441.9*16,y:(206+15/16)*16+20,
      hp:100,maxHp:100,food:92,warm:100,inv:{},lvl:9,xp:26,blade:1,floor:1,t:.31,day:2,stats:{lostForest,wep:{cur:'blade',own:['blade']}}}));
  });
  await page.goto(base+'/play.html');
  await page.tap('#start.ready #tapGo');
  await page.waitForFunction(()=>window.__r3?.heroReady()&&document.querySelector('#boot.out'));
  await page.waitForSelector('#quest .gps b:has-text("Cut")');
  await page.evaluate(JOINTS=>{
    const {P,G3}=__game;let old;
    window.__step=0;window.__strokes=new Set();
    requestAnimationFrame(function watch(){
      requestAnimationFrame(watch);
      const ch=__r3.chars.get(P)?.ch;if(!ch)return;
      const now=JOINTS.map(n=>ch.bones['DEF-'+n].quaternion.clone().normalize());
      if(G3.stroke){
        __strokes.add(G3.stroke);
        if(old)now.forEach((q,i)=>__step=Math.max(__step,q.angleTo(old[i])*180/Math.PI));
      }
      old=now;
    });
  },JOINTS);
  for(let i=0;i<3;i++){await page.tap('#bAtk');await page.waitForTimeout(240)}
  await page.waitForTimeout(900);
  const result=await page.evaluate(()=>({step:__step,strokes:__strokes.size,cuts:__game.P.stats.lostForest.cuts}));
  assert.deepEqual(errors,[]);
  await page.close();
  return result;
}

(async()=>{
  const browser=await webkit.launch({executablePath:process.env.WEBKIT});
  try{
    const page=await browser.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    // The same stride phase and blink on every run.
    await page.addInitScript(()=>{let n=7;Math.random=()=>(n=n*16807%2147483647)/2147483647});
    const runs=await rig(page);
    assert.deepEqual(errors,[]);
    for(const fps of [30,60]){
      const at=runs.filter(r=>r.fps===fps);
      console.log(`${fps} fps worst per frame: local`,JOINTS.map((n,i)=>n+' '+Math.round(Math.max(...at.map(r=>r.step[i])))).join(', '),
        '| body',Math.round(Math.max(...at.map(r=>r.body))),'deg | tip',Math.round(Math.max(...at.map(r=>r.tip))*100),'cm | off palm',
        +(Math.max(...at.map(r=>r.grip))*100).toFixed(1),'cm');
    }
    for(const r of runs){
      // Bounds on speed per frame; continuity() below is what rules out flips.
      const slow=r.fps===30;
      assert.ok(Math.max(...r.step)<(slow?95:70),r.name+' joint step '+r.step.map(Math.round));
      assert.ok(r.body<(slow?140:95),r.name+' body-relative step '+r.body);
      assert.ok(r.tip<(slow?1.6:1.0),r.name+' blade tip step '+r.tip);
      // Running, the shoulder rolls forward to keep the off palm on the grip.
      assert.ok(r.grip<(r.name.includes('speed 0,')?.02:.05),r.name+' off palm left the grip: '+r.grip);
      assert.equal(r.contact.length,3,r.name);
      for(const c of r.contact)assert.ok(Math.abs(c.u-c.want)<.002&&c.forward>.5&&c.y>.3,r.name+' contact '+JSON.stringify(c));
    }
    const peak=await stride(page);
    assert.ok(peak<10,'blade carry wrist jump '+peak);
    console.log('Six heroes through running blend, max degrees',peak.toFixed(1));
    const smooth=await continuity(page);
    console.log('960 Hz',smooth);
    assert.ok(smooth.step<20,'arm jumps: '+smooth.step+' '+smooth.where);
    assert.ok(smooth.lean<.92,'hand too near its elbow pole: '+smooth.lean+' '+smooth.leanAt);
    let shift=0;
    for(const [key,got] of Object.entries(await contacts(page))){
      const want=CONTACT[key];
      assert.equal(got[0],want[0],key+' contact tick');
      // The wrist now reaches its authored mark and the hand's roll no longer
      // follows frame velocity, so the blade sits a little differently.
      for(const at of [1,4]){
        const moved=Math.hypot(...[0,1,2].map(k=>got[at+k]-want[at+k]));
        shift=Math.max(shift,moved);
        assert.ok(moved<.1,key+' contact blade moved: '+moved);
      }
    }
    console.log('contact: original ticks, blade within',+(shift*100).toFixed(1),'cm of the original');
    assert.deepEqual(errors,[]);
    const live=await touch(browser);
    console.log('touch',live);
    assert.deepEqual([live.strokes,live.cuts],[3,3]);
    assert.ok(live.step<100,'live joint step '+live.step);
    console.log('sword arms passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
