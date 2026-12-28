// Old mountain pines: broken whorls of sagging boughs over a plated trunk. They replace the kit's Pine_1-4
// under the same names, still one bark part and one needle part each, so every batch draws as before.
import * as T from 'three';

const UP = new T.Vector3(0, 1, 0);
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function mesh() {
  const pos = [], nor = [], uv = [], col = [], index = [];
  return {
    vert(p, n, u, v, r, g, b) {
      pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(u, v);
      col.push(Math.round(255 * Math.min(1, r)), Math.round(255 * Math.min(1, g)), Math.round(255 * Math.min(1, b)));
      return pos.length / 3 - 1;
    },
    // rows of equal length, bottom to top. `flip` keeps the front face on the side of the normals.
    sheet(rows, flip = false) {
      for (let j = 1; j < rows.length; j++) for (let i = 1; i < rows[j].length; i++) {
        const a = rows[j - 1][i - 1], b = rows[j - 1][i], c = rows[j][i], d = rows[j][i - 1];
        if (flip) index.push(a, c, b, a, d, c);
        else index.push(a, b, c, a, c, d);
      }
    },
    geometry() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new T.BufferAttribute(Uint8Array.from(col), 3, true));
      g.setIndex(index);
      g.computeBoundingSphere();
      return g;
    }
  };
}

function limb(out, points, radii, sides, lobes = 0) {
  const axis = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  out.sheet(points.map((p, j) => {
    axis.subVectors(points[Math.min(j + 1, points.length - 1)], points[Math.max(j - 1, 0)]).normalize();
    a.crossVectors(axis, Math.abs(axis.y) > .9 ? new T.Vector3(0, 0, 1) : UP).normalize();
    b.crossVectors(a, axis);
    const row = [];
    for (let i = 0; i <= sides; i++) {
      const t = i % sides / sides * Math.PI * 2;
      const n = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t));
      const r = radii[j] * (1 + (j ? .08 : lobes) * Math.sin(t * 3 + j * 1.7));
      row.push(out.vert(p.clone().addScaledVector(n, r), n, i / sides * 2, p.y * .42, 1, 1, 1));
    }
    return row;
  }), true);
}

// The layout is shared by both levels of detail, so a tree keeps its outline when it swaps.
function layout(seed) {
  const r = rnd(seed * 7919 + 17);
  const height = 8.1 + r() * .7, low = 2.45 + r() * .3;
  const lean = r() * 6.283, sway = .07 + r() * .07;
  const trunk = y => {
    const t = Math.max(0, y) / height, k = sway * Math.sin(t * Math.PI * 1.6);
    return new T.Vector3(Math.cos(lean) * k, y, Math.sin(lean) * k);
  };
  const boughs = [];
  let y = low, turn = r() * 6.283;
  while (y < height - .5) {
    const t = (y - low) / (height - low);
    const count = t < .08 ? 3 : 4 + (r() > .6 - t * .2 ? 1 : 0);
    // one side of a whorl is sometimes broken short, which opens the outline
    const broken = r() < .5 ? (r() * count) | 0 : -1;
    for (let i = 0; i < count; i++) {
      const length = .88 * (1.95 * Math.pow(1 - t, .8) + .55) * (.72 + r() * .5) * (i === broken ? .5 : 1) * (t < .08 ? .8 : 1);
      boughs.push({
        y: y + (r() - .5) * .34, t, length, angle: turn + i / count * 6.283 + (r() - .5) * .75,
        rise: .1 + t * .62 + (r() - .5) * .16, droop: (.7 - t * .36 + r() * .2) * (t < .14 ? .82 : 1),
        width: length * .62 * (.6 + r() * .18), shade: .84 + r() * .2, roll: (r() - .5) * .36
      });
    }
    turn += 2.4;
    y += (.62 - t * .2) * (.8 + r() * .42);
  }
  // Stubs and leader are drawn here too, so both levels of detail read the same sequence.
  const stubs = Array.from({ length: 5 }, (_, i) =>
    ({ angle: r() * 6.283, y: 1.05 + i * .27 + r() * .2, length: .28 + r() * .42, fall: .05 + r() * .15 }));
  const leader = { bend: new T.Vector3((r() - .5) * .34, 0, (r() - .5) * .34), turns: [0, 1, 2].map(i => i / 3 * Math.PI + r() * .4) };
  return { height, trunk, boughs, stubs, leader, hue: [[.9, .98, 1], [1, 1, .9], [.93, 1, .98], [1, .97, .93]][(seed - 1) % 4] };
}

