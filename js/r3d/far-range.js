// Paint for the distant range. Weather comes from shared sky uniforms, so the
// same draws serve clear daylight, dusk and storm.

// Bake-time only: shave lone teeth off a peak's height grid. Hollows stay.
export function settleCrags(hs, G, amount=.55) {
  const row=G+1, raw=hs.slice();
  for(let j=1;j<G;j++)for(let i=1;i<G;i++){
    const q=j*row+i, mean=(raw[q-1]+raw[q+1]+raw[q-row]+raw[q+row])/4;
    if(raw[q]>mean)hs[q]=raw[q]-(raw[q]-mean)*amount;
  }
  return hs;
}

// How far the key light has failed (dusk, night, overcast), and the greyed
// horizon colour the vapour takes then.
const weather=`
      float dim = max(uRain, 1.-clamp(uRadiance.g*1.5,0.,1.));
      vec3 vapour = mix(uMist, vec3(dot(uMist,vec3(.3,.55,.15))), .45*dim)*(1.-.12*dim);`;
// Broad, uneven banks: cheap triangle waves, evaluated per vertex.
const billow=p=>`abs(fract(${p}.x*.0061+${p}.z*.0093)-.5)+abs(fract(${p}.x*.0157-${p}.z*.0118)-.5)`;

const vertexVeil=(N)=>`#include <begin_vertex>
      vec3 p = position - vec3(${(N/2).toFixed(1)},0.,${(N/2).toFixed(1)});`;

export function ridgePaint(s, N) {
  s.vertexShader='varying vec3 vFar; varying float vBillow;\n'+s.vertexShader.replace('#include <begin_vertex>',`${vertexVeil(N)}
      vFar = p;
      vBillow = ${billow('p')};`);
  s.fragmentShader=`varying vec3 vFar; varying float vBillow;
    uniform float uForestRidges, uRain;
    uniform vec3 uMist, uRadiance;
    uniform sampler2D uDB;
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
      float range=length(vFar.xz);
      float farBank=smoothstep(270.,315.,range);
      float ridge=farBank*uForestRidges;
      vec2 uvRock=vec2(dot(vFar.xz,vec2(.024,.041)),vFar.y*.045+vFar.z*.019);
      vec2 detail=texture2D(uDB,mix(uvRock,vFar.xz*(.018+.016*vFar.y/max(range,1.)),ridge)).gb;
      float grain=detail.x;
      outgoingLight*=1.+(1.-farBank)*(grain-.72)*.88+ridge*((grain-.72)*.68+(detail.y-.72)*.28);
      ${weather}
      // Wooded foothills sink towards spruce black; the far chains pale into the sky.
      float wooded=(1.-farBank)*uForestRidges;
      outgoingLight*=mix(vec3(1.),vec3(.42,.56,.55),wooded*dim);
      outgoingLight=mix(outgoingLight,vapour,ridge*dim*.34);
      float lift=uRain*uForestRidges*vBillow*(5.+13.*farBank);
      float mist=smoothstep(-1.,1.+range*.025+grain*2.+lift,vFar.y);
      outgoingLight=mix(mix(uMist,vapour,uForestRidges),outgoingLight,mist);
      #include <opaque_fragment>`);
}

