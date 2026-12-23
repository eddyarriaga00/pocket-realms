import * as T from 'three';

// Building-local shelves, under the gables and clear of the approach.
// Batch the whole frontage, including the flexible paper, into one draw.
export function dressEaves(scene,name,wind){
  const school=name==='college',home=name==='cottage',clinic=name==='infirmary';
  const positions=[],normals=[],colors=[],flex=[];
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,10);
  const tint=new T.Color();
  function part(shape,x,y,z,w,h,d,hex,pivot=0){
    tint.set(hex);
    const {position:p,normal:n}=shape.attributes;
    for(const i of shape.index.array){
      const height=y+p.getY(i)*h;
      positions.push(x+p.getX(i)*w,height,z+p.getZ(i)*d);
      normals.push(n.getX(i),n.getY(i),n.getZ(i));
      colors.push(tint.r,tint.g,tint.b);
      flex.push(pivot?Math.max(0,pivot-height):0);
    }
  }
  const box=(...a)=>part(cube,...a),round=(x,y,z,r,h,...a)=>part(tube,x,y,z,r,h,r,...a);
  const oak=0x663b2a,bronze=0xc48747,ink=0x211d29,paper=0xefd8ae;
  const dye=school?0x84364d:home?0x325057:clinic?0x4a746b:0x565182;
  const front=school?2.32:home?2.17:2.22;
  for(const side of [-1,1]){
    const x=side*(school?3.43:home?2.31:2.36);
    const top=school?3.64:2.91;
    box(x,top,front-.58,.105,.12,1.44,oak);
    box(x,top,front+.14,.115,.13,.056,bronze);
    const pivot=top-.37;
    round(x,top-.15,front,.015,.29,ink);
    round(x,top-.23,front,.081,.072,bronze);
    round(x,top-.32,front,.126,.14,0x49736b);
    round(x,pivot-.017,front,.14,.038,bronze);
    round(x,pivot-.13,front,.011,.26,ink,pivot);
    round(x,pivot-.16,front,.043,.071,bronze,pivot);
    const length=side<0?.46:.56;
    for(let j=0;j<8;j++){
      const y=pivot-.25-length*(j+.5)/8;
      box(x,y,front,.136,length/8,.012,j===6?bronze:j===7?dye:paper,pivot);
      if(j>0&&j<5)box(x,y,front+.009,j%2?.062:.028,.025,.007,dye,pivot);
    }
    // The school stores tied rolls here. Families air their crocks and
    // the infirmary keeps differently coloured stoppers on the medicine.
    const h=school?1.06:.77;
    const shelf=side*(school?3.43:home?2.22:1.79);
    box(shelf,h,front-.038,.96,.086,.44,oak);
    for(const s of [-1,1]){
      box(shelf+s*.34,h*.5-.09,front-.05,.086,h+.18,.23,oak);
      box(shelf+s*.34,h-.13,front-.35,.09,.11,.72,oak);
    }
    box(shelf,.24,front-.05,.69,.085,.09,oak);
    if(school){
      for(let j=0;j<4;j++){
        const u=shelf-.31+j*.21,y=h+.11;
        box(u,y,front,.17,.14,.34,j%2?ink:dye);
        round(u,y+.15,front,.074,.31,paper);
        round(u,y+.15,front,.079,.05,dye);
        round(u,y+.308,front,.048,.012,oak);
      }
    }else for(let j=0;j<3;j++){
      const u=shelf+(j-1)*.292,b=h+.043,v=.17+.073*((j+(side+1))%3);
      round(u,b+v/2,front,.121,v,[dye,0x945032,0x595341][j]);
      round(u,b+v,front,.095,.07,bronze);
      round(u,b+v+.052,front,.068,.055,clinic?[0xe1b76c,0x963132,0x518492][j]:oak);
    }
  }
  cube.dispose();tube.dispose();
  const geometry=new T.BufferGeometry();
  for(const [key,data,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['dropLength',flex,1]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(data,size));
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  mat.onBeforeCompile=s=>{
    s.uniforms.uDraft=wind;
    s.vertexShader='uniform vec3 uDraft; attribute float dropLength;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec2 draft=(vec4(uDraft.x,0.,uDraft.y,0.)*modelMatrix).xz;
      float wave=sin(3.7*uDraft.z+position.x-5.*dropLength);
      vec2 swing=draft*(.39+.19*wave);
      transformed.xz+=dropLength*swing;
      transformed.y+=dropLength*.5*dot(swing,swing);`);
  };
  const mesh=new T.Mesh(geometry,mat);
  mesh.name='Wind bells · '+name;
  geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.56;
  scene.add(mesh);
}
