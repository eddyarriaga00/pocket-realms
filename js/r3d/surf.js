/* PocketRealms: painted surfaces. Greyscale detail maps (CC0 Poly Haven photos repainted into soft brush bands by
   tools/paint_textures.py) are projected from three sides in each object's own space, so no model needs UVs, and
   multiply the object's colour: plaster, planks, slate masonry, roof tiles, cliff rock and bark. A little relief comes
   from the same map. Trees also get leaf cards: painted clumps cut out of a small atlas drawn here at load. */
import * as T from 'three';

// surface kinds: 0 none, 1 rock, 2 bark, 3 leaf card, 4 foliage mass, 5 plaster, 6 wood, 7 masonry, 8 roof tiles
export const SURF = { none: 0, rock: 1, bark: 2, card: 3, leaf: 4, plaster: 5, wood: 6, masonry: 7, roof: 8 };
const url = f => new URL('../../textures/' + f, import.meta.url).href;
function detailTex(f) {
  const t = new T.TextureLoader().load(url(f)); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return t;
}
export const DETAIL = { A: { value: detailTex('detailA.jpg') }, B: { value: detailTex('detailB.jpg') } };

/* the leaf atlas: 2x2 cells. 0 a round clump of broad leaves, 1 a looser spray, 2 a fan of needles, 3 solid white
   (everything that is not a card samples the middle of cell 3, so it is untouched and never cut away) */
export const LEAF_UV = [0.75, 0.75];
export const leafTex = (() => {
  const c = document.createElement('canvas'), S = 512, H = S / 2; c.width = c.height = S; const x = c.getContext('2d');
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  x.fillStyle = '#fff'; x.fillRect(H, 0, H, H); // cell 3 (top right)
  const leaf = (cx, cy, a, L, W, g) => { // one leaf: a pointed oval, lighter towards its tip, with a pale midrib
    x.save(); x.translate(cx, cy); x.rotate(a);
    const gr = x.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, `rgb(${g * 0.62},${g * 0.62},${g * 0.62})`); gr.addColorStop(1, `rgb(${g},${g},${g})`);
    x.fillStyle = gr; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.45, -W, L, 0); x.quadraticCurveTo(L * 0.45, W, 0, 0); x.fill();
    x.strokeStyle = `rgba(255,255,255,${0.25})`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(L * 0.08, 0); x.lineTo(L * 0.85, 0); x.stroke(); x.restore(); };
  const clump = (ox, oy, n, spread, L, W) => { // leaves fan out from the middle of the cell, darker deep inside
    for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * spread, cx = ox + H / 2 + Math.cos(a) * d * 0.5, cy = oy + H / 2 + Math.sin(a) * d * 0.5;
      leaf(cx, cy, a + (r() - 0.5) * 1.2, L * (0.75 + r() * 0.5), W * (0.8 + r() * 0.4), 150 + 105 * (i / n)); } };
  clump(0, 0, 70, H * 0.62, H * 0.26, H * 0.085);           // cell 0 (top left): a full round clump
  clump(0, H, 46, H * 0.7, H * 0.3, H * 0.07);              // cell 1 (bottom left): looser
  { const ox = H, oy = H; for (let i = 0; i < 150; i++) { const bx = ox + H * (0.3 + r() * 0.4), by = oy + H * (0.25 + r() * 0.2), a = Math.PI / 2 + (r() - 0.5) * 2.2, L = H * (0.18 + r() * 0.3); x.save(); x.translate(bx, by); x.rotate(a);
      const g = 120 + 135 * (i / 150); x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = 2.5 + r() * 2.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.5, (r() - 0.5) * 10, L, (r() - 0.5) * 14); x.stroke(); x.restore(); } } // cell 2: needles
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
})();

