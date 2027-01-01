// Age seven, the last evening on the step. Both sit a little closer and, if
// asked, the child's hand settles into Elias's. Nothing here is saved.
import * as T from 'three';
import {holdAt,gripFrame} from './pose.js';
import {palmWorld} from './grip.js';

const SCOOT=.17,TURN=.22,GRAINS=14,FALL=1.5;
const ease=u=>u*u*(3-2*u),span=(u,a,b)=>ease(Math.min(1,Math.max(0,(u-a)/(b-a))));
const offered=gripFrame(-.82,0,.57,0,1,0),placed=gripFrame(.82,0,.57,0,-1,0);
const offeredPole=new T.Vector3(-.5,-1,-.3),placedPole=new T.Vector3(.5,-1,-.3);
const showPalm=gripFrame(.92,.14,.36,0,1,0);
const a=new T.Vector3(),b=new T.Vector3(),contact=new T.Vector3(),goal=new T.Vector3();

export function makePorch(scene){
  const grains=new T.InstancedMesh(new T.IcosahedronGeometry(.008,0),
    new T.MeshLambertMaterial({color:0xf8e6bf,emissive:0x4a4030}),GRAINS);
  grains.frustumCulled=false;grains.visible=false;scene?.add(grains);
  const at=new T.Matrix4(),clasp=new T.Vector3();
  const state={on:false,choice:null,close:0,reach:0,show:0,look:0,fall:0,grains};
  // Time only moves forward from the pose it has. A fast Continue carries on
  // from a half-made reach, and a reload starts from resting hands.
  state.tick=(dt,choice,gentle)=>{
    const step=(value,on,seconds)=>gentle?Number(on):
      Math.min(1,Math.max(0,value+(on?dt:-dt)/seconds));
    state.close=step(state.close,true,.9);
    state.reach=step(state.reach,choice==='hand',1.6);
    state.look=step(state.look,choice==='light',.7);
    state.fall=state.reach<1?0:gentle?FALL:Math.min(FALL,state.fall+dt);
  };
  // The last answer is held while both are still seated after the dialogue.
  // Standing, leaving childhood or a new journey drops it at once.
  state.follow=(seated,page,dt,gentle)=>{
    state.on=!!(seated&&(page||state.on));
    if(!state.on){
      state.choice=null;state.close=state.reach=state.show=state.look=state.fall=0;grains.visible=false;
      return;
    }
    if(page)state.choice=page.choice;
    state.tick(dt,state.choice,gentle);
    const show=!!page?.flour;
    state.show=gentle?Number(show):Math.min(1,Math.max(0,state.show+(show?dt:-dt)/.68));
  };
  // Turn from the other face to the raised palm, and look up together
  // once the child's fingers have settled. The road belongs to the child.
  state.gaze=(out,child,x,y,z)=>{
    if(child&&state.choice==='light')return out.set(x-.65,y+1.65,z+7.08);
    const glance=Math.max(state.show,span(state.reach,0,.42)*(1-span(state.fall,.4,1.4)));
    return out.set(x+(child?.68:.18),y+(child?.85:.63),z+.23)
      .lerp(goal.set(x+.38,y+.52,z+.22),glance);
  };
  state.apply=(child,keeper,boards)=>{
    const near=ease(state.close);
    for(const [ch,side] of [[child,1],[keeper,-1]]){
      ch.root.position.x+=side*SCOOT*near;
      // The rim of the step is .20 out from the seat anchor. Clear it with
      // the shorter shins before turning toward the keeper.
      ch.root.position.z+=(side>0?.105:.027)*near;
      // Looking down the road squares the child's shoulders to it again.
      ch.root.rotation.y+=side*TURN*near*(side>0?1-ease(state.look):1);
      ch.root.updateWorldMatrix(true,false);
    }
    grains.visible=false;
    if(!state.reach&&!state.show)return;
    // Meet over the gap between their knees, nearer the shorter arm.
    child.bones['DEF-upper_armL'].getWorldPosition(a);
    keeper.bones['DEF-upper_armR'].getWorldPosition(b);
    contact.lerpVectors(a,b,.44);
    // A small returning squeeze. Move both grip targets together.
    const squeeze=Math.sin(Math.PI*span(state.fall,.12,1.22));
    contact.y=boards+.18+.018*squeeze;contact.z+=.13;
    if(state.show){
      // Let the child turn the dusty palm to the light as Elias remembers.
      goal.copy(contact);goal.x-=.046;goal.y+=.058;
      holdAt(child,'L',goal,showPalm,placedPole,ease(state.show),.15);
      if(!state.reach){
        if(state.show>.6){
          palmWorld(child.bones['DEF-handL'],clasp);
          grains.visible=true;
          const powder=.68*span(state.show,.6,1);
          for(let i=0;i<GRAINS;i++){
            at.makeScale(powder,powder,powder).setPosition(
              clasp.x+((i*5)%7-3)*.005,clasp.y+.009,clasp.z+((i*3)%5-2)*.004);
            grains.setMatrixAt(i,at);
          }
          grains.instanceMatrix.needsUpdate=true;
        }
        return;
      }
    }
    goal.copy(contact).y-=.012;
    holdAt(keeper,'R',goal,offered,offeredPole,span(state.reach,0,.65),.55);
    goal.copy(contact).y+=.012;
    // Lift over his fingers before coming down into the palm.
    goal.y+=.07*Math.sin(Math.PI*span(state.reach,.2,1));
    holdAt(child,'L',goal,placed,placedPole,span(state.reach,.2,1),.6);
    const t=state.fall;
    if(t<=0||t>=FALL)return;
    palmWorld(keeper.bones['DEF-handR'],clasp);
    grains.visible=true;
    for(let i=0;i<GRAINS;i++){
      const late=Math.max(0,t-i*.045),x=((i*37)%11-5)*.008,z=((i*23)%7-3)*.01;
      // Carry on under the top board, which hides them as they slip through.
      const y=Math.max(boards-.03,clasp.y-.02-.3*late*late);
      const size=late>0?1-span(t,1.05,FALL):0;
      at.makeScale(size,size,size).setPosition(clasp.x+x*(1+late),y,clasp.z+z);
      grains.setMatrixAt(i,at);
    }
    grains.instanceMatrix.needsUpdate=true;
  };
  return state;
}

