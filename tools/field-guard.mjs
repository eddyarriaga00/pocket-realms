import assert from 'node:assert/strict';
import {fieldGuard,timeToRush} from '../js/eclipse/field-guard.js';
import {fixedSteps} from '../js/simulation.js';

const p={x:0,y:0,wep:'blade'};
const wolf={kind:'wolf',x:26,y:0,state:'crouch',st:.25,lx:0,ly:0};
const boar={kind:'boar',x:28,y:0,state:'charge',st:.5,la:Math.PI};
const shade={kind:'shade',x:25,y:0,sd:.26,sa:Math.PI};
for(const [foe,t] of [[wolf,.35],[boar,.10],[shade,.10]]){
  assert.ok(Math.abs(timeToRush(foe,p)-t)<1e-8);
  for(const flag of ['shield','dead','hunter','forestShade','raid','wb','boss','elite','frozen','stun','fear','trial','stag']){
    assert.equal(timeToRush({...foe,[flag]:1},p),Infinity);
  }
}
for(const delta of [{y:11},{la:0},{st:.05},{state:'stalk'}]){
  assert.equal(timeToRush({...boar,...delta},p),Infinity);
}
assert.equal(timeToRush({...wolf,x:100},p),Infinity);
assert.equal(timeToRush({...wolf,x:5,st:.57},p,'blade'),.57);
for(const wep of ['blade','twin','fist']){
  p.wep=wep;
  for(const frames of [[1/60],[1/30],[.017,.043,.022,.018]]){
    for(const [delay,expected] of [[.2,'parry'],[.4,'block'],[.6,undefined]]){
      const g=fieldGuard(),target={...boar};
      g.consider(wolf,p);
      g.consider(target,p);
      assert.equal(g.foe,target);
      assert.ok(g.precise);
      assert.equal(g.raise(p).weapon,wep);
      assert.equal(g.raise(p),undefined);
      let elapsed=0,checked=false;
      const clock=fixedSteps(dt=>{
        g.begin(dt);elapsed+=dt;
        if(checked||elapsed+1e-6<delay)return;
        checked=true;
        target.x=16;
        assert.equal(g.meets({...target},p),false);
        assert.equal(g.catch(wolf,p),undefined);
        assert.equal(g.meets(target,p),!!expected);
        assert.equal(g.catch(target,p),expected);
        assert.equal(g.catch(target,p),undefined);
        if(expected==='parry'){
          assert.equal(g.answer(p),target);
          target.x=80;assert.equal(g.answer(p),null);
          target.x=16;
          assert.equal(g.take(p,target).form,wep==='fist'?'return':'riposte');
          assert.equal(g.take(p,target),null);
        }else assert.equal(g.answer(p),null);
      });
      for(let i=0;i<80;i++)clock.advance(frames[i%frames.length]);
      assert.ok(checked&&!g.cover&&!g.answer(p));
    }
  }
}
for(const mode of ['cancel','rear','expire','swap','lost','stray']){
  const g=fieldGuard(),e={...boar};
  g.consider(e,p);g.raise(p);
  if(mode==='cancel')g.cancel();
  if(mode==='rear')e.x=-8;
  if(mode==='swap')p.wep='blade';
  if(mode==='stray'){e.y=14;assert.ok(!g.meets(e,p));continue}
  if(mode==='expire'||mode==='lost'){
    assert.equal(g.catch(e,p),'parry');
    if(mode==='lost')e.dead=true;
    g.begin(mode==='expire'?.86:.01);
  }else assert.equal(g.catch(e,p),undefined);
  p.wep='fist';
  assert.ok(!g.answer(p));
}
const hidden=fieldGuard(()=>false);
hidden.consider(boar,p);
assert.equal(hidden.ready,false);
console.log('Rush lanes, timing, one-shot counters and interrupts passed');
