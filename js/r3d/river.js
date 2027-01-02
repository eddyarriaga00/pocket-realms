import {rainRipples,lampGlints,rainfall} from './wet-surfaces.js';
// The keeper river and its banks share one batch. Depth, light, ice and snow
// are all painted there, so the crossing gains no geometry, pass or texture.
// flow: 1 water, 2 slate, 3 earth bank, 0 timber and stone work.
export function riverShader(material,{time,frost,wet,noise,sky,ford,deckHeight={value:-1000}}){
  material.customProgramCacheKey=()=>'keeper-river-3';
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uFalling:rainfall,uDeckY:deckHeight,uFlowTime:time,uCurrent:noise,uRiverSky:sky.uHorizon,uRiverTop:sky.uZenith,
      uRiverSun:sky.uSolar,uRiverGlow:sky.uRadiance,uRiverFrost:frost,uRiverRain:wet});
    s.vertexShader='attribute float flow,rise; uniform float uFlowTime; varying vec4 vFlow,vRiver; varying vec3 vRiverAt; varying vec2 vBank;\n'+
      s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vFlow=vec4(0.);
        vRiverAt=(modelMatrix*vec4(position,1.)).xyz;
        vec2 p=position.xz-vec2(${ford.x.toFixed(2)},${ford.z.toFixed(2)});
        // Offset from the middle of the bending channel.
        vRiver=vec4(p.x,p.y-.55*sin(.46*p.x)-.1,rise,abs(normal.y));
        vBank=vec2(flow>2.5?1.:0.,flow>1.5?1.:0.);
        if(flow>1.5){
          vFlow.y=-1.;
          vFlow.zw=mat2(.58,.19,-.34,.41)*position.xz+position.y*vec2(.34,.71);
        }else if(flow>.5){
          float run=uFlowTime*1.68;
          float ripple=sin(p.x*2.35-run+p.y*3.1)+.5*cos(6.8*p.y+.7*p.x-run*.67);
          float bank=p.y-.55*sin(.46*p.x);
          float rapid=smoothstep(5.,9.,abs(p.x));
          float white=smoothstep(.12,.86,-sin((p.x+7.)*2.05+bank*.85+ripple*.16))*rapid*step(p.x,-5.);
          float spray=smoothstep(11.,13.,p.x);
          vFlow.x=.09*ripple+.08*rapid+.026*spray;
          vFlow.zw=mat2(.31,-.19,.23,.57)*vec2(p.x-run*.41,bank)+vec2(.036,.07)*ripple;
          vFlow.y=.009+.09*rapid+.64*white+spray*(.25+.11*ripple);
          vFlow.y*=1.-.93*smoothstep(13.,13.8,p.x);
        }`);
    s.fragmentShader=rainRipples+`uniform float uDeckY; uniform sampler2D uCurrent; uniform vec3 uRiverSky,uRiverTop,uRiverSun,uRiverGlow;
      uniform float uFlowTime,uRiverFrost,uRiverRain;
      varying vec4 vFlow,vRiver; varying vec3 vRiverAt; varying vec2 vBank;
      float riverHash(vec2 c){
        vec3 h=fract(vec3(c.xyx)*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
    `+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec2 broken=texture2D(uCurrent,vFlow.zw).bg;
      float span=length(fwidth(vRiverAt.xz));
      if(vFlow.y>0.){
        vec2 p=vRiver.xy;
        float t=uFlowTime, rapid=smoothstep(5.,9.,abs(p.x));
        vec2 fine=texture2D(uCurrent,mat2(.93,1.48,-1.22,.71)*vFlow.zw+vec2(-.071*t,.02*t)).bg;
        // Two crossing wave trains, bent by the noise so they never repeat
        // as stripes. Their slopes light the surface and break the sky.
        float a=dot(p,vec2(3.3,2.3))-2.7*t+17.*broken.g;
        float b=dot(p,vec2(5.9,-4.6))-3.8*t+19.*fine.r;
        vec2 slope=vec2(.57,.4)*cos(a)+vec2(.36,-.28)*cos(b)+vec2(fine.g-.74,broken.r-.62)*2.2;
        // Rain pocks the surface with small spreading rings.
        vec3 drop=rainWave(vRiverAt.xz,t,uRiverRain*(1.-uRiverFrost),span);
        slope+=drop.xy*.72;
        float amp=.13+.12*rapid+.05*uRiverRain;
        vec3 wave=normalize(vec3(-slope.x*amp,1.,-slope.y*amp));
        normal=normalize((viewMatrix*vec4(wave,0.)).xyz);

        // Clear shallows over rounded stones, falling away to a dark run.
        float shore=1.97-abs(p.y)+(broken.r-.62)*.55+(fine.g-.74)*.3;
        float depth=smoothstep(.12,.92,shore);
        // Skip the riverbed search in the deep part of the channel.
        diffuseColor.rgb=diffuseColor.rgb*vec3(.56,.95,1.06)+vec3(.002,.013,.017);
        if(depth<1.){
          // Cobbles of uneven size, found from the four nearest stone seeds.
          vec2 bed=(p+slope*.022)*vec2(4.3,5.4)+vec2(fine.r-.62,fine.g-.74)*.7;
          vec2 corner=floor(bed-.5);
          float near=9., pick=0.;
          for(int i=0;i<4;i++){
            vec2 c=corner+vec2(mod(float(i),2.),floor(float(i)*.5));
            float h=riverHash(c);
            vec2 delta=bed-c-.15-.7*vec2(h,fract(h*7.31));
            float d=dot(delta,delta);
            if(d<near){near=d;pick=fract(h*13.7);}
          }
          float pebble=1.-smoothstep(.22+.2*pick,.42+.22*pick,sqrt(near));
          vec3 shallows=mix(vec3(.034,.086,.075),mix(vec3(.077,.146,.128),vec3(.236,.291,.207),pick),pebble);
          diffuseColor.rgb=mix(shallows,diffuseColor.rgb,.12+.88*depth);
        }
        // The bank throws a soft shadow just inside the waterline.
        diffuseColor.rgb*=mix(.5,1.,smoothstep(-.02,.3,shore));

        vec3 eye=normalize(cameraPosition-vRiverAt);
        vec3 bounce=reflect(-eye,wave);
        float graze=1.-clamp(dot(eye,wave),0.,1.);
        float open=smoothstep(.1,1.05,shore);
        vec3 above=mix(uRiverSky,uRiverTop,smoothstep(.05,.85,bounce.y));
        // Long broken lanes of sky with dark troughs between them.
        float lane=smoothstep(.66,.86,.62*broken.g+.38*fine.g+vFlow.x*.43+.046*sin(a));
        diffuseColor.rgb*=.78+.3*lane;
        totalEmissiveRadiance+=above*vec3(.79,.98,1.)*(.034+.34*graze*graze)*(.24+1.05*lane)*mix(.28,1.,open);
        // Short flecks on the wave faces, strongest toward the sun or moon.
        float crest=smoothstep(.66,.96,sin(a)*.5+.5)*smoothstep(.74,.85,fine.g+.32*(broken.r-.62));
        float toward=pow(max(dot(bounce,uRiverSun),0.),14.);
        vec3 light=min(uRiverGlow,vec3(1.2))*(.105+.95*toward)+uRiverSky*.2;
        totalEmissiveRadiance+=light*crest*open*(1.-.55*uRiverRain);
        ${lampGlints}
        totalEmissiveRadiance+=firelight*(.22+.5*lane)*open;
        // Intersect the reflected ray with the oak deck and rails at
        // their current height. Nothing hangs in the water after collapse.
        float deck=uDeckY-vRiverAt.y;
        if(deck>-.83 && abs(p.x)<7.){
          vec2 at=vRiverAt.xz-vec2(${ford.x.toFixed(2)},${ford.z.toFixed(2)});
          vec2 ray=bounce.xz/max(.12,bounce.y);
          vec2 beam=abs(at+ray*max(0.,deck));
          vec2 rail=abs(at+ray*(deck+.83));
          float wood=(1.-smoothstep(1.21,1.37,beam.x))*(1.-smoothstep(.98,1.1,beam.y))*smoothstep(-.12,.0,deck);
          float bar=(1.-smoothstep(.06,.16,abs(rail.x-1.22)))*(1.-smoothstep(1.52,1.67,rail.y));
          float shadow=max(wood,.79*bar)*smoothstep(-.83,-.66,deck);
          totalEmissiveRadiance*=1.-.86*shadow;
          diffuseColor.rgb*=1.-.54*shadow;
        }
        totalEmissiveRadiance+=(uRiverSky+.085)*drop.z*.54;

        // Foam below the ledges, and a thin uneven lace against the bank.
        float wake=smoothstep(.62,.86,broken.r+.52*vFlow.x)*smoothstep(.68,.87,broken.g);
        float foam=smoothstep(.6,.96,broken.g+.36*vFlow.y-.18*broken.r);
        float bubbles=smoothstep(.73,.89,broken.g+.15*broken.r)*smoothstep(.18,.54,vFlow.y);
        diffuseColor.rgb+=vec3(.35,.44,.42)*bubbles+vec3(.16,.28,.31)*(wake*.64*rapid+vFlow.y)+vec3(.63,.86,.79)*foam*vFlow.y;
        float lap=shore+.028*sin(2.1*t+4.3*p.x);
        float lace=(1.-smoothstep(.02,.075,abs(lap-.13)))*smoothstep(.68,.82,fine.g);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.62,.6),.7*lace);

        // In deep frost a rim of clouded ice holds to the quiet margins.
        float ice=(1.-smoothstep(.16,.5,shore+(fine.r-.62)*.9))*smoothstep(.25,.85,uRiverFrost)*(1.-rapid);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.34,.42)+.3*(fine.g-.68),ice);
        totalEmissiveRadiance*=1.-.7*ice;
      }else{
        if(vBank.y>.5){
          // Slate and earth: grain, a dark wet foot, moss and caught snow.
          vec2 grain=texture2D(uCurrent,mat2(1.15,.93,-.76,1.5)*vRiverAt.xz+vRiverAt.y*.8).bg;
          diffuseColor.rgb*=mix(vec3(.75,.79,.84),vec3(1.28,1.25,1.15),smoothstep(.62,.86,grain.g));
          float damp=1.-smoothstep(.015,.17,vRiver.z+(grain.r-.62)*.22);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.37,.42,.45),damp);
          totalEmissiveRadiance+=uRiverSky*damp*smoothstep(.69,.82,grain.g)*.16;
          float moss=(.52+.48*vBank.x)*(1.-damp)*smoothstep(.57,.81,broken.r+.3*(grain.g-.73));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.115,.026),.7*moss);
          float snow=uRiverFrost*smoothstep(.42,.72,vRiver.w)*smoothstep(.035,.13,vRiver.z)
            *smoothstep(.55,.72,grain.g-.2*broken.r+.2*uRiverFrost);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.67,.76),.94*snow);
        }
      }`);
  };
  return material;
}
