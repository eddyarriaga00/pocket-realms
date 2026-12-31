// First supper framing: every page's heads and props stay between the
// subtitle and the button, on the real firstMeal() marks and three.js lens.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../js/vendor/three.module.min.js';
import {mealWalk,linenHeading,watchClearBand,firstMealPoints,fitFirstMeal,releaseFirstMeal,mealSpoonOffset} from '../js/r3d/first-meal.js';
import {chapterLayout} from '../js/eclipse/interiors.js';
import {deskGift} from '../js/eclipse/winter-memories.js';

const source=readFileSync(new URL('../js/game.js',import.meta.url),'utf8')
  .match(/function firstMeal\(\)\{[\s\S]*?\n\}\n/)[0];
function supper(forest,index){
  const view={x:100,y:100,L:chapterLayout('washHome',forest)};
  // Leo and Lily are the only speakers this page can name.
  view.L.house={people:['Daniel','Lily','Leo','Amelia'].map(name=>({name,x:7.87,z:3.58}))};
  const P={x:0,y:0,stance:'crouch',stats:{lostForest:forest}},ROOM={inside:false,chapter:'washHome',enter(){},view:()=>view};
  const firstMeal=new Function('ROOM','P','T','deskGift','faceAngle','watchClearBand','document','setStance',
    source+'return firstMeal;')(ROOM,P,16,deskGift,a=>a,()=>{},{getElementById:()=>null},s=>{P.stance=s});
  const take=firstMeal();
  take.onPage(index);
  assert.equal(P.stance,forest.mode==='hardcore'?'crouch':'','first supper posture');
  return {shot:take.roomShot,room:view};
}
// The same target, arm and fitAspect reach the story camera applies.
function lens({shot},w,h){
  const camera=new T.PerspectiveCamera(w<h?60:48,w/h,.3,600);
  const reach=shot.fitAspect>camera.aspect?Math.min(1.65,shot.fitAspect/camera.aspect):1;
  const d=shot.dist*reach,target=new T.Vector3(shot.at.x,shot.y*.64,shot.at.y);
  camera.position.set(target.x+Math.sin(shot.yaw)*Math.cos(shot.pitch)*d,
    target.y+Math.sin(shot.pitch)*d,target.z+Math.cos(shot.yaw)*Math.cos(shot.pitch)*d);
  camera.lookAt(target);camera.updateMatrixWorld();
  return camera;
}
const points=({shot,room},head=()=>null)=>
  firstMealPoints(shot,room,0,head,(x,y,z)=>new T.Vector3(x,y,z));

// width, height, subtitle bottom, button top: Duo both ways and short phones.
const screens=[[640,435,150,385],[640,435,185,385],[435,640,190,575],[435,640,245,575],
  [667,375,150,330],[568,320,140,278],[375,667,230,600],[320,568,240,505]];
for(const spoon of [undefined,0,1,2,3]){
  assert.deepEqual(mealSpoonOffset(spoon,2,false).map(Math.abs),[0,0,0],'spoon ends in its place '+spoon);
  assert.deepEqual(mealSpoonOffset(spoon,0,true).map(Math.abs),[0,0,0],'reduced motion '+spoon);
  assert.equal(mealSpoonOffset(spoon,0,false).some(v=>v),spoon!==3,'only an unfinished spoon moves '+spoon);
}
// Sweep the moving bowl of the spoon, including its radius, over the table.
for(const state of [0,1,2])for(let tick=0;tick<=90;tick++){
  const [dx,dy,dz]=mealSpoonOffset(state,tick/60,false);
  if(state!==2)assert.equal(dy,0,'sliding spoon stays on the wood');
  const x=dx-.301,z=dz+.49,r=.058;
  assert.ok(Math.hypot(x,z)>.199+r,'clear the pot');
  for(const col of [-.97,0,.97])for(const side of [-.49,.49]){
    assert.ok(Math.hypot(x-col,z-side)>.233+r,'clear the plates');
    assert.ok(Math.hypot(x-col-.318,z-side)>.074+r,'clear the cups');
  }
}
const forests=[];
for(const gift of [null,'share','both'])for(const spoon of [0,1,2,3])
  forests.push({step:10,age:12,edition:1,campaign:true,mode:'standard',household:{spoon},
    ...(gift&&{winter:{index:10,gift},household:{spoon,response:'help'}})});
