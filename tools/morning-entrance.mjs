// Lily's first-morning walk: clear path, steady pace, settled mark and framing.
import assert from 'node:assert/strict';
import {MORNING_WALK,morningEntrance,morningFraming,TABLE_WALK,TABLE_SETTLE,tableStep} from '../js/eclipse/household.js';
import {humNotes} from '../js/eclipse/red-post.js';
import {chapterLayout} from '../js/eclipse/interiors.js';
const settled={x:4.45,z:4.104,yaw:-.37};
// Reuse only the caller's walker. Retained samples and unrelated state stay intact.
const walker={name:'Lily'},start=morningEntrance(0),saved={...start};
for(const t of [0,.25,3,5,MORNING_WALK,9,1,0]){
  assert.equal(morningEntrance(t,walker),walker);
  assert.deepEqual(walker,{name:'Lily',...morningEntrance(t)});
}
assert.deepEqual(start,saved);
const layout=chapterLayout('keeperHome',{step:5,campaign:true,edition:1});
for(const t of [MORNING_WALK,MORNING_WALK+9,Infinity]){
  const w=morningEntrance(t);
  for(const k in settled)assert.ok(Math.abs(w[k]-settled[k])<1e-9,k);
  assert.equal(w.pace,0);assert.ok(w.arrived);
}
assert.ok(morningEntrance(0).z>9&&Math.abs(morningEntrance(0).x-7)<1e-9,'starts on the door mat');
assert.ok(MORNING_WALK>4&&MORNING_WALK<7,'walk length '+MORNING_WALK);
for(const hz of [20,30,60,120]){
  let last=morningEntrance(0);
  for(let i=1;i/hz<MORNING_WALK+.2;i++){
    const w=morningEntrance(i/hz);
    const step=Math.hypot(w.x-last.x,w.z-last.z);
    assert.ok(step<=1.35/hz+1e-6,'jump at '+i/hz);
    assert.ok(Math.abs(step*hz-(w.pace+last.pace)/2)<.12,'feet out of step with travel at '+i/hz);
    const turn=Math.abs(Math.atan2(Math.sin(w.yaw-last.yaw),Math.cos(w.yaw-last.yaw)));
    assert.ok(turn*hz<6.5,'turn snaps at '+i/hz);
    for(const [id,x,z,width,depth] of layout.pieces){
      const gap=Math.hypot(Math.max(Math.abs(w.x-x)-width/2,0),Math.max(Math.abs(w.z-z)-depth/2,0));
      // She finishes close to the table's far edge, ready to reach across it.
      assert.ok(gap>(id==='supper'?.1:.2),id+' clipped at '+i/hz);
    }
    last=w;
  }
}
console.log('entrance path, pace and settled mark passed');

