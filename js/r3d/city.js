import { reflection } from './atmosphere.js';
// The modern city's models, from Kenney's City Kits and Car Kit (CC0, kenney.nl): shops, offices, towers, suburban
// houses, street lights, traffic lights and cars. tools/build_city.mjs packs them into models/city.glb, one mesh per model,
// each kit coloured from one small palette. Here they become game-sized pieces: windows that light up at night, and car
// paint turned to any hue per car, all from the same few materials.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GRAD, patchAnime } from './character.js';
import { plain, kitColor } from './kit.js';

export const CITY = { ready: false, parts: {}, size: {}, tex: {} };
export const NIGHT = { value: 0 }; // 0 by day, 1 at night: windows glow
export const WET = { value: 0 };   // 0 dry, 1 in the rain: roads darken, shine and pool
export const CTIME = { value: 0 };  // seconds, for the windows that flicker with a TV
// every separate little piece of a model (a window pane, a door, a sign) gets its own random number, so each window can
// be lit or dark, curtained or bare, on its own
function islands(geo) {
  const ix = geo.index.array, n = geo.attributes.position.count, P = new Int32Array(n); for (let i = 0; i < n; i++) P[i] = i;
  const f = a => { while (P[a] !== a) { P[a] = P[P[a]]; a = P[a]; } return a; }, u = (a, b) => { a = f(a); b = f(b); if (a !== b) P[a] = b; };
  for (let t = 0; t < ix.length; t += 3) { u(ix[t], ix[t + 1]); u(ix[t], ix[t + 2]); }
  const r = new Float32Array(n); for (let i = 0; i < n; i++) { const k = f(i); r[i] = ((Math.sin(k * 12.9898 + n * 0.731) * 43758.5453) % 1 + 1) % 1; }
  geo.setAttribute('rnd', new T.BufferAttribute(r, 1));
}
export const cityLoad = new Promise(res => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(new URL('../../models/city.glb', import.meta.url).href, g => {
  g.scene.updateMatrixWorld(true);
  for (const m of g.scene.children) { if (!m.isMesh) continue; const src = m.geometry, geo = new T.BufferGeometry();
    geo.setAttribute('position', plain(src.attributes.position)); geo.setAttribute('normal', plain(src.attributes.normal)); geo.setAttribute('uv', plain(src.attributes.uv));
    geo.setAttribute('color',kitColor(src));
    geo.setIndex(src.index.clone()); geo.applyMatrix4(m.matrixWorld); islands(geo); geo.computeBoundingBox(); geo.computeBoundingSphere();
    const map = m.material.map; if (map) { map.magFilter = T.NearestFilter; map.minFilter = T.LinearFilter; map.generateMipmaps = false; CITY.tex[m.material.name] = map; }
    CITY.parts[m.name] = { geo, kit: m.material.name }; CITY.size[m.name] = geo.boundingBox.getSize(new T.Vector3()); }
  CITY.ready = true; res(CITY);
}, undefined, e => { console.warn('city.glb did not load; keeping the drawn town', e); res(CITY); }));

