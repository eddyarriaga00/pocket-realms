// Build the real rooms with a blank canvas and check every candle. node tools/candles.mjs
import assert from 'node:assert/strict';
import {register} from 'node:module';
const vendor=new URL('../js/vendor/',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`
export async function resolve(s,c,n){
  if(s==='three')return {url:'${vendor}three.module.min.js',format:'module',shortCircuit:true};
  if(s.startsWith('three/addons/'))return {url:'${vendor}addons/'+s.slice(13),format:'module',shortCircuit:true};
  return n(s,c);
}
export async function load(u,c,n){return n(u,u.includes('/js/')?{...c,format:'module'}:c)}`));
const pen=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='width'?10:pen,apply:()=>pen,set:()=>true});
globalThis.self=globalThis.window=globalThis;
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>pen}),
  createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
globalThis.Image=class{addEventListener(){}};
globalThis.ProgressEvent??=class{};
const T=await import('three');
const {buildRoom}=await import('../js/r3d/rooms3d.js');
const {chapterCandles,lodgingCandles}=await import('../js/r3d/candles.js');
const {chapterLayout,chapterDoors}=await import('../js/eclipse/interiors.js');
const {campusLayout,wings}=await import('../js/eclipse/campus.js');
const {populate,morningEntrance,MORNING_WALK}=await import('../js/eclipse/household.js');
const {sunrise,sunset}=await import('../js/eclipse/calendar.js');
const {villageHouses,facadeHouses,lodgingRoom}=await import('../js/eclipse/lodgings.js');
const {LAYOUTS}=await import('../js/rooms.js');

const materials=new Map(),tm=c=>materials.get(c)??materials.set(c,new T.MeshLambertMaterial({color:c})).get(c);
const glow=new T.Texture();
const rooms=[];
// Households whose people or routes differ: early, guests, duty, visits and college.
const households=[
  ...[0,1,8,9,10,16].map(step=>({step,age:12})),
  {step:0,age:12,dawn:{}},{step:1,age:12,dawn:{},edition:1,campaign:true,seen:{measure:true}},
  {step:11,age:16,dawn:{visits:{mend:1,class:1}}},{step:9,age:12,seasons:true,confidences:{Daniel:'bind'}},
  {step:18,age:18,hall:{}}
];
for(const [key] of chapterDoors)households.forEach((f,i)=>{
  const L=chapterLayout(key,{...f});populate(L,{...f});
  rooms.push([key+' household '+i,L]);
});
const first=chapterLayout('keeperHome',{step:1});first.firstMeal=first.studySketch=true;
rooms.push(['first meal',first]);
for(const key of Object.keys(wings)){
  const L=campusLayout(key);populate(L,{step:18,hall:{}});
  rooms.push([key,L]);
}
const sendoff=chapterLayout('washHome',{step:9});sendoff.sendoff=true;
rooms.push(['send-off',sendoff]);
// Every village house, roadside facade and relay trade, loft inn included.
const relays=['inn','smith','cafe','library','arcade','ramen'].map((shop,id)=>({type:'relay',id,shop,name:shop}));
for(const o of [...villageHouses,...facadeHouses,...relays]){
  const L=lodgingRoom(o,LAYOUTS,{campaign:true,step:9});
  rooms.push(['lodging '+(o.id??o.name),L]);
}

