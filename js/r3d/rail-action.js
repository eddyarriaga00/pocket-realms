import * as T from 'three';
import {reach,fist} from './pose.js';
import {stableBrush,springPail} from './handcraft.js';

// Render-only blocking. The saved rider and horse positions stay untouched.
export function railAction(scene){
  const wrist=new T.Vector3(),pole=new T.Vector3(-.3,-1,.4);
  const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
  const brush=stableBrush(),pail=springPail();
  pail.name='Drinking pail';
  const burr=new T.Mesh(new T.IcosahedronGeometry(.031,0),new T.MeshLambertMaterial({color:0xb18b39}));
  burr.name='Burr';
  const grains=new T.InstancedMesh(new T.IcosahedronGeometry(.012,0),new T.MeshLambertMaterial({color:0xfff7de}),24);
  grains.name='Sea salt';
  const matrix=new T.Matrix4();
  const handle=new T.Mesh(new T.CylinderGeometry(.014,.018,1,8),new T.MeshLambertMaterial({color:0x784021}));
  const axis=new T.Vector3(0,1,0),delta=new T.Vector3();
  const props=[brush,pail,burr,grains,handle];
  for(const obj of props){
    obj.material.userData.keepOpaque=true;
    scene.add(obj);
  }
  return (shot,mare,ch,gentle)=>{
    for(const obj of props)obj.visible=false;
    if(!ch||!mare?.root.visible||!shot)return;
    const wash=shot.action==='brush',drink=shot.action==='drink',pick=shot.action==='burr';
    const offer=shot.action==='offer',graze=shot.action==='graze';
    if(!wash&&!drink&&!pick&&!offer&&!graze)return;
    const t=gentle?3.5:shot.elapsed;
    const {x,y,z}=mare.root.position;
    mare.root.rotation.y=0;
    const boy=ch.root;
    if(graze||offer){
      const meet=smooth(t,.25,1.75);
      boy.position.set(x-.225,y,z+.97);
      boy.rotation.set(0,Math.PI/2,0);
      mare.neck.rotation.x=graze?2.3-1.52*meet:1.17+.38*meet;
      mare.head.rotation.x=(graze?1.5:1.19)-mare.neck.rotation.x;
      mare.head.rotation.y=offer?-.24:-.09;
      if(offer){
        mare.head.updateWorldMatrix(true,false);
        wrist.set(-.095,-.08,.69).applyMatrix4(mare.head.matrixWorld);
        wrist.y-=.043;
        reach(ch,'R',wrist,smooth(t,0,.95),pole.set(-.35,-1,.45));
        fist(ch,'R',0);
      }
      return;
    }
    const lower=smooth(t,1.1,3.2),pull=smooth(t,.7,1.6);
    mare.neck.rotation.x=drink?1.83+.045*Math.sin(5*t):pick ? .67:1.37+.49*lower;
    mare.head.rotation.x=(drink?1.55:1.14)-mare.neck.rotation.x;
    mare.head.rotation.y=pick ? .34*pull:-.09;
    boy.position.set(x-(pick||drink ? .49 : .31),y,z+(pick||drink ? -.07 : .65));
    boy.rotation.set(0,Math.PI/2,0);
    if(drink){
      pail.visible=true;
      pail.position.set(x,y,z+.81);
      const shift=smooth(t,1.6,2.2);
      mare.legs[0].rotation.x=-.3*shift;
      burr.visible=true;
      burr.position.set(x-.27,y+.87,z+.04);
      wrist.set(x-.33,y+.76+.11*shift,z+.04);
      reach(ch,'R',wrist,smooth(t,.75,1.85),pole.set(-.35,-1,.45));
      fist(ch,'R',.24);
      return;
    }
    if(pick){
      const listen=smooth(t,2.55,3.32);
      mare.ears[0].rotation.x+=listen*.8;
      mare.ears[1].rotation.x-=listen*.36;
      mare.head.rotation.y+=listen*.35;
      burr.position.set(x-.27-.1*pull,y+.87-.24*pull,z+.04+.13*pull);
      wrist.copy(burr.position);wrist.x-=.055;
      burr.visible=t<2.5;
    }else{
      brush.visible=true;
      const cycle=t*.83,stroke=.5-.5*Math.cos(cycle*2*Math.PI);
      const height=.23+.37*lower+.29*stroke;
      mare.neck.updateWorldMatrix(true,false);
      const coat=(v,h)=>v.set(-.52*(.32-.15*h),h,.1+(h-.45)*.67).applyMatrix4(mare.neck.matrixWorld);
      coat(brush.position,height);
      brush.position.x-=.037+.024*Math.max(0,-Math.sin(cycle*2*Math.PI));
      brush.rotation.x=mare.neck.rotation.x-1;
      wrist.copy(brush.position);wrist.x-=.082;
      grains.visible=t<4.6;
      for(let i=0;i<grains.count&&grains.visible;i++){
        const h=.27+.61*(i%8)/8;
        const fall=gentle?1:smooth(t,.25+i*.15,.95+i*.15);
        const point=coat(pole,h);
        point.z+=(Math.floor(i/8)-1)*.031;
        point.x-=.038+.09*fall;point.y-=.32*fall;
        matrix.makeScale(1-fall,1-fall,1-fall).setPosition(point);
        grains.setMatrixAt(i,matrix);
      }
      if(grains.visible)grains.instanceMatrix.needsUpdate=true;
    }
    // He opens his fingers and drops the hand once the burr is free.
    const release=pick?smooth(t,2.28,3.41):0;
    reach(ch,'R',wrist,1-release,pole.set(-.35,-1,.45));
    fist(ch,'R',.72*(1-release));
    const hand=ch.bones['DEF-handR'];
    if(!hand)return;
    hand.getWorldPosition(wrist);
    if(wash){
      // Join the back of the brush to the palm even at maximum reach.
      delta.subVectors(brush.position,wrist);
      handle.visible=true;
      handle.position.lerpVectors(wrist,brush.position,.5);
      handle.scale.y=delta.length();
      handle.quaternion.setFromUnitVectors(axis,delta.normalize());
    }else if(pull>0){
      wrist.x+=.042;
      burr.position.lerp(wrist,pull);
    }
  };
}