// Project heads and cups through the same orbit and lens as the renderer.
// The renderer scales authored camera height by PS; distances are world units.
const {readFileSync}=await import('node:fs');
const world=readFileSync(new URL('../js/r3d/world3d.js',import.meta.url),'utf8');
const PS=Number(world.match(/const PS = ([\d.]+)/)[1]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const unit=a=>a.map(v=>v/Math.hypot(...a));
function screen(shot,aspect,p){
  const tgt=[shot.at.x,shot.y*PS,shot.at.y];
  const back=[Math.sin(shot.yaw)*Math.cos(shot.pitch),Math.sin(shot.pitch),Math.cos(shot.yaw)*Math.cos(shot.pitch)];
  const eye=tgt.map((v,i)=>v+back[i]*shot.dist);
  const right=unit([back[2],0,-back[0]]);
  const up=[back[1]*right[2]-back[2]*right[1],back[2]*right[0]-back[0]*right[2],back[0]*right[1]-back[1]*right[0]];
  const d=sub(p,eye),depth=-dot(d,back),half=Math.tan((aspect<1?60:48)*Math.PI/360);
  return {x:dot(d,right)/depth/half/aspect,y:dot(d,up)/depth/half,depth,eye};
}
for(const aspect of [390/844,844/390,4/3]){
  for(let t=0;t<=MORNING_WALK+2;t+=1/30){
    const w=morningEntrance(t),shot={at:{},y:1.12,fitAspect:0};
    morningFraming(shot,w,t,{x:0,y:0},aspect>1);
    const {eye}=screen(shot,aspect,[0,0,0]);
    assert.ok(eye[0]>.2&&eye[0]<13.8&&eye[2]>.2&&eye[2]<9.8,'lens left the room at '+t);
    // The child and cups hold until the push-in. The close-up is Lily and the flask.
    const wideShot=t<=MORNING_WALK-.3;
    for(const [name,p] of [['Lily',[w.x,1.05,w.z]],...(t>MORNING_WALK-1.5?[['flask',[4.326,.95,4.37]]]:[]),
      ...(wideShot?[['child',[4.3,1.15,5.99]],['cup',[4.43,.9,5.725]],['cup',[4.36,.9,5.28]]]:[])]){
      const s=screen(shot,aspect,p);
      assert.ok(s.depth>0&&Math.abs(s.x)<.95&&Math.abs(s.y)<.95,
        name+' left the frame at '+t.toFixed(2)+' aspect '+aspect.toFixed(2)+' '+s.x.toFixed(2)+','+s.y.toFixed(2));
    }
  }
  const end={at:{},y:1.12};
  morningFraming(end,morningEntrance(Infinity),MORNING_WALK+2,{x:10,y:20},aspect>1,1);
  assert.deepEqual([end.at.x,end.at.y,end.yaw,end.pitch,end.dist,end.y].map(v=>+v.toFixed(6)),[14.4,24.25,-1.35,.38,1.43,1.12]);
}
console.log('walk framing passed');

// Run the shipped scene and per-frame blocks from game.js against stubs.
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const game=read('../js/game.js'),rig=read('../js/r3d/character.js');
function between(text,from,to){
  const a=text.indexOf(from),b=text.indexOf(to,a);
  assert.ok(a>=0&&b>a,'missing '+from);return text.slice(a,b);
}
const gesture=new Function('G','shot','return '+between(world,'G.gentle?2:shot?.elapsed','); /*').replace(/\);[\s\S]*/,''));
function scene({line=0,gentle=false,choices={},early=true,width=390,height=844,largeText=false}={}){
  const lily={name:'Lily'},room={x:10,y:20,L:{house:{people:[lily]}}};
  const P={x:440,y:202,stats:{lostForest:{line,step:5,child:{said:choices}}}};
  const G3={gentle},clock={t:0};
  const notes=[];
  const env={humNotes,setStance(){},ROOM:{inside:false,chapter:'keeperHome',enter(){},view:()=>room},P,T:1,G3,SET:{largeText},document:{hidden:false},sfx(id){if(humNotes.includes(id))notes.push(id)},
    innerWidth:width,gameHeight:height,earlyTrail:()=>early,faceAngle:()=>'up',sceneSeconds:()=>clock.t,
    clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),MORNING_WALK,morningEntrance,morningFraming,TABLE_WALK,TABLE_SETTLE,tableStep};
  const make=(body,...args)=>new Function(...Object.keys(env),...args,body).bind(null,...Object.values(env));
  const meal=make(between(game,'function morningTea(){','// Both the short Supper route')+'return morningTea()')();
  const frame=make(between(game,"if(shot.action==='morningTea'){","if(shot.action==='winterCare'"),'shot','page');
  const shot=meal.roomShot;
  return {P,G3,room,lily,shot,meal,notes,at(t){clock.t=t;frame(shot,{});return gesture(G3,shot)}};
}
const onMark=a=>{for(const k in settled)assert.ok(Math.abs(a[k]-settled[k])<1e-9,k)};
{
  const s=scene(),before=structuredClone(s.P);
  s.meal.onPage(0);s.at(3);assert.deepEqual(s.room.L.house.people,[]);
  s.meal.onPage(1);
  assert.ok(s.shot.walk&&s.lily.z>9&&!s.lily.talking);
  assert.equal(s.at(0),0);assert.equal(s.at(MORNING_WALK),0);onMark(s.lily);assert.ok(s.lily.talking);
  for(let i=0;i<125;i++){
    s.at(MORNING_WALK+i/60);
    s.at(MORNING_WALK+i/60);
  }
  assert.deepEqual(s.notes,humNotes);
  assert.equal(s.at(MORNING_WALK+9),2);
  assert.deepEqual(s.P.stats,before.stats,'walk touched the save');
}
for(const options of [{line:1},{line:1,gentle:true}]){
  const s=scene(options);s.meal.onPage(1);
  assert.ok(!s.shot.walk&&s.lily.talking);onMark(s.lily);
  for(const t of [0,.3,5])assert.equal(s.at(t),2,'cold page 2 replays the slide');
  assert.deepEqual(s.notes,[]);
}
{
  const s=scene({gentle:true});s.meal.onPage(0);s.meal.onPage(1);onMark(s.lily);
  for(const t of [0,.3,5])assert.equal(s.at(t),2,'reduced motion replays the slide');
}
{
  const s=scene();s.meal.onPage(0);s.meal.onPage(1);s.at(1);s.G3.gentle=true;
  assert.equal(s.at(1.1),2);onMark(s.lily);
}
for(const [choices,early,key,want] of [[{turnedCup:true},true,'turned',true],[{lastSupper:'rag'},true,'cloth',true],
  [{lastSupper:'stool'},true,'stool',true],[{},false,'places',null]]){
  const s=scene({choices,early});s.meal.onPage(0);s.meal.onPage(1);s.at(MORNING_WALK+2);
  assert.equal(s.room.L.morningTea[key],want,key);onMark(s.lily);
}
console.log('live, cold, reduced motion and earlier-choice scene paths passed');

