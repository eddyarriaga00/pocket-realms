// Held companions: return point, departure and Resume, using the real world3d block.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {objective} from '../js/eclipse/forest.js';
import {returnLandmark} from '../js/eclipse/field-guide.js';
const src=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const cut=(from,to)=>src.slice(src.indexOf(from),src.indexOf(to));
const load=new Function(`const TS=16,daniel={name:'Daniel',height:1},elena={name:'Elena',height:1},amelia={name:'Amelia',height:1},leo={name:'Leo',height:1};
  const ford={x:440.5,z:224},G={},busy=false,escortWalk=null,sisterWalk=null,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const T={MathUtils:{smoothstep:()=>0}},schoolBeat=()=>null;
  let linenSister,linenShare;const handsFree=()=>true;
  let frame=0,escortFrame=-1,escortX,escortY,lampEscort,drawn,view;
  const inShot=(x,y)=>Math.hypot(x-view.x,y-view.y)<12*TS;
  const person=(actor,look,x,y)=>{if(!inShot(x,y))return null;drawn.push([x/TS,y/TS]);return {ch:null}};
  ${cut('  const walkingWith=','  const houseCast=')}
  function draw(f,P,visit){const dt=1/60,t=0;
  ${cut('    const escorting=f.publicExam','  // Reassess just the people already collected')}
  return (f,P)=>{frame++;drawn=[];view=P;draw(f,P,f.step);return drawn}`);
const tiles=(x,y)=>({x:x*16,y:y*16});
const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

for(const [step,seen,u,v,label,spots] of [
  [8,{},440.4,210.5,'the lamp by the birches',[[.7,-.49],[1.22,-.13]]],
  [8,{rest:'song'},440.5,208.5,'the bend north of the lamp',[[.7,-.49],[1.22,-.13]]],
  [10,{safeRoad:true},416.6,199.7,'the linen basket north of the well',[[-1.2,.5]]],
  [10,{safeRoad:true,linen:'bridge'},418.5,202.5,'the infirmary’s white cross',[[-1.2,.5]]],
  [12,{safeRoad:true,linen:'bridge'},418.5,202.5,'the infirmary’s white cross',[[-.9,.8]]],
]){
  const f={campaign:true,edition:1,step,age:12,mode:'standard',dawn:{intro:1,road:1},seen:{railHome:true,...seen}};
  const goal=objective(f),name=step+' '+label;
  assert.deepEqual([goal.x/16,goal.y/16],[u,v],name);
  assert.equal(returnLandmark({...f,away:true},goal)||goal.title,label);
  f.storyPlace=tiles(u,v);
  const expected=spots.map(([x,y])=>[u+x,v+y]);
  const at=(drawn,list)=>{assert.equal(drawn.length,list.length,name);drawn.forEach((p,i)=>assert.ok(far(p,list[i])<1e-6,name+' '+p))};

  // Cold load: nothing by a distant player, one of each at the spot.
  let run=load();f.away=true;
  at(run(f,tiles(u,v+30)),[]);
  at(run(f,tiles(u,v)),expected);

  // Resume from the edge of the return radius: walk into formation, no jump.
  f.away=false;
  for(const [dx,dy] of [[0,0],[.25,1.18],[-.2,-1.25],[2.59,0],[-2.59,0],[0,2.59],[0,-2.59]]){
    run=load();f.away=true;run(f,tiles(u,v));f.away=false;
    let last=expected;
    for(let i=0;i<180;i++){
      const now=run(f,tiles(u+dx,v+dy));
      assert.equal(now.length,spots.length,name+' lost a companion');
      now.forEach((p,j)=>{
        assert.ok(far(p,last[j])<.11,name+' Resume jump '+far(p,last[j]));
        assert.ok(far(p,[u+dx,v+dy])>.33,name+' crossed through the player');
      });
      last=now;
    }
  }

  // Detour: stay put while in view, then wait at the spot once left behind.
  run=load();
  const escort=run(f,tiles(u,v));
  assert.equal(escort.length,spots.length);
  f.away=true;
  at(run(f,tiles(u,v+2)),escort);
  at(run(f,tiles(u,v+8)),escort);
  at(run(f,tiles(u,v+30)),[]);
  at(run(f,tiles(u,v)),expected);

  // Hardcore and other ages keep their existing behaviour.
  for(const other of [{mode:'hardcore'},{age:15},{edition:0}]){
    const P=tiles(u,v+30);
    assert.ok(load()({...f,...other},P).every(p=>far(p,[u,v+30])<4),name);
  }
}
console.log('held escorts ok');
