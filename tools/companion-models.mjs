// Companion sculpts: seven meshes, a mobile budget, true scale and grounded paws.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
const vendor=new URL('../js/vendor/',import.meta.url);
registerHooks({resolve(spec,context,next){
  if(spec==='three')return {url:new URL('three.module.min.js',vendor).href,shortCircuit:true};
  return next(spec,context);
}});
const T=await import('three');
const {companionModel}=await import('../js/r3d/companions.js');
const v=new T.Vector3();
function measure(rig){
  rig.root.updateMatrixWorld(true);
  const box=new T.Box3(),meshes=[];
  let triangles=0;const lows=[];
  rig.root.traverse(mesh=>{
    if(!mesh.isMesh)return;
    meshes.push(mesh);
    const g=mesh.geometry,p=g.attributes.position;
    triangles+=g.index.count/3;
    assert.ok([...g.index.array].every(i=>i<p.count));
    let low=Infinity;
    for(let i=0;i<p.count;i++){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      assert.ok(Number.isFinite(v.x+v.y+v.z+g.attributes.color.getX(i)+g.attributes.normal.getX(i)));
      box.expandByPoint(v);low=Math.min(low,v.y);
    }
    lows.push(low);
  });
  return {box,meshes,triangles,soles:lows.slice(-4)}; // Legs mount after the spine.
}
const pose=(rig,state)=>{for(let i=0;i<200;i++)rig.tick({...state},1/30,0,0);return measure(rig)};

// Height, half width and length of the standing sculpt before the upgrade.
const scale={hound:[1.19,.253,1.907],cat:[1.27,.202,1.509],shiba:[1.313,.224,1.49]};
for(const [kind,[height,width,length]] of Object.entries(scale)){
  const rig=companionModel(kind,'#97623b','#dfc69e');
  const stand=pose(rig,{});
  assert.equal(stand.meshes.length,7,'body, head, tail and four legs');
  assert.equal(rig.mats.length,1);
  assert.ok(stand.triangles<9000,kind+' '+stand.triangles);
  const size=stand.box.getSize(v);
  assert.ok(Math.abs(stand.box.max.y-height)<.03,kind+' height '+stand.box.max.y);
  assert.ok(size.x/2<width+.01,kind+' width '+size.x/2);
  assert.ok(Math.abs(size.z-length)<.04,kind+' length '+size.z);
  assert.ok(stand.soles.every(y=>Math.abs(y)<.006),kind+' paws '+stand.soles);
  assert.ok(pose(rig,{sit:1}).soles.every(y=>Math.abs(y)<.012),kind+' seated paws');

  const asleep=pose(rig,{sleep:1});
  assert.ok(asleep.box.min.y>-.045,kind+' sinks asleep');
  const [body,head]=asleep.meshes;
  assert.ok(body.morphTargetInfluences[0]>.99&&head.morphTargetInfluences[0]>.99);
  // Blinking moves the eyes only.
  const open=head.geometry.attributes.position,shut=head.geometry.morphAttributes.position[0];
  let moved=0;
  for(let i=0;i<open.count;i++)if(Math.abs(open.getY(i)-shut.getY(i))+Math.abs(open.getZ(i)-shut.getZ(i))>1e-6)moved++;
  assert.ok(moved>0&&moved<open.count*.2,kind+' blink '+moved+'/'+open.count);
  const eyes=new Set();
  for(let i=0;i<open.count;i++){
    const at=[open.getX(i),open.getY(i),open.getZ(i)];
    if(at.every((n,axis)=>Math.abs(n-shut.array[i*3+axis])<1e-6))continue;
    assert.ok(Math.abs(at[0])>.02&&Math.abs(at[0])<.14&&at[1]>-.04&&at[1]<.08&&at[2]>.1,kind+' blink moved '+at);
    eyes.add(Math.sign(at[0]));
  }
  assert.equal(eyes.size,2,kind+' both eyes');

  // Recoloured pets keep their morphs and share geometry with their coat mates.
  rig.tint('#53dccf');
  assert.ok(head.geometry.morphAttributes.position&&body.geometry.morphAttributes.position);
  const twin=companionModel(kind,'#53dccf','#dfc69e');
  assert.equal(measure(twin).meshes[1].geometry,head.geometry);
  console.log(kind,stand.triangles,'triangles: scale, paws, sleep, blink and tint passed');
}

