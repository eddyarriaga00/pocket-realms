import {shoreDeeds} from '../js/eclipse/deeds.js';
// The stool answer and its echo: selection, reloads, stillness and framing.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as module from 'node:module';
import {runInNewContext} from 'node:vm';

const vendor=new URL('../js/vendor/',import.meta.url);
function resolve(spec,context,next){
  if(spec==='three')return {url:new URL('three.module.min.js',vendor).href,shortCircuit:true};
  if(spec.startsWith('three/addons/'))return {url:new URL('addons/'+spec.slice(13),vendor).href,shortCircuit:true};
  return next(spec,context);
}
if(module.registerHooks)module.registerHooks({resolve});
else module.register('data:text/javascript,'+encodeURIComponent(
  'const vendor='+JSON.stringify(vendor.href)+';export '+resolve));
const T=await import('three');
const {performWedge,restWedge,STOOL,SHORT_LEG}=await import('../js/r3d/supper-wedge.js');
const {CHILD,supperPose}=await import('../js/eclipse/childhood.js');
const read=path=>readFileSync(new URL('../js/'+path,import.meta.url),'utf8');
const game=read('game.js'),world=read('r3d/world3d.js');
const slice=(from,to)=>{const a=game.indexOf(from),b=game.indexOf(to,a);assert.ok(a>=0&&b>a,from);return game.slice(a,b)};

// Which answers stage the wedge, fresh and after a reload.
const conversation=slice('function childConversation(','\n  const post=b.mid')+'\n  if(part==="nightTale")return tale();\n  if(part==="answerReply")return answer();\n  return tell();\n}';
const supper=CHILD.find(b=>b.key==='lastSupper');
function talk(said,part,choice,active=true){
  const pages=[],CH={meal:{}},c={said:said&&{lastSupper:said}};
  runInNewContext(conversation+';childConversation(b,c,part)',{shoreDeeds,b:supper,c,part,CH,
    P:{stats:{lostForest:{}},look:{}},T:16,earlyTrail:()=>active,sfx(){},childNext(){},
    supperMemory:()=>'',supperPages:p=>p,nightTale:()=>[['home','Elias','night']],
    childScene(lines,choices,done,age,id){pages.push(id);if(choices)done(choice);else done()}});
  return {pages,meal:CH.meal};
}
assert.equal(talk(undefined,'question','stool',false).meal.wedge,undefined);
let run=talk(undefined,'question','stool');
assert.ok(run.pages.includes('stoolWedge'));assert.equal(run.meal.wedge,'pass');assert.equal(run.meal.bird,undefined);
run=talk('stool','answerReply');
assert.ok(run.pages.includes('stoolWedge'));assert.equal(run.meal.wedge,'finished');
run=talk('stool','nightTale');
assert.deepEqual(run.pages,['nightTale']);assert.equal(run.meal.wedge,'finished');
for(const [said,part,choice] of [[undefined,'question','rag'],['rag','answerReply'],['rag','nightTale'],[undefined,'question',undefined]]){
  run=talk(said,part,choice);
  assert.equal(run.meal.wedge,undefined);assert.ok(!run.pages.includes('stoolWedge'));
}

// Only the remembered stool answer reaches the dawn room.
const flag=game.match(/stool:earlyTrail\(f\)&&said\?\.lastSupper==='stool'/);assert.ok(flag);
for(const said of [undefined,{},{lastSupper:'rag'},{lastSupper:'stool'}])
  assert.equal(runInNewContext('({'+flag[0]+'})',{said,earlyTrail:()=>true,f:{}}).stool,said?.lastSupper==='stool');
const place=world.match(/restWedge\(F,(.+)\);/)[1];
for(const [L,frameChild,want] of [[{},null,null],[{},{tea:{}},null],[{morningTea:{}},null,null],
  [{morningTea:{stool:true}},null,'morning'],[{},{tea:{wedge:'pass'}},'supper']])
  assert.equal(runInNewContext(place,{L,frameChild}),want);

// Reduced motion holds one handover frame; a held answer stays finished.
const camera=slice("      if(page.scenePart==='stoolWedge'","      if(page.scenePart==='jarSong'");
function elapsed(wedge,gentle,page={scenePart:'stoolWedge'}){
  return runInNewContext('(function(){'+camera+'}).call(self)',{innerWidth:435,gameHeight:640,self:{gentle},page,supperPose,performance,CH:{el:{},meal:{wedge}},
    ROOM:{inside:true,view:()=>({x:0,y:0})},sceneSeconds:p=>p.visibleTime||0,document:{hidden:false},sfx(){}}).elapsed;
}
assert.equal(elapsed('pass',true),1.25);assert.equal(elapsed('pass',true,{scenePart:'stoolWedge',visibleTime:3}),1.25);
assert.equal(elapsed('pass',false,{scenePart:'stoolWedge',visibleTime:2}),1.44);
assert.equal(elapsed('pass',false),0);assert.equal(elapsed('finished',false),3.6);assert.equal(elapsed('finished',true),3.6);

