// On Beat timing, its wiring, and the melee pose rules. node tools/melee-tempo.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {punchForm} from '../js/eclipse/boxing.js';
import {tempo,BEAT,beatPower} from '../js/eclipse/tempo.js';
import {cutContact,stroke,advanceStroke,registerContact,impact} from '../js/eclipse/contact.js';

const t=tempo();
const hit=(at,id='fist')=>t.land(at,id);
assert.equal(t.swing('fist',false),0);
hit(1);t.press(1+BEAT,'fist');
assert.equal(t.swing('fist',true),1,'a tap on the last beat frame counts');
hit(2);t.press(2.05,'fist');t.press(2.1,'fist');
assert.equal(t.swing('fist',true),2,'a second tap does not undo it');
for(let n=0;n<3;n++){hit(3+n);t.press(3.05+n,'fist');assert.equal(t.swing('fist',true),3,'capped')}
hit(7);t.press(7+BEAT+.02,'fist');
assert.equal(t.swing('fist',true),0,'late');
t.press(8,'fist');hit(8.1);t.press(8.15,'fist');
assert.equal(t.swing('fist',true),0,'mashing before contact earns nothing');
t.press(9,'fist');
assert.equal(t.swing('fist',true),0,'a blocked or missed blow never opens a beat');
hit(10);t.press(10.1,'blade');
assert.equal(t.swing('blade',true),0,'switching weapons breaks it');
hit(11,'blade');t.press(11.1,'blade');
assert.equal(t.swing('blade',false),0,'the combo lapsed');
hit(12,'blade');
assert.equal(t.swing('blade',true),0,'holding or buffered swings need their own tap');
hit(13,'blade');t.press(13.1,'blade');t.reset();
assert.equal(t.swing('blade',true),0,'an interruption clears it');
assert.ok(beatPower.every((n,i)=>!i||n>beatPower[i-1]));

const p={moving:false,stam:100,stats:{},angle:0};
for(const [id,form] of [['fist','jab'],['blade','']]){
  const plain=stroke(p,id,form,0),beat=Object.assign(stroke(p,id,form,0),{flow:3});
  for(const s of [plain,beat]){while(!advanceStroke(s,1/60));registerContact(s,'hit')}
  assert.equal(plain.age,beat.age,'the bonus never moves the contact frame');
  assert.ok(impact(beat).stop>impact(plain).stop&&impact(beat).kick>impact(plain).kick);
}