// Trunk cross sections of the earlier sculpt: low, high and half width.
const trunk={hound:[[.388,.832,.208],[.345,.875,.222]],cat:[[.351,.698,.162],[.318,.731,.173]]};
for(const [kind,stations] of Object.entries(trunk)){
  const p=companionModel(kind,'#97623b','#dfc69e').root.children[0].children[0].geometry.attributes.position;
  [-.34,.18].forEach((z,n)=>{
    let low=9,high=-9,half=0;
    for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i)-z)<.012&&p.getY(i)<.95){
      low=Math.min(low,p.getY(i));high=Math.max(high,p.getY(i));half=Math.max(half,p.getX(i));
    }
    [low,high,half].forEach((got,k)=>assert.ok(Math.abs(got-stations[n][k])<.004,kind+' trunk '+z+' '+[low,high,half]));
  });
}

const finite=(rig,label)=>{
  rig.root.updateMatrixWorld(true);
  rig.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite),label));
};
for(const kind of ['hound','cat','shiba']){
  const rig=companionModel(kind,'#97623b','#dfc69e');
  for(let f=0;f<120;f++){
    rig.tick({},1/30,f/30,2);
    const {soles}=measure(rig);
    assert.ok(soles.every(y=>y>-.056&&y<.09),kind+' walking paws '+soles);
  }
  // Fall asleep and wake again without jumps in either morph.
  pose(rig,{});
  const [body,head,tail,left,right]=measure(rig).meshes;
  let blinked=false;
  for(let f=0;f<330;f++){
    rig.tick({},1/60,f/60,0);
    if(head.morphTargetInfluences[0]>.99)blinked=true;
    assert.equal(body.morphTargetInfluences[0],0);
  }
  assert.ok(blinked&&head.morphTargetInfluences[0]<.01,kind+' idle blink');
  let last=0;
  for(const sleep of [1,0])for(let f=0;f<90;f++){
    rig.tick({sleep},1/30,f/30,0);
    const now=body.morphTargetInfluences[0];
    assert.ok(head.morphTargetInfluences[0]>=now);
    assert.ok([tail,left,right].every(m=>m.morphTargetInfluences[0]===now));
    assert.ok(now>=0&&now<=1&&Math.abs(now-last)<.13&&(sleep?now>=last:now<=last),kind+' sleep step');
    last=now;
    const settling=measure(rig);
    assert.ok(settling.soles.every(y=>Math.abs(y)<.006),kind+' settling paws '+settling.soles);
    assert.ok(settling.box.min.y>-.025,kind+' sinks while settling '+settling.box.min.y);
  }
  assert.ok(last<.001);
  // Uphill on the raised cottage path, then back indoors on a flat rug.
  const rise=(x,z)=>.017+.21*z+.03*x;
  for(const yaw of [0,Math.PI,Math.PI/2]){
    for(let i=0;i<20;i++)rig.plant(rise,0,0,rise(0,0),yaw,.45,1/30);
    const {soles}=measure(rig);
    rig.root.children.slice(1).forEach((leg,i)=>{
      const x=leg.position.x*.45,z=(leg.position.z+.04)*.45;
      const surface=rise(x*Math.cos(yaw)+z*Math.sin(yaw),z*Math.cos(yaw)-x*Math.sin(yaw));
      assert.ok(Math.abs(rise(0,0)+soles[i]*.45-surface)<.006,kind+' trail paw '+i);
    });
  }
  rig.plant(null);
  assert.ok(measure(rig).soles.every(y=>Math.abs(y)<.006),kind+' indoor reset');
  // Every Care response, standing and seated.
  for(const sit of [0,1]){
    pose(rig,{sit});
    for(const reaction of ['feed','find','pet','brush','trick'])for(let response=2.4;response>0;response-=.1){
      rig.tick({sit,reaction,response,nuzzle:reaction==='pet'},1/30,response,0);
      finite(rig,kind+' '+reaction);
      const {soles}=measure(rig);
      // A trick lifts the first front paw; the other three stay planted.
      assert.ok(soles.slice(reaction==='trick'?1:0).every(y=>Math.abs(y)<.02),kind+' '+reaction+' '+sit+' '+soles);
    }
  }
}