// a card: a quad of size w facing dir (unit), centred at p, in atlas cell; normals point away from the canopy centre o
export function cardQuad(out, p, dir, up, w, h, cell, o) {
  const rx = up[1] * dir[2] - up[2] * dir[1], ry = up[2] * dir[0] - up[0] * dir[2], rz = up[0] * dir[1] - up[1] * dir[0], rl = Math.hypot(rx, ry, rz) || 1;
  const R = [rx / rl, ry / rl, rz / rl], U = [dir[1] * R[2] - dir[2] * R[1], dir[2] * R[0] - dir[0] * R[2], dir[0] * R[1] - dir[1] * R[0]];
  const cu = cell === 2 ? 0.504 : 0.004, v0 = cell === 0 ? 0.504 : 0.004; // cell 0 top left, 1 bottom left, 2 bottom right
  const corner = (a, b) => [p[0] + R[0] * a * w / 2 + U[0] * b * h / 2, p[1] + R[1] * a * w / 2 + U[1] * b * h / 2, p[2] + R[2] * a * w / 2 + U[2] * b * h / 2];
  const q = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, -1, 0, 0], [1, 1, 1, 1], [-1, 1, 0, 1]];
  for (const [a, b, uu, vv] of q) { const v = corner(a, b); out.pos.push(...v); out.uv.push(cu + uu * 0.492, v0 + vv * 0.492);
    const nx = v[0] - o[0], ny = v[1] - o[1], nz = v[2] - o[2], nl = Math.hypot(nx, ny, nz) || 1; out.nor.push(nx / nl, ny / nl, nz / nl); }
}

/* the shader patch. kind: 'attr' reads a per-vertex surf attribute (trees, rocks); a number fixes it for the material */
export function surfPatch(sh, kind) {
  sh.uniforms.uDA = DETAIL.A; sh.uniforms.uDB = DETAIL.B;
  const attr = kind === 'attr';
  sh.vertexShader = (attr ? 'attribute float surf;\n' : '') + 'varying float vSurf; varying vec3 vOP; varying vec3 vON;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vSurf = ${attr ? 'surf' : kind.toFixed(1)}; vOP = position; vON = normal;
    #ifdef USE_INSTANCING
      vOP *= length(instanceMatrix[0].xyz);
    #endif
    vOP *= length(modelMatrix[0].xyz);`);
  sh.fragmentShader = 'uniform sampler2D uDA, uDB; varying float vSurf; varying vec3 vOP; varying vec3 vON;\n' + sh.fragmentShader
    .replace('aSh = getShadowMask(),', 'aSh = mix(getShadowMask(), 1.0, (vSurf > 2.5 && vSurf < 4.5) ? 0.5 : 0.0),') // leaves: soft self-shadow, not speckle
    .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
    if (vSurf > 2.5 && vSurf < 3.5) normal = normalize(vNormal); // a leaf card is lit from the canopy, from either side`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    if (vSurf > 0.5 && (vSurf < 2.5 || vSurf > 3.5)) {
      float k = vSurf; float sc = k < 1.5 ? 0.55 : k < 2.5 ? 1.3 : k < 4.5 ? 0.8 : k < 5.5 ? 0.42 : k < 6.5 ? 0.75 : k < 7.5 ? 0.42 : 0.6;
      // one sample, from the side the surface faces most (props are boxes and blocks: their faces are axis-aligned)
      vec3 an = abs(vON); vec3 p = vOP * sc;
      vec2 uvp = an.y >= an.x && an.y >= an.z ? (k > 7.5 ? p.zx : p.xz) : an.x >= an.z ? p.zy : p.xy;
      vec3 sm = (k < 2.5 || k > 7.5) ? texture2D(uDB, uvp).rgb : texture2D(uDA, uvp).rgb;
      // pick the channel: A = plaster, wood, masonry; B = roof, rock, bark (foliage borrows the plaster mottling)
      float d = k < 1.5 ? sm.g : k < 2.5 ? sm.b : k < 4.5 ? sm.r : k < 5.5 ? sm.r : k < 6.5 ? sm.g : k < 7.5 ? sm.b : sm.r;
      float amt = k < 1.5 ? 0.85 : k < 2.5 ? 0.9 : k < 4.5 ? 0.45 : k < 5.5 ? 0.7 : 1.0;
      float dd = mix(1.0, d * 1.12, amt);
      // relief: the slope of the painted map against the light, as a soft lift or shade
      float gx = dFdx(d), gy = dFdy(d);
      #if NUM_DIR_LIGHTS > 0
        vec3 sL = directionalLights[0].direction;
        float rel = clamp((gx * sL.x + gy * sL.y) * -7.0, -0.22, 0.22) * amt; // screen x and y are view x and y
      #else
        float rel = 0.0;
      #endif
      diffuseColor.rgb *= dd * (1.0 + rel);
    }`);
}
