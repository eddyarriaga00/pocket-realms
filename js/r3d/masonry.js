import * as T from 'three';

// Buildings share swatches across both chapters. Per-face world scale avoids
// stretching the same brick course across a thin beam and a whole tower.
const maps=new Map(),loader=new T.TextureLoader();
export function swatch(key){
  if(!maps.has(key)){
    const texture=loader.load(new URL('../../textures/eclipse/'+key+'.webp',import.meta.url).href,undefined,undefined,()=>{
      maps.delete(key);
      // A failed swatch must not leave geometry black while offline.
      const neutral=document.createElement('canvas');
      neutral.width=neutral.height=1;
      const ctx=neutral.getContext('2d');ctx.fillStyle='#ddd';ctx.fillRect(0,0,1,1);
      texture.image=neutral;texture.needsUpdate=true;
    });
    texture.colorSpace=T.SRGBColorSpace;
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.anisotropy=4;
    maps.set(key,texture);
  }
  return maps.get(key);
}
const surfaces={
  oak:'582e23 925032 884927 733822 49253a 966037',
  slate:'283754 266067 823142 324475 243657 473a69 454b76',
  ashlar:'646d89 84849c 48556e 645c70 695a6c 45364c 586073 454961 7b7485 8c8492',
  lime:'f1cf97 b9b2a4'
};
const recipes=new Map();
for(const [key,list] of Object.entries(surfaces))for(const id of list.split(' '))recipes.set(id,key);
// Only register on the landmark loader. Its Heartwood preview is
// replaced by the shared, world-scaled oak texture in finishSurface.
// Skip the blob URL and PNG decode before glTF starts resolving maps.
export function landmarkSurfaces({json}){
  return {
    name:'PocketRealmsLandmarkSurfaces',
    beforeRoot(){
      for(const material of json.materials||[]){
        if(recipes.get(material.name)!=='oak')continue;
        const pbr=material.pbrMetallicRoughness;
        const source=json.textures?.[pbr?.baseColorTexture?.index]?.source;
        const image=json.images?.[source];
        if(image?.name==='Heartwood'&&image.bufferView!=null)delete pbr.baseColorTexture;
      }
    }
  };
}
export function finishSurface(mesh){
  const m=mesh.material,kind=recipes.get(m.name);
  if(!kind)return;
  projectSurface(mesh.geometry,kind);
  m.color.set('#'+m.name).multiplyScalar(kind==='oak'?1.92:1.45);
  m.map=swatch(kind);
  m.roughness=kind==='slate'?.68:.94;
}
export function projectSurface(g,kind){
  const {position:p,normal:n}=g.attributes;
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
  const span=kind==='oak'?1.25:2.8;
  // Carry the grain along upright posts instead of around them.
  if(kind==='oak'&&!g.boundingBox)g.computeBoundingBox();
  const bounds=g.boundingBox;
  const upright=kind==='oak'&&bounds.max.y-bounds.min.y>1.4*Math.max(bounds.max.x-bounds.min.x,bounds.max.z-bounds.min.z);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
    const top=b>Math.max(a,c);
    const u=top?(kind==='slate'?z:x):a>c?z:x;
    const v=top?(kind==='slate'?Math.abs(x):z):y;
    // Compensate for foreshortening on pitched slate. Opposite sides
    // meet at the ridge, with courses running parallel to the eaves.
    if(top&&kind==='slate')uv.setXY(i,u/span,v/(span*b));
    else if(upright&&!top)uv.setXY(i,v/span,u/span);
    else uv.setXY(i,u/span,v/span);
  }
  if(kind==='oak')grain(g,p,n,uv,span);
  g.setAttribute('uv',uv);
}

// Each beam in a merged building can run in a different direction.
// Project rectangular faces along their long edge, including pitched rafters.
// The shared diagonal is the longest edge of each right triangle.
function grain(g,p,n,uv,span){
  const ix=g.index?.array;
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  const ab=new T.Vector3(),bc=new T.Vector3(),ca=new T.Vector3(),cross=new T.Vector3();
  for(let i=0,len=ix?ix.length:p.count;i<len;i+=3){
    const j=ix?ix[i]:i,k=ix?ix[i+1]:i+1,l=ix?ix[i+2]:i+2;
    a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,k);c.fromBufferAttribute(p,l);
    ab.subVectors(b,a);bc.subVectors(c,b);ca.subVectors(a,c);
    const x=ab.lengthSq(),y=bc.lengthSq(),z=ca.lengthSq();
    // Leave bevels and irregular or degenerate triangles on the fallback.
    const longest=Math.max(x,y,z);
    if(Math.abs(x+y+z-2*longest)>longest*.001)continue;
    const along=x>=y&&x>=z?(y>z?bc:ca):y>=z?(x>z?ab:ca):(x>y?ab:bc);
    const size=along.lengthSq();
    if(size<1.45*Math.min(x,y,z)||size<1e-8)continue;
    const normal=cross.fromBufferAttribute(n,j);
    if(Math.abs(normal.dot(along))>.001)continue;
    along.normalize();
    if((Math.abs(along.y)>.7071?along.y:Math.abs(along.x)>Math.abs(along.z)?along.x:along.z)<0)along.negate();
    cross.cross(along).normalize();
    uv.setXY(j,a.dot(along)/span,a.dot(cross)/span);
    uv.setXY(k,b.dot(along)/span,b.dot(cross)/span);
    uv.setXY(l,c.dot(along)/span,c.dot(cross)/span);
  }
}

