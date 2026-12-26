// Bram reads a stair in Nettle's bowl. Keep the bench in register space
// and turn only the bowl, with the missing tread just under the surface.
import * as T from 'three';
import {sculptKit} from './sculpt.js';

export function mountBowl(room){
  const {geo,bake,add,mass,bone}=sculptKit();
  const material=new T.MeshPhongMaterial({vertexColors:true,specular:0x484036,shininess:21});
  const top=new T.Group();
  top.position.set(0,.68,.84);
  room.add(top);
  const bar=(col,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d),col,x,y,z);
  for(let j=-5;j<=5;j++){
    const z=j*.213;
    bar(j%2?0x59312a:0x512b24,0,-.046,z,2.9,.089,.21);
    for(let k=1;k<6;k++)
      bar(k%2?0x60332a:0x492420,.27*Math.sin(j+k),-.001,z-.095+.031*k,1.4,.002,.003);
  }
  const napkin=0x534457,flax=0xdaa36b;
  bar(napkin,0,.003,0,.842,.008,.631);
  for(const s of [-1,1]){
    for(const x of [.364,.381])bar(flax,x*s,.008,0,.006,.003,.63);
    for(let i=-12;i<=12;i++)bar(flax,.425*s,.005,.024*i,.038,.003,.005);
  }
  bone(0xa76339,[.19,.027,.211],[.324,.031,-.054],.011,.014);
  mass(0xd9915e,.333,.028,-.091,.044,.015,.067,0,.105);
  bake('bench');
  const profile=[[.003,0],[.111,0],[.116,.021],[.161,.048],[.209,.115],[.224,.151],[.22,.163],[.209,.161],[.184,.105],[.133,.046],[.003,.03]];
  add(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),48),0xe4d0ac,0,0,0);
  for(const [r,h] of [[.16,.05],[.218,.147],[.214,.163]])
    add(new T.TorusGeometry(r,.004,5,48).rotateX(Math.PI/2),0x145469,0,h,0);
  add(new T.CylinderGeometry(.197,.183,.022,48),0x86401b,0,.12,0);
  // Small glaze marks and herbs use a low ring count even up close.
  const dot=(col,x,y,z,w,h)=>add(new T.SphereGeometry(1,6,4).scale(w,h,.006),col,x,y,z);
  for(let i=0;i<32;i++){
    const angle=i*Math.PI/16,c=Math.cos(angle),s=Math.sin(angle);
    const r=.166+.009*Math.sin(i*3.1);
    dot(i%3?0xffbf56:0x709351,r*s,.131,r*c,.005+.004*c,.002);
    dot(0x194862,.204*s,.151,.204*c,.006,.009);
  }
  for(let j=-2;j<=2;j++){
    const x=j*.051;
    if(j!==0)bar(0xffe5a2,x,.133,-x,.06,.004,.01);
    if(j!==2)bar(0xffe5a2,x+.0255,.133,-x-.0255,.01,.004,.056);
  }
  bake('bowl');
  const bowl=new T.Mesh(geo.bowl,material);
  bowl.position.y=.009;
  top.add(new T.Mesh(geo.bench,material),bowl);
  top.traverse(o=>o.layers.set(2));
  return (show,t,gentle)=>{
    top.visible=show;
    if(!show)return;
    const u=gentle?1:Math.min(1,t/1.54);
    bowl.rotation.y=(1-u*u*(3-2*u))*1.54;
  };
}

export function bowlShot(camera,look,x,y,z,t,gentle){
  const a=camera.aspect,wide=a>=1.15;
  const span=((wide?.614:.355)+(gentle?0:.048*Math.max(0,1-t/3)))/a;
  const d=span/Math.tan(camera.fov*Math.PI/360);
  const side=wide?.54*span*a:0,down=wide?.077:.448*span;
  const cy=y+.81-.435*down,cz=z+.84+.901*down;
  camera.position.set(x+side,cy+.901*d,cz+.435*d);
  look.set(x+side,cy,cz);
}
