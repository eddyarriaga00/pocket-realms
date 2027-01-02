import * as T from 'three';

// Match the sky uniforms' lifetime. The film lingers as rain lets up,
// but new rings only form while drops are landing.
export const rainfall={value:0}, walker={value:new T.Vector4(0,0,0,0)};

// One moving wavefront per cell, with a secondary ring behind it. Re-seed
// only after the previous wave has faded. Local coordinates keep the moving
// detail attached to the ground when the camera turns.
export const rainRipples = /* glsl */`
  uniform float uFalling;
  vec3 rainWave(vec2 xz, float clock, float wet, float footprint) {
    wet=min(wet,uFalling);
    if(wet<.01 || footprint>=.095) return vec3(0.);
    vec2 q=mat2(1.2,1.6,-1.6,1.2)*xz;
    vec3 h=fract(floor(q).xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    vec3 seed=fract((h.xxy+h.yzz)*h.zyx);
    float cycle=clock*(1.1+.72*seed.x)+seed.y;
    float age=fract(cycle);
    vec2 center=fract(seed.yz+floor(cycle)*vec2(.618,.414));
    vec2 d=fract(q)-.5-(center-.5)*.36;
    float r=length(d);
    float radius=.19+.13*seed.y;
    float phase=r-radius*age*(1.55-.55*age);
    float width=.018+min(.042,footprint);
    vec2 arcs=1.-smoothstep(vec2(.005),vec2(width),abs(phase+vec2(0.,.27*radius)));
    float strength=smoothstep(.0,.065,age)*(1.-smoothstep(.22,1.,age));
    strength*=wet*(1.-smoothstep(.026,.095,footprint))*smoothstep(0.,.15,wet-seed.z*.8);
    vec2 radial=mat2(.6,-.8,.8,.6)*d/max(.02,r);
    return vec3(radial*(arcs.x-.75*arcs.y),(arcs.x+.33*arcs.y)*(.51+.49*seed.x+.18*radial.y))*strength;
  }
`;

// Lambert shaders already have the visible lanterns in view space. Test
// the mirrored ray against their glow, so each streak slides across the
// surface with the observer and follows the source's actual colour.
const lampGlints = /* glsl */`
  vec3 firelight=vec3(0.);
  #if NUM_POINT_LIGHTS > 0
    vec3 mirrorView=mat3(viewMatrix)*bounce;
    vec3 lateral=cross(viewMatrix[1].xyz,mirrorView);
    lateral*=inversesqrt(max(.1,dot(lateral,lateral)));
    for(int i=0;i<NUM_POINT_LIGHTS;i++){
      vec3 tint=pointLights[i].color;
      if(tint.r<=tint.b+.04)continue;
      vec3 toLamp=pointLights[i].position+vViewPosition;
      float dist2=max(.01,dot(toLamp,toLamp));
      float radius=pointLights[i].distance;
      if(radius>0. && dist2>=radius*radius)continue;
      float nearLamp=radius>0. ? max(0.,1.-dist2/(radius*radius)) : 1.;
      float facing=dot(toLamp,mirrorView)*inversesqrt(dist2);
      // The broad lobe stretches in the direction of the lamp. Suppress
      // colourless portrait fill so it cannot travel as a second moon.
      float warm=smoothstep(.04,.58,tint.r-tint.b);
      float across=abs(dot(toLamp,lateral));
      float band=(1.-smoothstep(.015,.32,across))*smoothstep(.64,.96,facing);
      float streak=(.21*smoothstep(.79,.99,facing)+1.6*smoothstep(.974,1.,facing)+.92*band)*warm;
      firelight+=tint*(nearLamp*streak/(1.+.24*dist2));
    }
  #endif
  firelight/=1.+.64*firelight;
`;

