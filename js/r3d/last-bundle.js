// Three keepsakes wait on a cloth; the chosen one is lifted into the child's hands.
// One merged mesh each, moved rather than copied. No timers or extra save state.
import * as T from 'three';
import {workshop} from './handcraft.js';
import {gripFrame,holdAt} from './pose.js';
import {PLANK,REST,pickUp,considering} from './bundle-layout.js';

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
function bench(){
  const {place,finish}=workshop();
  const {top,z,width,depth}=PLANK,wood=0x8a5530,linen=0xc9a878;
  place(new T.BoxGeometry(width,.035,depth),wood,0,top-.025,z);
  for(const s of [-1,1])place(new T.BoxGeometry(.05,top-.04,depth*.8),0x5f3a26,s*(width/2-.05),(top-.04)/2,z);
  place(new T.BoxGeometry(width-.04,.008,depth+.008),linen,0,top-.004,z);
  place(new T.BoxGeometry(width-.04,.065,.006),linen,0,top-.033,z-depth/2-.004);
  place(new T.BoxGeometry(width-.04,.065,.006),linen,0,top-.033,z+depth/2+.004);
  // Two rows of red running stitches and the same diamond as the door.
  const lip=z+depth/2+.008;
  for(const y of [top-.015,top-.049]){
    for(let i=-12;i<=12;i++)if(Math.abs(i)>1)place(new T.BoxGeometry(.015,.003,.002),0x87342a,i*.0195,y,lip);
  }
  for(const [size,color] of [[.032,0x87342a],[.018,linen],[.008,0x87342a]])
    place(new T.BoxGeometry(size,size,.002).rotateZ(Math.PI/4),color,0,top-.032,lip+(.032-size)*.25);
  return finish('Keepsake cloth');
}
const ease=T.MathUtils.smoothstep;
export function carryBundle(scene){
  let props,table;
  const left=gripFrame(-.42,.78,.49,-1,0,0),right=gripFrame(.42,.78,.49,1,0,0);
  const takeL=gripFrame(-.23,-.88,.47,-1,0,0),takeR=gripFrame(.23,-.88,.47,1,0,0);
  const palm=gripFrame(0,-.35,.94,0,-1,0);
  const v=new T.Vector3(),grip=new T.Vector3(),elbow=new T.Vector3(),carried=new T.Vector3();
  const q=new T.Quaternion(),held=new T.Quaternion(),euler=new T.Euler();
  const over=new T.Vector3(),goal=new T.Quaternion(),facing=new T.Quaternion();
  function hover(kind){
    const at=REST[kind];
    over.copy(table.position);
    over.x+=at.x;over.y+=at.y+.065;over.z+=at.z-.035;
    return over;
  }
  function build(){
    table=bench();scene.add(table);
    props={};
    for(const kind in REST){const prop=props[kind]=make(kind);prop.userData.kind=kind;scene.add(prop)}
  }
  function lift(ch,prop,kind,t,reach){
    const up=ease(t,.05,1.12),close=ease(t,1.78,3.16),{hands,rise,draw}=pickUp(t);
    const book=kind==='book',rest=REST[kind],scale=prop.scale.x;
    held.copy(prop.quaternion);
    prop.quaternion.slerp(goal.setFromEuler(euler.set(.27-.25*up+.15*close,-.24+.32*up-.27*close,-.08+.12*up)),draw);
    carried.copy(ch.root.position);
    carried.y+=.48+(book?.202:.157)*up-.009*close+.06*(1-draw);
    if(book)carried.y-=.064*ease(t,1.48,2.66);
    carried.z+=.135+.027*up-.065*close;
    prop.position.x+=(carried.x-prop.position.x)*draw;
    prop.position.y+=(carried.y-prop.position.y)*rise;
    prop.position.z+=(carried.z-prop.position.z)*draw;
    for(const sign of [-1,1]){
      // Slide each palm from the resting object's sides to the carrying grip.
      grip.set(sign*rest.grip,0,0).applyQuaternion(q.copy(held).invert());
      v.set(sign*(book?.079:kind==='thread'?.045:.051),book?-.036:-.015,0).multiplyScalar(scale);
      grip.lerp(v,draw).applyQuaternion(prop.quaternion).add(prop.position);
      const frame=sign===1?left:right;
      q.multiplyQuaternions(goal,frame);
      q.slerp(sign===1?takeL:takeR,1-draw);
      const side=sign===1?'L':'R';
      let weight=hands,curl=book?.38:.58;
      // A hand still out from the last page travels on from where it was.
      if(hands<1&&reach?.side===side){
        grip.lerpVectors(hover(reach.kind),grip,hands);
        q.copy(facing.copy(palm).slerp(q,hands));
        weight=reach.weight+(1-reach.weight)*hands;
        curl=.3+(curl-.3)*hands;
      }
      holdAt(ch,side,grip,q,elbow.set(sign*.53,-1,-.32),weight,curl);
    }
  }
  return {
    hide(){
      if(!props)return;
      table.visible=false;
      for(const kind in props)props[kind].visible=false;
    },
    layOut(origin){
      if(!props)build();
      table.visible=true;table.position.copy(origin);
      for(const kind in props){
        const prop=props[kind],rest=REST[kind];
        prop.visible=true;
        prop.scale.setScalar(kind==='book'?.90:kind==='thread'?.7:.78);
        prop.rotation.set(...rest.turn);
        prop.position.copy(origin);
        prop.position.x+=rest.x;prop.position.y+=rest.y;prop.position.z+=rest.z;
      }
    },
    // The cloth stays on its world mark while the child's pose shifts.
    show(ch,{bundle,elapsed,consider,from},mark=ch.root.position){
      this.layOut(mark);
      if(bundle){
        const lean=ease(elapsed,0,.55)*(1-ease(elapsed,.65,1.21));
        if(lean>0){
          const spine=ch.bones['DEF-spine001'],neck=ch.bones['DEF-neck'];
          if(spine){
            spine.rotateY(REST[bundle].x*1.95*lean);
            spine.rotateX(.77*lean);
            if(neck){neck.rotateX(-.44*lean);neck.rotateY(-REST[bundle].x*1.4*lean)}
            spine.updateWorldMatrix(true,true);
          }
        }
        lift(ch,props[bundle],bundle,elapsed,considering(from));return;
      }
      const reach=considering(consider);
      if(!reach)return;
      const sign=reach.side==='L'?1:-1;
      holdAt(ch,reach.side,hover(reach.kind),palm,elbow.set(sign*.53,-1,-.32),reach.weight,.3);
    }
  };
}