// One small, backlit silk moth at the wayside lamp. Both wings reuse the
// same coloured fan. Only the transforms change during the cutaway.
export function makeLampMoth(){
  const moth=new T.Group();
  moth.name='Lamp moth';
  const wing=new T.BufferGeometry(),vertices=[],colors=[];
  const rim=[[.002,.01],[.03,.043],[.067,.049],[.058,.021],[.051,.002],[.045,-.004],[.046,-.019],[.033,-.031],[.021,-.024],[0,-.007]];
  const color=new T.Color();
  function tri(a,b,c,hex){
    for(const [x,y] of [a,b,c])vertices.push(x,y,0);
    color.set(hex);
    for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b);
  }
  const scale=(p,k)=>[p[0]*k,p[1]*k];
  for(let i=1;i<rim.length;i++){
    const a=rim[i-1],b=rim[i],p=scale(a,.77),q=scale(b,.77);
    tri([0,0],p,q,i%3?0xffdf98:0xfff2c6);
    tri(p,a,b,0xab6135);tri(p,b,q,0x854627);
  }
  wing.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  wing.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const right=new T.Mesh(wing,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  const left=right.clone();left.scale.x=-1;
  const body=new T.Mesh(new T.SphereGeometry(1,6,5),new T.MeshBasicMaterial({color:0x46241e}));
  body.scale.set(.007,.025,.007);
  moth.add(body,left,right);
  moth.fly=(lamp,t)=>{
    // A shallow oval crosses the glass, then banks out into the dark.
    const arc=t*2.35+3.2;
    moth.position.set(lamp.x+.38*Math.cos(arc),lamp.h+.08+.16*Math.sin(arc*1.9)-.11*Math.cos(arc),lamp.y+.46*Math.sin(arc));
    moth.rotation.set(.12*Math.cos(arc*2),2.87+.49*Math.cos(arc),-.45*Math.sin(arc));
    left.rotation.y=.34+.81*Math.sin(t*35);
    right.rotation.y=-left.rotation.y;
  };
  return moth;
}