// The first page: a short walk to the cups before the hand goes out.
{
  const s=scene(),before=structuredClone(s.P.stats),mark=20+5.99;
  s.meal.onPage(0);assert.ok(s.shot.approach&&Math.abs(s.P.y-(20+6.85))<1e-9);
  let y=s.P.y;
  for(let i=0;i<=60;i++){
    s.at(i/60);assert.equal(s.shot.cupTime,0,'cup waits for the walk');
    assert.ok(s.P.y<=y+1e-9&&y-s.P.y<.03,'even steps north');y=s.P.y;
    assert.ok(s.shot.hand<=1e-9,'no hand while walking');
  }
  assert.ok(Math.abs(s.P.y-mark)<1e-9&&s.shot.pace<1e-9);
  s.at(TABLE_WALK+TABLE_SETTLE);assert.ok(s.shot.cupTime<1e-9);assert.ok(s.shot.hand>.999);
  s.at(TABLE_WALK+TABLE_SETTLE+1);assert.ok(Math.abs(s.shot.cupTime-1)<1e-9);
  s.meal.onPage(1);assert.ok(Math.abs(s.P.y-mark)<1e-9&&!s.shot.pace,'an early Continue leaves nobody mid-step');
  assert.deepEqual(s.P.stats,before,'walk touched the save');
  assert.equal(tableStep(9).z,5.99);
}
for(const options of [{gentle:true},{early:false}]){
  const s=scene(options);s.meal.onPage(0);assert.ok(!s.shot.approach);
  s.at(.5);assert.equal(s.shot.cupTime,.5,'no walk '+JSON.stringify(options));
}

// Captions sit at the top. These bounds guard the modelled head bone only;
// face extent, animation and real caption/footer boxes need a browser.
function walkFrames(width,height,largeText=false){
  const s=scene({width,height,largeText});s.meal.onPage(0);s.meal.onPage(1);
  const point=(x,h,z)=>{const p=screen(s.shot,width/height,[s.room.x+x,h,s.room.y+z]);return {x:p.x,y:(1-p.y)/2,depth:p.depth}};
  let last,top=1;
  for(let i=0;i<=(MORNING_WALK+2)*60;i++){
    s.at(i/60);
    const {eye}=screen(s.shot,width/height,[0,0,0]);
    assert.ok(eye[1]<2.4,'camera crossed the cottage ceiling on '+[width,height,i]);
    const head=point(s.lily.x,.84,s.lily.z),at=[width,height,(i/60).toFixed(2)].join(' ');
    assert.ok(head.depth>0&&Math.abs(head.x)<.95&&head.y<.75,'head left the frame '+at);
    if(last!=null)assert.ok(Math.abs(head.y-last)<.012,'head jumps in frame '+at);
    last=head.y;top=Math.min(top,head.y);
    if(i/60<=MORNING_WALK-.3)for(const [cx,cz] of s.room.L.morningTea.places){
      const cup=point(cx,.9,cz);
      assert.ok(cup.depth>0&&Math.abs(cup.x)<.95&&cup.y>0&&cup.y<.85,'cup left the frame '+at);
    }
  }
  return {s,top};
}
// WebKit large-text caption bottoms. Reserve room for hair and head motion.
for(const [w,h,edge] of [[568,320,119],[640,435,119],[720,540,178],[320,568,191],[435,640,167]]){
  const {top}=walkFrames(w,h,true);
  assert.ok(top*h>edge+18,'face under caption '+[w,h,top*h,edge]);
}
const sameShot=(a,b,why)=>{
  for(const k of ['yaw','pitch','dist','y'])assert.ok(Math.abs(a[k]-b[k])<1e-9,why+' '+k);
  for(const k of ['x','y'])assert.ok(Math.abs(a.at[k]-b.at[k])<1e-9,why+' at.'+k);
};
for(const [width,height,floor] of [[640,435,.355],[568,320,.38],[844,390,.365],[320,568,.3],[390,844,.3]]){
  const {s,top}=walkFrames(width,height);
  assert.ok(top>floor,[width,height,top].join(' '));
  const cold=scene({width,height,line:1});cold.meal.onPage(1);cold.at(0);
  sameShot(s.shot,cold.shot,'handoff differs from cold close-up:');
  // Reduced motion goes straight there, chosen before or during the walk.
  const still=scene({width,height,gentle:true});still.meal.onPage(0);still.meal.onPage(1);still.at(0);
  sameShot(still.shot,cold.shot,'reduced motion close-up:');
  const changed=scene({width,height});changed.meal.onPage(0);changed.meal.onPage(1);changed.at(1);
  changed.G3.gentle=true;changed.at(1.1);
  sameShot(changed.shot,cold.shot,'reduced motion mid-walk:');
}
// The lift fades out with height, without a step at either end.
let above=1;
for(const height of [435,480,500,550,580,581,620,720,759,760,800]){
  const {top}=walkFrames(900,height);
  assert.ok(top<=above+.002&&top>.24,'lift does not fade with height '+height+' '+top);
  if(height===581)assert.ok(above-top<.005,'step below full lift');
  if(height===760)assert.ok(above-top<.005,'step where lift ends');
  above=top;
}
console.log('caption headroom passed');