assert.ok(forests.some(f=>deskGift(f)==='share')&&forests.some(f=>deskGift(f)==='both'),'earned gifts reach the desk');
for(const forest of forests)for(const index of [0,1,2]){
  const before=JSON.stringify(forest),take=supper(forest,index);
  assert.equal(JSON.stringify(forest),before,'framing never edits the save');
  for(const [w,h,top,bottom] of screens){
    const camera=lens(take,w,h),p=points(take),place=camera.position.clone();
    fitFirstMeal(camera,p,{top:top/h,bottom:bottom/h},take.shot.faces.length*2);
    const label=[w,h,top,index,deskGift(forest),forest.household.spoon].join(' ');
    assert.ok(camera.zoom>.55&&camera.zoom<=1,'lens '+camera.zoom+' '+label);
    assert.ok(camera.position.equals(place),'camera stays put');
    for(const point of p){
      const q=point.clone().project(camera),x=(q.x+1)*w/2,y=(1-q.y)*h/2;
      assert.ok(y>=top-.5&&y<=bottom+.5&&x>=0&&x<=w,`hidden at ${x|0},${y|0}: ${label}`);
    }
  }
}
// One camera through rotations, taller subtitles and page turns matches a
// fresh lens each time, and Skip hands back the ordinary projection.
{
  const camera=new T.PerspectiveCamera(48,1,.3,600);
  for(const [index,screen] of [[0,0],[1,1],[1,3],[2,2],[1,0],[0,7]]){
    const take=supper(forests.at(-1),index),[w,h,top,bottom]=screens[screen];
    const fresh=lens(take,w,h),band={top:top/h,bottom:bottom/h},faces=take.shot.faces.length*2;
    camera.fov=fresh.fov;camera.aspect=fresh.aspect;
    camera.position.copy(fresh.position);camera.quaternion.copy(fresh.quaternion);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    fitFirstMeal(camera,points(take),band,faces);
    fitFirstMeal(fresh,points(take),band,faces);
    assert.deepEqual(camera.projectionMatrix.elements,fresh.projectionMatrix.elements,'no carried lens '+index);
  }
  releaseFirstMeal(camera);
  const plain=new T.PerspectiveCamera(camera.fov,camera.aspect,.3,600);
  assert.equal(camera.zoom,1);
  assert.deepEqual(camera.projectionMatrix.elements,plain.projectionMatrix.elements,'Skip restores the lens');
}
// A strip too short for everything gives up props before faces.
for(const index of [0,1,2])for(const [w,h] of [[640,435],[435,640],[320,568]]){
  const take=supper(forests.at(-1),index),camera=lens(take,w,h),p=points(take);
  const faces=take.shot.faces.length*2,band={top:.5,bottom:.6};
  fitFirstMeal(camera,p,band,faces);
  for(const point of p.slice(0,faces)){
    const q=point.clone().project(camera),y=(1-q.y)/2;
    assert.ok(y>=band.top-.001&&y<=band.bottom+.001&&Math.abs(q.x)<=.941,`face hidden: ${w} ${h} ${index}`);
  }
}
// The reported frame: without the fit, Amelia is under the subtitle.
{
  const take=supper(forests.find(f=>deskGift(f)==='both'),1),camera=lens(take,640,435);
  const face=points(take)[3].project(camera);
  assert.ok((1-face.y)*435/2<185,'regression fixture still starts covered');
}
// A posed head is used. A rig left on an earlier mark is not.
{
  const take=supper(forests[0],1),[,x,z]=take.shot.faces[1];
  const posed=points(take,()=>new T.Vector3(100+x+.1,1.4,100+z));
  assert.equal(posed[2].x,100+x+.1);
  assert.equal(points(take,()=>new T.Vector3(0,1.4,0))[2].x,100+x);
}
for(const index of [0,1,2]){
  const {shot}=supper({...forests[0],mode:'hardcore'},index);
  assert.equal(shot.faces,undefined,'Hardcore lens unchanged');
  assert.equal(shot.props,undefined,'Hardcore is never refitted');
  assert.ok(!shot.linen,'Hardcore keeps the tub staging');
  if(index===2)assert.deepEqual([shot.at.x,shot.at.y,shot.y,shot.yaw,shot.pitch,shot.dist],
    [103.78,107.44,1.26,.48,.4,2.73]);
}
const dawn={campaign:true,dawn:true,age:12,step:10};
assert.equal(linenHeading(dawn,414.5,196.5),1.43);
for(const changes of [{mode:'hardcore'},{campaign:false},{step:11},{seen:{linen:'bridge'}}])
  assert.equal(linenHeading({...dawn,...changes},414.5,196.5),null);
