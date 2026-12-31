// The linen basket between washHome and the clinic: the real walking block, rigs and grips. node tools/linen-walk.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
const vendor=new URL('../js/vendor/',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`
export async function resolve(s,c,n){
  if(s==='three')return {url:'${vendor}three.module.min.js',format:'module',shortCircuit:true};
  if(s.startsWith('three/addons/'))return {url:'${vendor}addons/'+s.slice(13),format:'module',shortCircuit:true};
  return n(s,c);
}
export async function load(u,c,n){return n(u,u.includes('/js/')?{...c,format:'module'}:c)}`));
globalThis.self=globalThis.window=globalThis;
const T=await import('three');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
GLTFLoader.prototype.loadAsync=function(url){
  const b=fs.readFileSync(new URL('../'+url,import.meta.url));
  return new Promise((ok,no)=>this.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',ok,no));
};
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
const warn=console.warn;console.warn=()=>{};  // The knight portrait needs a DOM.
const {loadCharacters,makeCharacter,animate}=await import('../js/r3d/character.js');
await loadCharacters('models/');console.warn=warn;
const {walkingBasket}=await import('../js/r3d/laundry.js');

const src=fs.readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const cut=(from,to)=>{const a=src.indexOf(from),b=src.indexOf(to,a);assert.ok(a>=0&&b>a,from);return src.slice(a,b)};
const load=new Function('T','person','amelia','G',`const TS=16,daniel={},elena={},leo={},ford={x:440.5,z:224},busy=false,escortWalk=null,sisterWalk=null,
    clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),schoolBeat=()=>null,inShot=()=>true,
    gy=()=>0,restMark={x:440.6,z:234.8},viewFrustum=new T.Frustum(),lookPoint=new T.Vector3();
  let frame=0,escortFrame=-1,escortX,escortY,lampEscort,linenSister,linenShare;
  let touchingPet=null;
  ${cut('  const handsFree=','P.jT>0);')}P.jT>0);
  ${cut('  const walkingWith=','  const houseCast=')}
  function draw(f,P,visit){const dt=1/60,t=0;linenSister=null;linenShare=false;
  ${cut('    const escorting=f.publicExam','  // Reassess just the people already collected')}
  return Object.assign((f,P)=>{frame++;draw(f,P,f.step);return {sister:linenSister,share:linenShare,frame}},
    {daniel,elena,viewFrustum,rise:v=>{roadRise=v},rising:()=>!!roadRise})`);

const TS=16,DT=1/60,heroLook={age:12,avatar:1,sword:false};
const story={campaign:true,edition:1,step:10,age:12,mode:'standard',dawn:{},seen:{railHome:true}};
function scene(){
  const Amelia={name:'Amelia',height:.97,look:{age:16,avatar:2,relation:'Amelia',sword:false}};
  const rigs={amelia:makeCharacter(Amelia.look,true),hero:makeCharacter(heroLook,true)},last={};
  function pose(key,height,x,y,yaw){
    const ch=rigs[key],was=last[key],dx=was?x-was.x:0,dy=was?y-was.y:0,speed=Math.hypot(dx,dy)/TS/DT;
    const want=yaw??(speed>.2?Math.atan2(dx,dy):was?.yaw??0);
    const turn=was?was.yaw+Math.atan2(Math.sin(want-was.yaw),Math.cos(want-was.yaw))*(1-Math.exp(-(key==='hero'?16:5)*DT)):want;
    last[key]={x,y,yaw:turn};
    // The 1.39 room enlargement ends at the door. Test outdoor reach.
    ch.root.scale.setScalar(.64*height);ch.root.position.set(x/TS,0,y/TS);ch.root.rotation.y=turn;
    animate(ch,DT,{speed:Math.min(speed,14),cutToMark:!was});ch.root.updateMatrixWorld(true);
    return ch;
  }
  const G={gentle:false};
  const run=load(T,(e,look,x,y,yaw)=>({ch:pose('amelia',e.height,x,y,yaw)}),Amelia,G);
  const world=new T.Scene(),carry=walkingBasket(world);
  return {rigs,carry,world,G,step(f,P){
    const s=run(f,P);
    const me=pose('hero',1-6*.019,P.x,P.y,Math.PI/2-P.angle);
    carry.basket.visible=false;
    if(s.sister)carry.carry(s.sister,s.share?me:null,DT,s.frame,false);
    for(const ch of Object.values(rigs))ch.root.updateMatrixWorld(true);
    carry.basket.updateMatrixWorld(true);
    return s;
  }};
}
const palm=(ch,s)=>ch.bones['DEF-hand'+s].localToWorld(new T.Vector3(0,.09,.02));
const nearest=(ch,points)=>Math.min(...['L','R'].flatMap(s=>points.map(p=>palm(ch,s).distanceTo(p))));
const handles=b=>[-.19,.19].map(x=>b.localToWorld(new T.Vector3(x,0,0)));
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const hero=(x,z,angle=Math.atan2(3.2,2.1))=>({x:x*TS,y:z*TS,angle});

let worst=0;
function shared(s,label){
  const h=handles(s.carry.basket),a=nearest(s.rigs.amelia,h),p=nearest(s.rigs.hero,h);
  assert.ok(h.some((pt,i)=>nearest(s.rigs.amelia,[pt])<.04&&nearest(s.rigs.hero,[h[1-i]])<.04),label+' distinct handles '+[a,p]);
  worst=Math.max(worst,a,p);
  assert.ok(a<.04&&p<.04,label+' both on a handle '+[a,p]);
  for(const ch of Object.values(s.rigs))assert.ok(flat(ch.root.position,s.carry.basket.position)>.45,label+' basket clear of the body');
}
function alone(s,label){
  const b=s.carry.basket,a=s.rigs.amelia;
  assert.ok(b.visible,label+' basket kept');
  assert.equal(b.material.userData.keepOpaque,true,'carry through camera line');
  for(const side of ['L','R']){
    const local=b.worldToLocal(palm(a,side)).multiply(b.scale),r=Math.hypot(local.x,local.z);
    assert.ok(r>.24&&r<.4&&local.y<.05&&local.y>-.28,label+' hand under the side '+side+' '+[r,local.y]);
  }
  assert.ok(flat(a.root.position,b.position)<.46,label+' held close');
  assert.ok(nearest(s.rigs.hero,handles(b))>.12,label+' the child has let go');
}
function walk(s,from,to,frames,extra={},each){
  let last=s.carry.basket.visible?s.carry.basket.position.clone():null,r;
  for(let i=1;i<=frames;i++){
    const u=i/frames,P={...hero(from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u),...extra};
    r=s.step(story,P);
    assert.equal(s.world.children.length,1,'one prop');
    if(last)assert.ok(last.distanceTo(s.carry.basket.position)<.2,'no basket jump '+last.distanceTo(s.carry.basket.position));
    last=s.carry.basket.position.clone();
    each?.(r,P,i);
  }
  return r;
}
const door=[414.5,196.5],sort=[416.6,199.7];

// Cold load at the door or at Sort: in both pairs of hands on the first frame.
for(const at of [door,sort,[415.5,198]]){
  const s=scene();assert.equal(s.step(story,hero(...at)).share,true);shared(s,'cold load '+at);
  // Facing south-east, Amelia stands on the child's left. Neither
  // should cross their chest to put the far hand on a handle.
  const h=handles(s.carry.basket);
  assert.ok(h.some(pt=>palm(s.rigs.hero,'L').distanceTo(pt)<.04),'child uses left hand');
  assert.ok(h.some(pt=>palm(s.rigs.amelia,'R').distanceTo(pt)<.04),'Amelia uses right hand');
}
// The whole walk, at walking and running pace.
for(const frames of [90,60]){
  const s=scene();s.step(story,hero(...door));
  walk(s,door,sort,frames,{},r=>{assert.ok(r.share,'joined while walking');shared(s,'walk')});
}
// Turning round keeps the load between them; only the child's hand changes.
{
  const s=scene(),back=Math.atan2(-3.2,-2.1);
  walk(s,door,sort,90);
  walk(s,sort,door,90,{angle:back},r=>{assert.ok(r.share);shared(s,'way back')});
  // Facing across the lane, Amelia takes it until they line up again.
  walk(s,door,door,40,{angle:-1});alone(s,'faced away');
  walk(s,door,door,60);shared(s,'faced back');
}
// Riding, combat and interaction, through the real hand gating. The child lets
// go at once and Amelia stays where she is while they move off.
for(const [label,P={},G={}] of [['riding',{riding:true}],['car',{car:{}}],['attack',{atkT:.2}],['dash',{dashT:.2}],
  ['crouch',{stance:'crouch'}],['pickup',{pickAt:performance.now()+1e6}],['talking',{},{talkNpc:{}}],
  ['scene hands',{},{sceneHandsBusy:true}],['board',{},{board:{}}],['guard',{},{fieldGuard:{}}]]){
  const s=scene();walk(s,door,[415.5,198],60);
  const held=s.rigs.amelia.root.position.clone();
  Object.assign(s.G,G);
  assert.equal(walk(s,[415.5,198],[415.5,198],1,P).share,false,label);
  walk(s,[415.5,198],[421,203],90,P);alone(s,label);
  assert.ok(held.distanceTo(s.rigs.amelia.root.position)<1e-6,label+' pulled along');
  for(const key of Object.keys(G))delete s.G[key];
  walk(s,[421,203],[415.5,198],90);walk(s,[415.5,198],[415.5,198],60);shared(s,label+' over');
}
// Walking out of the lane any way: she stops inside it, then takes up the handle again.
for(const [out,label] of [[[424,198],'east'],[[408,198],'west'],[[415.5,208],'south'],[[415.5,188],'north']]){
  const s=scene();walk(s,door,[415.5,198],60);
  let last=s.rigs.amelia.root.position.clone();
  const inside=()=>{
    const a=s.rigs.amelia.root.position;
    assert.ok(a.x>=414.89&&a.x<=419.01&&a.z>=195.42&&a.z<=200.14,label+' left the lane '+a.toArray());
    assert.ok(last.distanceTo(a)<.12,label+' jumped');last=a.clone();
  };
  walk(s,[415.5,198],out,200,{},inside);alone(s,label);
  walk(s,out,[415.5,198],200,{},inside);walk(s,[415.5,198],[415.5,198],60,{},inside);shared(s,label+' rejoined');
}
// Away from the errand she holds it at the return point; back again, one handle each.
{
  const s=scene(),f={...story,away:true,storyPlace:{x:416.6*TS,y:199.7*TS}};
  for(let i=0;i<30;i++)s.step(f,hero(...sort));
  assert.ok(s.carry.basket.visible);alone(s,'waiting');
  walk(s,sort,sort,120);shared(s,'back from the detour');
}
// Sorting isn't delivery. Both answers travel down the street until Elena takes it.
for(const linen of ['bridge','trade']){
  const s=scene(),f={...story,seen:{...story.seen,linen}};
  assert.equal(s.step(f,hero(417,201)).share,true);
  shared(s,'sorted '+linen);
  for(let i=0;i<90;i++)s.step(f,hero(418.5,202.5));
  alone(s,'clear of clinic '+linen);
  const a=s.rigs.amelia.root.position;
  assert.ok(a.x<=418.2&&a.z<=201.24);
  s.step({...f,step:11},hero(418.5,202.5));
  assert.equal(s.carry.basket.visible,false,'one handoff');
}
// Only this errand.
for(const other of [{mode:'hardcore'},{age:15},{step:9},{campaign:false},{dawn:null},{done:true},
  {line:0},{interlude:'sort'},{edition:0},{step:11}]){
  const s=scene();s.step({...story,...other},hero(...door));
  assert.equal(s.carry.basket.visible,false,JSON.stringify(other));
}
console.log('linen walk ok, widest shared grip gap',worst.toFixed(3));

// The last close shot leaves Elena on Daniel's left. To reach her
// escort lane, she has to pass around him, including on a restored page.
for(const start of [440.5,441.174])for(const distance of [-.5,0,.3,.6,.9,1,1.5,2,4,8]){
  const r=load(T,()=>null,{},{gentle:false}),f={...story,step:8};
  const P=hero(start,235.334+distance,-Math.PI/2);
  const {daniel,elena}=r;
  for(const [a,x,z] of [[daniel,440.6,235.23],[elena,440.08,235.1466]]){
    Object.assign(a,{x:x*TS,y:z*TS,walkStep:8,rejoining:true});
  }
  r.rise({f,t:.9});
  let nearest=Infinity,stride=0;
  for(let i=0;i<360;i++){
    const x=elena.x,y=elena.y;
    r(f,P);
    nearest=Math.min(nearest,Math.hypot(elena.x-daniel.x,elena.y-daniel.y)/TS);
    stride=Math.max(stride,Math.hypot(elena.x-x,elena.y-y)/TS/DT);
  }
  assert.ok(nearest>.41,'Elena crossed Daniel at '+distance+' m, gap '+nearest);
  assert.ok(stride<=2.401,'Elena rushed the last step at '+stride);
  assert.ok(!r.rising()&&elena.x>P.x&&daniel.x<P.x,'escort formed');
}
// After the splint the pair get up where they sat and walk to the child.
{
  const seats=[],r=load(T,(e,look,x,y,yaw,dt,st)=>{
    if(e===r.daniel)seats.push(st.seated);
    const bone={updateWorldMatrix(){},matrixWorld:{elements:new Array(16).fill(0)}};
    return {ch:{bones:{'DEF-thighL':bone},root:{position:{y:0}}}};
  },{},{gentle:false});
  // Ford helpers are only reached beside the river; keep well south of it.
  const f={...story,step:8},from=[[440.6,234.8],[440.08,234.88]],P=hero(440.5,243,-Math.PI/2);
  const pair=[r.daniel,r.elena];
  pair.forEach((a,i)=>Object.assign(a,{x:from[i][0]*TS,y:from[i][1]*TS,walkStep:8,rejoining:true,height:1}));
  r.rise({f,t:0});
  let last=pair.map(a=>[a.x,a.y]),frames=0;
  while(r.rising()){
    r(f,P);assert.ok(++frames<900,'they arrive');
    pair.forEach((a,i)=>{
      const step=Math.hypot(a.x-last[i][0],a.y-last[i][1])/TS;
      assert.ok(step<=2.4*DT+1e-6,'limp pace '+step/DT);
      if(seats.at(-1)>0){
        const advance=(i?.62:1)*.43*(1-seats.at(-1));
        assert.equal(a.x,from[i][0]*TS,'no sideways slide');
        assert.ok(Math.abs(a.y/TS-from[i][1]-advance)<1e-6,'transfer weight before walking');
      }
      last[i]=[a.x,a.y];
    });
  }
  assert.equal(seats[0]>.99,true,'starts seated');
  assert.ok(seats.every((v,i)=>!i||v<=seats[i-1]+1e-9&&seats[i-1]-v<.05),'rises smoothly');
  assert.ok(pair.every(a=>Math.hypot(a.x-P.x,a.y-P.y)<3*TS),'back beside the child');
}
console.log('splint exit: rise, limp and rejoin ok');

// Seated until seen, in both Duo orientations and every camera direction. The
// lens is a stand-in for the follow camera: behind the child, looking along yaw.
for(const [w,h] of [[435,640],[640,435]]){
  const shown=[];
  for(let dir=0;dir<8;dir++){
    const seats=[],r=load(T,(e,look,x,y,yaw,dt,st)=>{
      if(e===r.daniel)seats.push(st.seated);
      const bone={updateWorldMatrix(){},matrixWorld:{elements:new Array(16).fill(0)}};
      return {ch:{bones:{'DEF-thighL':bone},root:{position:{y:0}}}};
    },{},{gentle:false});
    const f={...story,step:8},P=hero(440.5,243,-Math.PI/2),pair=[r.daniel,r.elena];
    pair.forEach((a,i)=>Object.assign(a,{x:(440.6-i*.52)*TS,y:(234.8+i*.08)*TS,walkStep:8,rejoining:true,height:1}));
    const camera=new T.PerspectiveCamera(w<h?60:48,w/h,.3,600);
    const aim=yaw=>{
      camera.position.set(440.5+Math.sin(yaw)*5,3.4,243+Math.cos(yaw)*5);
      camera.lookAt(440.5,1,243);camera.updateMatrixWorld();
      r.viewFrustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    };
    const visible=()=>pair.some(a=>r.viewFrustum.containsPoint(new T.Vector3(a.x/TS,.8,a.y/TS)));
    // yaw 0 sits the lens south of the child, looking north at the pair.
    aim(dir*Math.PI/4);r.rise({f,t:0});
    const inView=visible();shown.push(+inView);
    for(let i=0;i<120;i++)r(f,P);
    if(inView)assert.ok(seats.at(-1)<.01,'rises in view '+[w,h,dir]);
    else{
      assert.ok(seats.every(v=>v===1),'waits out of view '+[w,h,dir]);
      assert.equal(r.daniel.y,234.8*TS);
      aim(0);r(f,P);assert.equal(seats.at(-1),1,'one glance is not enough');
      for(let i=0;i<90;i++)r(f,P);
      assert.ok(seats.at(-1)<.01,'rises once looked at '+[w,h,dir]);
    }
  }
  assert.ok(shown[0]&&!shown[4],'north shows them, south does not');
  console.log('seen at start by camera direction',w+'x'+h,shown.join(''));
}
// Walking well away with the camera turned does not leave them sitting.
{
  const r=load(T,()=>null,{},{gentle:false}),f={...story,step:8};
  [r.daniel,r.elena].forEach((a,i)=>Object.assign(a,{x:440.6*TS,y:(234.8+i*.08)*TS,walkStep:8,rejoining:true,height:1}));
  r.viewFrustum.set(...Array.from({length:6},()=>new T.Plane(new T.Vector3(0,1,0),-1e6)));
  r.rise({f,t:0});
  const y=r.daniel.y;
  for(let i=0;i<90;i++)r(f,hero(440.5,247.5,Math.PI/2));
  assert.ok(r.daniel.y>y,'follows a child who left');
}
console.log('splint exit waits to be seen: ok');