// Resting habits only when asked for, gone again as soon as the pet is busy.
for(const kind of ['hound','cat']){
  const rig=companionModel(kind,'#97623b','#dfc69e'),level=companionModel(kind,'#97623b','#dfc69e');
  const [body,head]=measure(rig).meshes,still=level.root.children[0].children[1];
  let nose=0,up=0,shut=0,ear=0,before=0;
  for(let f=0;f<720;f++){
    rig.tick({},1/60,f/60,0,{calm:true});level.tick({},1/60,f/60,0);
    const tip=head.rotation.x-still.rotation.x;
    assert.ok(Math.abs(tip-before)<.06,kind+' resting pop');before=tip;
    nose=Math.max(nose,tip);up=Math.min(up,tip);
    if(f>150&&f<240)shut=Math.max(shut,head.morphTargetInfluences[0]);
    if(kind==='cat')ear=Math.max(ear,head.morphTargetInfluences[1]);
    if(f%20===0)assert.ok(measure(rig).soles.every(y=>Math.abs(y)<.006),kind+' resting paws');
  }
  if(kind==='cat')assert.ok(shut>.8&&ear>.6&&nose<.01,'slow blink and ear '+[shut,ear,nose]);
  else assert.ok(nose>.5&&up<-.2&&body.morphTargetInfluences[0]<.01,'sniff and scent '+[nose,up]);
  for(const busy of [[{},2],[{sleep:1},0],[{response:1,reaction:'pet'},0]]){
    for(let f=0;f<180;f++)rig.tick({},1/60,f/60,0,{calm:true});
    for(let f=0;f<120;f++){rig.tick({...busy[0]},1/60,f/60,busy[1],{calm:true});level.tick({...busy[0]},1/60,f/60,busy[1])}
    assert.ok(Math.abs(head.position.y-level.root.children[0].children[1].position.y)<.002,kind+' habit ends');
    if(kind==='cat')assert.ok(head.morphTargetInfluences[1]<.001);
  }
}

// Interrupt each habit at its peak; it must be gone within a quarter second.
for(const [kind,name,when] of [['hound','sniff',3.3],['hound','scent',8.4],['cat','blink',3.1],['cat','twitch',6.2]]){
  for(const [state,speed] of [[{},2],[{sleep:1},0],[{response:2.4,reaction:'pet'},0],[{nuzzle:true},0]]){
    const rig=companionModel(kind,'#97623b','#dfc69e'),level=companionModel(kind,'#97623b','#dfc69e');
    const a=rig.root.children[0].children[1],b=level.root.children[0].children[1];
    const gap=()=>Math.max(Math.abs(a.rotation.x-b.rotation.x),Math.abs(a.rotation.y-b.rotation.y),
      Math.abs(a.position.y-b.position.y),...a.morphTargetInfluences.map((v,i)=>Math.abs(v-b.morphTargetInfluences[i])));
    let f=0;
    for(;f<when*60;f++){rig.tick({},1/60,f/60,0,{calm:true});level.tick({},1/60,f/60,0)}
    assert.ok(gap()>.2,kind+' '+name+' at peak '+gap());
    for(let i=0;i<15;i++,f++){rig.tick({...state},1/60,f/60,speed,{calm:true});level.tick({...state},1/60,f/60,speed)}
    assert.ok(gap()<.03,kind+' '+name+' lingers '+gap()+' '+JSON.stringify(state));
  }
}