// The same break tables drive the voice, speaker name and pose checks.
const {CAST_CUES}=await import('../js/eclipse/cast-cues.js');
for(const [id,part,poses] of [['supper-owl','flourBird',[1.03,1.25]],['supper-paper','stoolWedge',[.08,.68,2.24]]]){
  const cue=CAST_CUES[id];
  assert.equal(cue.text,supper.reply[id==='supper-owl'?'rag':'stool'][2]);
  assert.equal(cue.breaks.length,poses.length);
  cue.breaks.forEach(([at],i)=>assert.ok(Math.abs(supperPose(part,at)-poses[i])<.001));
  let last=0;
  for(let i=0;i<=1100;i++){
    const pose=supperPose(part,i/100);
    assert.ok(pose>=last-1e-6&&pose-last<.01);
    last=pose;
  }
}
const waiting={scenePart:'stoolWedge',visibleTime:8,voiceLine:{actionTime:0}};
assert.equal(elapsed('pass',false,waiting),0);
waiting.voiceLine.actionTime=5;
assert.equal(elapsed('pass',false,waiting),1.35);
waiting.voiceLine.actionTime=null;
assert.equal(elapsed('pass',false,waiting),1.35);

// Staging, with a stand-in two-bone rig. Real hand contact needs a browser.
const room={g:new T.Group()};room.g.position.set(10,-.18,20);
restWedge(room,null);assert.equal(room.wedge,undefined);
function rig(){
  const root=new T.Group(),bones={};
  for(const side of ['L','R']){
    const upper=new T.Object3D(),fore=new T.Object3D(),hand=new T.Object3D();
    upper.position.set(side==='L'?.12:-.12,.7,0);fore.position.y=.25;hand.position.y=.22;
    root.add(upper);upper.add(fore);fore.add(hand);
    Object.assign(bones,{['DEF-upper_arm'+side]:upper,['DEF-forearm'+side]:fore,['DEF-hand'+side]:hand});
  }
  return {ch:{root,bones}};
}
const hero=rig(),keeper=rig(),P={},elias={look:{},height:1};
const person=(actor,look,x,y,yaw)=>{
  const r=actor===P?hero:keeper;
  r.ch.root.position.set(x/16,room.g.position.y,y/16);r.ch.root.rotation.y=yaw;r.ch.root.updateMatrixWorld(true);
  return r;
};
const pose=t=>{performWedge({elapsed:t},room,person,P,{},elias,.016,16);room.g.updateMatrixWorld(true);hero.ch.root.updateMatrixWorld(true)};
const {stool,paper}=(pose(0),room.wedge);
const foot=()=>new T.Vector3(SHORT_LEG[0],.035,SHORT_LEG[1]).applyQuaternion(stool.quaternion).y;
const under=spot=>new T.Vector3(spot[0]+SHORT_LEG[0],0,spot[1]+SHORT_LEG[1]);
assert.ok(Math.abs(foot())<.003,'short leg starts on the floor');
let lastPaper,lastHand;const hand=new T.Vector3();
for(let t=0;t<=3.6;t+=1/240){
  pose(t);hero.ch.bones['DEF-handR'].getWorldPosition(hand);
  if(lastPaper){
    assert.ok(paper.position.distanceTo(lastPaper)<.03,'paper snaps at '+t);
    assert.ok(hand.distanceTo(lastHand)<.05,'hand snaps at '+t);
  }
  lastPaper=paper.position.clone();lastHand=hand.clone();
  if(t>2.5)assert.ok(Math.abs(foot()-.035)<.001,'stool moved while rocked');
}
assert.ok(paper.position.distanceTo(under(STOOL.supper))<1e-6);
// Leaving early or reloading later pages settles the same props.
pose(.4);restWedge(room,'supper');
assert.ok(paper.position.distanceTo(under(STOOL.supper))<1e-6&&Math.abs(foot()-.035)<.001);
restWedge(room,null);assert.ok(!stool.visible&&!paper.visible);

// The dawn stool is on screen, clear of the tabletop and the child.
restWedge(room,'morning');assert.ok(stool.visible&&paper.visible);
const table=new T.Box3(new T.Vector3(2.35,.72,4.22),new T.Vector3(5.85,.83,5.87));
const body=new T.Box3(new T.Vector3(4.1,0,5.82),new T.Vector3(4.48,1.05,6.16));
for(const [w,h] of [[390,844],[375,667],[844,390],[1280,720]])for(const hud of [false,true]){
  const wide=w>h,aspect=w/h,view=new T.PerspectiveCamera(wide?48:60,aspect,.3,600);
  const short=wide?Math.max(0,Math.min(1,(428-h)/90)):0;
  const y=1.24+(hud?wide?.49+.31*short:.07:-.17*short);
  const dist=2.48*(.66>aspect?Math.min(1.65,.66/aspect):1),aim=new T.Vector3(4.4,y*.64,5.48);
  view.position.set(Math.sin(1.97)*Math.cos(.32),Math.sin(.32),Math.cos(1.97)*Math.cos(.32)).multiplyScalar(dist).add(aim);
  view.lookAt(aim);view.updateMatrixWorld();
  for(const height of [.03,.2,.36]){
    const point=new T.Vector3(STOOL.morning[0],height,STOOL.morning[1]),screen=point.clone().project(view);
    assert.ok(Math.abs(screen.x)<.95&&Math.abs(screen.y)<.85,'off screen '+w+'x'+h);
    const ray=new T.Ray(view.position,point.clone().sub(view.position).normalize());
    for(const block of [table,body]){
      const hit=ray.intersectBox(block,new T.Vector3());
      assert.ok(!hit||hit.distanceTo(view.position)>view.position.distanceTo(point),'hidden '+w+'x'+h);
    }
  }
}
console.log('Supper wedge choices, reloads, reduced motion, motion and dawn framing passed.');