const weatherSky = /* glsl */`
  uniform vec3 uHorizon,uZenith,uSolar,uRadiance;
  uniform float uWetTime;
  uniform vec4 uWalker;
  // The reflected silhouette is intentionally soft. Project a tapered
  // column along the reflected ray rather than drawing a second skinned rig.
  float figure(vec3 at,vec3 ray){
    vec3 d=uWalker.xyz-at;
    if(uWalker.w<=0. || dot(d,d)>9.)return 0.;
    float t=max(0.,dot(d.xz,ray.xz)/max(.02,dot(ray.xz,ray.xz)));
    float y=(ray.y*t-d.y)/uWalker.w;
    float width=.115+.093*smoothstep(.05,.48,y)-.073*smoothstep(.71,.85,y);
    return (1.-smoothstep(width*.4,width*1.4,length(ray.xz*t-d.xz)/uWalker.w))
      *smoothstep(-.04,.05,y)*(1.-smoothstep(.92,1.06,y));
  }
`;

export function reflectTrails(s,sky,time,bed,keeper=false) {
  Object.assign(s.uniforms,sky,{uWetTime:time,uFalling:rainfall,uWalker:walker,uBedMap:bed});
  const lane=keeper?'uniform float uWet;\n':'';
  s.fragmentShader=lane+weatherSky+rainRipples+'uniform sampler2D uBedMap;\n'+s.fragmentShader.replace(
    '#include <opaque_fragment>', /* glsl */`
    ${keeper?`
    vec3 vWp=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition;
    vec3 vNw=inverseTransformDirection(normal,viewMatrix);
    float pixel=length(fwidth(vTrail.xy));
    float sn=0.,steep=0.,rd=rut.w,pz=0.;
    float t4=rut.y,bl=rut.z;`:''}
    // Tide-washed sand reflects the sky even between showers.
    float shore=${keeper?'0.':'sd*(1.-smoothstep(-.15,.13,vWp.y+.1*(t4-.5)))'};
    float rainFilm=max(uWet,.77*shore)*(1.-sn)*(1.-smoothstep(.035,.45,uFrost));
    float hard=max(max(rd,pz),${keeper?'0.':'sd'});
    if(rainFilm>.01 && (hard>.01 || steep>.01) && pixel<.21){
      float level=smoothstep(.87,.967,normalize(vNw).y);
      // Follow the painted hollows. Raise the water line slowly as the
      // storm gathers, leaving the high stones and banks above the water.
      float hollow=${keeper?'rut.x+.602':'.55*t1+.29*t4+.16*t2+.09*(bl-.5)'};
      float fill=hollow+.19*rainFilm-.67;
      float pool=max(.66*shore,smoothstep(-.012,.024,fill)*hard*level);
      float rim=(1.-smoothstep(.0,.018,abs(fill)))*hard*level;
      vec3 splash=rainWave(vWp.xz,uWetTime,rainFilm*pool,pixel);
      vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      vec2 grain=vec2(t4-.5,bl-.5)*mix(.49,.095,pool)+splash.xy*.105;
      vec3 baseNormal=mix(normalize(vNw),vec3(0.,1.,0.),pool*.87);
      vec3 wetNormal=normalize(baseNormal+vec3(grain.x,0.,grain.y));
      vec3 bounce=reflect(-eye,wetNormal);
      float grazing=1.-clamp(dot(eye,wetNormal),0.,1.);
      // Reproject the actual forest footprint at crown height. One R8
      // lookup instead of drawing another view or storing a frame buffer.
      vec2 crown=vWp.xz+bounce.xz*(3.8/max(.25,bounce.y));
      float canopy=textureLod(uBedMap,(crown+.5)/vec2(textureSize(uBedMap,0)),0.).r;
      float clear=1.-.88*smoothstep(.04,.44,canopy+.16*(bl-.5));
      vec3 sky=mix(uHorizon*1.42,uZenith,clamp(bounce.y,0.,1.));
      float gleam=smoothstep(.93,1.,dot(bounce,uSolar));
      sky+=min(vec3(1.3),uRadiance)*gleam*gleam;
      sky=(sky+vec3(.061,.097,.155))*clear*(.42+.58*smoothstep(-.06,.23,bounce.y));
      ${lampGlints}
      float sheen=.14*hard+.09*steep+.76*pool+.24*rim;
      float strength=rainFilm*(1.-smoothstep(.08,.21,pixel));
      outgoingLight*=1.-strength*pool*.36;
      float silhouette=figure(vWp,bounce);
      outgoingLight+=strength*((1.-.86*silhouette)*(sheen*sky*(.43+.53*grazing*grazing)+(.34*hard+sheen)*firelight)+
        (uHorizon+.16)*splash.z*.54);
    }
    #include <opaque_fragment>`);
}

