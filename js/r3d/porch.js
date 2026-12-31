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
