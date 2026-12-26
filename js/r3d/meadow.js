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