// The shipped input, stroke and damage functions, with the world stubbed out.
const game=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const source=name=>game.match(new RegExp(`^function ${name}\\((?:[^\\n]*\\}$|.*?^\\}$)`,'ms'))[0];
const names=['attack','doAttack','tickStroke','interruptStroke','fieldCombat','fieldTiming','exploringEclipse','meleeDamage','resolveMelee','beatCue'];
function world({mode='classic',wep='fist',foe={},...state}={}){
  const stub=new Proxy(function(){},{
    get:(_,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?[][k].bind([]):stub,apply:()=>undefined});
  const P={x:0,y:0,angle:0,atkCd:0,atkT:0,comboT:0,combo:0,dashT:0,buf:0,lvl:1,blade:1,stam:100,charge:0,hp:50,maxHp:50,wep,
    stats:{lostForest:{campaign:true,away:true,mode}}};
  const e={x:12,y:-5,hp:1e6,kx:0,ky:0,...foe};
  const log={hits:[],text:[],winded:false,counter:false,buzz:0};
  const scope={P,beat:tempo(),beatPower,stroke,advanceStroke,registerContact,impact,punchForm,Math:Object.assign(Object.create(Math),{random:()=>.99}),
    time:0,activeStroke:null,fieldForm:'',handBeat:0,handIndex:0,handIndexAfter:{},replyUntil:0,postPress:false,duel:null,boss:null,kitPlan:null,buildOn:false,
    started:true,paused:false,touchUI:false,FLOOR:2,enemies:[e],echoes:[],slashes:[],BLADE_DMG:[0,10],EL:{},clock:{},input:{},r3:true,
    CH:{},ROOM:{},G3:{},BUS:{},CAB:{},MONO:{},WHEEL:{},BALLOON:{},SKATE:{},rivals:{},
    HUNT:{press:()=>false,busy:()=>false},PK:{plunge:()=>false},PUZ:{strike(){}},
    defence:{answer:()=>null,take:()=>null,cancel(){}},
    fieldLinks:{start:()=>null,finish(){},reset(){}},
    BRAWL:{counter:()=>log.counter,finisher:()=>false,finisherTarget:()=>null},
    PARTY:{el:()=>null,talK:()=>1,resoAtk:()=>1},RELIC:{atk:()=>0,cr:()=>0,cdK:()=>0,atkK:()=>1,finK:()=>1},WISH:{dmgK:()=>1},
    WEP:{fist:{melee:1,dmg:10},blade:{melee:1}},curW:()=>({melee:1}),wepId:()=>P.wep,wornSword:()=>undefined,swordPerk:()=>({}),
    spend:()=>!log.winded,childActive:()=>false,inForestChapter:()=>false,onHorse:()=>false,winterGoal:()=>null,practice:()=>false,
    aimTarget:()=>e,intercept:()=>null,fieldLine:()=>true,wildFoe:q=>!q.tame,dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
    clamp:(x,a,b)=>Math.min(b,Math.max(a,x)),faceAngle:()=>0,bonus:()=>0,pathDmg:()=>1,path:()=>'',perk:()=>false,pdK:()=>1,
    damage:(q,n)=>{log.hits.push(n);q.hp-=n},float:(x,y,text)=>log.text.push(text),buzz:()=>log.buzz++,contactFeedback(){},
    ...state};
  const all=new Proxy(scope,{has:(_,k)=>k!=='source',get:(o,k)=>typeof k==='symbol'?undefined:k in o?o[k]:k in globalThis?globalThis[k]:stub});
  const fn=new Function('scope',`with(scope){${names.map(source).join('\n')}\nreturn {${names}}}`)(all);
  const step=()=>{
    const dt=1/60;
    scope.time+=dt;P.atkCd=Math.max(0,P.atkCd-dt);P.comboT=Math.max(0,P.comboT-dt);
    fn.tickStroke(dt);
    if(P.buf>0){P.buf-=dt;if(P.atkCd<=0)fn.doAttack()}
  };
  const until=test=>{for(let i=0;i<120;i++){if(test())return;step()}assert.fail('timed out')};
  const landed=()=>{const n=log.hits.length;until(()=>log.hits.length>n)};
  const ready=()=>until(()=>P.atkCd<=0);
  // Tap on the flash, then run until that follow-up lands.
  const onBeat=()=>{step();fn.attack();landed()};
  return {...fn,P,e,scope,log,step,until,landed,ready,onBeat};
}

// Actual damage, and the finisher's stagger only on eligible foes.
function chain(options){const w=world(options);w.attack();w.landed();w.onBeat();w.onBeat();return w}
const paced=world();
paced.attack();paced.landed();
for(let i=0;i<2;i++){paced.ready();for(let j=0;j<15;j++)paced.step();paced.attack();paced.landed()}
const timedRun=chain();
assert.equal(timedRun.log.hits[0],paced.log.hits[0]);
assert.ok(timedRun.log.hits[1]>paced.log.hits[1]&&timedRun.log.hits[2]>paced.log.hits[2]);
assert.ok(timedRun.log.text.includes('FLOW BREAK')&&!paced.log.text.length);
assert.equal(timedRun.e.stun,.6);
assert.ok(!paced.e.stun);
assert.ok(!chain({foe:{boss:true}}).e.stun);
assert.ok(!chain({foe:{tame:true}}).e.stun);

// Holding (no new tap) and an early buffered tap both swing, without a bonus.
for(const early of [false,true]){
  const w=world();w.attack();
  if(early){w.attack();assert.ok(w.P.buf>0);w.landed();w.landed()}
  else{w.landed();w.ready();w.doAttack();w.landed()}
  assert.equal(w.log.hits[1],paced.log.hits[1]);
  assert.equal(w.scope.activeStroke.flow,0);
}
// A tap on the flash that waits in the buffer keeps its bonus.
const queued=world();queued.attack();queued.landed();
assert.ok(queued.P.atkCd>0);queued.onBeat();
assert.equal(queued.scope.activeStroke.flow,1);

// A counter, a winded swing or an interruption drops an armed beat.
const drops={
  counter:w=>{w.log.counter=true;w.attack();w.log.counter=false},
  winded:w=>{w.ready();w.log.winded=true;w.attack();w.log.winded=false},
  winded_buffered:w=>{w.attack();w.log.winded=true;w.ready();w.step();w.log.winded=false},
  dash:w=>{w.attack();w.interruptStroke()},
};
for(const [name,drop] of Object.entries(drops)){
  const w=world();w.attack();w.landed();w.step();drop(w);
  w.ready();w.P.buf=0;w.attack();w.landed();
  assert.equal(w.scope.activeStroke.flow,0,name);
}

// Hardcore and riding stay untimed; sparring never reaches the beat.
for(const options of [{mode:'hardcore'},{}]){
  const w=world(options);if(!options.mode)w.P.riding=true;
  for(let i=0;i<3;i++){w.ready();w.attack();w.step()}
  assert.equal(w.scope.activeStroke,null);
  assert.ok(w.log.hits.length===3&&!w.log.text.length);
}
let presses=0;
const bout=world({rivals:{fighting:true,ring:{foe:{x:10,y:0}},strike(){}},beat:{...tempo(),press:()=>presses++},mode:'hardcore'});
bout.attack();assert.equal(presses,0);

// Poses: the pivot fades with planting weight, and the feet never jump.
const three=new URL('../js/vendor/three.module.min.js',import.meta.url).href;
registerHooks({resolve:(spec,context,next)=>spec==='three'?{url:three,shortCircuit:true}:next(spec,context)});
const T=await import('three');
const {hookPose,cutPose}=await import('../js/r3d/pose.js');
const root=new T.Group(),B={};
const bone=(n,parent,x,y,z)=>{const b=new T.Bone();b.position.set(x,y,z);parent.add(b);return B['DEF-'+n]=b};
const hips=bone('hips',root,0,1,0);
let spine=hips;for(const n of ['spine001','spine002','spine003'])spine=bone(n,spine,0,.15,0);
bone('head',spine,0,.3,0);
for(const [S,k] of [['L',1],['R',-1]]){
  bone('hand'+S,bone('forearm'+S,bone('upper_arm'+S,spine,.2*k,.1,0),0,.3,0),0,.28,0);
  bone('foot'+S,bone('shin'+S,bone('thigh'+S,hips,.12*k,0,0),0,-.48,.03),0,-.48,-.03);
}
const rest=Object.values(B).map(b=>[b,b.position.clone(),b.quaternion.clone()]);
function feet(form,u,planted){
  for(const [b,p,q] of rest){b.position.copy(p);b.quaternion.copy(q)}
  root.updateMatrixWorld(true);
  const ch={root,bones:B,gear:{},hookForm:form,hookD:1,hookT:1-u};
  hookPose(ch,0,1,planted,{flow:3,result:'hit'});
  root.updateMatrixWorld(true);
  return ['footL','footR'].map(n=>B['DEF-'+n].getWorldQuaternion(new T.Quaternion()));
}
const flat=feet('cross',.5,0);
for(const form of ['jab','cross','hook','body','rise','over']){
  let last=flat;
  for(let i=0;i<=100;i++){
    const now=feet(form,.5,i/100);
    now.forEach((q,n)=>assert.ok(q.angleTo(last[n])<.03,`${form} foot ${n} jumps at planting ${i}%`));
    last=now;
  }
}
assert.ok(feet('cross',.5,1)[1].angleTo(flat[1])>.3,'the planted back foot pivots');
// The blade follows the same contact point on a timed strike. Only
// anticipation and follow-through gain weight. Running owns the feet.
const sword=new T.Group();B['DEF-handR'].add(sword);
function cutAt(n,u,flow,speed=0){
  for(const [b,p,q] of rest){b.position.copy(p);b.quaternion.copy(q)}
  root.updateMatrixWorld(true);
  const ch={root,bones:B,gear:{sword},swingCut:n,swingD:1};
  cutPose(ch,1/60,speed,false,null,u,{flow,target:cutContact[n],result:u<cutContact[n]?null:'hit'});
  root.updateMatrixWorld(true);
  return {tip:sword.localToWorld(new T.Vector3(0,1,0)),foot:B['DEF-footR'].getWorldQuaternion(new T.Quaternion())};
}
for(const [n,u] of cutContact.entries()){
  const plain=cutAt(n,u,0),strong=cutAt(n,u,3),running=cutAt(n,u,3,3);
  assert.ok(plain.tip.distanceTo(strong.tip)<1e-5,'same contact point');
  assert.ok(strong.foot.angleTo(running.foot)>.1,'planted cut drives off the rear foot');
  assert.ok(running.foot.angleTo(flat[1])<1e-5,'keep the running stride');
  assert.ok(cutAt(n,u/2,0).tip.distanceTo(cutAt(n,u/2,3).tip)>.001,'stronger windup');
}
// Feed the actual creature renderer a push away from the player, then
// voluntary flight down that same lane. Knockback must not reverse the rig.
const renderer=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const renderBeast=new Function('T',`
  const G={started:true,P:{x:0,y:0}},scene=new T.Scene(),beasts=new Map(),TS=16;
  const trailAnimals={},frame=1,chunks=null,inShot=()=>true,gy=()=>0;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const lerpAng=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
  return ${renderer.match(/  function beast\(e, mk[\s\S]*?\n  }\n/)[0]}
`)(T);
for(const fps of [20,60,120]){
  const foe={kind:'wolf',kx:0,ky:0},make=()=>({mats:[],root:new T.Group(),tick(){}});
  let x=18;
  const frame=()=>renderBeast(foe,make,x,0,1/fps,0);
  for(let i=0;i<fps;i++)frame();
  foe.kx=120;
  for(let i=0;i<fps/2;i++){
    x+=foe.kx/fps;foe.kx*=Math.pow(.002,1/fps);
    const c=frame();
    assert.ok(c.sp<.01&&Math.sin(c.yaw)<-.99,'no sprint or spin during recoil');
  }
  foe.fear=1;
  for(let i=0;i<fps/2;i++){x+=50/fps;frame()}
  x+=50/fps;const fleeing=frame();
  assert.ok(fleeing.sp>1&&Math.sin(fleeing.yaw)>.95,'voluntary retreat still turns and runs');
}
console.log('On Beat input, damage, stagger, interruptions, footwork, sword contact and enemy recoil passed');
