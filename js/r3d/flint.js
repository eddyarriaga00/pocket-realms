// A single kit for the lifetime of the clearing. The animation samples the
// input clock so switching tabs, missing a frame or resuming never adds hits.
import * as T from 'three';
import {workshop} from './handcraft.js';
import {gripFrame,holdAt} from './pose.js';
import {palmWorld} from './grip.js';

const ease=T.MathUtils.smoothstep;
export function flintKit(scene){
  const g=new T.Group();
  g.name='First light';
  scene.add(g);
  const iron=workshop(),rock=workshop(),pole=workshop();
  iron.rod([0,0,-.044],[0,0,.076],.012,0xaab4bd,.009,7);
  for(let i=0;i<7;i++)iron.rod([0,0,-.04+i*.011],[0,0,-.031+i*.011],.014,0x703920);
  iron.place(new T.BoxGeometry(.047,.031,.015),0xc4cbd4,0,0,.072);
  rock.place(new T.DodecahedronGeometry(.036).scale(1.2,.62,.88),0x68718a,0,0,0);
  rock.place(new T.IcosahedronGeometry(.022).scale(1.28,.53,1),0xbd7743,0,.019,0);
  // The taper is a solid length of hazel with a brass foot and a flax wick.
  const length=1.22;
  pole.turn(0,0,0,[[0,-.105],[.018,-.105],[.016,.09],[.009,1.15],[0,1.15]],0x9d552a,9);
  for(const y of [-.09,.061,1.106])pole.turn(0,y,0,[[.011,0],[.019,.004],[.019,.023],[.009,.028]],0xf0b957,10);
  pole.turn(0,1.13,0,[[.009,0],[.02,.011],[.013,.075],[0,.09]],0xffd683,9);
  const steel=iron.finish('Striker'),stone=rock.finish('Tinder'),taper=pole.finish('Hazel taper');
  const tip=new T.Mesh(new T.SphereGeometry(.027,9,6).scale(1,1.8,1),new T.MeshBasicMaterial({color:0xffda78}));
  const ember=new T.Mesh(new T.SphereGeometry(.015,7,5),new T.MeshBasicMaterial({color:0xff8b38}));
  const sparks=new T.BufferGeometry();
  const positions=new T.BufferAttribute(new Float32Array(18*3),3).setUsage(T.DynamicDrawUsage);
  sparks.setAttribute('position',positions);
  const pts=new T.Points(sparks,new T.PointsMaterial({color:0xffc583,size:.024,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  pts.frustumCulled=false;
  g.add(steel,stone,taper,tip,ember,pts);
  const origin=new T.Vector3(),fw=new T.Vector3(),left=new T.Vector3(),target=new T.Vector3(),axis=new T.Vector3(),elbow=new T.Vector3();
  const gripL=gripFrame(-.37,.18,1,0,1,0),gripR=gripFrame(.32,-.12,1,1,.08,0);
  const facing=new T.Quaternion(),wrist=new T.Quaternion();
  const impact=new T.Vector3();
  let last=0,active=false;
  function draw(ch,m,lamp,calm,lightAt){
    const {ph,t,st}=m;
    const ready=ph===0?ease(t,.7,1.55):1;
    const strike=st<.14?ease(st,0,.14):1-ease(st,.17,.53);
    const carry=ph===2?ease(t,.25,.66):ph===3?1-ease(t,.2,1):0;
    const raise=ph===2?ease(t,.48,1.63):ph===3?1-ease(t,0,.68):0;
    const weight=ph===3?1-ease(t,.63,1.28):ready;
    const release=ph===2?1-ease(t,.23,.8):ph===3?0:1;
    ch.root.updateWorldMatrix(true,true);
    ch.root.getWorldQuaternion(facing);
    origin.setFromMatrixPosition(ch.root.matrixWorld);
    fw.set(0,0,1).applyQuaternion(facing);
    left.set(1,0,0).applyQuaternion(facing);
    target.copy(origin).addScaledVector(fw,.226).addScaledVector(left,.048);
    target.y+=.548;
    holdAt(ch,'L',target,wrist.multiplyQuaternions(facing,gripL),elbow.set(.6,-.5,-.3).applyQuaternion(facing),ready*release,.62);
    target.copy(origin).addScaledVector(fw,.193-.04*strike+.047*raise).addScaledVector(left,-.08+.117*strike+.046*raise);
    target.y+=.737-.165*strike+.193*raise-.125*carry*(1-raise);
    holdAt(ch,'R',target,wrist.multiplyQuaternions(facing,gripR),elbow.set(-.6,-.5,-.3).applyQuaternion(facing),weight,.84);
    palmWorld(ch.bones['DEF-handL'],stone.position);
    palmWorld(ch.bones['DEF-handR'],steel.position);
    steel.quaternion.copy(facing);
    steel.rotateX(.59-.47*strike);
    stone.quaternion.copy(facing);
    steel.visible=stone.visible=ready>.54&&carry<.1&&ph<3;
    ember.visible=stone.visible&&m.hits>(st<.14?m.ok:0);
    if(ember.visible){
      ember.position.copy(stone.position);
      ember.position.y+=.031;
      ember.scale.setScalar(.7+m.hits*.23);
      lightAt(ember.position.x,ember.position.y,ember.position.z,'#ff9236',.35*m.hits,1.1);
    }
    taper.visible=tip.visible=carry>=.1;
    if(taper.visible){
      taper.position.copy(steel.position);
      axis.set(lamp.x,lamp.h-.13,lamp.y).addScaledVector(fw,-.318).sub(taper.position).normalize();
      axis.addScaledVector(left,-.55*(1-raise)).normalize();
      taper.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP,axis);
      tip.position.copy(taper.position).addScaledVector(axis,length);
      tip.scale.setScalar(calm?1:1+.11*Math.sin(t*17));
      lightAt(tip.position.x,tip.position.y,tip.position.z,'#ffa35a',1.26,1.9);
    }
    // Fixed pool, one burst per actual contact. No burst when restoring a count.
    if(!active){last=m.n;active=true}
    if(m.n!==last&&st>=.12){
      last=m.n;
      impact.copy(stone.position);impact.y+=.03;
    }
    const age=st-.12;
    pts.visible=age>=0&&age<(m.ok?.44:.21)&&m.n>0;
    if(pts.visible){
      const count=calm?3:m.ok?18:6;
      for(let i=0;i<count;i++){
        const drift=age*(.14+.067*(i%5))*(calm?.3:1);
        positions.setXYZ(i,impact.x+Math.cos(i*2.4)*drift,impact.y+age*(.32+.107*(i%7)-1.6*age),impact.z+Math.sin(i*2.4)*drift);
      }
      positions.needsUpdate=true;
      sparks.setDrawRange(0,count);
      pts.material.opacity=1-ease(age,.05,m.ok?.44:.21);
    }
  }
  return {g,steel,stone,taper,tip,ember,pts,draw,hide(){active=false;g.visible=false}};
}
