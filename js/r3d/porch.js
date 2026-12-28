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
    contact.y=boards+.18;contact.z+=.13;
    if(state.show){
      // Let the child turn the dusty palm to the light as Elias remembers.
      goal.copy(contact);goal.x-=.046;goal.y+=.058;
      holdAt(child,'L',goal,showPalm,placedPole,ease(state.show),.15);
      if(!state.reach){
        if(state.show>.6){
          palmWorld(child.bones['DEF-handL'],clasp);
          grains.visible=true;
          const powder=.48*span(state.show,.6,1);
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
