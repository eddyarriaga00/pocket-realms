// The night Elias carried the baby, remembered at supper and on the road.
import assert from 'node:assert/strict';
import {startCarry,keepCarry,endCarry,nightTale,breachWarning,roadTrick,useTrick} from '../js/eclipse/night-carry.js';

const story=(said={},extra={})=>({campaign:true,edition:1,mode:'standard',dawn:{},age:12,step:7,child:{said},...extra});
const reload=c=>JSON.parse(JSON.stringify(c));

// A throw on a finished leg survives a reload. An unfinished leg does not count.
let c={};
startCarry(c,0);keepCarry(c,true);c=reload(c);
startCarry(c,1);keepCarry(c,false);endCarry(c);
assert.equal(c.said.carry,'bell');assert.equal(c.carry,undefined);
c={};startCarry(c,0);c=reload(c);/* threw, then left before the checkpoint */startCarry(c,0);endCarry(c);
assert.equal(c.said.carry,'quiet');
// An older save already past the handover proves nothing either way.
for(const threw of [false,true]){
  c={said:{door:'still'}};startCarry(c,2);keepCarry(c,threw);endCarry(c);
  assert.deepEqual(c,{said:{door:'still'}});
}
// Reaching the door again never rewrites the answer.
c={};startCarry(c,0);keepCarry(c,true);endCarry(c);keepCarry(c,false);endCarry(c);
assert.equal(c.said.carry,'bell');

// Supper: each real memory gets a page, nothing is invented.
assert.deepEqual(nightTale(story()),[]);
for(const carry of ['constructor','__proto__',['bell'],{},null]){
  const f=story({carry,door:['still'],toldNight:true});
  assert.deepEqual(nightTale(f),[]);
  assert.equal(roadTrick(f),null);
}
assert.deepEqual(nightTale({campaign:true,edition:1}),[]);
assert.equal(nightTale(story({door:'river'})).length,1);
assert.match(nightTale(story({door:'river'}))[0][2],/won’t remember.*downriver/);
const both=nightTale(story({carry:'quiet',door:'still'}));
assert.equal(both.length,2);assert.match(both[0][2],/to the cottage, I let the bell hang quiet/);assert.match(both[1][2],/held the bolt/);
assert.match(nightTale(story({carry:'bell'}))[0][2],/where you aren’t/);

// The road needs the whole supper, the right year and the story edition.
assert.equal(roadTrick(story({carry:'bell',toldNight:true})),'bell');
assert.equal(roadTrick(story({carry:'quiet',toldNight:true})),'quiet');
for(const f of [story({carry:'bell'}),story({door:'river',toldNight:true}),
  story({carry:'bell',toldNight:true},{mode:'hardcore'}),
  story({carry:'bell',toldNight:true},{edition:undefined}),
  story({carry:'bell',toldNight:true},{campaign:false}),
  story({carry:'bell',toldNight:true},{age:15}),
  story({carry:'bell',toldNight:true},{step:3}),
  story({carry:'bell',toldNight:true},{away:true}),
  story({carry:'bell',toldNight:true},{dawn:undefined})])assert.equal(roadTrick(f),null);

assert.match(breachWarning(story({door:'river'})),/fooled it with a bell/);
assert.match(breachWarning(story({door:'still'})),/don’t answer/);
assert.equal(breachWarning(story()),'');
assert.equal(breachWarning(story({door:'still'},{mode:'hardcore'})),'');

// The two lessons change the fight differently, once, however fast you tap.
const wolf=()=>({x:100,y:120,t:4,state:'crouch',st:.2,kx:5,ky:5});
let w=wolf(),p={x:80,y:144,stam:20};
assert.ok(useTrick('bell',w,p));
assert.deepEqual([w.state,w.stun,w.face,p.stam],['recover',2.6,1,20]);
assert.equal(w.st,0);
assert.equal(w.listenUntil,6.6);
assert.ok(Number.isFinite(w.listenYaw));
w.stun=1;assert.equal(useTrick('bell',w,p),false);assert.equal(w.stun,1);
w=wolf();p={x:80,y:144,stam:20};
assert.ok(useTrick('quiet',w,p));
p.x=11;p.y=17;
assert.deepEqual([w.scentX,w.scentY,w.scentUntil],[80,144,8]);
assert.ok(Number.isFinite(w.scentAngle));
assert.deepEqual([w.state,w.st,w.stun,p.stam],['stalk',4,undefined,100]);
assert.equal(useTrick('quiet',w,p),false);
assert.equal(useTrick('bell',{...wolf(),dead:true},p),false);
console.log('night carry checks passed');
