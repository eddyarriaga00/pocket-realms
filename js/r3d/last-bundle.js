// A keepsake sits in the child's hands only while deciding when to leave.
// Build one merged mesh for the actual choice. No timers or extra save state.
import * as T from 'three';
import {workshop} from './handcraft.js';
import {gripFrame,holdAt} from './pose.js';

function make(kind){
  const {place,turn,rod,finish}=workshop();
  const gold=0xffc964,bronze=0xad5e29,ink=0x432838,linen=0xffedc9;
  if(kind==='thread'){
    for(const side of [-1,1]){
      turn(0,.058*side,0,[[0,-.011],[.053,-.011],[.058,0],[.052,.011],[0,.011]],bronze);
      turn(0,.062*side,0,[[.054,-.002],[.059,0],[.054,.003]],gold);
    }
    turn(0,0,0,[[0,-.05],[.041,-.05],[.041,.05],[0,.05]],linen);
    for(let i=-4;i<=4;i++)place(new T.TorusGeometry(.041,.003,4,16).rotateX(Math.PI/2+.04*i),i%3?linen:0xd3b497,0,i*.009,0);
    rod([-.017,.014,.038],[.025,-.067,.066],.003,linen);
    rod([.025,-.067,.066],[.026,-.106,.062],.003,linen);
  }else if(kind==='bell'){
    turn(0,0,0,[[0,-.061],[.067,-.061],[.068,-.052],[.054,-.037],[.043,.02],[.03,.04],[0,.047]],0xd78838,20);
    for(const [r,h] of [[.067,-.054],[.051,-.021],[.044,.012]])
      place(new T.TorusGeometry(r,.004,5,20).rotateX(Math.PI/2),gold,0,h,0);
    place(new T.TorusGeometry(.018,.006,5,12),gold,0,.06,0);
    place(new T.SphereGeometry(.013,8,6),bronze,0,-.065,0);
    place(new T.BoxGeometry(.025,.025,.009).rotateZ(Math.PI/4),ink,0,-.003,.046);
    place(new T.BoxGeometry(.015,.015,.01).rotateZ(Math.PI/4),gold,0,-.003,.049);
  }else{
    place(new T.BoxGeometry(.144,.185,.036),linen,0,0,0);
    for(const s of [-1,1])place(new T.BoxGeometry(.16,.203,.01),ink,0,0,s*.023);
    place(new T.BoxGeometry(.017,.2,.054),0x793c29,-.076,0,0);
    for(const h of [-.077,.077])place(new T.BoxGeometry(.024,.016,.061),bronze,-.076,h,0);
    for(const s of [-1,1])for(const h of [-.089,.089])place(new T.BoxGeometry(.021,.018,.005),gold,.066*s,h,.03);
    place(new T.TorusGeometry(.035,.003,4,18),gold,0,0,.029);
    for(let i=-2;i<=2;i++){
      const r=i===0?.041:.024;
      rod([i*.009,-r,.03],[i*.009,r,.03],.002,bronze);
    }
    place(new T.BoxGeometry(.016,.041,.005),0xaa3237,.024,-.107,.016);
  }
  return finish('The last bundle');
}
const ease=T.MathUtils.smoothstep;
export function carryBundle(scene){
  let prop;
  const left=gripFrame(-.42,.78,.49,-1,0,0),right=gripFrame(.42,.78,.49,1,0,0);
  const v=new T.Vector3(),elbow=new T.Vector3(),q=new T.Quaternion();
  return {
    hide(){if(prop)prop.visible=false},
    show(ch,kind,t){
      if(prop&&prop.userData.kind!==kind){
        scene.remove(prop);prop.geometry.dispose();prop.material.dispose();prop=null;
      }
      if(!prop){prop=make(kind);prop.userData.kind=kind;scene.add(prop)}
      const lift=ease(t,.05,1.12),close=ease(t,1.78,3.16);
      const book=kind==='book',scale=book?.90:kind==='thread'?.7:.78;
      prop.scale.setScalar(scale);
      prop.visible=true;
      prop.rotation.set(.27-.25*lift+.15*close,-.24+.32*lift-.27*close,-.08+.12*lift);
      prop.position.copy(ch.root.position);
      prop.position.y+=.48+.117*lift-.009*close;
      prop.position.z+=.135+.027*lift-.065*close;
      for(const sign of [-1,1]){
        v.set(sign*(book?.079:kind==='thread'?.045:.051),book?-.036:-.015,0)
          .multiplyScalar(scale).applyQuaternion(prop.quaternion).add(prop.position);
        holdAt(ch,sign===1?'L':'R',v,q.multiplyQuaternions(prop.quaternion,sign===1?left:right),
          elbow.set(sign*.53,-1,-.32),1,book?.38:.58);
      }
    }
  };
}