// Lily's scripted morning walk is not a looped route.
const morning=Array.from({length:201},(_,i)=>{const p=morningEntrance(MORNING_WALK*i/200);return [p.x,p.z]});
const reach=(x,z,[ax,az],[bx,bz])=>{
  const dx=bx-ax,dz=bz-az,u=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(ax+dx*u-x,az+dz*u-z);
};
// Start to first mark, then every leg including the one that closes the loop.
const legs=p=>[[[p.x,p.z],p.route[p.index]],...p.route.map((a,i)=>[a,p.route[(i+1)%p.route.length]])];
assert.ok(reach(1,0,[0,0],[2,0])===0&&reach(1,1,[0,0],[2,0])===1);
const faults=[];const check=(ok,msg)=>{if(!ok)faults.push(msg)};
const m=new T.Matrix4();
let checked=0,smallest=Infinity;
for(const [label,L] of rooms){
  const groups=L.chapter?chapterCandles(L):lodgingCandles(L);
  const fx=buildRoom(L,tm,glow),g=fx.g;
  g.updateMatrixWorld(true);
  const pools=g.getObjectByName('Candle pools');
  assert.equal(pools?.count,groups.length,label+' pools');
  assert.equal(g.getObjectsByProperty('isLight',true).length,0,label+' added a light');
  // Candle instances share batches with furniture. Skip exactly those.
  const {wax,fire,tapers}=g.userData.candles;
  const parts=new Map([
    [wax,new Set(tapers.flatMap(c=>[c.wax-1,c.wax,c.wax+1,c.wick,...c.drips]))],
    [fire,new Set(tapers.flatMap(c=>[c.fire,c.fire+1]))]]);
  const others=ray=>ray.intersectObjects(targets,false).filter(hit=>!parts.get(hit.object)?.has(hit.instanceId));
  const count=groups.reduce((n,s)=>n+s.candles.length,0);
  smallest=Math.min(smallest,count);

  // Everything solid that is not itself part of a candle.
  const targets=[];
  g.traverse(o=>{if(o.isMesh&&o!==pools&&o.visible&&!/^Candle/.test(o.name)&&!o.material.transparent)targets.push(o)});
  for(const o of targets){o.material.side=T.DoubleSide;if(o.isInstancedMesh)o.computeBoundingSphere()}
  const solids=[];
  for(const o of targets)if(o.isInstancedMesh){
    o.geometry.computeBoundingBox();
    for(let i=0;i<o.count;i++){
      if(parts.get(o)?.has(i))continue;
      o.getMatrixAt(i,m);
      solids.push(o.geometry.boundingBox.clone().applyMatrix4(m.premultiply(o.matrixWorld)));
    }
  }
  const dishes=[];
  for(const c of tapers){
    wax.getMatrixAt(c.wax+1,m);
    const e=m.elements,x=e[12],y=e[13],z=e[14],r=e[0];
    for(const d of dishes)if(Math.abs(d.y-y)<.014)
      check(Math.hypot(x-d.x,z-d.z)>=r+d.r-.0001,label+' overlapping candle dishes '+[x,y,z,d.x,d.z]);
    dishes.push({x,y,z,r});
  }
  for(const set of groups)for(const [dx,dz,h,r] of set.candles){
    const x=set.x+dx,z=set.z+dz,y=set.y,at=`${label}: candle ${x.toFixed(2)},${y},${z.toFixed(2)}`;
    assert.ok(x>.15&&x<13.85&&z>.15&&z<9.85,at+' is outside the room');
    // The dish's centre and four edges all rest on something.
    for(const [u,v] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){
      const ray=new T.Raycaster(new T.Vector3(x+u,y+.03,z+v),new T.Vector3(0,-1,0),0,.08);
      check(others(ray).length,at+' floats at '+u+','+v);
    }
    // Nothing solid runs through the wax or the flame.
    const up=new T.Raycaster(new T.Vector3(x,y+.035,z),new T.Vector3(0,1,0),0,h+.06);
    const hit=others(up)[0];
    check(!hit,at+' is buried in '+(hit?.object.name||hit?.object.geometry.type));
    const own=new T.Box3(new T.Vector3(x-r,y+.05,z-r),new T.Vector3(x+r,y+h+.1,z+r));
    for(const prop of solids)if(prop.intersectsBox(own))
      faults.push(at+' overlaps a prop '+JSON.stringify([prop.min,prop.max]));
    // Floor and hearthstone candles stay off walkers' paths and the rug aisle.
    if(y<.2){
      for(const p of L.house?.people||[])for(const [from,to] of legs(p))
        check(reach(x,z,from,to)>.6,at+' crowds '+p.name+' '+from.slice(0,2)+' to '+to.slice(0,2));
      if(L.chapter==='keeperHome')for(let i=1;i<morning.length;i++)
        check(reach(x,z,morning[i-1],morning[i])>.6,at+' crowds the morning walk');
      check(x<5.6||x>8.4||z<(y>.1?1.92:1),at+' is in the aisle');
    }
    checked++;
  }

  // Same placements every visit.
  assert.deepEqual(L.chapter?chapterCandles(L):lodgingCandles(L),groups);

  // Each taper keeps its foot, shortens, and carries its wick and flames down.
  const tick=g.userData.houseTime;
  const read=(mesh,i)=>{
    mesh.getMatrixAt(i,m);const e=m.elements;
    return {x:e[12],y:e[13],z:e[14],h:Math.hypot(e[4],e[5],e[6])};
  };
  const close=(a,b,msg)=>assert.ok(Math.abs(a-b)<1e-5,`${label}: ${msg} ${a} != ${b}`);
  const pieces=c=>[[wax,c.wax-1],[wax,c.wax],[wax,c.wax+1],[wax,c.wick],...c.drips.map(i=>[wax,i]),[fire,c.fire],[fire,c.fire+1]];
  const built=tapers.map(c=>pieces(c).map(([mesh,i])=>read(mesh,i)));
  const start=sunset('Spring'),end=sunrise('Spring');
  assert.ok(end+.001<.25);
  // Day, dusk, the last step of the night, past dawn, and day again.
  for(const [t,factor] of [[.5,1],[start,1],[end-1e-6,.415],[end+.001,.4],[.5,1]]){
    tick?.({t,lightSeason:'Spring',season:'Spring'},{step:L.step});
    tapers.forEach((c,n)=>{
      const now=pieces(c).map(([mesh,i])=>read(mesh,i)),was=built[n];
      const [dish,body,lip,wick]=now,drop=c.h*(1-factor),foot=c.y+.036,who='taper '+n+' at '+t;
      now.forEach((q,i)=>{close(q.x,was[i].x,who+' drifts east');close(q.z,was[i].z,who+' drifts south')});
      close(dish.y,c.y+.024,who+' dish');close(lip.y,c.y+.047,who+' lip');
      close(body.h,c.h*factor,who+' height');close(body.y-body.h/2,foot,who+' base');
      close(wick.y,foot+c.h*factor+.005,who+' wick');
      for(let i=0;i<c.drips.length;i++){
        close(now[4+i].h,was[4+i].h*factor,who+' drip height');
        close(now[4+i].y,foot+(was[4+i].y-foot)*factor,who+' drip');
      }
      close(now.at(-2).y,c.y+.087+c.h-drop,who+' flame');
      close(now.at(-1).y,c.y+.068+c.h-drop,who+' flame core');
    });
  }
  if(groups.length)assert.ok(tick,label+' candles never burn');
  fx.dispose();
}

