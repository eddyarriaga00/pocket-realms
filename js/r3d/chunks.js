// Chunks, as in a block game: the island is cut into 16 x 16 tile squares. Each frame the renderer asks which squares
// the camera can see (inside the view pyramid and the view distance); only those get trees, bushes, rocks, grass and
// flowers filled in, and only those squares of ground are drawn. Things in squares out of sight are hidden and not animated.
import * as T from 'three';

export const CH = 16;
const FR = new T.Frustum(), PM = new T.Matrix4(), BX = new T.Box3();

// A caller may ask for the distance to a structure outside the view bubble.
// Two short axis tables keep that query exact without visiting every square.
class Cell {
  constructor(grid, ci, cj, i0, j0, i1, j1, lo, hi) {
    this.dx2=grid.dx2; this.dz2=grid.dz2;
    this.index=grid.list.length; this.ci=ci; this.cj=cj;
    this.i0=i0; this.j0=j0; this.i1=i1; this.j1=j1;
    this.lo=lo; this.hi=hi; this.vis=true; this.near=true;
  }
  get d() { return Math.sqrt(this.dx2[this.ci]+this.dz2[this.cj]); }
}

export class Chunks {
  constructor(N, H, n1) { // H: the height field ((N+1) x (N+1)), to give each square its true top and bottom
    this.N = N; this.n = Math.ceil(N / CH); this.list = []; this.initial = true; this.seen = 0; this.nearN = 0;
    this.dx2 = new Float64Array(this.n);
    this.dz2 = new Float64Array(this.n);
    for (let cj = 0; cj < this.n; cj++) for (let ci = 0; ci < this.n; ci++) {
      const i0 = ci * CH, j0 = cj * CH, i1 = Math.min(N, i0 + CH), j1 = Math.min(N, j0 + CH); let lo = 1e9, hi = -1e9;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const h = H[j * n1 + i]; if (h < lo) lo = h; if (h > hi) hi = h; }
      this.list.push(new Cell(this,ci,cj,i0,j0,i1,j1,lo,hi));
    }
    // The first update must also retire initially visible, distant cells.
    this.nearby = []; this.previous = [];
    this.flags = new Uint8Array(this.list.length).fill(1); this.view = 1e9;
  }
  // view: how far (tiles) you can see; margin: how much wider than the screen to fill, so shadows and quick turns don't pop
  // ground: how far the ground itself is drawn (out to the fog); the renderer's own culling drops squares of ground off screen
  update(camera, fx, fz, view, ground = 1e9, margin = 4, always = 9) {
    PM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); FR.setFromProjectionMatrix(PM);
    this.closestChange = Infinity;
    // Distance and the set of candidate cells depend on the focus, not
    // the camera. Turns and stationary cutaways only redo plane tests.
    const moved = this.initial || fx!==this.fx || fz!==this.fz;
    const refresh = moved || this.view!==view;
    let changed = this.initial, seen = 0;
    if (refresh) {
      this.fx=fx; this.fz=fz;
      const old=this.initial?this.list:this.nearby;
      if(!this.initial){
        this.nearby=this.previous;
        this.previous=old;
        this.nearby.length=0;
      }
      for(const c of old)c.near=false;
      // Compute the distance to each row and column once. Tile offsets
      // are bounded by the island, so their squares are safe in Float64.
      if (moved) for(let i=0;i<this.n;i++){
        const lo=i*CH,hi=Math.min(this.N,lo+CH);
        const dx=Math.max(lo-fx,0,fx-hi),dz=Math.max(lo-fz,0,fz-hi);
        this.dx2[i]=dx*dx;
        this.dz2[i]=dz*dz;
      }
      const x0=Math.max(0,Math.floor((fx-view)/CH)), x1=Math.min(this.n-1,Math.floor((fx+view)/CH));
      const z0=Math.max(0,Math.floor((fz-view)/CH)), z1=Math.min(this.n-1,Math.floor((fz+view)/CH));
      for(let z=z0;z<=z1;z++) for(let x=x0;x<=x1;x++){
        const c=this.list[z*this.n+x];
        if(c.d<view){c.near=true;this.nearby.push(c);}
      }
      for(const c of old)if(!c.near && c.vis){
        c.vis=false;
        this.flags[c.index]=0;
        this.closestChange=Math.min(this.closestChange,c.d);
        changed=true;
      }
    }
    for (const c of this.nearby) {
      const k=c.index;
      BX.min.set(c.i0 - margin, c.lo - 1 - margin, c.j0 - margin); BX.max.set(c.i1 + margin, c.hi + 8 + margin, c.j1 + margin);
      c.vis = c.d < always || FR.intersectsBox(BX); // squares right round you always count: their shadows fall in view
      if (this.flags[k] !== +c.vis) {
        changed = true;
        this.closestChange = Math.min(this.closestChange, c.d);
      }
      this.flags[k] = +c.vis; if (c.vis) seen++;
    }
    if(this.ground)this.updateGround(fx,fz,ground,moved||this.groundRange!==ground);
    this.initial = false; this.seen = seen; this.nearN = this.nearby.length; this.view = view; this.groundRange = ground; return changed;
  }
  at(x, z) { const ci = Math.min(this.n - 1, Math.max(0, (x / CH) | 0)), cj = Math.min(this.n - 1, Math.max(0, (z / CH) | 0)); return this.list[cj * this.n + ci]; }
  visAt(x, z) { return this.at(x, z).vis; }
  nearAt(x, z) { return this.at(x, z).near; }
  flag(i, j) { return this.flags[(j / CH | 0) * this.n + (i / CH | 0)]; } // tile i, j (inside the island)
  // Keep shared heights/normals for collision and continuous shading. Only the
  // triangles in the player's neighbourhood need a mesh or a GPU index buffer.
  terrain(geo, mat, N, n1, K = 2) {
    this.group=new T.Group();
    this.attributes=geo.attributes; this.material=mat;
    this.span=CH*K; this.across=Math.ceil(this.n/K);
    this.ground=[]; this.active=[]; this.free=[]; this.groundRange=undefined;
    for(let gj=0;gj<this.n;gj+=K)for(let gi=0;gi<this.n;gi+=K){
      const i0=gi*CH,j0=gj*CH,i1=Math.min(N,i0+this.span),j1=Math.min(N,j0+this.span);
      let lo=Infinity,hi=-Infinity;
      for(let j=gj;j<Math.min(gj+K,this.n);j++)for(let i=gi;i<Math.min(gi+K,this.n);i++){
        const c=this.list[j*this.n+i];
        lo=Math.min(lo,c.lo); hi=Math.max(hi,c.hi);
      }
      BX.min.set(i0,lo-.5,j0); BX.max.set(i1,hi+.5,j1);
      this.ground.push({i0,j0,i1,j1,box:BX.clone(),near:false,m:null});
    }
    return this.group;
  }

  // Reuse a slot only once its previous owner has left fog range. Looking
  // behind you then back never rebuilds a mesh. Keep all slots in the group
  // so the normal floor change disposes every buffer and the shared material.
  assignGround(g) {
    let m=this.free.pop();
    if(!m){
      const geo=new T.BufferGeometry();
      for(const k in this.attributes)geo.setAttribute(k,this.attributes[k]);
      geo.setIndex(new T.BufferAttribute(new Uint32Array(this.span*this.span*6),1).setUsage(T.DynamicDrawUsage));
      geo.boundingBox=new T.Box3(); geo.boundingSphere=new T.Sphere();
      m=new T.Mesh(geo,this.material);
      m.matrixAutoUpdate=false; m.receiveShadow=true;
      this.group.add(m);
    }
    const geo=m.geometry;
    geo.boundingBox.copy(g.box); g.box.getBoundingSphere(geo.boundingSphere);
    tileIndices(g.i0,g.j0,g.i1,g.j1,this.N+1,geo.index.array);
    geo.setDrawRange(0,(g.i1-g.i0)*(g.j1-g.j0)*6);
    geo.index.needsUpdate=true;
    g.m=m;
  }

  updateGround(fx,fz,range,refresh) {
    const span=this.span, active=this.active;
    if(refresh){
      // Keep an extra four tiles of already visited ground for reversals.
      // A retained tile still obeys the original fog and camera limits.
      const retain=range+4;
      for(const g of active){
        g.near=false;
        if(!g.m)continue;
        const dx=Math.max(g.i0-fx,0,fx-g.i1),dz=Math.max(g.j0-fz,0,fz-g.j1);
        if(dx*dx+dz*dz>=retain*retain){
          g.m.visible=false; this.free.push(g.m); g.m=null;
        }
      }
      active.length=0;
      const x0=Math.max(0,Math.floor((fx-retain)/span)),x1=Math.min(this.across-1,Math.floor((fx+retain)/span));
      const z0=Math.max(0,Math.floor((fz-retain)/span)),z1=Math.min(this.across-1,Math.floor((fz+retain)/span));
      for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
        const g=this.ground[z*this.across+x];
        const dx=Math.max(g.i0-fx,0,fx-g.i1),dz=Math.max(g.j0-fz,0,fz-g.j1);
        g.near=Math.sqrt(dx*dx+dz*dz)<range;
        if(g.near||g.m)active.push(g);
      }
    }
    for(const g of active){
      const visible=g.near && FR.intersectsBox(g.box);
      if(visible&&!g.m)this.assignGround(g);
      if(g.m)g.m.visible=visible;
    }
  }
}

