import assert from 'node:assert/strict';
import {jarStep,jarMark,cricketSettle,cricketHop,cricketView,cricketClearing,freedLanding,jarLine} from '../js/eclipse/cricket-jar.js';

for(const hz of [20,30,60,120])for(const n of [0,1,2]){
  const dt=1/hz;
  const k={t:0,rel:n>0,injured:n===1};
  let asked=0;
  for(let i=0;i<6*hz;i++)if(jarStep(k,dt)==='ask')asked++;
  assert.equal(asked,1);
  assert.equal(k.t,jarMark(k));
  const skip={...k,skip:true},gentle={...k,gentle:true,pressed:true};
  for(const play of [skip,gentle]){
    assert.equal(jarStep(play,dt),'play');
    assert.equal(jarStep(play,dt),undefined);
    assert.ok(play.t>k.t);
  }
  k.pressed=true;
  if(n===1){
    for(let i=0;i<hz*.65;i++)assert.equal(jarStep(k,dt),undefined);
    assert.ok(k.t>3.8&&!k.answered);
    k.pressed=false;
    for(let i=0;i<hz;i++)jarStep(k,dt);
    assert.equal(k.t,jarMark(k));
    k.pressed=true;
  }
  let played=0;
  for(let i=0;i<hz*3;i++)if(jarStep(k,dt)==='play')played++;
  assert.equal(played,1);
  assert.ok(k.t>(n?5.1:4.4));
}
console.log('All three jar actions, interruption, skip and gentle mode pass at 20–120 Hz.');

assert.deepEqual(cricketSettle(0),{scale:3,lift:.136},'the first catch frame keeps the meadow size and height');
assert.deepEqual(cricketSettle(1),{scale:1.5,lift:0});
for(const hz of [20,60,120]){
  const s={},a=[0,0],b=[48,32];
  assert.equal(cricketHop(s,a,0,1/hz).lift,0);
  let last=cricketHop(s,b,1,1/hz),peak=last.lift;
  assert.ok(last.x<b[0]*.3,'a spring starts where the cricket was');
  for(let i=1;i<hz*.5;i++){const h=cricketHop(s,b,1,1/hz);assert.ok(h.x>=last.x);peak=Math.max(peak,h.lift);last=h}
  assert.ok(peak>.95);assert.deepEqual(last,{x:48,y:32,lift:0});
}
for(const [seen,jumps] of [[{},2],[{at:[0,0],drawn:[0,0],jumps:2},0],[{at:[0,0],drawn:[0,0],jumps:0},0]])
  assert.deepEqual(cricketHop(seen,[9,9],jumps,.01),{x:9,y:9,lift:0},'resume and the next cricket do not hop');
const calm={at:[0,0],drawn:[0,0],jumps:0};
assert.deepEqual(cricketHop(calm,[9,9],1,1),{x:9,y:9,lift:0},'gentle mode lands at once');
const midair=()=>{const s={};cricketHop(s,[0,0],0,.1);return {s,h:cricketHop(s,[48,0],1,.1)}};
{const {s,h}=midair();assert.deepEqual(cricketHop(s,[48,0],1,0),h,'a paused hop holds its place')}
{const {s}=midair();assert.deepEqual(cricketHop(s,[-20,7],1,.1),{x:-20,y:7,lift:0},'a replaced target ends the hop')}
{const {s,h}=midair(),next=cricketHop(s,[96,0],2,0);assert.equal(next.x,h.x,'a second spring starts from the drawn cricket')}
assert.deepEqual([1.6,4.6,10.9,11].map(d=>cricketView(d).show),[true,true,true,false]);
for(const [a,b] of [[1,6],[9,12]]){
  const s={},to=[b,0];cricketHop(s,[a,0],0,.01);
  let h=cricketHop(s,to,1,.001),was=cricketView(h.x);
  assert.ok(was.show&&was.far<=cricketView(a).far+.01,'a distant landing does not resize or hide the departure');
  for(let i=0;i<40;i++){h=cricketHop(s,to,1,.01);const now=cricketView(h.x);assert.ok(now.far>=was.far&&now.far-was.far<.1);was=now}
  assert.deepEqual(was,cricketView(b));
}
console.log('Cricket catch start and spring arc pass.');

const cot=[{x:14*16,y:20*16}],stumps=[[9,20]];
assert.ok(!cricketClearing(14.5,20,cot,16,stumps));
assert.ok(!cricketClearing(9,21,cot,16,stumps));
assert.ok(cricketClearing(11,20,cot,16,stumps));

// The third release says which cricket leaves, and lands clear of the child.
assert.match(jarLine({rel:true}),/green one.*let you out/);
for(const a of [0,1,Math.PI,-2]){
  const [x,y]=freedLanding(100,200,a),dx=x-100,dy=y-200;
  assert.ok(Math.abs(dx*Math.cos(a)+dy*Math.sin(a)+.05)<1e-9&&Math.abs(dx*Math.sin(a)-dy*Math.cos(a)-.3)<1e-9);
}
console.log('The freed cricket lands beside the child.');
