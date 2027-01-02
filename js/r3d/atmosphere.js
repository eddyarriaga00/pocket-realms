import * as T from 'three';

// One linear-light palette for the sky, storefronts, car paint and wet streets.
// Refresh uniforms in place without allocating a reflection target.
export const reflection = {
  uHorizon: {value:new T.Color()},
  uZenith: {value:new T.Color()},
  uSolar: {value:new T.Vector3()},
  uRadiance: {value:new T.Color()}
};

export function createSky(rnd) {
  /* ---------- sky ---------- */
  // a tileable noise for the painted clouds: four octaves of value noise that wrap at the edges
  const cloudTex = (() => { const S = 256, d = new Uint8Array(S * S), r = rnd(91);
    const oct = [[8, 0.5], [16, 0.26], [32, 0.15], [64, 0.09]].map(([n, w]) => { const g = new Float32Array(n * n); for (let i = 0; i < n * n; i++) g[i] = r(); return { n, w, g }; });
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let v = 0; for (const { n, w, g } of oct) { const fx = x / S * n, fy = y / S * n, xi = fx | 0, yi = fy | 0, u = fx - xi, t = fy - yi, a = u * u * (3 - 2 * u), b = t * t * (3 - 2 * t), X = (xi + 1) % n, Y = (yi + 1) % n;
        v += w * ((g[yi * n + xi] * (1 - a) + g[yi * n + X] * a) * (1 - b) + (g[Y * n + xi] * (1 - a) + g[Y * n + X] * a) * b); }
      d[y * S + x] = Math.round(Math.min(1, v) * 255); }
    const t = new T.DataTexture(d, S, S, T.RedFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
  const skyU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uSun: { value: new T.Color() }, uSunDir: { value: new T.Vector3(0, 1, 0) }, uStars: { value: 0 },
    uCloudOffset: {value:new T.Vector2()}, uN: { value: cloudTex }, uDrift: {value:new T.Vector2()}, uMoon: {value:0}, uCl: { value: new T.Color() }, uCs: { value: new T.Color() }, uCov: { value: 0.5 } };
  // The sky is painted, not modelled: a deep zenith fading to a pale horizon, a sun with a soft halo, and a deck of anime cumulus
  // laid on a plane overhead (so they crowd together towards the horizon). Their edges are crisp, the sides facing the sun are
  // lit almost white with a thin bright rim, and their bellies fall into a cool lavender, the way a cel-painted sky is shaded.
  const sky = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({ uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vD; uniform vec3 uTop, uHor, uSun, uSunDir, uCl, uCs; uniform float uStars, uMoon, uCov; uniform vec2 uDrift, uCloudOffset; uniform sampler2D uN;
      float cn(vec2 p){ return texture2D(uN, p * 0.021).r * 0.66 + texture2D(uN, p * 0.05 + 0.31).r * 0.26 + texture2D(uN, p * 0.13 + 0.7).r * 0.08; }
      void main(){ vec3 d = normalize(vD); float h = max(d.y, 0.0); vec3 c = mix(uHor, uTop, pow(h, 0.42)); float s = max(dot(d, uSunDir), 0.0);
        c = mix(c, uHor * 1.06, pow(1.0 - h, 6.0) * 0.5);                                         // a hazy band right at the horizon
        float disk = smoothstep(0.9986, 0.9992, s);
        if (uMoon > 0.0 && s > .995) {
          // A crescent with faint earthshine on the shadowed side.
          vec3 offset = normalize(uSunDir + vec3(.026,.011,.008));
          disk *= 1.0 - .87*smoothstep(.9986,.9992,dot(d,offset));
        }
        c += uSun * (disk*3.0 + pow(s,60.0)*.4 + pow(s,6.0)*.12);
        if (uStars > .01 && d.y > .02) {
          vec3 p = d*150.0;
          float seed = fract(sin(dot(floor(p),vec3(12.9898,78.233,37.719)))*43758.5453);
          vec3 q = fract(p)-.5;
          float star = smoothstep(.995,1.0,seed)*(1.0-smoothstep(.04,.32,dot(q,q)));
          // A few warm stars among the blue ones. Keep the pattern fixed as the camera turns.
          vec3 tint=mix(vec3(.73,.84,1.0),vec3(1.0,.83,.61),smoothstep(.999,1.0,seed));
          c += tint*star*uStars*smoothstep(.02,.3,h);
        }
        if (d.y > 0.0) {
          vec2 q = d.xz / (d.y + 0.1) * 24.0 + uDrift;
          float n = cn(q), th = 0.64 - uCov * 0.14 + (0.5 - texture2D(uN, q * 0.0045 + 0.5).r) * 0.3, fade = smoothstep(0.0, 0.22, d.y); // big clear gaps between banks
          float body = smoothstep(th, th + 0.025, n) * fade, soft = smoothstep(th - 0.1, th + 0.05, n) * fade * 0.25;
          float ns = cn(q + uCloudOffset);                                   // denser towards the sun = in its own shadow
          float lit = clamp(0.5 + (n - ns) * 5.0, 0.0, 1.0), core = smoothstep(th + 0.03, th + 0.2, n);
          vec3 cc = mix(uCs, uCl, clamp(lit * 0.85 + (1.0 - core) * 0.35, 0.0, 1.0));
          cc += uCl * (1.0 - smoothstep(th, th + 0.02, n)) * lit * 0.35 * smoothstep(0.92, 1.0, 1.0 - abs(n - th) * 8.0); // a bright rim on the sunny edge
          cc += uSun * pow(s, 8.0) * 0.5 * (1.0 - core);                                         // edges near the sun glow through
          // Reuse the cloud density for a sunlit fringe, without a second cloud layer.
          cc += uSun * (.19 * lit * (1.0-core) * smoothstep(.6,.99,s));
          c = mix(c, cc, max(body, soft));
        }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; // Draw after opaque surfaces so hidden sky pixels can fail depth testing.
  sky.renderOrder = 1000;
  const stormTint = new T.Color('#7587af');
  const blush = new T.Color('#ffb08a');
  const moodTint = new T.Color();
  const wind = new T.Vector2();
  function weather(clock, floor, day, night, dt, gentle, daylight = day ? 1 : 0, disk = 1, mood = null) {
    const rain = clock.blizzard ? 1 : (clock.intensity || 0);
    const cover = floor === 2 ? .25 : floor === 5 ? .35 : clock.fog ? .77 : .5;
    skyU.uCov.value = cover + (1-cover)*rain;
    // Ambient light also falls during daytime storms. Use the solar
    // transition to keep stars out of a cloudy afternoon.
    const dusk = night*(1-daylight);
    skyU.uStars.value = dusk*(1-rain);
    const dir = skyU.uSunDir.value;
    skyU.uCloudOffset.value.set(dir.x,dir.z).normalize().multiplyScalar(1.6);
    skyU.uMoon.value = day ? 0 : 1;
    const angle = (clock.front?.direction || 0)*Math.PI/4;
    const speed = (.24 + .22*(clock.wind ?? 1))*(gentle ? .28 : 1);
    wind.x += (-Math.sin(angle)*speed-wind.x)*Math.min(1,dt*1.5);
    wind.y += ( Math.cos(angle)*speed-wind.y)*Math.min(1,dt*1.5);
    skyU.uDrift.value.addScaledVector(wind,dt);
    const warmth = Math.max(0,1-Math.abs(clock.t-.34)/.3);
    const sunset = daylight*(1-warmth)**3*(1-rain);
    // Carry a little of the evening colour down into the valley haze.
    if(floor===1)skyU.uHor.value.lerp(blush,sunset*.16);
    skyU.uSun.value.lerp(blush,sunset*.8).multiplyScalar(disk*(1-rain*.89));
    skyU.uCl.value.lerp(blush,sunset*.42).lerp(stormTint,rain*.55);
    skyU.uCs.value.multiplyScalar(1-rain*.28);
    if (floor === 1 && dusk > 0) {
      skyU.uCl.value.multiplyScalar(1-.55*dusk);
      skyU.uCs.value.multiplyScalar(1-.5*dusk);
    }
    if (mood) {
      // Overcast: close the gaps, veil the disk and drop the sunset blush.
      const k = mood.k;
      skyU.uCov.value += Math.max(0, mood.cover - skyU.uCov.value)*k;
      skyU.uStars.value *= 1-.6*k;
      skyU.uSun.value.multiplyScalar(1-.75*k);
      skyU.uHor.value.lerp(moodTint.set(mood.horizon),k);
      skyU.uCl.value.lerp(moodTint.set(mood.cloud),k);
      skyU.uCs.value.lerp(moodTint.set(mood.cloudShade),k);
    }
    reflection.uHorizon.value.copy(skyU.uHor.value).lerp(blush,sunset*.24*(1-(mood?.k||0)));
    reflection.uZenith.value.copy(skyU.uTop.value);
    reflection.uSolar.value.copy(skyU.uSunDir.value);
    reflection.uRadiance.value.copy(skyU.uSun.value).multiplyScalar(day ? .85 : .16);
  }
  return {sky,uniforms:skyU,weather};
}

// One camera-facing ribbon, instanced once per falling drop. The CPU supplies
// only the head position. The tail follows the same wind vector for all drops.
// Every fourth drop belongs to a wider, fainter veil behind the near rain.
export const farDrop=i=>i%4===3;
export function createRain(count,noise) {
  const geo=new T.InstancedBufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([
    -1,1,0, 1,1,0, -1,0,0, 1,0,0
  ],3));
  geo.setIndex([0,2,1,1,2,3]);
  const heads=new T.InstancedBufferAttribute(new Float32Array(count*3),3);
  const sizes=new T.InstancedBufferAttribute(new Float32Array(count*2),2);
  // The whole part marks the far veil, the fraction varies each streak.
  // Keep the same length on the GPU, the collision test and in replays.
  for(let i=0;i<count;i++){
    const size=noise(i,9)*.999, far=farDrop(i);
    sizes.setXY(i,size+(far?1:0),far ? .87+.69*size : .49+.77*size*size);
  }
  geo.setAttribute('dropPosition',heads.setUsage(T.DynamicDrawUsage));
  geo.setAttribute('dropSize',sizes);
  geo.instanceCount=0;
  const uniforms={uOp:{value:0},uCol:{value:new T.Color('#cfe2f6')},tail:{value:new T.Vector3()},
    // Gust sheets: downwind wave direction, travelled phase, strength.
    gust:{value:new T.Vector4()},
    // A warm lamp the streaks pass through, and its strength.
    lamp:{value:new T.Vector4()},
    // Focus depth and how strongly to thin drops across the face there.
    face:{value:new T.Vector2()}};
  const mat=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,fog:false,
    vertexShader:`
      attribute vec3 dropPosition;
      attribute vec2 dropSize;
      uniform vec3 tail;
      uniform vec4 gust, lamp;
      uniform vec2 face;
      varying vec4 streak;
      varying float glow;
      void main(){
        float end=position.y;
        float far=step(1.,dropSize.x), size=fract(dropSize.x);
        float stretch=dropSize.y;
        vec3 p=dropPosition+tail*end*stretch;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        float depth=max(0.,-mv.z);
        float width=min(.0046+.0015*depth,.0032*depth)*mix(.64+.67*fract(size*7.31),.76,far);
        mv.x+=position.x*width*(1.-.57*end);
        gl_Position=projectionMatrix*mv;
        float sheet=1.+gust.w*sin(dot(p.xz,gust.xy)-gust.z+.6*sin(p.z*.37+p.x*.21));
        // Keep close streaks translucent. Dissolve the distant layer in
        // mist instead of drawing white traces across the skyline.
        float near=smoothstep(.69,2.3,depth)*(1.-.69*smoothstep(5.,15.,depth));
        vec2 screen=gl_Position.xy/max(gl_Position.w,.001);
        float clear=1.-face.y*(1.-smoothstep(face.x+.3,face.x+1.8,depth))*(1.-smoothstep(.16,.55,length(screen*vec2(1.,.75))));
        vec3 d=p-lamp.xyz;
        glow=lamp.w*max(0.,1.-dot(d,d)/20.);
        // Some streaks carry a bead of light that slides down them as they fall.
        float seed=fract(size*13.7);
        float bead=seed>.62 ? .1+.8*fract(seed*7.+dropPosition.y*.12) : -1.;
        streak=vec4(position.x,(1.-end)*mix(.33+.44*size,.45,far)*near*sheet*clear,end,bead);
      }`,
    fragmentShader:`
      uniform float uOp;
      uniform vec3 uCol;
      varying vec4 streak;
      varying float glow;
      void main(){
        float edge=1.-streak.x*streak.x;
        float catchLight=step(0.,streak.w)*max(0.,1.-7.*abs(streak.z-streak.w));
        vec3 c=mix(uCol,vec3(1.,.72,.38),min(1.,glow*1.2))+.3*catchLight;
        gl_FragColor=vec4(c,min(.74,uOp*streak.y*edge*(.89+.67*catchLight+1.15*glow)));
      }`
  });
  const mesh=new T.Mesh(geo,mat);
  mesh.name='Windblown rain';
  mesh.frustumCulled=false;
  mesh.visible=false;
  mesh.renderOrder=4;
  return mesh;
}

// A ripple ring and a crown of thrown water in one geometry. Instance x/z
// scale spreads the ring; y scale raises and drops the crown.
export function createSplash(){
  const p=[],ix=[];
  const N=16;
  for(let i=0;i<N;i++){
    const a=i/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a),o=i*2,n=(i+1)%N*2;
    p.push(c*.8,0,s*.8, c,0,s);
    ix.push(o,n,o+1,o+1,n,n+1);
  }
  for(let i=0;i<7;i++){
    const a=i*.8976+.4*Math.sin(i*5),h=.55+.45*((i*3)%7)/6,o=p.length/3;
    p.push(Math.cos(a-.13)*.42,0,Math.sin(a-.13)*.42,
      Math.cos(a+.13)*.42,0,Math.sin(a+.13)*.42,
      Math.cos(a)*.74,h,Math.sin(a)*.74);
    ix.push(o,o+1,o+2);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setIndex(ix);
  return geo;
}
