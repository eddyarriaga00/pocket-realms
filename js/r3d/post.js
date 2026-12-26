// The picture's finish: the scene is drawn into an HDR buffer, its brightest parts bloom into a soft glow, and the
// result is tone-mapped, graded (a touch more colour and contrast, warm lights, cool shadows) and vignetted.
import * as T from 'three';

export function createPost(R, lean) {
  const gl = R.getContext(), hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const type = hdr ? T.HalfFloatType : T.UnsignedByteType, LV = lean ? 4 : 5;
  const rt = (o = {}) => new T.WebGLRenderTarget(2, 2, { type, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...o });
  const main = rt({ depthBuffer: true, resolveDepthBuffer: false, samples: lean ? 2 : 4 }), down = [], up = [];
  for (let i = 0; i < LV; i++) { down.push(rt()); if (i < LV - 1) up.push(rt()); }
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new T.BufferGeometry();
  tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const mat = (fs, u, vertexShader = VS) => new T.ShaderMaterial({ vertexShader, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
  const U = { t: { value: null }, px: { value: new T.Vector2() }, b: { value: null }, k: { value: 0.42 }, thr: { value: 0.97 }, vig: { value: 0.3 }, pd: { value: 0 }, tint: { value: new T.Color(1, 1, 1) }, sat: { value: 0 }, grim: { value: 0 }, sp: { value: new T.Vector3() }, asp: { value: 1 }, sh: { value: lean ? 0 : 0.55 } };
  const mBright = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float thr;
    vec3 pre(vec2 o){ vec3 c = min(texture2D(t, vUv + o * px).rgb, vec3(6.0)); float l = max(c.r, max(c.g, c.b)), s = clamp(l - thr + 0.25, 0.0, 0.5); s = s * s / 0.5; return c * max(s, l - thr) / max(l, 1e-4); }
    void main(){ gl_FragColor = vec4((pre(vec2(-1.0)) + pre(vec2(1.0, -1.0)) + pre(vec2(-1.0, 1.0)) + pre(vec2(1.0))) * 0.25, 1.0); }`, U);
  const mDown = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
    void main(){ vec3 c = texture2D(t, vUv).rgb * 4.0; c += texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv - vec2(px.x, -px.y)).rgb; gl_FragColor = vec4(c / 8.0, 1.0); }`, U);
  const mUp = mat(`varying vec2 vUv; uniform sampler2D t, b; uniform vec2 px;
    void main(){ vec3 c = texture2D(t, vUv + vec2(px.x * 2.0, 0.0)).rgb + texture2D(t, vUv - vec2(px.x * 2.0, 0.0)).rgb + texture2D(t, vUv + vec2(0.0, px.y * 2.0)).rgb + texture2D(t, vUv - vec2(0.0, px.y * 2.0)).rgb;
      c += (texture2D(t, vUv + px).rgb + texture2D(t, vUv - px).rgb + texture2D(t, vUv + vec2(px.x, -px.y)).rgb + texture2D(t, vUv - vec2(px.x, -px.y)).rgb) * 2.0; gl_FragColor = vec4(c / 12.0 + texture2D(b, vUv).rgb, 1.0); }`, U);
  // sun glare: when the sun's disc is on screen and not hidden (the HDR picture is still blazing there), a soft halo round it
  // and a few tinted lens ghosts strung along the line through the middle of the screen, like a camera looking into the sun
  // All pixels use exactly the same five samples. Evaluate visibility at
  // the three vertices of the fullscreen triangle, with explicit mip zero.
  const glareVS = `varying vec2 vUv; varying float visibility; uniform sampler2D t; uniform vec3 sp;
    void main(){
      vUv=uv; gl_Position=vec4(position.xy,0.,1.);
      visibility=0.;
      if(sp.z>.001) {
        for(int i=0;i<5;i++){
          vec2 o=vec2(float(i-2)*.006,float((i*3)%5-2)*.004);
          vec3 s=textureLod(t,sp.xy+o,0.).rgb;
          // The solar disk is bright across the warm spectrum, even at
          // sunset. A saturated neon sign should bloom without lens ghosts.
          float solar=min(s.r,min(s.g*2.,s.b*3.));
          visibility+=.2*smoothstep(1.2,2.2,solar);
        }
      }
    }`;
  const mFinal = mat(`varying vec2 vUv; varying float visibility; uniform sampler2D t, b; uniform float k, vig, asp, sat, pd, sh, grim; uniform vec2 px; uniform vec3 tint, sp;
    vec3 glare(){ float vis = visibility; if (vis < 0.01) return vec3(0.0);
      vec2 d = (vUv - sp.xy) * vec2(asp, 1.0); float r = length(d); vec3 g = vec3(1.0, 0.95, 0.9) * (exp(-r * 10.0) * 0.32 + exp(-r * 2.6) * 0.07);
      float streak = max(0.0, 1.0 - abs(d.y) * 60.0);
      g += vec3(1.0, 0.97, 0.94) * streak * streak * exp(-abs(d.x) * 3.5) * 0.2;        // a thin horizontal streak
      vec2 ax = vec2(0.5) - sp.xy;
      vec2 p1 = sp.xy + ax * 0.7, p2 = sp.xy + ax * 1.3, p3 = sp.xy + ax * 1.75, p4 = sp.xy + ax * 2.3;
      g += vec3(0.45, 0.95, 0.9) * (1.0-smoothstep(0.045, 0.06, length((vUv - p1) * vec2(asp, 1.0)))) * 0.12;
      g += vec3(0.75, 0.6, 1.0) * (1.0-smoothstep(0.022, 0.035, length((vUv - p2) * vec2(asp, 1.0)))) * 0.15;
      float ring = length((vUv - p3) * vec2(asp, 1.0));
      g += vec3(1.0, 0.6, 0.8) * (smoothstep(.07,.1,ring)-smoothstep(.1,.13,ring)) * .1;
      g += vec3(0.55, 0.8, 1.0) * (1.0-smoothstep(0.03, 0.05, length((vUv - p4) * vec2(asp, 1.0)))) * 0.1;
      return g * vis * sp.z; }
    vec3 shoulder(vec3 x){ const float K = 0.72; vec3 e = exp(-2.0 * max(x - K, 0.0) / (1.0 - K)); return mix(x, K + (1.0 - K) * (1.0 - e) / (1.0 + e), step(K, x)); }
    void main(){ vec3 c = texture2D(t, vUv).rgb, g = texture2D(b, vUv).rgb;
      /* Crispness. Each pixel is pushed away from the average of its four neighbours, less where the contrast is
         already strong, so leaves, cloth and faces come up sharp without halos on hard edges or sparkle in the sky. */
      if (sh > 0.0) { vec3 n = texture2D(t, vUv + vec2(0.0, px.y)).rgb, s = texture2D(t, vUv - vec2(0.0, px.y)).rgb, e = texture2D(t, vUv + vec2(px.x, 0.0)).rgb, w = texture2D(t, vUv - vec2(px.x, 0.0)).rgb;
        vec3 lo = min(c, min(min(n, s), min(e, w))), hi = max(c, max(max(n, s), max(e, w))); float range = max(hi.r - lo.r, max(hi.g - lo.g, hi.b - lo.b));
        c = clamp(c + (c - (n + s + e + w) * 0.25) * sh * (1.0 - smoothstep(0.12, 0.55, range)), lo, hi); }
      c += g * k + glare(); c *= tint;
      if (sat > 0.0) { float sl = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(c, vec3(sl) * vec3(0.74, 0.86, 1.12), sat * 0.82) * (1.0 - sat * 0.22); } // Elemental Sight: the world greys and cools
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c *= 1.05; float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); c = mix(vec3(l), c, 1.2 + 0.28 * (1.0 - clamp((mx - mn) / max(mx, 1e-3), 0.0, 1.0))); // brighter, with the dull colours lifted most
      /* The story's own grade: colour drained by a third, the whole picture a stop lower, blacks pulled down hard and
         the shadows gone cold and a little green, as under heavy cloud. Lamps and fire keep their warmth. */
      if (grim > 0.0) { float gl2 = dot(c, vec3(0.2126, 0.7152, 0.0722)); float warm = smoothstep(0.02, 0.25, c.r - max(c.g * 0.92, c.b)) * smoothstep(0.35, 0.9, gl2);
        c = mix(c, vec3(gl2) * vec3(0.97, 1.0, 1.03), 0.48 * grim * (1.0 - warm)); c *= 1.0 - 0.21 * grim;
        vec3 cg = clamp(c, 0.0, 1.0); c += (cg * cg * (3.0 - 2.0 * cg) - cg) * 0.55 * grim;
        c = mix(c, c * vec3(0.8, 0.92, 0.98), grim * (1.0 - smoothstep(0.0, 0.5, gl2))); }
      { vec3 cs = clamp(c, 0.0, 1.0); c += (cs * cs * (3.0 - 2.0 * cs) - cs) * 0.16 * step(0.0, 1.0 - l); } // the curve on clamped values: a bright blue channel over 1.5 must not fold negative (that turned blue glows lime)                                // a gentle S-curve below white
      c *= mix(vec3(0.87, 0.91, 1.03), vec3(1.06, 1.01, 0.93), smoothstep(0.1, 0.8, l));             // cool shadows, warm lights
      if (pd > 0.0) { vec2 dq = vUv - 0.5; float ed = smoothstep(0.08, 0.45, dot(dq, dq) * 2.0), gl = dot(c, vec3(0.2126, 0.7152, 0.0722)); // perfect dodge: a cold grey world, violet at the edges
        c = mix(c, vec3(gl) * vec3(0.78, 0.94, 1.1), pd * 0.72) * (1.0 - pd * 0.12); c = mix(c, c * vec3(0.75, 0.6, 1.25) + vec3(0.05, 0.02, 0.09), pd * ed); }
      // Preserve the black point while opening the bottom of the curve
      // for dark leather, bark and shaded faces. Respect story blackouts.
      c *= 1.0 + .15 * (1.0 - smoothstep(.0,.19,l)) * (1.0-grim);
      c = shoulder(max(c, 0.0)); vec2 q = vUv - 0.5; c *= 1.0 - (vig + 0.26 * grim) * smoothstep(0.2, 0.95, dot(q, q) * 2.0);
      c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
      c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;   // dither away banding in the sky
      gl_FragColor = vec4(c, 1.0); }`, U, glareVS);
  const quad = new T.Mesh(tri, mBright); quad.frustumCulled = false;
  const pass = (m, src, dst, extra) => { quad.material = m; U.t.value = src.texture; U.px.value.set(1 / src.width, 1 / src.height); if (extra) U.b.value = extra.texture; R.setRenderTarget(dst); R.render(quad, cam); };
  let W = 0, Hh = 0;
  return { U, main, on: true, lite: false,
    // Link the actual full-screen programs while the world links. Three
    // keys the final grade on the output target, so use the real targets.
    prepare(pending) {
      const previous = R.getRenderTarget(), material = quad.material;
      try {
        if (!this.lite) {
          R.setRenderTarget(down[0]);
          for (const pass of [mBright, mDown, mUp]) {
            quad.material = pass;
            R.compile(quad, cam);
            pending.add(pass);
          }
        }
        R.setRenderTarget(null);
        quad.material = mFinal;
        R.compile(quad, cam);
        pending.add(mFinal);
      } finally {
        quad.material = material;
        R.setRenderTarget(previous);
      }
    },
    release() { for (const target of [main, ...down, ...up]) target.dispose(); },
    /* The light finish for a device that is struggling: the glow chain and the sharpening are skipped, but the scene is
       still drawn into the same buffer and graded by the same last pass. Nothing about the world's materials changes,
       so stepping quality down no longer relinks every shader (that was a freeze of seconds). */
    setLite(v) { if (v === this.lite) return; this.lite = v; if (v) for (const target of [...down, ...up]) target.dispose(); },
    setSize(w, h) { if (w === W && h === Hh) return; W = w; Hh = h; U.asp.value = w / h; main.setSize(w, h); let a = w, b = h; for (let i = 0; i < LV; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); down[i].setSize(a, b); up[i]?.setSize(a, b); } },
    render(scene, camera) {
      R.setRenderTarget(main); R.render(scene, camera);
      const sa = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false;
      if (this.lite) { const k0 = U.k.value, s0 = U.sh.value; U.k.value = 0; U.sh.value = 0; quad.material = mFinal; U.t.value = main.texture; U.b.value = main.texture; U.px.value.set(1 / main.width, 1 / main.height); R.setRenderTarget(null); R.render(quad, cam); U.k.value = k0; U.sh.value = s0; R.shadowMap.autoUpdate = sa; return; }
      pass(mBright, main, down[0]); for (let i = 1; i < LV; i++) pass(mDown, down[i - 1], down[i]);
      let src = down[LV - 1]; for (let i = LV - 2; i >= 0; i--) { pass(mUp, src, up[i], down[i]); src = up[i]; }
      quad.material = mFinal; U.t.value = main.texture; U.px.value.set(1 / main.width, 1 / main.height); U.b.value = up[0].texture; R.setRenderTarget(null); R.render(quad, cam); R.shadowMap.autoUpdate = sa;
    } };
}