const MATS = new Map();
// Each paint keeps its own material and uniform. Sharing the program avoids
// synchronous shader compilation when a new shade enters the camera view.
export function cityMat(kit, hue = 0, glow = !/car|roads/.test(kit), college = false) {
  const road = /roads/.test(kit);
  const hb = Math.round(((hue % 6.283) + 6.283) % 6.283 / 6.283 * 8) % 8, k = kit + '|' + hb + glow + college; let m = MATS.get(k); if (m) return m;
  const car = /car/.test(kit), painted = car || hb !== 0;
  // Match the old shader constants, including their four-decimal rounding.
  const angle = Math.fround(Number((hb / 8 * 6.2832).toFixed(4)));
  const rotation = painted ? new T.Vector2(Math.cos(angle), Math.sin(angle)) : null;
  m = new T.MeshToonMaterial({ vertexColors:true, gradientMap: GRAD, map: CITY.tex[kit] || null });
  if(college)m.name='Aetheris masonry';
  m.onBeforeCompile = s => { patchAnime(s); Object.assign(s.uniforms,reflection); s.uniforms.uNight = NIGHT; s.uniforms.uCT = CTIME; s.uniforms.uWet = WET;
    if (painted) {
      s.uniforms.uPaintRotation = { value: rotation };
      s.fragmentShader = 'uniform vec2 uPaintRotation;\n' + s.fragmentShader;
    }
    s.vertexShader = 'attribute float rnd;\nvarying float vRnd, vBld;\nvarying vec3 vCW, vCN;\nvarying float vCH;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vRnd = rnd; vBld = fract(sin(dot(floor(modelMatrix[3].xz * 0.5), vec2(12.9898, 78.233))) * 43758.5453); vCW = (modelMatrix * vec4(transformed, 1.0)).xyz; vCN = normalize(mat3(modelMatrix) * objectNormal); vCH = vCW.y - modelMatrix[3][1];`);
    s.fragmentShader = 'uniform float uNight, uCT, uWet; uniform vec3 uZenith,uHorizon,uSolar,uRadiance;\nvarying float vRnd, vBld;\nvarying vec3 vCW, vCN;\nvarying float vCH;\nfloat cWin = 0.0;\nvec3 cGlass = vec3(0.0);\n' + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        ${car ? '{ vec3 c = diffuseColor.rgb; cWin = step(0.4, c.r) * step(0.0, c.g - c.r) * step(0.035, c.b - c.r) * step(0.85, c.b); }' : ''}
        ${painted ? `{ const vec3 K = vec3(0.57735); vec3 c = diffuseColor.rgb; diffuseColor.rgb = c * uPaintRotation.x + cross(K, c) * uPaintRotation.y + K * dot(K, c) * (1.0 - uPaintRotation.x); }` : ''}
        ${car ? '{ vec3 c = diffuseColor.rgb; if (c.r > c.b * 1.6 + 0.05 && c.g > c.b * 1.6 + 0.05 && abs(c.r - c.g) < 0.42 * max(c.r, c.g)) diffuseColor.rgb = c.bgr * vec3(0.6, 1.0, 1.05); else if (c.g > c.b * 1.8 + 0.05 && c.r > c.b * 1.4 + 0.03 && c.g >= c.r) diffuseColor.rgb = vec3(c.b, c.g * 0.9, c.r); }' : ''} // no yellows, and no limes either: they turn blue and mint
        {
          // glass and gloss: what the sky would put on a pane or a polished car body, strongest at grazing angles
          vec3 N = normalize(vCN), V = normalize(vCW - cameraPosition), Rf = reflect(V, N); float edge = 1.0 - clamp(dot(-V, N), 0.0, 1.0);
          float fr = edge*edge*edge;
          float height = smoothstep(0.0,.7,Rf.y);
          vec3 sky = mix(mix(vec3(.82,.9,.98),vec3(.36,.58,.92),height),
                         mix(uHorizon,uZenith,height),.48);
          sky += uRadiance*smoothstep(.982,.999,dot(Rf,uSolar));
          sky = mix(vec3(0.22, 0.25, 0.31), sky, smoothstep(-0.06, 0.03, Rf.y));            // the street and the buildings opposite, below the horizon
          ${car ? '' : 'sky += vec3(0.25) * smoothstep(0.985, 0.995, sin(Rf.y * 11.0 + Rf.x * 3.0 + Rf.z * 2.0));'}
          sky = mix(sky, vec3(0.04, 0.06, 0.13) + vec3(0.1, 0.06, 0.16) * smoothstep(-0.1, 0.4, Rf.y), uNight);
          ${glow ? `{ vec3 c = diffuseColor.rgb; cWin = step(0.42, c.b) * smoothstep(0.08, 0.2, c.b - c.r);
            float h = vRnd, curtain = step(0.72, fract(h * 13.7));
            cGlass = sky * (0.35 + 0.65 * fr) * (0.8 + 0.4 * fract(h * 5.3));
            ${college ? `
            // Dressed stone below the sill, limewash between oak braces above.
            cWin=smoothstep(.45,.8,cWin);
            float u=dot(vCW.xz,vec2(-N.z,N.x)), v=vCH;
            float fw=length(fwidth(vec2(u,v)));
            float closeUp=1.-smoothstep(.028,.115,fw);
            float side=1.-smoothstep(.2,.6,abs(N.y));
            vec3 plaster=vBld<.33?vec3(.77,.53,.36):vBld<.66?vec3(.69,.65,.54):vec3(.46,.56,.56);
            vec3 oak=vec3(.115,.055,.043);
            vec2 bay=abs(fract(vec2(u/2.1,v/2.85)+.5)-.5);
            float brace=min(min(bay.x*2.1,bay.y*2.85),abs(bay.x+bay.y-.31)*1.6+.023);
            float wood=(1.-smoothstep(.055,.087,brace))*closeUp;
            vec2 block=vec2(u/.82,v/.38);
            block.x+=.5*mod(floor(block.y),2.);
            vec2 seam=abs(fract(block)-.5);
            float mortar=smoothstep(.43,.49,max(seam.x,seam.y));
            float speck=fract(dot(floor(block),vec2(.419,.719)));
            vec3 stone=vec3(.36,.31,.29)*(1.+(.29*(speck-.5)-mortar*.47)*closeUp);
            vec3 finish=mix(stone,mix(plaster,oak,wood),step(1.52,v));
            float value=dot(c,vec3(.3,.59,.11));
            c=mix(c,finish*(.22+.88*value),side);
            vec2 lead=abs(fract(vec2(u*2.6+v*1.62,u*2.6-v*1.62))-.5);
            float lattice=smoothstep(.424,.49,max(lead.x,lead.y))*closeUp;
            diffuseColor.rgb=mix(c,vec3(.08,.15,.17)*(1.-.8*lattice),cWin);
            diffuseColor.rgb*=mix(.66,1.,smoothstep(0.,1.6,v));
            cWin*=1.-.84*lattice; }` : `
            // each building's pale walls take one of a few pastel paints, so a street reads as many buildings, not one
            { float mx = max(c.r, max(c.g, c.b)), sat = (mx - min(c.r, min(c.g, c.b))) / max(mx, 0.01); float pw = (1.0 - cWin) * step(0.42, mx) * (1.0 - smoothstep(0.08, 0.18, sat));
              float b = vBld * 6.0; vec3 tint = b < 1.0 ? vec3(1.0, 0.69, 0.35) : b < 2.0 ? vec3(1.0, 0.45, 0.56) : b < 3.0 ? vec3(0.29, 0.98, 0.79) : b < 4.0 ? vec3(0.38, 0.76, 1.0) : b < 5.0 ? vec3(0.69, 0.48, 1.0) : vec3(1.0, 0.94, 0.82);
              c = mix(c, c * tint, pw); }
            diffuseColor.rgb = mix(c, mix(c * vec3(0.32, 0.38, 0.5), vec3(0.85, 0.82, 0.8), curtain * 0.6), cWin);
            // ground contact: walls darken a little toward the pavement, and catch a touch more sky up top
            diffuseColor.rgb *= mix(0.74, 1.0, smoothstep(0.0, 1.6, vCH)) * mix(1.0, 1.06, smoothstep(4.0, 14.0, vCH));
            // plain walls: floor bands, panel seams, and faint rain streaks, drawn in world space and faded out with distance
            float wall = (1.0 - cWin) * (1.0 - smoothstep(0.4, 0.6, abs(N.y)));
            if (wall > 0.0) { vec3 Tg = normalize(vec3(-N.z, 0.0, N.x) + 1e-5); float u = dot(vCW, Tg), v = vCH; float fw = length(fwidth(vec2(u, v))), near = 1.0 - smoothstep(0.04, 0.16, fw);
              float band = 1.0 - smoothstep(0.0, 0.035, abs(fract(v / 1.15) - 0.02)), seam = 1.0 - smoothstep(0.0, 0.02, abs(fract(u / 2.3) - 0.5));
              float hs = fract(sin(floor(u * 3.0) * 91.7) * 4375.85), streak = smoothstep(0.62, 1.0, hs) * smoothstep(0.0, 1.0, fract(-v / 1.15)) * 0.08;
              diffuseColor.rgb *= 1.0 - wall * near * (band * 0.1 + seam * 0.07 + streak); } }`}`
          : road ? `{ vec3 c = diffuseColor.rgb; cWin = step(0.85, min(c.r, min(c.g, c.b))); float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); cGlass = c * step(0.55, (mx - mn) / max(mx, 0.01)) * step(0.3, mx) * 0.9;
              if (c.r > 0.9 && c.g > 0.26 && c.g < 0.5 && c.b < 0.1) { diffuseColor.rgb = vec3(0.07, 0.075, 0.09); cGlass = vec3(0.0); }
              if (uWet > 0.01) { // rain: the asphalt darkens and takes on the sky, and shallow puddles gather in the dips
                float fl0 = smoothstep(0.8, 0.95, N.y), wn = sin(vCW.x * 0.83 + sin(vCW.z * 0.61) * 1.7) * sin(vCW.z * 0.77 + sin(vCW.x * 0.53) * 1.9) + sin(vCW.x * 2.9 + vCW.z * 2.3) * 0.12;
                float pud = smoothstep(0.22, 0.4, wn) * fl0 * uWet;
                diffuseColor.rgb *= 1.0 - uWet * 0.28 * fl0 - pud * 0.45;
                vec3 refl = sky + vec3(0.9, 0.5, 1.0) * uNight * 0.12; // at night the puddles carry a little neon
                cGlass += refl * fl0 * uWet * (0.06 + 0.32 * fr) + pud * refl * (0.3 + 0.7 * fr); } }` // traffic-light housings in charcoal, not yellow
          : `// A reflected band follows the viewing angle, so a translating car
            // keeps a steady highlight under a chase camera.
            float band = 1.0-smoothstep(.025,.135,abs(dot(Rf,vec3(.28,.90,-.32))-.32));
            vec3 glint = mix(vec3(.64,.81,1.),vec3(.33,.66,.94),uNight)*band;
            if (cWin > .5) {
              diffuseColor.rgb = vec3(.035,.045,.07);
              cGlass = sky*(.14+.44*fr) + glint*mix(.26,.13,uNight);
            } else {
              // Wet clearcoat picks up more sky on upward-facing panels.
              float coat = uWet*smoothstep(.05,.86,N.y);
              diffuseColor.rgb = mix(diffuseColor.rgb,sky,.12+.5*fr);
              cGlass = sky*(.25*fr+.09*coat) + glint*(.04+.09*coat);
            }`}
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${glow ? `if (cWin > 0.0) {
          vec3 pane = cGlass;
          if (uNight > 0.0) {
            // Long ribbon windows share a mesh. Divide them into apartments
            // in world space and filter the separators at street distance.
            float bay = dot(vCW.xz, vec2(-vCN.z,vCN.x)) * .38 + vBld;
            float h = fract(vRnd + vBld*.73 + floor(bay)*.618034);
            float start = .12 + .49*fract(h*5.3);
            float lit = step(.36,h)*smoothstep(start,start+.37,uNight);
            float tint = fract(h*7.31);
            vec3 room = tint < .55 ? vec3(1.,.58,.29) :
                        tint < .85 ? vec3(.48,.76,1.) : vec3(.92,.49,.86);
            ${college?'room=mix(vec3(1.,.38,.105),vec3(1.,.76,.35),tint);':''}
            room *= .57 + .47*fract(h*3.7);
            ${college?'room*=.98+.02*sin(uCT*3.2+h*40.);':'if (h > .90) room = vec3(.36,.62,1.)*(.65+.16*sin(uCT*3.2+h*40.));'}
            float edge = abs(fract(bay)-.5);
            float frame = smoothstep(.46,.49,edge)*(1.-smoothstep(18.,42.,length(vCW-cameraPosition)));
            pane = mix(cGlass, room + .12*cGlass, lit)*(1.-.65*frame*uNight);
          }
          totalEmissiveRadiance += cWin * pane;
        }`
        : road ? 'totalEmissiveRadiance += cWin * uNight * vec3(2.2, 2.3, 2.6) + cGlass;' : 'totalEmissiveRadiance += cGlass;'}`);
  };
  m.customProgramCacheKey = () => 'city' + painted + glow + car + road + college; MATS.set(k, m); return m;
}
// a model as a game piece: k scales the kit's units to tiles
export function cityPiece(name, k = 1, hue = 0, college = false) {
  const p = CITY.ready && CITY.parts[name.replace('/', '')]; if (!p) return null; // the loader drops the '/' from node names
  const m = new T.Mesh(p.geo, cityMat(p.kit, hue, undefined, college)); m.castShadow = m.receiveShadow = true; m.scale.setScalar(k);
  const g = new T.Group(); g.add(m); g.userData.city = true; return g;
}