// Back on the same step after the crossing. Memory pages are optional,
// so a gesture is keyed to the answer and sampled from that line alone.
const down=gripFrame(-.42,-1,.13,0,0,.9);
const out=gripFrame(-.34,.16,.9,0,-1,0);
const across=gripFrame(.77,.58,.23,0,0,-1);
const pinky=gripFrame(.95,.1,.45,0,-1,0);
const mark=new T.Vector3();
function beat(t,a,b,c,d){return span(t,a,b)*(1-span(t,c,d))}

export function recallGaze(v,s,young,x,y,z){
  const act=s.act,t=s.elapsed;
  let w=0;
  v.set(x+(young?.65:.16),y+(young?.87:.63),z+.19);
  if(s.still)return v;
  switch(act){
    case 'lamp':case 'light':case 'river':
      w=act==='lamp'?beat(t,young?3.42:2.98,4.13,5.45,6.45):beat(t,.24,1.22,2.61,3.71);
      return v.lerp(goal.set(x+.84,y+.82,z+2.45),w);
    case 'laugh':case 'nod':case 'sleeveSmile':
      if(!young){
        const start=act==='nod'?2.94:act==='laugh'?3.1:5.22;
        v.y-=.44*beat(t,start,start+.52,start+.67,start+1.19);
      }
      return v;
    case 'bridge':case 'dots':case 'scar':case 'thumb':case 'clasp':
      w=beat(t,act==='thumb'||act==='clasp'?0:1.42,act==='thumb'||act==='clasp'?.62:2.25,
        act==='bridge'?6.88:3.65,act==='bridge'?7.7:4.52);
      return v.lerp(goal.set(x+.4,y+.44,z+.17),w);
    default:return v;
  }
}