export function tileIndices(i0,j0,i1,j1,stride,indices=new Uint32Array((i1-i0)*(j1-j0)*6)) {
  let p = 0;
  for (let j=j0; j<j1; j++) for (let i=i0; i<i1; i++) {
    const a=j*stride+i, b=a+1, d=a+stride, e=d+1, odd=(i+j)&1;
    indices[p++]=a; indices[p++]=d; indices[p++]=odd?b:e;
    indices[p++]=odd?b:a; indices[p++]=odd?d:e; indices[p++]=odd?e:b;
  }
  return indices;
}

// Same triangles, winding and Float32 accumulation order as tileIndices
// followed by computeVertexNormals. Unit grid spacing makes the vertical
// component of each face normal exactly one. No island-wide index buffer.
export function terrainNormals(height, stride) {
  const normals = new Float32Array(height.length * 3);
  function add(vertex, x, z) {
    const i = vertex * 3;
    normals[i] += x;
    normals[i+1]++;
    normals[i+2] += z;
  }
  for (let row=0; row<height.length/stride-1; row++) {
    for (let col=0; col<stride-1; col++) {
      const a=row*stride+col, b=a+1, d=a+stride, e=d+1;
      const top=height[a]-height[b], bottom=height[d]-height[e];
      const left=height[a]-height[d], right=height[b]-height[e];
      const odd=(row+col)&1;
      const x=odd?top:bottom, x2=odd?bottom:top;
      add(a,x,left); add(d,x,left); add(odd?b:e,x,left);
      add(odd?b:a,x2,right); add(odd?d:e,x2,right); add(odd?e:b,x2,right);
    }
  }
  for (let i=0; i<normals.length; i+=3) {
    const x=normals[i], y=normals[i+1], z=normals[i+2];
    const inv=1/(Math.sqrt(x*x+y*y+z*z)||1);
    normals[i]=x*inv; normals[i+1]=y*inv; normals[i+2]=z*inv;
  }
  return normals;
}