assert.deepEqual(faults,[],faults.slice(0,60).join('\n'));

// The vigil keeps its beat: every flame and pool goes out on its own beat and stays out.
function vigil(lastSeal,key){
  const L=chapterLayout(key,{step:1});
  L.house={people:[],lastSeal,family:true,alarm:true,mem:{}};
  const {g}=buildRoom(L,tm,glow),{fire,tapers}=g.userData.candles;
  const pools=g.getObjectByName('Candle pools'),groups=chapterCandles(L),c=new T.Color();
  // The first tapers are the original hearth and bench candles, one per beat.
  const originals=tapers.length-groups.reduce((n,s)=>n+s.candles.length,0);
  const spot=t=>{fire.getMatrixAt(t.fire,m);return [m.elements[12],m.elements[14]]};
  const nearest=(x,z)=>{
    const d=tapers.slice(0,originals).map(t=>Math.hypot(spot(t)[0]-x,spot(t)[1]-z));
    return d.indexOf(Math.min(...d));
  };
  const flameBeat=tapers.slice(0,originals).map((_,i)=>i),poolBeat=[];
  for(const set of groups){
    const beat=nearest(set.x,set.z);
    poolBeat.push(beat);
    for(let i=0;i<set.candles.length;i++)flameBeat.push(beat);
  }
  const colors=(mesh,i)=>{mesh.getColorAt(i,c);return c.toArray()};
  const base=tapers.map(t=>[0,1].map(j=>colors(fire,t.fire+j)));
  const expect=(out,when)=>{
    tapers.forEach((t,n)=>{
      const k=flameBeat[n]<out?.085:1;
      for(const j of [0,1])colors(fire,t.fire+j).forEach((v,rgb)=>
        assert.ok(Math.abs(v-base[n][j][rgb]*k)<1e-5,`flame ${n} ${when}`));
    });
    poolBeat.forEach((beat,i)=>assert.deepEqual(colors(pools,i),beat<out?[0,0,0]:[1,1,1],`pool ${i} ${when}`));
  };
  return {g,originals,expect};
}
for(const lastSeal of [false,true])for(const key of ['keeperHome','washHome'])for(const gentle of [false,true]){
  const {g,originals,expect}=vigil(lastSeal,key);
  assert.equal(originals,key==='keeperHome'?5:4);
  expect(0,'before');
  for(let k=0;k<originals;k++){
    const at=1.1+k*.64;
    g.userData.omenTick(at-.001,gentle);expect(k,'before beat '+k);
    g.userData.omenTick(at+.001,gentle);expect(k+1,'after beat '+k);
  }
  // Through the breach and across a change of hour, nothing relights.
  const seal=g.userData.stageSeal?.();
  for(const time of [4,5.4,9,60]){
    seal?.({lastSeal,time},gentle);
    g.userData.omenTick(time,gentle);
    for(const t of [.15,.5])g.userData.houseTime({t,lightSeason:'Spring',season:'Spring'},{step:1});
    expect(originals,'in the breach at '+time);
  }
  // A resume lands straight in the dark.
  const late=vigil(lastSeal,key);
  late.g.userData.omenTick(60,gentle);late.expect(late.originals,'on resume');
}
assert.ok(chapterCandles(chapterLayout('keeperHome',{step:1})).reduce((n,s)=>n+s.candles.length,0)>=40);
console.log(`candles: ${rooms.length} rooms, ${checked} placements, fewest ${smallest} per room; support, clearance, burn and vigil pass`);