// Continue pressed mid-walk or mid-reach: the next page is the same one a
// reload builds, with no step, hand or saved choice left over.
for(const [when,t] of [['mid-walk',.5],['mid-reach',TABLE_WALK+TABLE_SETTLE+.5]]){
  const s=scene({choices:{turnedCup:true}}),before=structuredClone(s.P.stats);
  s.meal.onPage(0);s.at(t);
  assert.equal(s.shot.pace>0,when==='mid-walk');
  assert.equal(s.shot.cupTime>0,when==='mid-reach');
  s.meal.onPage(1);
  const cold=scene({choices:{turnedCup:true},line:1});cold.meal.onPage(1);
  assert.deepEqual([s.P.x,s.P.y,s.shot.pace,s.shot.id],[cold.P.x,cold.P.y,cold.shot.pace,cold.shot.id],when);
  assert.ok(s.shot.walk&&!s.shot.approach&&s.lily.z>9,when+' Lily still enters in order');
  s.at(MORNING_WALK+2);cold.at(0);
  sameShot(s.shot,cold.shot,when+' settles on the reload shot');onMark(s.lily);
  assert.deepEqual(s.P.stats,before,when+' touched the save');
}
console.log('early Continue passed');

// The shipped Resume story branch, stance handler and early-story guard,
// through the tea page callbacks and frames. Only their surroundings are stubs.
function resume({stance,line,mode,choices={}}){
  const classes=new Set(),button={classList:{toggle(){}},setAttribute(){},querySelector:()=>({})};
  let room;
  const f={campaign:true,edition:1,mode,step:5,age:12,line,away:true,dawn:{road:1},child:{done:true,said:choices}};
  const P={x:440,y:202,stats:{lostForest:f}};
  const nothing=()=>{},clock={t:0};
  let meal,entries=0;
  const env={P,T:1,humNotes,MORNING_WALK,morningEntrance,morningFraming,TABLE_WALK,TABLE_SETTLE,tableStep,SET:{},
    G3:{gentle:false},document:{hidden:false,body:{classList:{add:v=>classes.add(v),toggle:(v,on)=>on?classes.add(v):classes.delete(v)}}},
    ROOM:{inside:false,chapter:'keeperHome',enter(){entries++;room={x:10,y:20,L:{house:{people:[{}]}}}},view:()=>room},$:()=>button,
    SKATE:{},BUS:{},CAB:{},MONO:{},sprintLock:false,setSprint:nothing,childActive:()=>false,childBeat:nothing,childResume:nothing,
    useAction:()=>({resumeChapter:true}),raid:null,endRaid:nothing,releaseControls:nothing,rejoinTrail:g=>{g.away=false},
    keepToForest:nothing,markOf:nothing,setMark:nothing,beforeSword:()=>false,equip:nothing,forestGoal:nothing,
    renderQuest:nothing,renderUsePrompt:nothing,save:nothing,faceAngle:nothing,sfx:nothing,sceneSeconds:()=>clock.t,
    innerWidth:390,gameHeight:844,clamp:(v,a,b)=>Math.max(a,Math.min(b,v))};
  const code=between(game,'function stanceBlocked()','let stanceHold')+
    between(game,'function earlyTrail(f){','function earlyDetour')+
    between(game,'function clearChimeView(f){','function stageGoal(){')+
    between(game,'function morningTea(){','// Both the short Supper route')+
    'let trailOwner,qtCache;\nfunction showForest(){open(morningTea())}\n'+
    'return {setStance,resume(a){'+between(game,'  if(a.resumeChapter){','  if(a.roadTrick){')+'}}';
  const world=new Function(...Object.keys(env),'open',code)(...Object.values(env),v=>{meal=v});
  const play=()=>{
    world.setStance(stance);
    assert.equal(P.stance,stance);assert.ok(classes.has('crouched'));
    f.away=true;world.resume({resumeChapter:true});
    meal.onPage(f.line);
    for(const t of [0,MORNING_WALK,MORNING_WALK+2]){
      clock.t=t;new Function(...Object.keys(env),'shot','page',
        between(game,"if(shot.action==='morningTea'){","if(shot.action==='winterCare'"))(...Object.values(env),meal.roomShot,{});
    }
  };
  return {P,f,classes,play,entries:()=>entries};
}
const dawnChoices={turnedCup:true,lastSupper:'stool',lamp:'far'};
for(const stance of ['crouch','crawl'])for(const line of [0,1])for(const mode of ['standard',undefined,'hardcore']){
  const s=resume({stance,line,mode,choices:{...dawnChoices}}),low=mode==='hardcore';
  // Twice: an interrupted tea can be stepped away from and reentered.
  for(const visit of [1,2]){
    s.play();
    assert.equal(s.entries(),visit);
    assert.equal(s.P.stance,low?stance:'',[stance,line,mode,visit].join(' '));
    assert.equal(s.classes.has('crouched'),low);
    assert.equal(s.f.line,line);assert.deepEqual(s.f.child.said,dawnChoices);
  }
}
console.log('Resume story releases low poses, keeps Hardcore, page and dawn choices');