// Every coat the game asks for, and recolouring one animal leaves its twin alone.
const source=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const lists=source('../js/fauna.js').match(/const DOG = (\[\[.*?\]\]), CAT = (\[\[.*?\]\]);/);
assert.ok(lists,'fauna palettes');
const [dogs,cats]=[lists[1],lists[2]].map(list=>JSON.parse(list.replaceAll("'",'"')));
const coats=[...dogs.map(c=>['shiba',...c]),['shiba','#bd733f','#ead7b7'],['hound','#97623b','#dfc69e'],
  ...cats.map(c=>['cat',...c]),['cat','#57504b','#aa9a82','#99935d'],['cat','#54505a','#c9bdae','#b7b761']];
for(const coat of coats){
  const a=companionModel(...coat),b=companionModel(...coat);
  const before=measure(b),shared=before.meshes.map(m=>m.geometry);
  const paint=shared.map(g=>g.attributes.color.array.slice());
  assert.notEqual(a.mats[0],b.mats[0]);
  a.tint('#ff44aa');
  const tinted=measure(a).meshes;
  measure(b).meshes.forEach((m,i)=>{
    assert.equal(m.geometry,shared[i]);
    assert.deepEqual(m.geometry.attributes.color.array,paint[i]);
    assert.notEqual(tinted[i].geometry,shared[i]);
  });
  a.tint();
  assert.ok(measure(a).meshes.every((m,i)=>m.geometry===shared[i]),coat+' restore');
}
console.log('Trunk shape, walking, sleep, Care poses and',coats.length,'game coats passed');

// Watch the full quiet loop, including interrupted poses. The neck reaches
// the water without the pet disappearing into the path or floating above it.
for(const kind of ['cat','hound','shiba']){
  const make=()=>companionModel(kind,'#97623b','#dfc69e');
  const pet=make(),dry=make();
  let muzzle=Infinity,reach=0,scratch=0,play=0;
  for(let i=1;i<=32*30;i++){
    pet.tick({},1/30,i/30,0,{calm:true,water:true});
    dry.tick({},1/30,i/30,0,{calm:true});
    if(i%5)continue;
    pet.root.updateMatrixWorld(true);
    const [spine,front,other,hind]=pet.root.children;
    const head=spine.children[1];
    const low=new T.Box3().setFromObject(head,true).min.y;
    assert.ok(low>-.048,kind+' muzzle under path at '+i+': '+low);
    if(i<145)muzzle=Math.min(muzzle,low);
    if(i===90)assert.ok(new T.Box3().setFromObject(dry.root.children[0].children[1],true).min.y>low+.15);
    if(i>365&&i<480)reach=Math.max(reach,-front.rotation.x);
    if(i>540&&i<660)scratch=Math.max(scratch,-hind.rotation.x);
    if(i>750&&i<840)play=Math.max(play,Math.abs(front.rotation.x-other.rotation.x));
    if(i===90||i===415){
      for(const sole of measure(pet).soles)assert.ok(Math.abs(sole)<.05,kind+' paw '+sole);
    }
  }
  assert.ok(muzzle<.09&&reach>.76&&scratch>1&&play>.46,kind+': '+[muzzle,reach,scratch,play]);
  for(const at of [3,14,20,26]){
    const busy=make();
    for(let i=0;i<at*30;i++)busy.tick({},1/30,i/30,0,{calm:true,water:true});
    for(let i=0;i<16;i++)busy.tick({response:1,reaction:'pet'},1/30,i/30,0,{calm:true,water:true});
    assert.ok(Math.abs(busy.root.children[1].rotation.x)<.002);
    assert.ok(Math.abs(busy.root.children[3].rotation.x)<.002);
  }
}