export function alpinePaint(s, N) {
  s.vertexShader=`attribute vec4 slopeSnow;
      uniform vec3 uSolar;
      varying vec4 vCrag;
      varying vec4 vVeil;
    `+s.vertexShader.replace('#include <begin_vertex>',`${vertexVeil(N)}
      // Tilt the strata into the rock and break up long horizontal bands.
      vCrag.xy = p.xz * .038 + vec2(.011,-.007)*p.y;
      vCrag.z = smoothstep(.02,.88,dot(slopeSnow.xyz,uSolar));
      vCrag.w = slopeSnow.w;
      // A fixed side sky keeps faces apart when sun and moon are hidden.
      float face = clamp(dot(slopeSnow.xyz,vec3(.84,.22,.5))*.8+.4,0.,1.);
      vVeil = vec4(p.y, length(p.xz), ${billow('p')}, face);
    `);
  s.fragmentShader=`varying vec4 vCrag;
      varying vec4 vVeil;
      uniform vec3 uMist, uRadiance, uZenith;
      uniform float uRain;
      uniform sampler2D uDB;
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 grain = texture2D(uDB,vCrag.xy).rgb;
      ${weather}
      // Uneven beds of rock, dipping across the face; snow catches on some.
      float bed = abs(fract(vVeil.x*.105 + vCrag.x*.45 + grain.b*.9)-.5)*2.;
      float strata = smoothstep(.25,.75,bed)-.5;
      float snow = smoothstep(.27,.72,vCrag.w+(grain.g-.74)*.85+(grain.b-.7)*.42+strata*.2);
      vec3 rock = outgoingLight*(.94+(grain.g-.72)*1.15)*(1.+strata*(.24+.2*dim));
      vec3 ice = diffuse*vec3(.58,.72,.98)*(1.+(grain.g-.72)*.44);
      vec3 key = uRadiance*vCrag.z;
      outgoingLight = mix(rock*(.78+key*.78)*mix(1.,.38+.95*vVeil.w,dim),
        ice*(.69+key*1.25)*mix(1.,.55+1.05*vVeil.w,dim),snow);
      // Air between the chains, thicker with distance.
      outgoingLight=mix(outgoingLight,vapour,dim*clamp((vVeil.y-130.)*.0022,0.,.24));
      float mist=smoothstep(-1.,2.+vVeil.y*.036+grain.g*3.+uRain*(8.+vVeil.z*22.),vVeil.x);
      outgoingLight=mix(vapour,outgoingLight,mist);
      // Rain cloud drags across the summits.
      float cap=uRain*smoothstep(34.,70.,vVeil.x+vVeil.z*20.-10.);
      outgoingLight=mix(outgoingLight,mix(uZenith,vapour,.4),cap*.72);
      #include <opaque_fragment>`);
}

// Height of a hand-set crest at knot t: shoulders eased, summits kept sharp.
export function crestHeight(profile, t) {
  const at=k=>{const n=Math.max(0,Math.min(profile.length-1,k));
    return (profile[Math.max(0,n-1)]+6*profile[n]+profile[Math.min(profile.length-1,n+1)])/8;};
  const k=Math.floor(t), u=t-k, ease=u*.5+u*u*(3-2*u)*.5;
  return at(k)*(1-ease)+at(k+1)*ease;
}

// The near pass wall stands where short weather fog ends. Let mist take its
// foot while the crest keeps facets and beds, darker than the vapour below.
export function passPaint(s) {
  s.vertexShader='varying vec3 vPass;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vPass = position;`);
  s.fragmentShader=`varying vec3 vPass;
    uniform float uRain;
    uniform sampler2D uDB;
  `+s.fragmentShader.replace('#include <fog_fragment>',`
    #ifdef USE_FOG
      vec2 grain=texture2D(uDB,vec2(vPass.x*.043+vPass.z*.019,vPass.y*.071)).gb;
      float bed=abs(fract(vPass.y*.29+vPass.x*.047+grain.y*.8)-.5)*2.;
      gl_FragColor.rgb*=.8+.3*smoothstep(.2,.8,bed)+(grain.x-.72)*.7;
      // The baked snow facets catch what little sky there is.
      gl_FragColor.rgb*=1.+.65*smoothstep(.28,.62,vColor.g);
      float swell=abs(fract(vPass.x*.043+vPass.z*.031)-.5)*2.;
      float height=smoothstep(1.+swell*3.,11.+swell*6.+uRain*3.,vPass.y);
      float air=smoothstep(fogNear,fogFar,vFogDepth)*mix(1.,.46,height);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*mix(1.,.62,height),air);
    #endif`);
}
