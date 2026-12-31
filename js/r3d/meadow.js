// Keep the whole resident patch across camera turns. Only the camera-facing
// subset needs vertex processing. These two meshes never cast
// shadows. Do not use this for trees or any other offscreen shadow source.
export class Meadow {
  constructor(capacity) {
    this.matrices = new Float32Array(capacity * 16);
    this.colors = new Float32Array(capacity * 3);
    this.strips = [];
    this.reset();
  }
  reset() {
    this.count = this.used = this.firstChange = 0;
    this.dirty = true;
  }
  add(matrix, color) {
    // Terrain generation is row-major. Keep neighbours together without
    // sorting, and preserve the draw order even on a 180-degree turn.
    const e = matrix.elements, col = Math.floor(e[12]/4), row = Math.floor(e[14]);
    let strip = this.strips[this.used-1];
    if (!strip || strip.col !== col || strip.row !== row) {
      strip = this.strips[this.used] ??= {min:{}, max:{}};
      this.used++;
      strip.col = col;
      strip.row = row;
      strip.start = this.count;
      // Bound the actual roots, including sparse verges. Maximum horizontal
      // reach with gust and push combined is .6*(.49+4*.63²*(.22*.6+.46))
      // for grass and 1.28*(.13+4*.38²*(.22*1.28+.46)) for flowers.
      const lo = strip.min, hi = strip.max;
      lo.x = e[12]-1; hi.x = e[12]+1;
      lo.z = e[14]-1; hi.z = e[14]+1;
      lo.y = e[13] - .02; hi.y = e[13] + 1.1;
    } else {
      strip.min.x = Math.min(strip.min.x, e[12]-1);
      strip.max.x = Math.max(strip.max.x, e[12]+1);
      strip.min.z = Math.min(strip.min.z, e[14]-1);
      strip.max.z = Math.max(strip.max.z, e[14]+1);
      strip.min.y = Math.min(strip.min.y, e[13] - .02);
      strip.max.y = Math.max(strip.max.y, e[13] + 1.1);
    }
    matrix.toArray(this.matrices, this.count*16);
    color.toArray(this.colors, this.count*3);
    strip.end = ++this.count;
  }
  select(view, mesh) {
    let dirty = this.dirty, n = 0;
    this.firstChange=0;
    for (let i=0; i<this.used; i++) {
      const strip = this.strips[i];
      const visible = view.intersectsBox(strip);
      if (strip.visible !== visible) {
        if(!dirty)this.firstChange=n;
        strip.visible = visible;
        dirty = true;
      }
      if (!visible) continue;
      // The prefix up to the first changed strip is already in place.
      if (dirty) {
        const matrices = mesh.instanceMatrix.array, colors = mesh.instanceColor.array;
        for (let j=strip.start*16, k=n*16; j<strip.end*16; j++) matrices[k++] = this.matrices[j];
        for (let j=strip.start*3, k=n*3; j<strip.end*3; j++) colors[k++] = this.colors[j];
      }
      n += strip.end - strip.start;
    }
    this.dirty = false;
    return dirty ? n : null;
  }
}

// Long-lived needle beds and sheltered soil, not a moving sun shadow.
// Stamp the ground vertices once. Chopping a tree leaves the litter intact.
// Max blending avoids crushed blacks where several trunks meet.
export function forestBed(objects,size,tile){
  const stride=size+1, bed=new Uint8Array(stride*stride);
  for(const o of objects){
    const trunk=o.type==='tree';
    if(o.gone||(!trunk&&o.type!=='rock'))continue;
    const x=o.x/tile,z=o.y/tile,r=trunk?(o.oak?3.6:2.9):1.48;
    const endX=Math.min(size,x+r),endZ=Math.min(size,z+r),falloff=1/(r*r);
    for(let j=Math.max(0,Math.ceil(z-r));j<=endZ;j++){
      const dz=(j-z)**2;
      for(let i=Math.max(0,Math.ceil(x-r));i<=endX;i++){
        const a=1-((i-x)**2+dz)*falloff;
        if(a<=0)continue;
        const k=j*stride+i;
        bed[k]=Math.max(bed[k],Math.round(a*a*(trunk?255:215)));
      }
    }
  }
  return bed;
}

// Interpolate along the same diagonal as the terrain mesh.
export function bedAt(bed,stride,i,j,u,v){
  const q=j*stride+i,b=bed[q+1],c=bed[q+stride];
  if(((i+j)&1)===0)return (u>v ? bed[q]*(1-u)+b*(u-v)+bed[q+stride+1]*v :
    bed[q]*(1-v)+c*(v-u)+bed[q+stride+1]*u)/255;
  return (u+v<=1 ? bed[q]*(1-u-v)+b*u+c*v :
    bed[q+stride+1]*(u+v-1)+b*(1-v)+c*(1-u))/255;
}

// Story clearings are fixed geometry, but the nearby trees are refilled many
// times a second. Remember each answer per object; the chapter only chooses
// which tests apply. A moved object is tested again.
export function clearingCache(tests){
  const known=new WeakMap();
  return (o,wanted)=>{
    if(!wanted)return false;
    let e=known.get(o);
    if(!e||e.x!==o.x||e.y!==o.y||e.type!==o.type)
      known.set(o,e={x:o.x,y:o.y,type:o.type,tested:0,hit:0});
    if(e.hit&wanted)return true;
    for(let i=0;i<tests.length;i++){
      const bit=1<<i;
      if(!(wanted&bit)||e.tested&bit)continue;
      e.tested|=bit;
      if(tests[i](o)){e.hit|=bit;return true}
    }
    return false;
  };
}

// Ring of deterministic grass samples. One slot per tile of the grass window,
// even on a long ride. Keep the exact seed coordinates (path edges are narrow).
// Heights are positive for accepted roots, zero for untested and -1 for blocked.
// Wind, camera culling, distance fade and the instance budget stay live.
export class GrassWindow {
  constructor(radius) {
    this.side=radius*2+1;
    const tiles=this.side*this.side;
    this.ids=new Int32Array(tiles);
    this.stride=12*8; // up to 12 tufts per tile, x z height seed field r g b
    this.data=new Float64Array(tiles*this.stride);
  }
  begin(heights,context) {
    if(this.heights===heights && this.context===context)return;
    this.heights=heights;
    this.context=context;
    this.ids.fill(-1);
  }
  tile(i,j,id) {
    const slot=(j%this.side)*this.side+i%this.side;
    const start=slot*this.stride;
    if(this.ids[slot]!==id){
      this.ids[slot]=id;
      this.data.fill(0,start,start+this.stride);
    }
    return start;
  }
}

// Grass only turns about its vertical axis. The flower beside a tuft
// shares its yaw, so both can use one sine/cosine pair.
export function plantMatrix(target,x,y,z,c,s,width,height=width){
  return target.set(c*width,0,s*width,x, 0,height,0,y, -s*width,0,c*width,z, 0,0,0,1);
}

export function grassFade(dx,dz,range){
  const d2=dx*dx+dz*dz;
  if(d2>=range*range)return 0;
  return d2<=(range-4)*(range-4)?1:(range-Math.sqrt(d2))*.25;
}
