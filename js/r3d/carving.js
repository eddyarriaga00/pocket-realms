// The same two-sided carving on the logging road and at the wayside lamp.
// Only pose the free hand. The other supports the child, then holds the bell.
import * as T from 'three';
import {holdAt,gripFrame} from './pose.js';
import {palmWorld} from './grip.js';

const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
export function makeCarving(scene){
  const root=new T.Group();
  root.name='Chipped wooden fish';
  root.scale.setScalar(.67);
  scene.add(root);
  const wood=new T.MeshLambertMaterial({color:0xeaae62,emissive:0x56290d});
  const dark=new T.MeshLambertMaterial({color:0x532411,emissive:0x1a0a03});
  const light=new T.MeshLambertMaterial({color:0xffdc99,emissive:0x885122});
  function piece(geometry,material,x=0,y=0,z=0){
    const m=new T.Mesh(geometry,material);m.position.set(x,y,z);root.add(m);return m;
  }
  // Leave a real V missing from the dorsal fin, readable against the glove.
  const outline=new T.Shape();
  outline.moveTo(-.072,.026);
  outline.lineTo(-.038,.009);outline.quadraticCurveTo(-.019,.022,-.011,.022);
  outline.lineTo(-.019,.038);outline.lineTo(-.005,.034);outline.lineTo(-.003,.026);
  outline.lineTo(.003,.032);outline.lineTo(.023,.023);
  outline.quadraticCurveTo(.061,.019,.073,0);
  outline.quadraticCurveTo(.037,-.043,-.038,-.009);
  outline.lineTo(-.072,-.026);outline.lineTo(-.064,0);outline.closePath();
  piece(new T.ExtrudeGeometry(outline,{curveSegments:6,depth:.013,bevelThickness:.003,bevelSize:.002,bevelSegments:1}),wood,0,0,-.0065);
  const eye=new T.SphereGeometry(.005,8,5);
  for(const side of [-1,1])piece(eye,dark,.048,.006,side*.009);
  const fin=new T.BoxGeometry(.002,.021,.002);
  for(const [x,angle] of [[-.008,.1],[.004,-.38]]){
    piece(fin,dark,x,.006,-.01).rotation.z=angle;
    piece(fin,light,x-.002,.006,-.01).rotation.z=angle;
  }
  piece(new T.TorusGeometry(.022,.0016,4,10,1.8),dark,.048,.002,.01).rotation.z=2.36;
  const grain=new T.SphereGeometry(.006,10,5);
  for(let i=0;i<3;i++)piece(grain,light,-.009+i*.013,-.004,.01).scale.set(.54,.84,.17);

  const palm=new T.Vector3(),pole=new T.Vector3(),yaw=new T.Quaternion(),frame=new T.Quaternion();
  const nod=new T.Quaternion(),axis=new T.Vector3(),neck=new T.Quaternion();
  const open=gripFrame(-.38,.03,.92,0,1,0),carry=gripFrame(-.91,.34,.21,.12,.46,.9);
  const tuck=gripFrame(-.85,.52,0,0,0,-1);
  function pose(ch,m,t,gentle){
    const glove=ch.bones?.['DEF-handL'];
    if(!glove){root.visible=false;return}
    const turn=m.turn!=null?(gentle?1:ease(t-m.turn,.05,.85)):+m.turned;
    const put=m.stow==null?0:gentle?1:ease(t-m.stow,0,1.55);
    const lift=gentle||m.lamp||m.turned?1:ease(t,0,.87);
    const roll=Math.sin(Math.PI*turn),raise=Math.sin(Math.PI*put);
    ch.root.getWorldQuaternion(yaw);
    if(m.lamp){
      palm.set(.19-.15*put,1.1+.09*put,.31-.178*put+.05*raise);
      frame.copy(carry).slerp(tuck,put);
    }else{
      palm.set(.2,.168+.016*roll,.45+.156*lift);
      frame.copy(open);
      // The crawl clip looks up the trail. Follow the palm instead.
      const head=ch.bones['DEF-head'];
      if(head){
        head.getWorldQuaternion(neck);
        neck.premultiply(nod.setFromAxisAngle(axis.set(1,0,0).applyQuaternion(yaw),.39*lift));
        neck.premultiply(nod.setFromAxisAngle(axis.set(0,1,0),.48*lift));
        head.parent.getWorldQuaternion(nod).invert();
        head.quaternion.multiplyQuaternions(nod,neck).normalize();
        head.updateWorldMatrix(false,true);
      }
    }
    ch.root.localToWorld(palm);
    holdAt(ch,'L',palm,frame.premultiply(yaw),pole.set(.86,-.72,-.21).applyQuaternion(yaw),
      1-ease(put,.78,1),.29+.38*roll+.37*put+(1-lift)*.64);

    root.visible=put<.77;
    if(!root.visible)return;
    palmWorld(glove,root.position);
    root.position.add(palm.set(0,m.lamp?.006:.012,m.lamp?.014:0).applyQuaternion(yaw));
    root.rotation.set((m.lamp?-.23:-1.31)+Math.PI*turn,0,.17+.24*roll);
    root.quaternion.premultiply(yaw);
  }
  return {root,pose};
}
