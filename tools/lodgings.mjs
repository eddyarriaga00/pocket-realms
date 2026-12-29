import assert from 'node:assert/strict';
import {genWorld,FLOORS,N,T} from '../js/world.js';
import {settleOutpost} from '../js/eclipse/cinderfall.js';
import {initRooms,LAYOUTS,RW,RH,RDOOR} from '../js/rooms.js';
import {villageHouses,facadeHouses,lodgingAt,lodgingRoom} from '../js/eclipse/lodgings.js';
import {landmarks,borough,forestHit} from '../js/eclipse/forest.js';
import {districts,outposts,outlandHit} from '../js/eclipse/outlands.js';
import {objectHit} from '../js/footprints.js';

function rooms(P,host){
  return initRooms({P,T,host,arrive:host&&(()=>{}),sfx(){},toast(){},float(){},save(){},gainXP(){},
    day:()=>1,night:()=>false,busy:()=>false,onOpen(){},recentre(){}});
}
function clearAt(w,x,y,villages){
  const i=Math.floor(x/T),j=Math.floor(y/T);
  if(w.tiles[j*N+i]<2)return false;
  if(villages&&outlandHit(x/T,y/T,4/T))return false;
  for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++)
    for(const o of w.grid[(j+b)*N+i+a])
      if(o.solid&&!o.gone&&!o.down&&objectHit(o,x,y,4,T))return false;
  return true;
}
// A clear point alone does not make a door usable. Walk out to the lane
// on a quarter-tile grid, checking the traveller's radius on the way.
function reachesLane(w,door,villages){
  const seen=new Set(),stack=[[0,0]];
  while(stack.length){
    const [u,v]=stack.pop(),key=u+','+v;
    if(seen.has(key))continue;
    seen.add(key);
    if(!clearAt(w,door.x+u*T/4,door.y+v*T/4,villages))continue;
    if(Math.max(Math.abs(u),Math.abs(v))>=16)return true;
    stack.push([u+1,v],[u-1,v],[u,v-1],[u,v+1]);
  }
  return false;
}
function visit(w,o,{campaign,villages,host}){
  const P={x:0,y:0,stats:{lostForest:campaign?{campaign:true,step:9}:undefined},inv:{},hp:50,maxHp:100,lvl:1,cd:{}};
  const room=rooms(P,host);
  ({x:P.x,y:P.y}=room.doorOf(o));
  const where=[w.floor,campaign?'story':'classic',o.type,o.kind||o.shop||'',o.door.x,o.door.y].join(' ');
  assert.ok(clearAt(w,o.door.x,o.door.y,villages),'blocked doorstep '+where);
  assert.ok(reachesLane(w,o.door,villages),'enclosed door '+where);
  const kind=room.kindOf(o,w.objects.filter(q=>q.type==='bldg'));
  assert.ok(LAYOUTS[kind],'no room '+where);
  room.enter({o,kind});
  assert.ok(room.inside,where);
  assert.ok(!room.blocked(P.x,P.y,4),'blocked mat '+where);
  assert.deepEqual(room.out,{x:o.door.x,y:o.door.y},'save point '+where);
  const v=room.view();
  assert.ok(v.L.pieces.length>3,'unfurnished '+where);
  assert.ok(room.blocked((v.x-.1)*T,(v.y+5)*T,4),'open wall '+where);
  // A walkable way from the mat to something to use.
  const seen=new Set(),queue=[[RDOOR*4,(RH-1)*4]];let useful=false,canRead=false;
  while(queue.length){
    const [a,b]=queue.pop(),key=a+','+b;
    if(seen.has(key)||a<0||b<0||a>RW*4||b>RH*4||room.blocked((v.x+a/4)*T,(v.y+b/4)*T,4))continue;
    seen.add(key);
    P.x=(v.x+a/4)*T;P.y=(v.y+b/4)*T;
    const act=room.action();if(act&&act.k!=='Leave')useful=true;
    if(act?.sub==='Household note')canRead=true;
    queue.push([a+1,b],[a-1,b],[a,b+1],[a,b-1]);
  }
  if(v.L.village)assert.ok(canRead,'unreachable writing desk '+where);
  assert.ok(seen.size>150,'cramped '+where);
  assert.ok(useful,'nothing to use '+where);
  P.x=(v.x+RDOOR)*T;P.y=(v.y+RH-.8)*T;
  assert.equal(room.action().k,'Leave');
  room.use(room.action());
  assert.ok(!room.inside);
  assert.deepEqual([P.x,P.y],[o.door.x,o.door.y],'exit elsewhere '+where);
  if(v.L.lodging!=null||o.kiln){
    assert.equal(P.face,['down','left','up','right'][o.face||0],where);
    room.enter({o,kind});
    assert.ok(room.blocked((v.x+RDOOR+1.5)*T,(v.y+RH)*T,4),'wall beside mat '+where);
    for(let i=0;i<18&&room.inside;i++){
      assert.ok(!room.blocked(P.x,P.y+1,4),'blocked walk out '+where);
      P.y+=1;room.tick(.016);
    }
    assert.deepEqual([room.inside,P.x,P.y],[false,o.door.x,o.door.y],'sill '+where);
  }
  return v.L;
}

