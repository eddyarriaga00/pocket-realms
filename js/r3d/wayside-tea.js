import * as T from 'three';
import {workshop} from './handcraft.js';
import {gripFrame,holdAt} from './pose.js';
import {palmWorld} from './grip.js';

// One flask for the walk, the remembered breakfast and the gift at
// the lamp. Its place is derived from the chapter, never the inventory.
export function waysideTea(scene){
  const {turn,rod,finish}=workshop();
  const glaze=0xf1deb7,blue=0x245182,brass=0xe4ae5c,hide=0x803c26;
  turn(0,0,0,[[0,-.095],[.061,-.095],[.078,-.076],[.081,.027],
    [.071,.057],[.036,.078],[.034,.105],[0,.105]],glaze);
  for(const y of [-.061,-.048,.018,.034]){
    const r=y>0 ? .082 : .08;
    turn(0,y,0,[[r,0],[r,.007]],blue);
  }
  turn(0,.091,0,[[.036,0],[.039,.012],[.033,.018]],brass);
  rod([0,.108,0],[0,.13,0],.027,0x9f5630,.032,10);
  // The blue line on Elias's cup, a brass sun and a short leather loop.
  for(const s of [-1,1]){
    rod([0,-.009,.077*s],[0,-.009,.084*s],.024,blue,.024,12);
    rod([0,-.009,.084*s],[0,-.009,.088*s],.016,brass,.014,8);
    rod([.067*s,.046,0],[.049*s,.176,0],.008,hide);
    rod([.049*s,.176,0],[.027*s,.192,0],.008,hide);
    rod([.069*s,.048,0],[.082*s,.048,0],.012,brass);
  }
  rod([-.031,.192,0],[.031,.192,0],.009,hide);
  // Append the peg to the same batch. Only expose it on the lamp.
  const peg=workshop();
  peg.rod([0,.173,-.344],[0,.176,.036],.013,0x553528);
  peg.rod([0,.176,.033],[0,.205,.04],.014,brass);
  // A separate draw only during the approach, while the flask moves.
  const bare=peg.finish('Empty tea hook');
  bare.visible=false;scene.add(bare);
  const hook=bare.geometry;
  const flask=finish('Wayside tea',hook);
  const heldCount=flask.geometry.attributes.position.count-hook.attributes.position.count;
  flask.material.userData.keepOpaque=true;
  scene.add(flask);
  const hookOffset=new T.Vector3(0,.36,.489);
  const target=new T.Vector3(),pole=new T.Vector3(),rot=new T.Quaternion();
  const grip=gripFrame(-.55,-.835,0,.835,-.55,0);
  const push=gripFrame(.18,.36,1,.8,-.62,0);
  const rimGrip=gripFrame(.2,-.3,-1,-.8,-.4,0),up=new T.Vector3(0,1,0);
  function place(where){
    flask.visible=true;
    if(flask.userData.place===where)return;
    flask.userData.place=where;
    flask.geometry.setDrawRange(0,where==='lamp'?Infinity:heldCount);
  }
  return {
    flask,peg:bare,
    showPeg(post){
      bare.visible=true;
      bare.position.copy(hookOffset).add(post.position);
    },
    walk(ch,still){
      if(!ch.root.visible||!ch.bones['DEF-handR']||!ch.bones['DEF-upper_armR'])return;
      place('hand');
      const sway=still?0:.031*Math.sin((ch.stridePhase||0)*Math.PI*2);
      flask.rotation.set(0,ch.root.rotation.y,0);
      const yaw=flask.quaternion;
      ch.bones['DEF-upper_armR'].getWorldPosition(target);
      target.add(pole.set(-.111,-.182,.095+sway).applyQuaternion(yaw));
      pole.set(-.41,-.8,-.61).applyQuaternion(yaw);
      holdAt(ch,'R',target,rot.multiplyQuaternions(yaw,grip),pole,1,.81);
      palmWorld(ch.bones['DEF-handR'],flask.position);
      flask.position.y-=.192;
      flask.rotateY(Math.PI/2);
    },
    // A remembered quarter turn, or a pause with the hand on his cup.
    // Keep the glove clear of the table throughout the reach and release.
    rim(origin,ch,cup,turned,t,weight=1){
      const smooth=T.MathUtils.smoothstep;
      const reach=smooth(t,.14,.84)-smooth(t,2.02,2.93);
      const turn=turned?smooth(t,.89,1.70):0;
      cup.rotation.y=Math.PI-turn*Math.PI/2;
      // Approach along an arc. A straight line would cross the ceramic.
      const contact=turned?cup.rotation.y-Math.PI/2-.24:.76;
      const angle=-.61+(contact+.61)*reach,radius=.153-.065*reach;
      target.set(cup.position.x+radius*Math.sin(angle),.868+.032*reach+.18*reach*(1-reach),
        cup.position.z+radius*Math.cos(angle)).add(origin);
      rot.setFromAxisAngle(up,(angle-.76)*.65*reach).multiply(rimGrip);
      holdAt(ch,'R',target,rot,pole.set(.92,-.8,.1),weight,.18+.32*reach);
    },
    table(origin,lily,t){
      place('table');
      const at=lily?t:0,smooth=T.MathUtils.smoothstep;
      const offer=smooth(at,.75,1.55);
      flask.rotation.set(0,.16,0);
      flask.position.set(4.326,.923,4.34+.055*offer).add(origin);
      if(!lily)return;
      // Lift over the table edge first, then press the lower blue band
      // with the elbow below the wrist.
      const lift=1-smooth(at,.35,.75);
      target.set(-.033,-.048+.08*lift,-.073-.1*lift).add(flask.position);
      pole.set(-.5,-.8,-.34);
      holdAt(lily,'R',target,push,pole,smooth(at,.05,.55),.25);
    },
    // Take the loop up over the brass tip, lower it, then let the
    // fingers uncurl. Keep the hook out of the moving mesh until contact.
    hang(ch,post,t){
      const smooth=T.MathUtils.smoothstep;
      const lift=smooth(t,.24,1.14),letGo=smooth(t,1.2,1.93);
      // Bend at the waist without tipping the boots off the trail.
      const lean=.34*(smooth(t,.24,.78)-smooth(t,1.3,1.96));
      ch.bones['DEF-spine001']?.rotateX(lean);
      if(t>=1.14)this.leave(post);
      else{
        this.walk(ch,true);
        target.copy(post.position).add(hookOffset);
        flask.position.lerp(target,lift);
        flask.position.y+=.079*Math.sin(lift*Math.PI);
        flask.position.z+=.052*Math.sin(lift*Math.PI);
        flask.rotation.set(0,-Math.PI/2*(1-lift),0);
      }
      if(letGo===1)return;
      target.copy(flask.position);
      target.y+=.192+.052*Math.sin(Math.PI*letGo);
      target.z+=.14*letGo;
      rot.setFromAxisAngle(up,Math.PI).multiply(grip);
      holdAt(ch,'R',target,rot,pole.set(.41,-.8,.61),1-letGo,.81);
    },
    leave(post){
      bare.visible=false;place('lamp');
      flask.rotation.set(0,0,0);
      flask.position.copy(hookOffset).add(post.position);
    }
  };
}
