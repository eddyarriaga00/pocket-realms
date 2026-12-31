import assert from 'node:assert/strict';
import {readFileSync} from "node:fs";
import {CHILD} from '../js/eclipse/childhood.js';
import {meeting,approach,advanceMeeting,walkInShot} from '../js/eclipse/walk-in.js';

const lace={post:{x:440.19,y:210.78},child:{x:440.71,y:210.95}};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b);
for(const [b,x,y,el] of [
  [CHILD.find(b=>b.key==='lamp'),439.9,209.2,{x:439.4,y:209.7}],
  [CHILD.find(b=>b.eastBank),470.5,209.5,{x:469.2,y:208.6}],
  [CHILD.find(b=>b.leadHome),440.5,203.3,{x:441.8,y:203.75}]
]){
  const m=meeting(b,lace);
  for(const dt of [1/120,1/60,1/30,.07]){
    const w=approach(m,x,y,-3.1,el);
    for(let i=0;i<500;i++){
      const {child:c,keeper:k,angle}=w,cx=c.x,cy=c.y,kx=k.x,ky=k.y;
      const done=advanceMeeting(w,dt);
      assert.ok(Math.hypot(c.x-cx,c.y-cy)<=1.951*dt);
      assert.ok(Math.hypot(k.x-kx,k.y-ky)<=3.701*dt);
      assert.ok(Math.abs(w.angle-angle)<=8.001*dt);
      assert.ok(Math.hypot(c.x-k.x,c.y-k.y)>.33);
      if(m.post)for(const p of [c,k])assert.ok(Math.hypot(p.x-m.post.x,p.y-m.post.y)>.56);
      for(const wide of [true,false]){
        const shot=walkInShot(w,wide);
        assert.ok(Number.isFinite(shot.at.x+shot.at.y+shot.pitch+shot.dist+shot.yaw)&&shot.dist>=2);
      }
      if(done)break;
    }
    near(w.t,w.duration);
    near(w.child.x,m.x);near(w.child.y,m.y);
    near(w.keeper.x,m.ex);near(w.keeper.y,m.ey);
    near(Math.cos(w.angle-m.face),1);
    assert.ok(!w.moving&&w.duration<2);
    const still=approach(m,m.x,m.y,m.face+Math.PI,{x:m.ex,y:m.ey});
    while(!advanceMeeting(still,dt))assert.ok(!still.moving);
    near(Math.cos(still.angle-m.face),1);
  }
}
assert.equal(meeting({},null),undefined);
console.log('Lamp, shore and doorstep approaches passed at four frame rates.');

// A replacement save or a changed beat must stop the stride without opening
// a stale conversation, even during the dip before the first step.
const source=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const start=source.indexOf('function cottageStep(');
const step=source.slice(start,source.indexOf('\n}',start)+2);
for(const replaced of [true,false]){
  let released=0,removed=0;
  const child={beat:7},P={moving:true,stats:{lostForest:{child}}};
  const CH={el:{},cottageWalk:{c:replaced?{beat:7}:child,approach:{beat:replaced?7:6,shade:{remove(){removed++}}}}};
  new Function('P','CH','releaseControls','document',step+';cottageStep(CH.cottageWalk,.03)')(
    P,CH,()=>released++,{body:{classList:{remove(){}}}});
  assert.deepEqual([CH.cottageWalk,P.moving,released,removed],[null,false,1,1]);
}

// Approach the sword from the old checkpoint and either side of the road.
// Check every footfall, including the bend around the lip, at mobile rates.
import {swordLip,swordApproach,shadeRush} from '../js/eclipse/walk-in.js';
import {springRoute} from '../js/eclipse/spring-walk.js';
import {forestHit} from '../js/eclipse/forest.js';
for(const [x,z] of [[441.9,215.7],[441,217],[441.6,217.6]]){
  const path=springRoute(x,z,(x,z)=>!forestHit(x,z,.25),swordLip);
  assert.ok(path);
  for(const fps of [20,30,60,120]){
    const mark=swordApproach(path),w=approach(mark,x,z,1.32,null);
    for(let i=0;i<fps*4;i++){
      const {x:px,y:pz}=w.child;
      const done=advanceMeeting(w,1/fps);
      assert.ok(Math.hypot(w.child.x-px,w.child.y-pz)<=1.951/fps);
      assert.ok(!forestHit(w.child.x,w.child.y,.249));
      if(done)break;
    }
    near(w.child.x,swordLip.x);near(w.child.y,swordLip.z);
    near(Math.cos(w.angle-mark.face),1);
    for(const wide of [true,false]){
      const shot=walkInShot(w,wide),end=wide?mark.wide:mark.shot;
      near(shot.dist,end.dist);near(shot.yaw,end.yaw);assert.deepEqual(shot.at,end.at);
    }
  }
}
near(shadeRush(0),1.17);
assert.ok(shadeRush(.3)<shadeRush(.2)&&shadeRush(.52)<0);
assert.equal(shadeRush(.64),0);
console.log('Sword paths, framing and shade recovery passed.');