const plots=districts.flatMap(c=>c.plots);
assert.equal(villageHouses.length,plots.filter(p=>!p.site.ruin).length);
assert.equal(villageHouses.length,18);
assert.equal(plots.filter(p=>p.site.ruin).length,outposts.filter(s=>s.ruin).length,'ruins stay ruins');
for(const p of plots.filter(p=>p.site.ruin))
  assert.equal(lodgingAt([],p.x*T,(p.z+2.35)*T,{campaign:true,step:5,away:true}),undefined);

const total={};
for(const [floor,f] of Object.entries(FLOORS))for(const campaign of [true,false]){
  const w=settleOutpost(genWorld(f.seed,+floor),campaign?{campaign:true}:undefined);
  const buildings=w.objects.filter(o=>o.rect);
  const count=total[floor+(campaign?' story':' classic')]={};
  const tally=k=>count[k]=(count[k]||0)+1;
  for(const o of buildings){
    assert.ok(['house','bldg','relay'].includes(o.type),'unlisted building '+o.type);
    // Classic town homes and the store keep their own interiors (home.js, konbini.js).
    if(!w.town.timber&&o.type==='house'&&(o.kind==='home'||o.kind==='store')){tally(o.kind);continue}
    if(o.type==='relay'){
      const L=visit(w,o,{campaign,host:campaign?undefined:()=>({name:'Host',lines:['Hello']})});
      assert.equal(!!L.noSearch,campaign);
      assert.equal(lodgingAt(w.sites,o.door.x,o.door.y),o);
    }else{
      const room=visit(w,o,{campaign});
      if(o.kiln&&o.kind==='store'){
        assert.ok(room.people.length&&room.noSearch);
        const action=room.pieces.find(p=>p[5].act?.do.startsWith('menu:'));
        assert.equal(action[5].act.do,'menu:'+({2:'kiln',3:'heron',4:'star',5:'pear'})[floor]);
      }
    }
    tally(o.type);
  }
  if(+floor===1){
    assert.equal(buildings.length,8,'floor 1 world buildings');
    // A save from before Eclipse draws no villages.
    if(campaign)for(const o of villageHouses){
      const L=visit(w,o,{campaign,villages:true});
      assert.ok(L.noSearch&&!L.pieces.some(p=>['tv','fridge','pc'].includes(p[0])));
      assert.equal(lodgingAt(w.sites,o.door.x,o.door.y,{campaign:true,step:5}),o);
      assert.equal(lodgingAt(w.sites,o.door.x,o.door.y,{campaign:true,step:9}),undefined);
      tally('village');
    }
  }else assert.ok(buildings.length>20);
}
// Every drawn story building is listed, and opens only once its story door has closed.
assert.deepEqual(facadeHouses.map(o=>o.id).length,
  [...landmarks,...borough].filter(([n])=>['cottage','college','arlen','infirmary'].includes(n)).length);
for(const o of facadeHouses){
  const at=f=>lodgingAt([],o.door.x,o.door.y,f),step=o.ward?12:6;
  for(const mode of ['standard','hardcore']){
    assert.equal(at({campaign:true,mode,step}),undefined,'story door keeps '+o.id);
    assert.equal(at({campaign:true,mode,step,away:true}),o,o.id);
    assert.ok(!forestHit(o.x/T,o.y/T,.25,o.ward,{campaign:true,mode,step,away:true}),'blocked '+o.id);
  }
  assert.equal(at({campaign:true,step:21,done:true}),o.ward?undefined:o);
  if(!o.ward)assert.equal(at({campaign:true,edition:1,step:3,away:true}),undefined,'the fallen cottage stays down');
}
for(const o of [...facadeHouses,...villageHouses,...[0,1,2,3,4,5,6,7].map(id=>({type:'relay',id,shop:['smith','cafe','library','smith','inn','arcade','ramen','library'][id]}))]){
  const L=lodgingRoom(o,LAYOUTS);
  if(o.ward!==undefined){
    assert.equal(L.chapter,o.id);
    assert.ok(!L.house&&L.noSearch&&L.visiting);
    for(const p of L.pieces){
      const a=p[5].act;
      assert.ok(!a||!a.find&&(a.do==='sit'||a.do.startsWith('line:')&&!a.do.endsWith('undefined')));
    }
    continue;
  }
  for(const p of L.pieces)assert.ok(!p[5].act||p[5].act.do.startsWith('line:')||['sit','read','anvil','legacy:Rest','menu:pear','menu:star','menu:heron'].includes(p[5].act.do),p[5].act?.do);
}
const notes=new Set(villageHouses.map(o=>{
  const desk=lodgingRoom(o,LAYOUTS).pieces.find(p=>p[0]==='desk');
  assert.match(desk[5].act.do,/^line:.{25}/);
  return desk[5].act.do;
}));
assert.equal(notes.size,18);
console.log('Lodgings',JSON.stringify(total));