assert.equal(linenHeading(dawn,415,196.5),null);
// Layout is read on resize only, and released with the dialogue.
{
  let notify,watched=0,gone=false,reads=0;
  globalThis.ResizeObserver=class{constructor(f){notify=f}observe(){watched++}disconnect(){gone=true}};
  const el=box=>({getBoundingClientRect(){reads++;return box}});
  const parts={article:el({bottom:180}),p:el({bottom:160}),footer:el({top:390})};
  const page={isConnected:true,querySelector:q=>parts[q]},shot={};
  watchClearBand(shot,page);watchClearBand(shot,page);
  assert.equal(watched,4);assert.equal(reads,0);
  notify();assert.deepEqual(shot.band,{top:164,bottom:386});
  page.isConnected=false;notify();assert.ok(gone);
}
// No teleport at the page turn. The table ends at z=5.865, the desk
// starts at 7.095. Sample the same path at common mobile refresh rates.
for(const desk of [false,true])for(const hz of [24,30,60,120]){
  const forest={...forests.at(-1),household:{spoon:1,desk}};
  const table=supper(forest,0).shot,study=supper(forest,1).shot;
  const m=study.aisle,at=study.at.x;
  mealWalk(table,4,false);mealWalk(study,0,false);
  for(const name of ['hero','amelia','Daniel','Lily','Leo'])for(const k of ['x','z','yaw'])
    assert.ok(Math.abs(table.aisle[name][k]-m[name][k])<1e-6);
  assert.equal(m.returning,desk);
  let was=m.hero.x,last=study.at.x;
  for(let i=0;i<=5*hz;i++){
    mealWalk(study,i/hz,false);
    assert.ok(m.hero.x>=was&&m.hero.x-was<1.8/hz);
    assert.ok(study.at.x>=last&&study.at.x-last<1.6/hz);
    for(const mark of [m.hero,m.amelia])assert.ok(mark.z>6.1&&mark.z<6.86);
    assert.ok(m.amelia.x-m.hero.x>1);
    if(m.slide>0&&m.slide<1)assert.equal(m.reach,1);
    was=m.hero.x;last=study.at.x;
  }
  const end=JSON.stringify(m);
  assert.equal(study.at.x,at);
  mealWalk(study,0,true);
  assert.equal(JSON.stringify(m),end);
}
for(const shelter of ['raise','drip']){
  const take=supper({...forests[0],household:{desk:true},seen:{shelter}},1).shot;
  const m=take.aisle;
  mealWalk(take,5.56,false);
  if(shelter==='drip'){
    assert.equal(m.take,1);assert.equal(m.offer,1);
    assert.ok(m.x>m.hero.x&&m.x<m.amelia.x);
  }else assert.equal(m.nudge,1);
  mealWalk(take,7,false);
  const settled=JSON.stringify(m);
  mealWalk(take,0,true);
  assert.equal(JSON.stringify(m),settled);
}
console.log('First meal framing: ok');