export function makeReunion(board){
  // Reuse the actual flour board. Keep the marks with it, including when
  // a saved conversation starts one line after he made the two dots.
  const props=new T.Group();board.add(props);
  function box(name,w,h,d,color,x,y,z){
    const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}));
    o.position.set(x-.91,y,z-.12);o.name=name;props.add(o);return o;
  }
  box('Porch match',.146,.009,.011,0x9c5b29,.054,.428,.014);
  box('Charred match head',.018,.012,.014,0x402121,-.019,.428,.014);
  const first=box('First print',.016,.003,.018,0x825028,.091,.426,.061);
  const second=box('Second print',.013,.003,.016,0x825028,.046,.426,.061);
  const clear=()=>{if(props.visible){props.visible=false;board.position.set(0,0,0)}};
  const scar=box('Old cut',.048,.002,.006,0xf0caa2,0,0,0);
  function apply(s,child,keeper){
    const act=s.act,t=s.elapsed;
    board.position.set(.91,0,.17);props.visible=true;
    scar.visible=false;
    first.visible=s.drawn||act==='dots'&&t>=2.95;
    second.visible=s.drawn||act==='dots'&&t>=3.84;
    // Shino points to the two of them. Reduced motion holds the finished point.
    const pointing=s.point?(s.still?1:beat(t,1.9,2.7,4.7,5.5)):0;
    if(s.still&&!pointing)return;
    board.getWorldPosition(a);
    const x=a.x-.91,y=a.y,z=a.z;
    if(pointing){
      goal.set(x+.07,y+.5,z-.02);
      holdAt(child,'L',goal,down,placedPole,pointing,.08);
      // Aim the fingertip, not the wrist, just over the two marks.
      const index=child.bones['DEF-f_index03L'];
      const refine=s.still?1:beat(t,2.7,2.93,4.46,4.7);
      if(index&&refine>0){
        child.root.updateMatrixWorld(true);
        index.localToWorld(b.set(0,.025,0));
        goal.add(mark.set(x+.069,y+.44,z-.059).sub(b));
        holdAt(child,'L',goal,down,placedPole,refine,.08);
      }
      for(const f of ['middle','ring','pinky']){
        const bone=child.bones['DEF-f_'+f+'01L'];
        if(bone)bone.rotateX(.89*pointing);
      }
      if(child.fistNow)child.fistNow.L=null;
    }
    if(s.still)return;
    const give=(weight,curl,frame=offered)=>holdAt(keeper,'R',goal,frame,offeredPole,weight,curl);
    if(act==='scar'){
      const palm=span(t,2.03,2.82);
      goal.set(x+.05,y+.585+.052*palm,z-.015);
      give(beat(t,1.72,2.63,4.84,5.63),.73-.7*palm);
      const hand=keeper.bones['DEF-handR'];
      if(hand&&t>2.55&&t<4.91){
        scar.visible=true;
        hand.getWorldQuaternion(scar.quaternion);
        hand.localToWorld(scar.position.set(0,.087,.045));
        props.worldToLocal(scar.position);
        scar.rotateX(Math.PI/2);scar.rotateY(.4);
        scar.scale.x=beat(t,2.55,2.85,4.71,4.91);
      }
    }else if(act==='bridge'||act==='dots'){
      const walk=act==='bridge';
      const reach=walk?beat(t,1.75,2.92,6.41,7.52):beat(t,1.84,2.83,4.03,4.91);
      if(!reach)return;
      const travel=walk?span(t,2.97,6.24):span(t,3.01,3.83);
      const stride=Math.sin(Math.PI*travel*(walk?4:1));
      mark.set(x+(walk?.124-.141*travel:.091-.045*travel),y+.431+(walk?.009:.046)*Math.abs(stride),
        z-.12+(walk?.014:.061));
      goal.copy(mark);goal.x+=.029;goal.y+=.061;
      give(reach,.085,down);
      // Put the pad, not the centre of the glove, on the board. Alternate
      // index and middle fingers without accumulating rotations on a hold.
      const index=keeper.bones['DEF-f_index03R'];
      if(!index||!keeper.fistNow)return;
      if(reach===1){
        index.localToWorld(b.set(0,.025,0));
        goal.add(mark.sub(b));
        give(1,.085,down);
      }
      for(const f of ['index','middle','ring','pinky']){
        const bone=keeper.bones['DEF-f_'+f+'01R'];
        const lift=f==='index'?Math.max(0,stride):walk&&f==='middle'?Math.max(0,-stride):1;
        if(bone)bone.rotateX(.89*lift*reach);
      }
      keeper.fistNow.R=null;
    }else if(act==='clasp'||s.joined){
      const w=s.joined?1:span(t,0,.84);
      const squeeze=s.joined?0:Math.sin(Math.PI*span(t,1.27,3.92));
      goal.set(x-.035,y+.562+.018*squeeze,z-.066);
      give(w,.45+.23*squeeze);
      if(!keeper.bones['DEF-handR'])return;
      palmWorld(keeper.bones['DEF-handR'],goal);
      goal.y+=.014;goal.x-=.008;
      holdAt(child,'L',goal,pinky,placedPole,w,.62-.49*(s.joined?1:span(t,.58,1.54))+.18*squeeze);
    }else if(act==='thumb'){
      goal.set(x-.162,y+.637,z-.025);
      holdAt(child,'L',goal,showPalm,placedPole,beat(t,0,.83,2.72,3.58),.24);
    }else if(act==='sleeve'||act==='sleeveSmile'){
      const smile=act==='sleeveSmile';
      goal.set(x+.25,y+(smile?.865:.698),z-.005);
      give(smile?beat(t,5.17,5.89,6.56,7.48):beat(t,.82,1.65,2.66,3.42),.62,across);
    }else if(act==='lamp'){
      goal.set(x+.16,y+.765,z+.092);
      give(beat(t,2.91,3.81,5.11,5.96),.13,out);
    }
  }
  return {apply,clear};
}