// Reuse the existing pane geometry and emissive material. The shared
// firelight control still owns the transition to a cold, empty cottage.
let glass;
export function hearthGlass(mesh,cottage){
  if(!glass){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=128;
    const ctx=canvas.getContext('2d'),data=ctx.createImageData(128,128);
    for(let y=0;y<128;y++)for(let x=0;x<128;x++){
      const u=x/127,v=y/127,i=4*(128*y+x);
      const edge=Math.min(u,v,1-u,1-v);
      const hot=Math.max(0,1-2.1*((u-.6)**2+(v-.69)**2));
      const fold=u+.05*Math.sin(v*4);
      const drape=fold<.22||fold>.91?.6+.16*Math.sin(66*fold):1;
      const paper=((x*613+y*311+x*y*41)%97)/97;
      const light=(.61+.39*Math.min(1,edge*11))*drape*(.92+.08*paper);
      data.data[i]=light*(172+85*hot);
      data.data[i+1]=light*(98+132*hot);
      data.data[i+2]=light*(67+100*hot*hot);
      data.data[i+3]=255;
    }
    ctx.putImageData(data,0,0);
    glass=new T.CanvasTexture(canvas);glass.colorSpace=T.SRGBColorSpace;
  }
  const g=mesh.geometry,p=g.attributes.position;
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i);
    if(!cottage){
      // The academy, infirmary and Arlen front share four lancets.
      // Their upper clock jewels and medicine bottles stay unpatterned.
      if(Math.abs(Math.abs(x)-1.77)<.27&&p.getZ(i)<2.01)
        uv.setXY(i,(2.025-Math.abs(x))/.51,y-(y<2.4?.93:2.72));
      else uv.setXY(i,.6,.31);
    }else if(y<2.1)uv.setXY(i,(2.06-Math.abs(x))/.86,(y-1.04)/.92);
    else if(y>3)uv.setXY(i,.5+x/.84,(y-3.04)/.84);
    else uv.setXY(i,.6,.31);
  }
  g.setAttribute('uv',uv);
  mesh.material.emissiveMap=glass;
}

// The five cloths share one little woven atlas and the existing draw batches.
let loom;
export function arlenCloth(mesh){
  if(!loom){
    const canvas=document.createElement('canvas');
    canvas.width=384;canvas.height=128;
    const c=canvas.getContext('2d');
    for(let i=0;i<3;i++){
      c.save();c.translate(i*128,0);
      c.fillStyle=['#e9cda4','#386380','#953644'][i];c.fillRect(0,0,128,128);
      c.strokeStyle=i?'#f1c67c':'#81413b';
      for(const margin of [7,12]){
        c.lineWidth=margin===7?3:1;
        c.strokeRect(margin,margin,128-2*margin,128-2*margin);
      }
      c.translate(64,64);c.lineWidth=3;
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(0,-42);c.lineTo(16,-16);c.lineTo(0,-6);c.lineTo(-16,-16);c.closePath();c.stroke();
        if(i===2){c.beginPath();c.moveTo(0,-33);c.lineTo(0,-11);c.stroke()}
        if(i===1)c.strokeRect(20,-30,10,10);
        c.rotate(Math.PI/2);
      }
      c.restore();
    }
    for(let x=0;x<384;x++){
      c.fillStyle='rgba(30,12,17,'+(.12+.074*Math.cos(.21*x)+.04*Math.sin(.34*x))+')';
      c.fillRect(x,0,1,128);
    }
    c.fillStyle='#210c1525';
    for(let y=0;y<128;y+=2)c.fillRect(0,y,384,1);
    loom=new T.CanvasTexture(canvas);loom.colorSpace=T.SRGBColorSpace;
  }
  const g=mesh.geometry,m=mesh.material,p=g.attributes.position;
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
  for(let i=0;i<p.count;i++){
    const left=p.getX(i)+1.72,k=Math.round(left/.85);
    uv.setXY(i,(k%3+.5+(left-k*.85)/.68)/3,.5+(p.getY(i)-1.95)/.74);
  }
  g.setAttribute('uv',uv);
  m.map=loom;m.color.setScalar(1.3);m.metalness=0;m.roughness=1;
  // The door light sits almost against the red cloth. Compress only the
  // direct light on this fabric, retaining the contrast of the embroidery.
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 clothLimit=.035+diffuseColor.rgb*1.5;
      outgoingLight=outgoingLight/(1.+outgoingLight/clothLimit);
      #include <opaque_fragment>
    `);
  };
}