export function pineShape(seed, far = false, stand = false) {
  const { height, trunk, boughs, stubs, leader, hue } = layout(seed);
  const bark = mesh(), leaf = mesh();
  const rings = far ? [-.16, .4, 2.2, 5, height - .35] : [-.16, .14, .6, 1.5, 2.8, 4.2, 5.6, 6.9, height - .35];
  limb(bark, rings.map(trunk), rings.map((y, i) => i ? .25 * Math.pow(1 - Math.max(0, y) / height, .8) + .025 : .4), far ? 5 : 9, .26);
  // weathered stubs where the lowest boughs have snapped off
  for (const { angle, y, length, fall } of stubs.slice(0, far ? 2 : 5)) {
    const out = new T.Vector3(Math.cos(angle), 0, Math.sin(angle)), from = trunk(y);
    limb(bark, [from, from.clone().addScaledVector(out, length).addScaledVector(UP, -fall)], [.055, .008], 3);
  }

  // Fixed valley stands use a wider, single strip per branch to keep the
  // whole bank light. Freestanding trees have a fold along the spine.
  const rows = far ? [0, .52, 1] : [0, .3, .68, 1];
  const spread = far ? [.4, 1.2, .46] : [.3, 1, .88, .36];
  boughs.forEach((q, n) => {
    if (far && n % 4 === 3) return;
    const out = new T.Vector3(Math.cos(q.angle), 0, Math.sin(q.angle));
    const side = new T.Vector3(-out.z, 0, out.x);
    const base = trunk(q.y);
    const path = s => base.clone().addScaledVector(out, .04 + q.length * (s - .08 * s * s))
      .addScaledVector(UP, q.length * (q.rise * s - q.droop * s * s + .2 * s * s * s * s));
    leaf.sheet(rows.map((s, j) => {
      const mid = path(s), half = q.width * spread[j] * (stand ? .99 : .5);
      const light = q.shade * (.66 + .34 * s);
      return (stand ? [-1, 1] : [-1, 0, 1]).map(k => {
        const p = mid.clone().addScaledVector(side, k * half);
        p.y += k * half * q.roll - (stand ? 0 : Math.abs(k) * half * (.3 + .12 * Math.sin(n + s * 5)));
        const normal = out.clone().multiplyScalar(.3 + .5 * s).addScaledVector(side, k * .35).addScaledVector(UP, .8).normalize();
        const tip = .09 * s * s;
        return leaf.vert(p, normal, .5 + k * .5, s,
          light * hue[0] * (.91 + tip), light * hue[1] * (.94 + tip * .7), light * hue[2] * (.98 - tip));
      });
    }));
    // a fringe of hanging sprigs gives the bough depth when seen from the side
    if ((!far || stand) && n % 3 === 0) leaf.sheet((stand ? [0, 1] : rows).map((s, j) => {
      const top = path(s), drop = q.width * (stand ? .54 : [.12, .36, .3, .05][j]);
      const normal = out.clone().multiplyScalar(.5).addScaledVector(side, n % 2 ? .6 : -.6).addScaledVector(UP, .6).normalize();
      const light = q.shade * (.56 + .32 * s);
      return [0, 1].map(k => leaf.vert(top.clone().addScaledVector(UP, -k * drop).addScaledVector(side, k * drop * (n % 2 ? .25 : -.25)),
        normal, .5 + k * .5, s, light * hue[0], light * hue[1], light * hue[2]));
    }), n % 2 === 0);
    if (!far && n % 2 === 0) limb(bark, [base, path(.36).add(new T.Vector3(0, -.03, 0))], [.05 * (1 - q.t) + .018, .012], 3);
  });

  // a soft, bent leader in place of a point
  const foot = trunk(height - 1.15);
  for (let i = 0; i < 3; i++) {
    const a = leader.turns[i], side = new T.Vector3(Math.cos(a), 0, Math.sin(a));
    const normal = new T.Vector3(-side.z * .5, .72, side.x * .5).normalize();
    leaf.sheet([0, .55, 1].map((s, j) => [-1, 1].map(k => {
      const p = foot.clone().addScaledVector(leader.bend, s * s).addScaledVector(side, k * [.38, .32, .1][j]);
      p.y += s * 1.3;
      const light = .82 + .18 * s;
      return leaf.vert(p, normal, .5 + k * .5, s, light * hue[0], light * hue[1], light * hue[2]);
    })));
  }
  return { bark: bark.geometry(), leaf: leaf.geometry() };
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// A white spray for the instance tint. Each twig has a solid heart so the crown holds up in small mipmaps.
let needles, plates;
const needleTexture = () => needles ??= canvasTexture(256, 256, x => {
  const r = rnd(911);
  x.lineCap = 'round';
  const line = (x0, y0, x1, y1, width, v) => {
    x.strokeStyle = `rgb(${v},${v},${v})`; x.lineWidth = width;
    x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
  };
  const twig = (x0, y0, angle, length, value) => {
    const dx = Math.sin(angle), dy = -Math.cos(angle);
    const x1 = x0 + dx * length, y1 = y0 + dy * length + length * .06;
    line(x0, y0, x0 + (x1 - x0) * .8, y0 + (y1 - y0) * .8, 13, value - 52);
    for (let s = .04; s <= 1; s += 5.2 / length) {
      const px = x0 + (x1 - x0) * s, py = y0 + (y1 - y0) * s;
      for (const k of [-1, 1]) {
        const a = angle + k * (.72 + r() * .5), n = (15 + r() * 10) * (1 - s * .35);
        line(px, py, px + Math.sin(a) * n, py - Math.cos(a) * n, 3.1, Math.min(255, value - 24 + (r() * 50 | 0)));
      }
    }
  };
  for (let i = 0; i < 8; i++) for (const k of [-1, 1]) {
    const y = 238 - i * 25 - (k > 0 ? 11 : 0) - r() * 6;
    twig(128, y, k * (1.18 - i * .075 + (r() - .5) * .25), (104 - i * 6) * (.8 + r() * .26), 196 + i * 7);
  }
  twig(128, 250, 0, 222, 236);
  line(128, 254, 128, 62, 4, 126);
});

// Long furrowed plates, warm in the heart of each.
const plateTexture = () => {
  if (plates) return plates;
  const t = canvasTexture(128, 256, x => {
    const r = rnd(373);
    x.fillStyle = '#493831'; x.fillRect(0, 0, 128, 256);
    const tones = ['#8a6553', '#77584b', '#9a735c', '#6c554c', '#83685a'];
    for (let i = 0; i < 90; i++) {
      const px = (i % 7) * 18.3 + r() * 8, py = r() * 256, w = 9 + r() * 8, h = 24 + r() * 44;
      const cut = [r() * 7, r() * 7, r() * 7, r() * 7], tone = tones[(r() * tones.length) | 0];
      for (const ox of [-128, 0]) for (const oy of [-256, 0, 256]) {
        const a = px + ox, b = py + oy;
        x.fillStyle = tone; x.beginPath();
        x.moveTo(a + cut[0], b); x.lineTo(a + w, b + cut[1]); x.lineTo(a + w - cut[2], b + h);
        x.lineTo(a, b + h - cut[3]); x.closePath(); x.fill();
        x.fillStyle = '#b4917655'; x.fillRect(a + 2, b + 7, 2, h - 15);
      }
    }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return plates = t;
};

export function pineParts(tint = () => {}) {
  const needles = needleTexture(), plates = plateTexture(), parts = {};
  for (let seed = 1; seed <= 4; seed++) for (const far of [false, true]) {
    const shape = pineShape(seed, far);
    tint(shape.bark, 'barkP'); tint(shape.leaf, 'leafP');
    parts['Pine_' + seed + (far ? '_far' : '')] = [
      { geo: shape.bark, role: 'barkP', tex: plates },
      { geo: shape.leaf, role: 'leafP', tex: needles }
    ];
  }
  return parts;
}

// Needles on the left and bark on the right, so a whole bank of valley firs is one draw. A clear strip
// follows the needles and the bark runs past its own edges, so small mipmaps do not mix the two.
function firMaterial() {
  const needles = needleTexture().image, plates = plateTexture().image;
  const map = canvasTexture(512, 256, x => {
    x.drawImage(needles, 0, 0, 224, 256);
    x.beginPath(); x.rect(256, 0, 256, 256); x.clip();
    for (const left of [96, 288, 480]) x.drawImage(plates, left, 0, 192, 256);
  });
  map.wrapT = T.RepeatWrapping;
  return new T.MeshLambertMaterial({ map, vertexColors: true, alphaTest: .5, side: T.DoubleSide });
}

// The same boughs as the standing pines, baked in place for the banks of the Lost Forest valley.
export function firStand() {
  const shapes = [], low = new T.Color(0x1d4a52), high = new T.Color(0x58a48a), ink = new T.Color(), place = new T.Object3D();
  const v = new T.Vector3(), normalMatrix = new T.Matrix3();
  let material, groups = [], pos = [], nor = [], uv = [], col = [], index = [];
  return {
    add(x, y, z, h, twist) {
      const first = pos.length;
      const seed = 1 + (twist * 97 | 0) % 4;
      const shape = shapes[seed] ||= pineShape(seed, true, true);
      const size = h / 8.3, exposure = .9 + .2 * Math.sin(twist);
      // narrowed so the banks leave the trail and the camera as much room as before
      place.position.set(x, y, z); place.rotation.set(0, twist, 0); place.scale.set(size * .92, size, size * .92);
      place.updateMatrix();
      normalMatrix.getNormalMatrix(place.matrix);
      for (const [part, source] of Object.entries(shape)) {
        const p = source.attributes.position, c = source.attributes.color, t = source.attributes.uv, start = pos.length / 3;
        const bark = part === 'bark';
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i);
          if (bark && v.y < 0) v.y *= 7;
          v.applyMatrix4(place.matrix);
          pos.push(v.x, v.y, v.z);
          v.fromBufferAttribute(source.attributes.normal, i).applyNormalMatrix(normalMatrix);
          nor.push(v.x, v.y, v.z);
          if (bark) ink.setScalar(.72);
          else ink.copy(low).lerp(high, Math.min(1, Math.max(0, p.getY(i) / 8.3))).multiplyScalar(1.5 * c.getY(i));
          col.push(ink.r * exposure, ink.g * exposure, ink.b * exposure);
          uv.push(bark ? (288 + t.getX(i) * 96) / 512 : t.getX(i) * 224 / 512, t.getY(i));
        }
        for (const i of source.index.array) index.push(start + i);
      }
      // Trees arrive in order along each bank. Keep tight bounds for small
      // runs so we can drop the unseen ends without splitting the draw.
      if (!groups.length || groups.at(-1).trees === 4)
        groups.push({ bounds: new T.Box3(), trees: 0, end: 0 });
      const run = groups.at(-1);
      for (let i = first; i < pos.length; i += 3) run.bounds.expandByPoint(v.fromArray(pos, i));
      run.trees++;
      run.end = index.length;
    },
    bake(name) {
      const g = new T.BufferGeometry();
      for (const [key, data, size] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', col, 3]])
        g.setAttribute(key, new T.Float32BufferAttribute(data, size));
      g.setIndex(index); g.computeBoundingSphere();
      const mesh = new T.Mesh(g, material ||= firMaterial());
      mesh.name = name; mesh.receiveShadow = true;
      mesh.userData.selectFirs = bankRange(g, groups);
      groups = [];
      pos = []; nor = []; uv = []; col = []; index = [];
      return mesh;
    }
  };
}

// Fixed world coordinates. Only the first and last potentially visible
// runs matter. No resort, buffer upload, or distance cutoff on turns.
export function bankRange(geometry, runs) {
  return frustum => {
    let lo = 0, hi = runs.length - 1;
    while (lo <= hi && !frustum.intersectsBox(runs[lo].bounds)) lo++;
    if (lo > hi) return false;
    while (hi > lo && !frustum.intersectsBox(runs[hi].bounds)) hi--;
    const start = lo ? runs[lo - 1].end : 0;
    geometry.setDrawRange(start, runs[hi].end - start);
    return true;
  };
}
