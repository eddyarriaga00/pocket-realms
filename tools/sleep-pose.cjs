// Run a whole night on the real rigs: contacts, bed bounds, framing and cleanup.
// node tools/sleep-pose.cjs http://127.0.0.1:48252   (SHOTS=dir for screenshots, BROWSER=chromium)
const pw=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await pw[process.env.BROWSER||'webkit'].launch({executablePath:process.env.EXE});
  try{
    const page=await browser.newPage({viewport:{width:435,height:640},hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto((process.argv[2]||'http://127.0.0.1:48252')+'/tools/anim-lab.html?cast=a1');
    await page.waitForFunction(()=>window.__ready);
    await page.evaluate(async()=>{
      const S=await import('/js/r3d/sleep.js');
      const {T,CH,sc,chars}=lab;
      sc.remove(chars[0].root);
      const bed={t:0,x:0,z:0,y:.34,length:2.3,width:1.15,side:1,inside:true};
      const mat=new T.Mesh(new T.BoxGeometry(bed.width,bed.y,bed.length),new T.MeshToonMaterial({color:'#e8e4f0'}));
      mat.position.y=bed.y/2;sc.add(mat);
      const pillow=new T.Mesh(new T.BoxGeometry(bed.width*.7,.07,.42),new T.MeshToonMaterial({color:'#ff9ab8'}));
      pillow.position.set(0,bed.y+.035,-bed.length/2+.3);sc.add(pillow);
      window.night=(look,side,from,size={},scale=.64)=>{
        for(const old of window.cast||[])sc.remove(old.root);
        const ch=CH.makeCharacter(look);sc.add(ch.root);window.cast=[ch];
        const actor={ch,yaw:.7,x:from.x,z:from.z};
        const P={x:from.x*16,y:from.z*16};
        Object.assign(bed,{y:.34,length:2.3,width:1.15},size);
        mat.scale.set(bed.width/1.15,bed.y/.34,bed.length/2.3);mat.position.y=bed.y/2;
        pillow.position.set(0,bed.y+.035,-bed.length/2+.3);
        const person=(e,l,x,y,yaw,dt,st)=>{
          const speed=st.still?0:Math.hypot(x/16-actor.x,y/16-actor.z)/Math.max(dt,.001);
          actor.x=x/16;actor.z=y/16;actor.yaw=yaw;
          ch.setWep?.(st.weapon,undefined,st.unarmedScene);ch.root.scale.setScalar(scale);ch.root.position.set(actor.x,0,actor.z);ch.root.rotation.set(0,yaw,0);
          CH.animate(ch,dt,{...st,speed});
          return actor;
        };
        person(P,look,P.x,P.y,.7,0,{still:true});
        const state=S.createSleep(),b={...bed,side};
        return {S,state,ch,actor,person,P,bed:b,run(to,dt=1/60){
          for(;b.t<to-1e-6;){b.t=Math.min(to,b.t+dt);S.performSleep(state,person,actor,P,look,b,dt,16,()=>0)}
        }};
      };
      window.skin=ch=>{
        ch.root.updateMatrixWorld(true);
        const mesh=ch.mesh,pos=mesh.geometry.attributes.position,v=new T.Vector3(),out=[];
        const used=new Set(mesh.geometry.index.array);
        mesh.skeleton.update();
        for(const i of used){v.fromBufferAttribute(pos,i);mesh.applyBoneTransform(i,v);v.applyMatrix4(mesh.matrixWorld);out.push([v.x,v.y,v.z])}
        return out;
      };
    });
    // Routes, headings and framing from starts all round each bed, including against the frame.
    const routes=await page.evaluate(async()=>{
      const S=await import('/js/r3d/sleep.js'),{T}=lab;
      const dims={hips:.55,torso:.5,thigh:.27,shin:.27,half:.05};
      const out={starts:0,crossed:[],turn:0,turnAt:'',unframed:[]};
      const beds=[[1.02,1.95],[1.15,2.3],[2.12,3.36]];
      for(const [width,length] of beds)for(const side of [1,-1]){
        const bed={x:0,z:0,y:.6,width,length,side};
        for(let x=-width/2-1.4;x<=width/2+1.41;x+=.19)for(let z=-length/2-1.2;z<=length/2+1.21;z+=.23){
          const inside=Math.abs(x)<width/2&&Math.abs(z)<length/2;
          if(inside)continue;
          const from={x,z},path=S.bedPath(bed,dims,from),yaws=[0,Math.PI/2,Math.PI,-Math.PI/2,2.9];
          const fromYaw=yaws[out.starts++%yaws.length],bedYaw=S.bedMarks(bed,dims).yaw;
          let prev=fromYaw;
          for(let t=0;t<=7.0001;t+=1/60){
            const q=S.sleepStep(t,path,bedYaw,fromYaw),d=Math.abs(Math.atan2(Math.sin(q.yaw-prev),Math.cos(q.yaw-prev)));
            prev=q.yaw;
            (out.by||={})[width]=Math.max(out.by[width]||0,Math.round(d*180/Math.PI));
            if(d>out.turn){out.turn=d;out.turnAt=JSON.stringify({width,side,x,z,t,fromYaw})}
            // A hand's breadth of tolerance inside the frame, for a start already touching it.
            if(Math.abs(q.x)<width/2-.02&&Math.abs(q.z)<length/2-.02&&out.crossed.length<5)out.crossed.push({width,side,x,z,t});
          }
        }
        for(const [aspect,fov] of [[382/580,60],[669/951,60],[951/669,48],[594/368,48]])
          for(const room of [null,{x0:-width/2-2.6,x1:width/2+2.6,z0:-length/2-.4,z1:length/2+5}]){
            const shot=S.bedShot(bed,0,dims,aspect,fov,room),cam=new T.PerspectiveCamera(shot.fov,aspect,.05,100);
            cam.position.copy(shot.pos);cam.lookAt(shot.look);cam.updateMatrixWorld();
            const worst=Math.max(...shot.points.map(p=>{const v=p.clone().project(cam);return Math.max(Math.abs(v.x),Math.abs(v.y))}));
            if(worst>.97)out.unframed.push({width,side,aspect:+aspect.toFixed(2),room:!!room,worst:+worst.toFixed(2),fov:+shot.fov.toFixed(1)});
          }
      }
      out.turn*=180/Math.PI;
      return out;
    });
    console.log('routes',routes.starts,'largest turn per frame',routes.turn.toFixed(1),'deg at',routes.turnAt,'by bed width',JSON.stringify(routes.by));
    assert.deepEqual(routes.crossed,[],'walked over the mattress');
    assert.ok(routes.turn<26,'heading snapped');
    assert.deepEqual(routes.unframed,[],'camera lost the bed');
    const looks={a1:{avatar:1,age:18,arms:true},a2:{avatar:2,age:12,arms:true},a3:{avatar:3,age:18,arms:true},plain:{style:'bob',coat:'#8a6a3a',arms:true}};
    // The third is the lab bed; the rest are the game's cot, camp bed and story-room bed.
    const beds={lab:[{},.64],cot:[{y:.235,length:1.95,width:1.02,inside:false},.64],built:[{y:.615,length:1.95,width:1.02,inside:false},.64],story:[{y:.73,length:3.36,width:2.12,inside:true},.89]};
    const results=[];
    for(const [kind,[size,scale]] of Object.entries(beds))for(const [name,look] of Object.entries(looks))for(const side of [1,-1]){
      results.push(await page.evaluate(([kind,name,look,side,size,scale])=>{
        let n=night(look,side,{x:side*1.5,z:.7},size,scale),B=n.ch.bones;
        const {T}=lab,p=new T.Vector3();
        const bone=k=>B['DEF-'+k].getWorldPosition(p).clone();
        let jump=0,prev,low=Infinity;
        for(let t=1/60;t<=7.0001;t+=1/60){
          n.run(t);
          const now=bone('hips');
          if(prev)jump=Math.max(jump,now.distanceTo(prev));
          prev=now;
        }
        const end={x:n.ch.root.position.x,z:n.ch.root.position.z,yaw:n.actor.yaw};
        n=night(look,side,{x:side*1.5,z:.7},size,scale);B=n.ch.bones;
        n.run(3.6);
        const points=skin(n.ch);
        const head=bone('head'),top=n.bed.y;
        const trunk=points.filter(v=>v[2]>head.z+.2&&v[2]<bone('hips').z+.15&&Math.abs(v[0])<.12);
        const skull=points.filter(v=>v[2]<head.z+.05);
        const heel=points.filter(v=>v[2]>bone('footL').z-.08);
        const lowest=a=>Math.min(...a.map(v=>v[1]))-top;
        const zs=points.map(v=>v[2]),xs=points.map(v=>v[0]);
        const lying={back:lowest(trunk),head:lowest(skull),heel:lowest(heel),headZ:head.z,footZ:bone('footL').z,
          minZ:Math.min(...zs),maxZ:Math.max(...zs),minX:Math.min(...xs),maxX:Math.max(...xs)};
        // Skip while lying: the next ordinary frame must be a clean stand.
        n.S.endSleep(n.state);
        n.person(n.P,look,n.P.x,n.P.y,.7,1/60,{still:true});
        const skipped={head:bone('head').y,lie:n.ch.sleepEyes,ready:n.actor.wasStill};
        return {kind,scale,name,side,jump,end,lying,skipped,bed:{length:n.bed.length,width:n.bed.width}};
      },[kind,name,look,side,size,scale]));
    }
    console.table(results.filter(r=>r.side===1).map(r=>({bed:r.kind,look:r.name,back:+r.lying.back.toFixed(3),head:+r.lying.head.toFixed(3),heel:+r.lying.heel.toFixed(3)})));
    for(const r of results){
      const id=r.kind+' '+r.name+' side '+r.side,l=r.lying;
      assert.ok(Math.hypot(r.end.x-r.side*1.5,r.end.z-.7)<.01,id+' did not return');
      assert.ok(Math.abs(Math.atan2(Math.sin(r.end.yaw-.7),Math.cos(r.end.yaw-.7)))<.02,id+' did not face the start heading');
      assert.ok(r.jump<.12,id+' hips jumped');
      assert.ok(Math.abs(l.back)<.07,id+' back '+l.back);
      assert.ok(l.head>-.04&&l.head<.14*r.scale/.64,id+' head '+l.head);
      assert.ok(l.heel>-.06&&l.heel<.1,id+' heel '+l.heel);
      assert.ok(l.minZ>-r.bed.length/2-.01&&l.maxZ<r.bed.length/2+.01,id+' past the bed ends');
      assert.ok(l.minX>-r.bed.width/2&&l.maxX<r.bed.width/2,id+' over the bed edge');
      assert.ok(r.skipped.head>.8&&!r.skipped.lie&&r.skipped.ready,id+' skip left the rig lying');
    }
    if(process.env.SHOTS){
      for(const [w,h,label] of [[435,640,'portrait'],[916,640,'landscape']]){
        await page.setViewportSize({width:w,height:h});
        for(const t of [.6,1.6,2.2,3.6,5.6]){
          await page.evaluate(async([w,h,t])=>{
            const {T,sc}=lab,S=await import('/js/r3d/sleep.js');
            const n=night({avatar:1,age:18,arms:true},1,{x:1.5,z:.7});n.run(t);
            const gl=window.shotRenderer||=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
            gl.setSize(w,h);document.body.replaceChildren(gl.domElement);
            const cam=new T.PerspectiveCamera(w<h?60:48,w/h,.05,100);
            const shot=S.bedShot(n.bed,0,n.state.dims,w/h,cam.fov,null);
            cam.position.copy(shot.pos);cam.lookAt(shot.look);sc.updateMatrixWorld(true);gl.render(sc,cam);
          },[w,h,t]);
          await page.screenshot({path:`${process.env.SHOTS}/${label}-${t}.png`});
        }
      }
    }
    assert.deepEqual(errors,[]);
    console.log('sleep pose: ok');
  }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exit(1)});
