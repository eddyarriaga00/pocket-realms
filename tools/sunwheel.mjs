// A walkable route across the real room layout, not just points on a height curve.
import assert from 'node:assert/strict';
import {initRooms} from '../js/rooms.js';
import {lodgeRise,loft} from '../js/eclipse/sunwheel.js';
import {facadeHouses,lodgingAt} from '../js/eclipse/lodgings.js';
import {walkable,atThreshold,heading,newStride,stepStride} from '../js/walk-doors.js';
const noop=()=>{},T=16;
for(const mode of ['standard','hardcore']){
  const f={campaign:true,edition:1,age:7,step:0,away:true,mode};
  const P={stats:{lostForest:f},inv:{coin:8,wood:4},x:0,y:0};
  const inn={id:4,type:'relay',shop:'inn',door:{x:100,y:100}};
  const press={...inn,id:2,shop:'library'};
  let saves=0;
  const room=initRooms({P,T,day:()=>3,onOpen:noop,sfx:noop,save:()=>saves++,float:noop,
    give:(k,n)=>P.inv[k]+=n,toast:noop,legacy:noop,night:()=>false});
  const go=(x,z)=>{P.x=(room.view().x+x)*T;P.y=(room.view().y+z)*T};
  const here=()=>room.blocked(P.x,P.y,4);
  for(const o of [inn,press]){
    const visit={kind:o.shop,o};
    const old=JSON.stringify(P);
    assert.ok(room.peek(visit));
    assert.equal(JSON.stringify(P),old);
    room.enter(visit);
    const found=new Set(),seen=new Set(),q=[[28,36]];
    while(q.length){
      const [x,z]=q.pop(),k=x+','+z;
      if(x<0||x>56||z<0||z>40||seen.has(k))continue;
      go(x/4,z/4);
      if(here())continue;
      seen.add(k);
      const a=room.action();
      if(a?.act)found.add(a.sub);
      q.push([x-1,z],[x+1,z],[x,z+1],[x,z-1]);
    }
    if(o===inn){
      assert.equal(room.view().L.loft,true);
      for(const sub of ['Guest book','Food and drink','Bed · 6 mon'])assert.ok(found.has(sub),sub);
      let last=0;
      for(let z=9;z>=1;z-=.05){
        go(7,z);assert.equal(here(),false);
        const y=lodgeRise(7,z);
        assert.ok(y>=last&&y-last<.03);last=y;
      }
      assert.equal(last,loft.height);
      for(const spot of [[3,3.4],[5.86,6],[8.14,5],[1.7,2],[10,6.12]]){go(...spot);assert.ok(here())}
      go(3.2,2);room.tick(.1);assert.equal(room.action().k,'Rest');assert.ok(!room.roomSpeech);
      assert.equal(room.guidance().label,'Stairs');
      assert.equal(room.kilnHint.name,'Guest loft');
      go(7,2);assert.equal(room.guidance().y,room.exitPoint.y);
      go(11,2);assert.equal(room.action().sub,'Guest book');
    }else{
      for(const sub of ['Printing block','Bridge notice','3 wood · 9 mon'])assert.ok(found.has(sub),sub);
      go(10,2.94);const a=room.action();assert.equal(a.k,'Buy');
      room.use(a);assert.deepEqual(P.inv,{coin:8,wood:4});
      P.inv.coin=21;go(7,8);assert.equal(room.use(a),false);
      go(10,2.94);const before=saves;room.use(a);room.use(a);
      assert.deepEqual(P.inv,{coin:12,wood:7});assert.equal(saves,before+1);
    }
    room.leave();
    assert.deepEqual([P.x,P.y],[100,100]);
  }
  for(const o of facadeHouses.filter(h=>h.id==='washHome'||h.id==='keeperHome')){
    const east=o.id==='washHome',x=o.x/T-(east?.24:0),z=o.y/T-(east?0:.24);
    const visit={...f,step:east?12:0,age:east?14:7};
    assert.ok(!walkable(o,{...visit,away:false}));
    assert.equal(lodgingAt([],x*T,z*T,visit),o);
    assert.ok(walkable(o,visit)&&atThreshold(o,T,x,z));
    assert.equal(heading(east?-1:0,east?0:-1,o),1);
    const w=newStride(o,T,x,z,true);
    assert.equal(stepStride(w,.28,1).done,'in');
    assert.equal(stepStride(w,.28,-1).done,'out');
    if(!east&&mode==='standard')assert.ok(!lodgingAt([],x*T,z*T,{...visit,step:3}));
  }
}
console.log('Sunwheel stairs, landing, timber rails, facilities, purchases, visits and home gates passed');