// Stride: the rig's gait mix must cover the same floor as the path does.
const number=(text,pattern)=>Number(text.match(pattern)[1]);
const scale=number(world,/indoorScale\(y\/TS\):([\d.]+)\):1\)\); r\.position/);
assert.equal(scale,number(world,/a\.pace\/PS\*\.8\/actor\.height\/([\d.]+)/),'stride ignores the rig scale');
const walk=number(rig,/Walk_Loop:([\d.]+),Jog/),jog=number(rig,/Jog_Fwd_Loop:([\d.]+),Sprint/);
const height=number(world,/lily=relation\('Lily',4,([\d.]+)/);
const full=morningEntrance(MORNING_WALK/2).pace,sp=full/PS*.8/height/scale;
const mix=Math.max(0,Math.min(1,(sp-1.5)/2.1)),cadence=sp/(walk+(jog-walk)*mix);
assert.ok(cadence>.72&&cadence<1.5,'cadence clamps, feet would slide: '+cadence);
assert.ok(mix<.1,'walk turns into a jog: '+mix);
console.log('stride scaling passed');

// Walk the available approach from both the old west marker and the
// current paving. The player uses a radius of 4px on a 16px tile.
const {teaRoute,teaShot}=await import('../js/eclipse/tea-walk.js');
let tested=0;
for(let i=-16;i<=26;i++)for(let j=-16;j<=16;j++){
  let x=439.5+i/10,z=210.5+j/10;
  if(Math.max(Math.abs(i),Math.abs(j))<=7||
    Math.min(Math.hypot(i,j),Math.hypot(i-9,j))>16.25)continue;
  for(const point of teaRoute(x,z)){
    const dx=point.x-x,dz=point.z-z;
    for(let k=0;k<=50;k++){
      const gap=Math.max(Math.abs(x+dx*k/50-439.5),Math.abs(z+dz*k/50-210.5));
      assert.ok(gap>=.7-1e-8,'crossed the lamp from '+[i,j]);
    }
    x=point.x;z=point.z;
  }
  assert.ok(Math.hypot(x-439.43,z-211.21)<.002);
  for(const wide of [true,false]){
    const camera=teaShot({reach:1},x,z,wide);
    assert.ok(camera.dist>1.5&&Number.isFinite(camera.at.y));
  }
  tested++;
}
console.log(tested+' clear approaches to the flask peg');
