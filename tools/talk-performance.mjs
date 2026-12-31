// node tools/talk-performance.mjs — conversation acting on the shipped hero and Elias rigs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
const vendor=new URL('../js/vendor/',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent(`
export async function resolve(s,c,n){
  if(s==='three')return {url:'${vendor}three.module.min.js',format:'module',shortCircuit:true};
  if(s.startsWith('three/addons/'))return {url:'${vendor}addons/'+s.slice(13),format:'module',shortCircuit:true};
  return n(s,c);
}
export async function load(u,c,n){return n(u,u.includes('/js/')?{...c,format:'module'}:c)}`));
globalThis.self=globalThis.window=globalThis;
const T=await import('three');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
GLTFLoader.prototype.loadAsync=function(url){
  const b=fs.readFileSync(new URL('../'+url,import.meta.url));
  return new Promise((ok,no)=>this.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',ok,no));
};
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
const pen=new Proxy({},{get:()=>()=>pen,set:()=>true});
globalThis.Path2D=class {};
globalThis.document={createElement:()=>({getContext:()=>pen})};
const {loadCharacters,makeCharacter,animate}=await import('../js/r3d/character.js');
const warn=console.warn;console.warn=()=>{};
await loadCharacters('models/');console.warn=warn;

const looks=[...[1,2,3,4,5,6].map(avatar=>({avatar,age:18,arms:true})),{avatar:1,age:18,relation:'Elias',sword:false}];
const joints=['head','spine003','upper_armL','forearmL','handL','upper_armR','forearmR','handR'];
const q=(ch,n)=>ch.bones['DEF-'+n].quaternion.clone().normalize();
const make=look=>{const ch=makeCharacter(look);ch.t=1;ch.blinkT=1e9;return ch};
function run(ch,secs,state,hz=60,each){
  for(let i=0;i<Math.round(secs*hz);i++){animate(ch,1/hz,typeof state==='function'?state(i/hz):state);each?.(i/hz)}
}
/* a recorded line: syllables, a short stutter, then real pauses */
const line=t=>{const u=t%3.4;return u>2.3||u>1.1&&u<1.22?0:.25+.45*Math.abs(Math.sin(u*9))};
const spoken=t=>({perform:true,talk:true,speech:line(t),voiceLevel:line(t)});
const deg=r=>r*180/Math.PI;
const reports=[];
for(const look of looks){
  const who=look.relation||'hero '+look.avatar;
  const ch=make(look),still=make(look);
  run(ch,1,{perform:true});run(still,1,{perform:true});
  assert.ok(!ch.acts.Idle_Talking_Loop?.weight,'principal never plays the looping talk clip');

  // Motion is visible, continuous and never repeats on a short period.
  let prev,snap=0,reachMost=0,lifted=new Set();const trace=[];
  run(ch,24,spoken,60,t=>{
    const now=joints.map(n=>q(ch,n));
    if(prev)now.forEach((v,i)=>{const d=deg(v.angleTo(prev[i]));if(d>snap){snap=d;globalThis.worst=[joints[i],t.toFixed(2),ch.act.gesture,JSON.stringify(ch.act.x,(k,v)=>v&&v.toFixed?+v.toFixed(2):v)]}});
    prev=now;
    const x=ch.act.x;reachMost=Math.max(reachMost,x.bendL,x.bendR);
    lifted.add(ch.act.gesture);
    trace.push(x.bendL+x.bendR);
    if(look.sword!==false)assert.ok(Math.abs(x.bendR)<1e-6,who+' sword arm stays on its grip');
    assert.ok(x.bendL<2&&x.bendR<2&&Math.abs(x.nod)<.3&&Math.abs(x.yaw)<.3,who+' stays restrained');
  });
  if(snap>=6)console.log(worst);assert.ok(snap<6,who+' joint snap '+snap.toFixed(2));
  assert.ok(reachMost>.5,who+' visible gesture '+reachMost.toFixed(2));
  assert.ok(lifted.size>=3,who+' varied gestures '+[...lifted]);

  // A pause settles the hands; a 120 ms stutter does not.
  const s=make(look);run(s,1,{perform:true,speech:.5,talk:true});
  const up=s.act.x.bendL+s.act.x.bendR,phrase=s.act.gesture;
  run(s,.12,{perform:true,speech:0,talk:true});run(s,.3,{perform:true,speech:.5,talk:true});
  assert.equal(s.act.gesture,phrase,who+' stutter keeps the phrase');
  run(s,1.2,{perform:true,speech:0,talk:true});
  assert.ok(s.act.x.bendL+s.act.x.bendR<.04,who+' rests in a pause');

  // Interrupted, loading, then another speaker: ease down and listen.
  run(s,1,{perform:true,speech:.6,talk:true});
  let before=joints.map(n=>q(s,n)),jump=0;
  run(s,1.2,{perform:true,talk:true,voiceHold:true},60,()=>{
    const now=joints.map(n=>q(s,n));now.forEach((v,i)=>jump=Math.max(jump,deg(v.angleTo(before[i]))));before=now;
  });
  assert.ok(jump<6&&s.act.x.bendL+s.act.x.bendR<.04,who+' interruption');
  run(s,.5,{perform:true,talk:true,heard:.5,listening:true});
  assert.ok(!s.act.voiced,who+' yields the floor');

  // Uneven frames and a long stall stay finite and bounded.
  for(const dt of [0,1/120,.2,.004,1.5,.033,0,.5]){
    animate(s,dt,{perform:true,speech:.7,talk:true});
    for(const v of Object.values(s.act.x))assert.ok(Number.isFinite(v)&&Math.abs(v)<3.5,who+' stutter frame');
  }

  // Reduced motion and combat clear the layer at once, leaving no residue.
  for(const extra of [{gentle:true},{aim:1},{cast:true},{perform:false}]){
    run(s,.5,{perform:true,speech:.7,talk:true});
    animate(s,1/60,{perform:true,speech:.7,talk:true,...extra});
    assert.ok(Object.values(s.act.x).every(v=>v===0),who+' cleared for '+Object.keys(extra));
  }
  const g=make(look),h=make(look);
  run(g,3,{perform:true,gentle:true,talk:true});run(h,3,{gentle:true});
  for(const n of joints)assert.ok(q(g,n).angleTo(q(h,n))<1e-3,who+' gentle stays still '+n);

  // Seated and kneeling speakers keep their arms; staged hands stay staged.
  for(const extra of [{seated:1},{kneel:1},{hands:false},{chore:{work:'lantern',beat:1}},{testimony:'bram'}]){
    const p=make(look);run(p,2,{perform:true,speech:.7,talk:true,...extra});
    assert.ok(['L','R'].every(n=>p.act.x['bend'+n]===0&&p.act.x['flex'+n]===0),who+' arms held for '+Object.keys(extra));
  }

  // Walking and talking changes nothing below the waist, but the upper body still acts.
  const a=make(look),b=make(look);let slide=0,act=0;
  run(a,1,{perform:true,speed:1.07});run(b,1,{speed:1.07});
  const at=(c,n)=>c.bones['DEF-'+n].getWorldPosition(new T.Vector3());
  run(a,4,t=>({...spoken(t),speed:1.07}),60,t=>{
    animate(b,1/60,{speed:1.07,talk:true,speech:line(t)});
    a.root.updateMatrixWorld(true);b.root.updateMatrixWorld(true);
    for(const n of ['footL','footR','toeL','toeR'])if(a.bones['DEF-'+n])slide=Math.max(slide,at(a,n).distanceTo(at(b,n)));
    act=Math.max(act,deg(q(a,'forearmL').angleTo(q(b,'forearmL'))));
  });
  assert.ok(slide<1e-6,who+' foot slide '+slide);
  assert.ok(act>8,who+' walking gesture '+act.toFixed(1));

  // Listeners nod after the other speaker's phrases, irregularly, without moving their hands.
  const l=make(look);const nods=[];let last=-9;
  run(l,60,t=>({perform:true,listening:true,heard:line(t)}),60,t=>{
    if(l.act.nodAt!==last&&l.act.nodAt>0){last=l.act.nodAt;nods.push(t)}
    assert.equal(l.act.x.bendL+l.act.x.bendR,0,who+' listener hands');
  });
  const gaps=nods.slice(1).map((t,i)=>t-nods[i]);
  assert.ok(nods.length>=6&&nods.length<=17,who+' nods '+nods.length);
  assert.ok(new Set(gaps.map(v=>v.toFixed(1))).size>1,who+' metronome nod');
  for(const t of nods)assert.ok(line(t)===0,who+' nod answers a pause');
  reports.push({who,snap:+snap.toFixed(2),gestures:lifted.size,nods:nods.length,walkingForearm:+act.toFixed(1)});
}
// The field-book hand follows the line instead of its own loop.
{
  const ch=make({avatar:5,age:18,relation:'Ilsa',sword:false}),book={perform:true,testimony:'ilsa',talk:true,speed:0};
  const hand=()=>{ch.root.updateMatrixWorld(true);return ch.bones['DEF-handR'].getWorldPosition(new T.Vector3()).y};
  run(ch,2,{...book,speech:.9});const loud=hand();
  run(ch,2,{...book,speech:0});const quiet=hand();
  assert.ok(loud-quiet>.04,'field-book hand settles in a pause '+(loud-quiet).toFixed(3));
}
// Cast members carry themselves differently.
const signature=look=>{const ch=make(look);run(ch,6,spoken);return joints.map(n=>q(ch,n).toArray().map(v=>v.toFixed(2))).join()};
assert.equal(new Set(looks.map(signature)).size,looks.length);
// Every gesture, on every body: hands stay in front, on their own side and below the chin.
let closest=9;
for(const look of looks)for(const gesture of ['offer','beat','open','chest','point','weigh']){
  const ch=make({...look,sword:false,arms:false}),who=(look.relation||'hero '+look.avatar)+' '+gesture;
  run(ch,1,{perform:true});
  run(ch,.1,{perform:true,speech:.5,talk:true});
  const at=n=>{ch.root.updateMatrixWorld(true);return ch.bones['DEF-'+n].getWorldPosition(new T.Vector3())};
  run(ch,2,()=>{Object.assign(ch.act,{gesture,side:1,since:.5,size:1.1});return {perform:true,speech:.5,talk:true}});
  const hand=at('handL'),elbow=at('forearmL'),chest=at('spine003'),head=at('head'),hips=at('hips');
  closest=Math.min(closest,hand.z-chest.z);
  assert.ok(hand.z-chest.z>.12,who+' hand in front '+(hand.z-chest.z).toFixed(2));
  assert.ok(hand.x>-.04,who+' hand keeps its side '+hand.x.toFixed(2));
  assert.ok(hand.y<head.y-.06&&hand.y>hips.y-.05,who+' hand height '+[hand.y,hips.y,head.y].map(v=>v.toFixed(2)));
  assert.ok(Math.abs(elbow.x)>.14,who+' elbow clears the ribs '+elbow.x.toFixed(2));
  if(process.env.SHOW&&look.avatar===2)console.log(gesture,hand.toArray().map(v=>+v.toFixed(2)),'chest',chest.toArray().map(v=>+v.toFixed(2)),'head',+head.y.toFixed(2),'elbow',elbow.toArray().map(v=>+v.toFixed(2)));
}
// Both arms, every gesture and every handover between gestures, sampled on each frame.
const GEST=['offer','beat','open','chest','point','weigh','still'];
const worst={coat:9,across:9,face:9,hands:9,ribs:9},where={};
const note=(k,v,w)=>{if(v<worst[k]){worst[k]=v;where[k]=w}};
for(const look of looks){
  const who=look.relation||'hero '+look.avatar,ch=make({...look,sword:false,arms:false});
  const v={};for(const n of ['handL','handR','forearmL','forearmR','spine003','head'])v[n]=new T.Vector3();
  const sample=label=>{
    ch.root.updateMatrixWorld(true);
    for(const n in v)ch.bones['DEF-'+n].getWorldPosition(v[n]);
    for(const [n,s] of [['L',1],['R',-1]]){
      const hand=v['hand'+n],up=hand.y>v.spine003.y-.2;
      // A wrist in front of the body has to stay outside the coat (its front is about .20 ahead).
      if(Math.abs(hand.x)<.14&&hand.y>v.spine003.y-.2&&Math.abs(ch.act.x['bend'+n])>.8)note('coat',hand.z,who+' '+label+n);
      note('across',s*hand.x,who+' '+label+n);
      note('face',hand.distanceTo(v.head),who+' '+label+n);
      if(up&&Math.abs(ch.act.x['bend'+n])>.5)note('ribs',s*v['forearm'+n].x,who+' '+label+n);
    }
    note('hands',v.handL.distanceTo(v.handR),who+' '+label);
  };
  run(ch,1,{perform:true});
  run(ch,.1,{perform:true,speech:.5,talk:true});
  for(const side of [1,-1])for(const from of GEST)for(const to of GEST){
    for(const gesture of [from,to])run(ch,.7,()=>{Object.assign(ch.act,{gesture,side,since:.5,size:1.12});return {perform:true,speech:.5,talk:true}},60,()=>sample((side>0?'left ':'right ')+from+'>'+gesture+' '));
  }
}
if(process.env.SHOW)console.log(worst,where);
assert.ok(worst.coat>.17,'wrist sinks into the coat '+worst.coat+' '+where.coat);
assert.ok(worst.across>-.05,'hand keeps its side '+worst.across+' '+where.across);
assert.ok(worst.face>.14,'hand clears the face '+worst.face+' '+where.face);
assert.ok(worst.hands>.09,'hands apart '+worst.hands+' '+where.hands);
assert.ok(worst.ribs>.11,'elbow clears the ribs '+worst.ribs+' '+where.ribs);

// Leaving and rejoining the layer mid-gesture, on the real rig.
for(const [label,extra] of [['far detail',{}],['jump',{air:true}],['crouch',{crouch:true}],['dance',{dance:true}],['seated',{seated:1}],['occupied hands',{hands:false}]]){
  const ch=make(looks[1]),talk={perform:true,speech:.7,talk:true};
  run(ch,1,talk);
  const bend=()=>Math.abs(ch.act.x.bendL)+Math.abs(ch.act.x.bendR);
  let prev=bend(),step=0;const from=prev;
  assert.ok(from>.4,'mid-gesture '+label);
  const track=()=>{step=Math.max(step,Math.abs(bend()-prev));prev=bend()};
  ch.lodLo=label==='far detail';
  run(ch,.8,{...talk,...extra},60,track);
  assert.ok(step<from*.4,label+' snapped '+step.toFixed(2)+' of '+from.toFixed(2));
  assert.ok(bend()<.03,label+' lets go '+bend().toFixed(2));
  ch.lodLo=false;step=0;
  run(ch,1,talk,60,track);
  assert.ok(step<.2&&bend()>.4,label+' recovers '+step.toFixed(2)+' '+bend().toFixed(2));
}

// The world3d wiring itself: who speaks, who yields and whose hands are busy.
{
  const world=fs.readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
  const from=world.indexOf('    // Heroes and named people act out'),to=world.indexOf('    /* Footing.',from);
  assert(from>0&&to>from);
  const wire=new Function('c','e','hero','st','look','G','voiceFrame','frameChild','animate','dt','staged','cutToMark','gazeAt','ch',
    'const onFoot=false;'+world.slice(from,world.indexOf('keepsake:',from))+'});');
  const send=(frame,st={},rig={c:{},e:{voiceRole:'Elena'}},eclipse=true)=>{
    let out;wire(rig.c,rig.e,false,st,{},{eclipseTerrain:eclipse,hitStop:0},frame,null,(_,__,v)=>out=v,1/60,false,false,null);return out;
  };
  const elena={c:{},e:{voiceRole:'Elena'}},elias={c:{},e:{voiceRole:'Elias'}};
  const a=make({avatar:5,age:18,relation:'Elena',sword:false}),b=make(looks[6]);
  const turn=(frame,secs)=>run(a,secs,()=>send(frame,{talk:true},elena),60,()=>animate(b,1/60,send(frame,{talk:true},elias)));
  turn({speaker:'Elena',level:.6},1.5);assert.ok(a.act.voiced&&!b.act.voiced,'Elena has the floor');
  turn({speaker:'Elias',level:.6},1.5);assert.ok(!a.act.voiced&&b.act.voiced,'handed to Elias');
  assert.ok(Math.abs(a.act.x.bendL)+Math.abs(a.act.x.bendR)<.03,'Elena yields her hands');
  turn({speaker:null,level:0},1);assert.ok(!a.act.voiced&&!b.act.voiced,'interrupted line');
  turn({speaker:'Narrator',level:.6},.5);assert.ok(!a.act.voiced&&!b.act.voiced,'narration');
  assert.equal(send(null,{unarmedScene:true}).hands,false);
  assert.equal(send(null,{snap:40}).hands,false);
  assert.equal(send(null,{snap:40,directed:true}).hands,true);
  assert.equal(send(null,{hands:false}).hands,false);
  assert.equal(send(null,{},{c:{},e:{voiceRole:'Elena'}},false).perform,false,'Classic');
  assert.equal(send(null,{},{c:{},e:{}}).perform,false,'crowd');
  assert.ok(world.includes('hands:!entry.load?.held,'),'deliveries hold their load');
  assert.ok(world.includes('principal:true,hands:!sale,'),'a sale keeps both palms');
}
console.table(reports);
console.log('talk performance ok');
