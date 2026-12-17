import assert from 'node:assert/strict';
import {initSkate} from '../js/skate.js';

for(const fps of [30,60,120]){
  const dt=1/fps, P={x:0,y:0,angle:0,stats:{}};
  const noop=()=>{};
  let stick=[1,0], wall=Infinity, probes=0, xp=0;
  const skate=initSkate({P,sfx:noop,toast:noop,float:noop,burst:noop,can:noop,
    skill:noop,save:noop,speedK:()=>0,moveIn:()=>stick,gainXP:n=>xp+=n,
    blocked:x=>{probes++;return x>=wall}});
  function ride(seconds){
    for(let i=0;i<seconds*fps;i++){
      skate.tick(dt);
      const [dx,dy,v]=skate.move(dt,...stick,Math.hypot(...stick));
      assert.ok(v>=0 && v<=170);
      const {x,y}=P;
      P.x+=dx*v*dt;P.y+=dy*v*dt;
      skate.after(x,y,dt);
    }
  }
  skate.toggle();
  ride(2);
  assert.equal(skate.v,170);
  stick=[0,0];ride(1);
  assert.ok(Math.abs(skate.v-148)<.01);
  skate.trick();skate.trick();ride(1);
  assert.equal(skate.combo().pts,40);
  stick=[-1,0];ride(.2);
  assert.ok(skate.view().brake && skate.v<105);
  ride(2);
  assert.ok(Math.cos(skate.view().head)<-.99 && skate.v>50);
  skate.toggle(false);
  P.angle=0;stick=[1,0];skate.toggle(true);ride(2);
  wall=P.x+25;
  for(const [side,name] of [[0,'Kickflip'],[-1,'Heelflip'],[1,'Shove-it']]){
    probes=0;skate.ollie();
    assert.equal(P.jx1,P.x+24);
    assert.ok(probes<=26);
    stick=[0,side];skate.trick();
    while(P.jT>0){skate.tick(dt);P.jT-=dt;}
    skate.after(P.x,P.y,dt);
    skate.tick(dt);
    assert.ok(skate.on);
    assert.equal(skate.combo().last,name);
  }
  skate.ollie();P.jT=.08;skate.trick();
  assert.equal(skate.view().trick,null);
  P.jT=0;skate.tick(dt);
  assert.equal(skate.combo().last,'Ollie');
  skate.tick(3.1);
  assert.ok(xp>0 && P.stats.skateBest>0);
  skate.after(P.x,P.y,dt);
  assert.equal(skate.on,false);
  console.log(fps,'fps passed');
}
