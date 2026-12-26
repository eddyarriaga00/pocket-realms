// Chunks, as in a block game: the island is cut into 16 x 16 tile squares. Each frame the renderer asks which squares
// the camera can see (inside the view pyramid and the view distance); only those get trees, bushes, rocks, grass and
// flowers filled in, and only those squares of ground are drawn. Things in squares out of sight are hidden and not animated.
import * as T from 'three';

export const CH = 16;
const FR = new T.Frustum(), PM = new T.Matrix4(), BX = new T.Box3(), SP = new T.Sphere();

export class Chunks {
  constructor(N, H, n1) { // H: the height field ((N+1) x (N+1)), to give each square its true top and bottom
    this.N = N; this.n = Math.ceil(N / CH); this.list = []; this.initial = true; this.seen = 0; this.nearN = 0;
    for (let cj = 0; cj < this.n; cj++) for (let ci = 0; ci < this.n; ci++) {
      const i0 = ci * CH, j0 = cj * CH, i1 = Math.min(N, i0 + CH), j1 = Math.min(N, j0 + CH); let lo = 1e9, hi = -1e9;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const h = H[j * n1 + i]; if (h < lo) lo = h; if (h > hi) hi = h; }
      this.list.push({ index:this.list.length, ci, cj, i0, j0, i1, j1, lo, hi, vis: true, near: true, d: 0 });
    }
    this.nearby = [];
    this.dx2 = new Float64Array(this.n);
    this.dz2 = new Float64Array(this.n);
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
      this.nearby.length=0;
      // Compute the distance to each row and column once. Tile offsets
      // are bounded by the island, so their squares are safe in Float64.
      if (moved) for(let i=0;i<this.n;i++){
        const lo=i*CH,hi=Math.min(this.N,lo+CH);
        const dx=Math.max(lo-fx,0,fx-hi),dz=Math.max(lo-fz,0,fz-hi);
        this.dx2[i]=dx*dx;
        this.dz2[i]=dz*dz;
      }
      for (let i=0;i<this.list.length;i++) {
        const c=this.list[i];
        if (moved) c.d=Math.sqrt(this.dx2[c.ci]+this.dz2[c.cj]);
        c.near=c.d<view;
        if (c.near) this.nearby.push(c);
        else if (c.vis) {
          c.vis=false;
          this.flags[c.index]=0;
          this.closestChange=Math.min(this.closestChange,c.d);
          changed=true;
        }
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
    if (this.ground) for (const g of this.ground) {
      const geo = g.m.geometry;
      if (moved || this.groundRange!==ground || g.near===undefined) {
        g.near=false;
        for (const c of g.parts) if (c.d<ground) { g.near=true; break; }
      }
      g.m.visible = g.near && FR.intersectsBox(geo.boundingBox);
      if (g.m.visible && !geo.index) {
        // Same winding and alternating diagonals as the global normal pass.
        geo.setIndex(new T.BufferAttribute(tileIndices(g.i0,g.j0,g.i1,g.j1,this.N+1),1));
      }
    }
    this.initial = false; this.seen = seen; this.nearN = this.nearby.length; this.view = view; this.groundRange = ground; return changed;
  }
  at(x, z) { const ci = Math.min(this.n - 1, Math.max(0, (x / CH) | 0)), cj = Math.min(this.n - 1, Math.max(0, (z / CH) | 0)); return this.list[cj * this.n + ci]; }
  visAt(x, z) { return this.at(x, z).vis; }
  nearAt(x, z) { return this.at(x, z).near; }
  flag(i, j) { return this.flags[(j / CH | 0) * this.n + (i / CH | 0)]; } // tile i, j (inside the island)
  // the ground, cut into one mesh per 2 x 2 squares (32 x 32 tiles: fewer draw calls than one per square, and still culled):
  // they share the full vertex buffers and differ only in which triangles they draw
  terrain(geo, mat, N, n1, K = 2) {
    const group = new T.Group(); this.ground = [];
    for (let gj = 0; gj < this.n; gj += K) for (let gi = 0; gi < this.n; gi += K) {
      const i0 = gi * CH, j0 = gj * CH, i1 = Math.min(N, i0 + CH * K), j1 = Math.min(N, j0 + CH * K); let lo = 1e9, hi = -1e9;
      const parts = [];
      for (let j = gj; j < Math.min(gj+K,this.n); j++)
        for (let i = gi; i < Math.min(gi+K,this.n); i++) parts.push(this.list[j*this.n+i]);
      for (const c of parts) { lo = Math.min(lo, c.lo); hi = Math.max(hi, c.hi); }
      const g = new T.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
      BX.min.set(i0, lo - 0.5, j0); BX.max.set(i1, hi + 0.5, j1); g.boundingBox = BX.clone(); g.boundingSphere = BX.getBoundingSphere(SP).clone();
      // Vertices are already in world coordinates. Keep parent updates
      // enabled but avoid recomposing hundreds of local identity matrices.
      const m = new T.Mesh(g, mat); m.matrixAutoUpdate=false; m.receiveShadow = true; group.add(m); m.visible = false; this.ground.push({ m, parts, i0, j0, i1, j1 });
    }
    return group;
  }
}

export function tileIndices(i0,j0,i1,j1,stride) {
  const indices = new Uint32Array((i1-i0)*(j1-j0)*6);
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
