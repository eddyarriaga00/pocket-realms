import * as T from 'three';
import {gripFrame,holdAt} from './pose.js';
import {palmWorld} from './grip.js';
import {makeAutumn} from './autumn.js';
import {makeSchool} from './school.js';
import {makeWardYears} from './ward-years.js';
import {makeArlen} from './arlen.js';
import {makeLaundry} from './laundry.js';
import {woodwork} from './shelter.js';

// All marks are in borough space. The shot can move the rigs without
// moving the player, changing collision, or writing anything to a slot.
export function makeWardArrival(scene,person,{Leo,Elena,Daniel,Amelia,Patient,Lily},ground,TS){
  const root=new T.Group();
  root.name='First night in the ward';
  scene.add(root);
  const look=new T.Vector3(),eyes=new T.Vector3(),target=new T.Vector3(),pole=new T.Vector3();
  const stone=gripFrame(-.24,-.12,-1,0,-1,0);
  const child=gripFrame(-1,-.46,.17,0,.27,1);
  const little=gripFrame(.79,-.57,.08,0,-.27,-1);
  const gate=gripFrame(-.13,.1,1,0,-1,0);
  const ring=new T.Mesh(new T.RingGeometry(.944,1,48),
    new T.MeshBasicMaterial({color:0x2d91af,transparent:true,depthWrite:false}));
  ring.name='Ward resonance';
  ring.rotation.x=-Math.PI/2;
  root.add(ring);
  // Match the on-foot rig speed in person(). Only the live character
  // roots travel here. The quest and collision positions stay put.
  const gait=.8/(.64*1.39);
  const ageScale=age=>1-(18-age)*.019;
  function boundary(s,P,pl,dt){
    const y=ground(414*TS,205.5*TS);
    const {press,join,turn,wave,point,clasp}=s;
    ring.visible=wave>0&&wave<1;
    ring.position.set(414,y+.597,206.18-.25*wave);
    ring.scale.setScalar(.02+.37*wave);
    ring.material.opacity=.85*(1-wave);
    const me=person(P,pl,(414.18+.18*s.approach)*TS,(206.718+.52*s.approach)*TS,-2.79+.54*turn,dt,{
      jog:.55*s.pace*gait/ageScale(pl.age),
      always:true,still:true,snap:40,weapon:'fist',unarmedScene:true,pitch:.048+.09*press-.109*turn,
      look:look.set(414.23-.44*turn,y+.64+.12*turn,206.28+.49*turn)});
    const boy=person(Leo,Leo.look,(413.802-.42*s.boy)*TS,(206.714+.63*s.boy)*TS,
      1.85+.71*s.boy-.83*join,dt,{
      jog:.757*s.boyPace*gait/Leo.height,
      always:true,still:true,snap:40,height:Leo.height,talk:s.beat==='leo'&&s.talk,
      pitch:.052+.13*(join-turn),look:eyes.set(414.18,y+.62+.18*turn,206.79)});
    const mother=person(Elena,Elena.look,(413.427-.52*s.guide)*TS,(206.584-.22*s.guide)*TS,.91+.26*s.guide-.53*point,dt,{
      jog:.565*s.guidePace*gait/Elena.height,
      always:true,still:true,snap:40,height:Elena.height,talk:s.beat==='stone'&&s.talk,pitch:.07-.06*point,
      look:eyes.set(414.18,y+.714+.24*point,206.82+.95*point)});
    holdAt(mother.ch,'L',target.set(413.68,y+.892,206.81),gate,pole.set(1,-1,0),point,.08);
    holdAt(me.ch,'R',target.set(414.2,y+.715,206.474),stone,pole.set(1,-.65,.21),press,.09);
    // His smaller fingers close over the back of the glove. Follow the
    // solved palm through the squeeze, including alternate hero proportions.
    holdAt(me.ch,'L',target.set(413.99,y+.567+.039*clasp,206.691),child,pole.set(-.5,-1,-.1),join,.18+.37*turn+.18*clasp);
    palmWorld(me.ch.bones['DEF-handL'],target);
    target.z+=.024;target.y-=.007;
    holdAt(boy.ch,'R',target,little,pole.set(-.15,-.62,1),join,.15+.5*join+.15*clasp);
    return me;
  }

  let coil,peg,roof;
  const hook=gripFrame(.87,.09,-.46,0,-1,0);
  const cup=gripFrame(.78,.54,.23,0,1,0);
  const high=gripFrame(.2,.54,.78,-1,0,0);
  const brace=gripFrame(.63,.07,-.76,.4,-1,0);
  const feed=gripFrame(-.24,-.57,.77,.8,-.4,.1);
  const tie=gripFrame(-.48,-.15,-.86,0,-1,0);
  const up=new T.Vector3(0,1,0),dir=new T.Vector3();
  const line=Array.from({length:6},()=>new T.Vector3());
  const rope=new T.MeshLambertMaterial({color:0xc18e56});
  const strand=new T.CylinderGeometry(.009,.009,1,7);
  const bight=new T.TorusGeometry(.063,.009,6,26);
  function loop(parent,x,y,z){
    const mesh=new T.Mesh(bight,rope);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function span(mesh,a,b){
    dir.subVectors(b,a);
    mesh.position.lerpVectors(a,b,.5);
    mesh.scale.y=dir.length();
    mesh.quaternion.setFromUnitVectors(up,dir.normalize());
  }
  function spare(s,P,pl,dt){
    const y=ground(419*TS,196.5*TS);
    if(!coil){
      coil=new T.Group();coil.name='Elias’s loop';
      for(let i=0;i<4;i++){
        const turn=loop(coil,.015*i,-.097,0);
        turn.scale.y=1.72;
        turn.rotation.y=1.15+.08*i;
      }
      for(let i=0;i<3;i++){
        const binding=loop(coil,.02,-.047+.011*i,0);
        binding.scale.setScalar(.65);
        binding.rotation.x=Math.PI/2;
      }
      peg=woodwork([[0,0,0,.036,.12,.047,0x76422d],[0,-.051,.047,.036,.025,.089,0xb88b54]]);
      peg.position.set(418.373,y+.756,196.552);
      root.add(coil,peg);
    }
    const {reach,free,draw}=s;
    const me=person(P,pl,(418.12-.49*s.approach)*TS,(196.53+.225*s.approach)*TS,1.48+.51*s.approach-.55*draw,dt,{
      jog:.539*s.pace*gait/ageScale(pl.age),
      always:true,still:true,snap:40,weapon:'fist',unarmedScene:true,talk:s.talk,pitch:.05+.07*reach-.04*free,
      look:look.set(418.38,y+.656-.13*draw,196.612+.11*draw)});
    peg.visible=coil.visible=true;
    coil.position.set(418.359-.086*draw,y+.724+.065*free-.16*draw,196.608+.046*free+.056*draw);
    coil.rotation.set(-.12*draw,-.43*free,.14*draw);
    holdAt(me.ch,'R',coil.position,hook,pole.set(-.1,-1,.72),reach,.73);
    // Catch the weight with the other hand before carrying it away.
    target.set(.045,-.146,-.044).applyQuaternion(coil.quaternion).add(coil.position);
    holdAt(me.ch,'L',target,cup,pole.set(.2,-1,-.82),draw,.32);
    return me;
  }

  let fly,drop,eye;
  const spans=[];
  function raiseFrame(y){
    roof=new T.Group();roof.name='Shelter in progress';
    root.add(roof);
    const stand=woodwork([
      [0,.8,0,.08,1.6,.08,0x673d29],[0,1.43,0,.12,.12,.12,0xe1c589],
      [-.693,1.53,0,2.214,.08,.08,0x673d29],
      [-.84,.13,-.39,1.63,.22,.76,0xe1c589],[-.97,.25,-.39,1.1,.07,.77,0x8c3542],
      [-.39,.274,-.31,.026,.018,.556,0xe2bd72],[-.42,.292,-.33,.24,.098,.52,0xddb997],
      ...[.043,.129,.214].map(h=>[-.831,h,-.386,1.64,.014,.78,0xd3a265]),
      [.83,.136,.21,.42,.272,.4,0x74422a],
      ...[.68,.98].map(x=>[x,.14,.21,.029,.303,.425,0x553324]),
      ...[0,.089,.178,.267].map(h=>[.83,h,.21,.44,.03,.42,0xab7642])
    ]);
    stand.position.set(412.74,y,201.92);
    roof.add(stand);
    fly=woodwork([[0,-.125,0,.05,.25,2.8,0x315056],[0,-.235,0,.063,.032,2.8,0xd8be8b],
      [-.45,.266,0,1.12,.052,2.81,0x467476,-.53],[-.45,.295,1.33,1.15,.046,.08,0xe1c589,-.53]]);
    fly.position.set(413.128,y+1.57,200.8);
    roof.add(fly);
    for(let i=0;i<5;i++){
      const piece=new T.Mesh(strand,rope);
      spans.push(piece);roof.add(piece);
    }
    eye=loop(roof,0,0,0);
    eye.scale.set(.65,.97,.65);
    drop=new T.Mesh(new T.SphereGeometry(.014,8,6),new T.MeshBasicMaterial({color:0xace8ff}));
    drop.scale.y=1.72;
    roof.add(drop);
  }
  function shelter(s,P,pl,dt){
    const y=ground(412.74*TS,201.92*TS);
    if(!roof)raiseFrame(y);
    roof.visible=true;
    const {gust,follow,assisted,pull,runoff}=s;
    const lift=s.brace+.34*gust;
    const {grasp,second}=s;
    const twist=Math.sin(Math.PI*s.wrap);
    const me=person(P,pl,(412.834-.445*s.approach)*TS,(202.207+.32*s.approach)*TS,
      1.55+.64*s.approach+.19*lift,dt,{
      jog:.548*s.pace*gait/ageScale(pl.age),
      always:true,still:true,snap:40,weapon:'fist',unarmedScene:true,pitch:.061-.086*lift+.072*follow,
      look:look.set(413.56-.52*lift,y+.83+.17*lift-.43*follow,202.15)});
    const man=person(Daniel,Daniel.look,413.61*TS,202.085*TS,-1.01,dt,{
      always:true,still:true,snap:40,height:Daniel.height,talk:s.talk,seated:1,splint:true,
      pitch:-.065+.136*follow,look:eyes.set(412.87+.46*follow,y+.845-.36*follow,202.235)}).ch;
    const hip=man.bones['DEF-thighL'];
    hip.updateWorldMatrix(true,false);
    man.root.position.y+=y+.333-hip.matrixWorld.elements[13];
    fly.rotation.z=-.05+.161*gust;
    fly.rotation.x=-.092*gust;
    // Anchor the first span to the moving hem, even at peak lift.
    line[0].set(0,-.235,1.34).applyQuaternion(fly.quaternion).add(fly.position);
    // The loose line initially hangs from the canvas toward Daniel.
    // Only draw it toward each palm as the fingers close.
    line[1].set(413.086+.12*(1-grasp),y+.698+.085*lift+.31*(1-grasp),202.115);
    line[2].set(413.064+.22*(1-second),y+.56+.076*lift+.19*(1-second),202.262-.09*(1-second));
    line[3].set(413.337+.039*pull+.064*twist,y+.537+.111*(assisted?1-s.brace:0)-.048*twist,202.194+.073*twist);
    line[4].set(413.475-.05*twist,y+.49+.04*twist-.038*pull,202.354);
    line[5].set(413.475,y+.18,202.382);
    holdAt(me.ch,'L',line[1],high,pole.set(-.2,-.93,-.48),grasp,.76);
    holdAt(me.ch,'R',line[2],brace,pole.set(-.22,-1,.66),second,.74);
    holdAt(man,'R',line[3],feed,pole.set(-.4,-.57,-.94),1,.71);
    holdAt(man,'L',line[4],tie,pole.set(.44,-.5,.89),1,.73);
    // Thread through the actual grips, including when the child cannot
    // quite reach the top of the gust. The loose end hangs under gravity.
    line[1].lerp(palmWorld(me.ch.bones['DEF-handL'],target),grasp*grasp);
    line[2].lerp(palmWorld(me.ch.bones['DEF-handR'],target),second*second);
    palmWorld(man.bones['DEF-handR'],line[3]);
    palmWorld(man.bones['DEF-handL'],line[4]);
    for(let i=0;i<5;i++)span(spans[i],line[i],line[i+1]);
    eye.position.lerpVectors(line[3],line[4],.52);
    eye.position.y-=.05;
    eye.scale.y=1.05-.43*pull;
    eye.rotation.y=.8+.55*pull-.76*twist;
    drop.visible=runoff>0&&runoff<1;
    if(drop.visible){
      const n=runoff*3,i=Math.floor(n);
      drop.position.lerpVectors(line[i],line[i+1],n-i);
      drop.position.y-=.013;
    }
    return me;
  }
  let laundry,home,years,school,autumn;
  root.play=(s,P,pl,dt)=>{
    root.visible=true;
    ring.visible=false;
    if(coil)peg.visible=coil.visible=false;
    if(roof)roof.visible=false;
    if(laundry)laundry.visible=false;
    if(home)home.visible=false;
    if(years)years.visible=false;
    if(school)school.visible=false;
    if(autumn)autumn.visible=false;
    if(s.autumn){
      autumn??=makeAutumn(root,person,{Amelia,Leo,Lily},ground,TS);
      return autumn.play(s,P,pl,dt);
    }
    if(s.school){
      school??=makeSchool(root,person,Amelia,ground,TS);
      return school.play(s,P,pl,dt);
    }
    if(s.yearAge){
      years??=makeWardYears(root,person,{Daniel,Leo,Amelia},ground,TS);
      return years.play(s,P,pl,dt);
    }
    if(s.arlen){
      home??=makeArlen(root,person,{Elena,Daniel,Lily},ground,TS);
      return home.play(s,P,pl,dt);
    }
    if(s.laundry){
      laundry??=makeLaundry(root,person,{Leo,Amelia,Elena,Patient},ground,TS);
      return laundry.play(s,P,pl,dt);
    }
    if(s.well)return boundary(s,P,pl,dt);
    return s.beat==='cord'?spare(s,P,pl,dt):shelter(s,P,pl,dt);
  };
  return root;
}
