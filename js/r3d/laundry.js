import * as T from 'three';
import {laundryProp} from './handcraft.js';
import {gripFrame,holdAt} from './pose.js';

// Mark all grips in the prop's local frame. Reconstruct even the receiving
// hand on a direct load, without depending on a previous actor or pose.
export function makeLaundry(parent,person,{Leo,Amelia,Elena},ground,TS){
  const group=new T.Group(),props={};
  group.name='First delivery';
  parent.add(group);
  const left=gripFrame(.8,-.51,.17,0,1,0),right=gripFrame(-.8,-.51,.17,0,1,0);
  const show=gripFrame(-.73,-.48,.28,0,-1,0),base=gripFrame(.78,.29,-.15,0,1,0);
  const push=gripFrame(.86,-.34,-.33,0,-1,0),pull=gripFrame(-.86,-.34,-.33,0,-1,0);
  const target=new T.Vector3(),pole=new T.Vector3(),gaze=new T.Vector3();
  function prop(key,x,y,z,roll=0){
    let mesh=props[key];
    if(!mesh){
      if(key==='water'){
        mesh=new T.Mesh(new T.CylinderGeometry(.013,.009,1,7),new T.MeshBasicMaterial({color:0x9ad4e0}));
      }else mesh=laundryProp(key);
      group.add(mesh);props[key]=mesh;
    }
    mesh.visible=true;mesh.position.set(x,y,z);mesh.rotation.set(0,0,roll);
    return mesh;
  }
  function grip(ch,side,obj,x,y,z,frame,weight,curl=.65){
    target.set(x,y,z).applyQuaternion(obj.quaternion).add(obj.position);
    holdAt(ch,side,target,frame,pole.set(ch.root.position.x<obj.position.x?-.34:.34,-1,side==='R'?.61:-.61),weight,curl);
  }
  group.play=(s,P,pl,dt)=>{
    group.visible=true;
    for(const mesh of group.children)mesh.visible=false;
    const {x,z,beat,reach,lift,settle,weight,accept,release,stroke}=s;
    const y=ground(x*TS,z*TS);
    const basket=beat==='basket',sort=beat==='stitches',delivery=beat==='deliver';
    const pump=beat==='pump',share=beat==='share';
    const actor=delivery?Elena:s.well?Leo:Amelia;
    const space=pump?.306:share?.308:beat==='pitcher'?.31:.36;
    const angle=pump?1.92:1.29;
    const bow=pump?.046+.12*stroke:basket?.19-.17*lift:.095-.077*settle;
    const me=person(P,pl,(x-space)*TS,z*TS,angle,dt,{
      always:true,still:true,snap:40,unarmedScene:true,weapon:'fist',pitch:bow,
      look:gaze.set(x+space*settle,y+.53+(delivery?.49:.23)*settle,z)});
    const friend=person(actor,actor.look,(x+space)*TS,z*TS,-angle,dt,{
      always:true,still:true,snap:40,height:actor.height,talk:s.talk,pitch:bow+(delivery?.136:basket?.083*(1-lift):0),
      look:gaze.set(x-space*settle,y+.5+.31*settle,z)}).ch;
    if(basket||sort||delivery){
      const rise=basket?lift:1;
      const tray=prop('basket',x+(delivery?.113*release:0),y+.516+.056*rise+.025*weight+(delivery?.084*release:0),z+.064,.047*weight);
      const take=basket?reach:1;
      grip(me.ch,'R',tray,-.19,0,0,left,delivery?1-release:take);
      grip(friend,'L',tray,.19,0,0,right,1);
      const display=sort?lift:delivery?.54*settle:0;
      const cloth=prop('cloth',tray.position.x+.074*display,tray.position.y-.01+.171*display,z+.058+.017*display,.12*display);
      cloth.rotation.x=.44*display;
      if(sort||delivery)grip(friend,'R',cloth,.089,.007,-.045,show,reach,.26);
      if(delivery)grip(me.ch,'L',tray,-.145,-.071,-.075,base,1-release,.28);
    }else if(pump){
      prop('pump',x,y,z-.231);
      prop('jug',x,y+.301,z+.079);
      const lever=prop('lever',x,y+.628,z-.231);
      lever.rotation.x=-.13+.57*stroke;
      grip(me.ch,'R',lever,-.15,0,.23,push,1);
      grip(friend,'L',lever,.15,0,.23,pull,reach);
      if(s.flow>0){
        const water=prop('water',x,y+.457-.027*s.flow,z+.079);
        water.scale.y=.054*s.flow;
      }
    }else{
      const sway=share?-.045+.046*settle:.048-.093*release;
      const jug=prop('jug',x+sway,y+.555+.046*lift-.034*weight,z+.055,.085*weight);
      grip(me.ch,'R',jug,-.127,0,0,left,share?1:reach);
      grip(friend,'L',jug,.127,0,0,right,share?reach:1-release);
      grip(me.ch,'L',jug,-.028,-.125,-.031,base,share?1-release:accept,.2);
    }
    return me;
  };
  return group;
}