// The cart, bridge and loose plank share one painted oak material.
export function rainOnOak(material,sky,time,wet,frost,patchFade,ford){
  material.customProgramCacheKey=()=>'rain-oak';
  material.onBeforeCompile=s=>{
    patchFade?.(s);
    Object.assign(s.uniforms,sky,{uWetTime:time,uFalling:rainfall,uWalker:walker,uFord:{value:new T.Vector2(ford.x,ford.z)},uTimberWet:wet,uTimberFrost:frost});
    s.vertexShader='varying vec3 vTimber;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvTimber=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=weatherSky+rainRipples+'varying vec3 vTimber; uniform vec2 uFord; uniform float uTimberWet,uTimberFrost;\n'+
      s.fragmentShader.replace('#include <opaque_fragment>', /* glsl */`
        float film=uTimberWet*(1.-smoothstep(.04,.58,uTimberFrost));
        float area=length(fwidth(vTimber.xz));
        if(film>.01){
          float top=smoothstep(.6,.97,dot(normal,viewMatrix[1].xyz));
          outgoingLight*=1.-film*.22;
          if(top>.01 && area<.095){
            vec3 wave=rainWave(vTimber.xz,uWetTime,film,area);
            vec3 eye=normalize(cameraPosition-vTimber);
            vec2 grain=(sampledDiffuseColor.rg-.48)*vec2(.1,.31)+wave.xy*.13;
            vec3 bounce=reflect(-eye,normalize(vec3(grain.x,1.,grain.y)));
            vec3 sky=mix(uHorizon,uZenith,clamp(bounce.y,0.,1.));
            ${lampGlints}
            float gloss=.16+.44*max(0.,1.-eye.y);
            // Uneven crowns shed water first. The edges hold narrow
            // strips of sky between dark, exposed fibres.
            float seam=abs(fract((vTimber.z-uFord.y)/.42+.5)-.5);
            if(abs(vTimber.z-uFord.y)<2.4 && abs(vTimber.x-uFord.x)<1.32){
              gloss*=.76+.58*smoothstep(.22,.46,seam);
              float railX=abs(vTimber.x-uFord.x+.82*bounce.x/max(.15,bounce.y));
              gloss*=.29+.71*smoothstep(.04,.14,abs(railX-1.22));
            }
            gloss*=mix(.32,1.06,smoothstep(.22,.67,sampledDiffuseColor.r));
            gloss*=1.-.89*figure(vTimber,bounce);
            outgoingLight+=top*film*(1.-smoothstep(.045,.095,area))*
              (gloss*(sky+vec3(.066,.084,.121)+firelight)+wave.z*(.018+.18*sky));
          }
        }
        #include <opaque_fragment>`);
  };
}

// Project the changing sky onto tips facing the observer. Blade bend
// and frond flex modulate the same glint without a noise texture.
export function wetLeaves(s,wet,sky,tip) {
  Object.assign(s.uniforms,{uLeafWet:wet,uLeafSky:sky.uHorizon});
  s.fragmentShader='uniform float uLeafWet; uniform vec3 uLeafSky;\n'+s.fragmentShader.replace(
    '#include <opaque_fragment>', `
      if(uLeafWet>.01){
        float damp=uLeafWet*(1.-uFrost);
        float rim=1.-clamp(abs(dot(normal,geometryViewDir)),0.,1.);
        float tip=smoothstep(.38,1.,${tip});
        outgoingLight*=1.-.17*damp;
        outgoingLight+=damp*tip*rim*rim*(vec3(.021,.037,.046)+.22*uLeafSky);
      }
      #include <opaque_fragment>`);
}

export { lampGlints };
