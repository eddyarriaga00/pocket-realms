// The modern city's models, from Kenney's City Kits and Car Kit (CC0, kenney.nl): shops, offices, towers, suburban
// houses, street lights, traffic lights and cars. tools/build_city.mjs packs them into models/city.glb, one mesh per model,
// each kit coloured from one small palette. Here they become game-sized pieces: windows that light up at night, and car
// paint turned to any hue per car, all from the same few materials.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GRAD, patchAnime } from './character.js';
import { plain } from './kit.js';

export const CITY = { ready: false, parts: {}, size: {}, tex: {} };
export const NIGHT = { value: 0 }; // 0 by day, 1 at night: windows glow
export const cityLoad = new Promise(res => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(new URL('../../models/city.glb', import.meta.url).href, g => {
  g.scene.updateMatrixWorld(true);
  for (const m of g.scene.children) { if (!m.isMesh) continue; const src = m.geometry, geo = new T.BufferGeometry();
    geo.setAttribute('position', plain(src.attributes.position)); geo.setAttribute('normal', plain(src.attributes.normal)); geo.setAttribute('uv', plain(src.attributes.uv));
    geo.setIndex(Array.from(src.index.array)); geo.applyMatrix4(m.matrixWorld); geo.computeBoundingBox(); geo.computeBoundingSphere();
    const map = m.material.map; if (map) { map.magFilter = T.NearestFilter; map.minFilter = T.LinearFilter; map.generateMipmaps = false; CITY.tex[m.material.name] = map; }
    CITY.parts[m.name] = { geo, kit: m.material.name }; CITY.size[m.name] = geo.boundingBox.getSize(new T.Vector3()); }
  CITY.ready = true; res(CITY);
}, undefined, e => { console.warn('city.glb did not load; keeping the drawn town', e); res(CITY); }));

const MATS = new Map();
// kit: which palette; hue: turn the paint round the colour wheel (cars: eight shades, baked into the shader so materials that
// share a program never share a stale value); glow: windows light up at night
export function cityMat(kit, hue = 0, glow = !/car/.test(kit)) {
  const hb = Math.round(((hue % 6.283) + 6.283) % 6.283 / 6.283 * 8) % 8, k = kit + '|' + hb + glow; let m = MATS.get(k); if (m) return m;
  const a = (hb / 8 * 6.2832).toFixed(4), car = /car/.test(kit);
  m = new T.MeshToonMaterial({ gradientMap: GRAD, map: CITY.tex[kit] || null });
  m.onBeforeCompile = s => { patchAnime(s); s.uniforms.uNight = NIGHT;
    s.fragmentShader = 'uniform float uNight;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        ${hb ? `{ const vec3 K = vec3(0.57735); vec3 c = diffuseColor.rgb; diffuseColor.rgb = c * cos(${a}) + cross(K, c) * sin(${a}) + K * dot(K, c) * (1.0 - cos(${a})); }` : ''}
        ${car ? '{ vec3 c = diffuseColor.rgb; if (c.r > c.b * 1.6 + 0.05 && c.g > c.b * 1.6 + 0.05 && abs(c.r - c.g) < 0.3 * max(c.r, c.g)) diffuseColor.rgb = c.bgr * vec3(0.6, 1.0, 1.05); }' : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${glow ? '{ vec3 c = diffuseColor.rgb; float win = step(0.42, c.b) * smoothstep(0.08, 0.2, c.b - c.r); totalEmissiveRadiance += win * uNight * vec3(0.95, 0.86, 0.8); }' : ''}`);
  };
  m.customProgramCacheKey = () => 'city' + hb + glow + car; MATS.set(k, m); return m;
}
// a model as a game piece: k scales the kit's units to tiles
export function cityPiece(name, k = 1, hue = 0) {
  const p = CITY.ready && CITY.parts[name.replace('/', '')]; if (!p) return null; // the loader drops the '/' from node names
  const m = new T.Mesh(p.geo, cityMat(p.kit, hue)); m.castShadow = m.receiveShadow = true; m.scale.setScalar(k);
  const g = new T.Group(); g.add(m); g.userData.city = true; return g;
}
