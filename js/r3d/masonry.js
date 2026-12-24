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
  g.setAttribute('uv',uv);
}
