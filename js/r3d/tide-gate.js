import * as T from 'three';

// A fixed bearing from the ferry wreck and the deer path. The arch is
// beyond the swimmable tiles, so it can't obstruct a saved crossing.
export function tideGate(edge){
  const pos=[],colors=[],ink=new T.Color();
  const stone=0x5c6474,wet=0x353d51,lichen=0x73844f;
  function tri(a,b,c,tint,light){
    pos.push(...a,...b,...c);
    ink.setHex(tint).multiplyScalar(light);
    for(let i=0;i<3;i++)colors.push(ink.r,ink.g,ink.b);
  }
  // Stack uneven rings of wave-cut basalt, with darker tidal notches and
  // windward moss. Ring centres drift to form the two sides of the opening.
  function stack(x,z,r,depth,levels,seed,moss=true){
    let lower;
    for(let j=0;j<levels.length;j++){
      const [y,scale,shift=0]=levels[j],ring=[];
      for(let i=0;i<11;i++){
        const a=i*2*Math.PI/11+seed;
        const f=scale*(1+.12*Math.cos(3*a+seed)+.071*Math.sin(i*27+j));
        ring.push([x+depth*f*Math.cos(a),y+.16*Math.sin(i*3+j+seed),z+shift+r*f*Math.sin(a)]);
      }
      const top=j===levels.length-1;
      for(let i=0;i<11;i++){
        const k=(i+1)%11,light=.76+.22*Math.cos(i*4+seed);
        if(lower){
          const color=y<1.5?wet:top&&moss?lichen:stone;
          tri(lower[i],ring[i],ring[k],color,light);
          tri(lower[i],ring[k],lower[k],color,light*.9);
        }else tri(ring[i],ring[k],[x,y,z+shift],wet,.53);
        if(top)tri(ring[i],[x,y+.13,z+shift],ring[k],moss?lichen:stone,1.18);
      }
      lower=ring;
    }
  }
  stack(0,-6,3.4,3.1,[[-2,1.55],[.35,1.2],[1.4,.96],[4.3,1.04],[6.4,1.11,.65],[7.8,1.35,1.6],[9.3,1.1,.85],[9.7,.86,.72]],3);
  stack(0,6.8,3.1,3.6,[[-2,1.7],[.37,1.4],[1.2,1.14],[4.2,.9,-.51],[5.9,1.18,-1.2],[7.8,1.34,-1.7],[9,.91,-1.38],[9.2,.77,-1.36]],2);
  stack(.1,.5,5,2.32,[[6.9,.76],[7.68,1.04],[8.77,.97],[9,.83]],4);
  stack(.4,-8,1.48,2.11,[[-1,1.8],[4.22,1.3],[8.6,1.22],[11.3,.7],[11.5,.59]],.2);
  for(let i=0;i<17;i++){
    const side=i%2?1:-1,z=side*(6+i*.96),r=1.22+Math.cos(i*1.66)*.62;
    const h=.38+5.8*(1-i/18)*(.69+.29*Math.sin(i*4));
    stack(2.5*Math.cos(i*2.7)-1,z,r,1.56,[[-1,1.65],[h*.54,1],[h,.72]],i*1.7,false);
  }
  // Short, wind-bent evergreens on the sheltered crown.
  for(const [z,y,h] of [[-8,11.4,2.34],[-6.6,9.4,2.12],[-5.6,9.49,1.44],[4.9,9.13,1.57],[6,9.07,2.43],[6.8,8.98,1.46]]){
    tri([-.16,y-.36,z-.12],[.35,y+h,z+.32],[.12,y-.36,z+.16],0x30292b,1);
    for(let i=0;i<14;i++){
      const a=i*2.4,d=i/14,w=h*(.28-.18*d);
      const p=[d*.35,y+d*h,z+.32*d],q=[p[0],p[1]+.3*h,p[2]+.09];
      const tip=[p[0]+Math.sin(a)*w,p[1]-.08*h,p[2]+Math.cos(a)*w];
      tri([tip[0]-.2,tip[1],tip[2]-.12],q,[tip[0]+.2,tip[1]+.08,tip[2]+.21],0x224136,.79+.51*d);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const rock=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
  // The arch is farther out than the playable ground. Ease it into
  // the same mist as the mountain range, keeping the near faces legible.
  rock.material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`
      #ifdef USE_FOG
        float haze=smoothstep(fogNear*.9,fogFar*1.83,vFogDepth);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,haze);
      #endif`);
  };
  rock.material.customProgramCacheKey=()=>'tideGate';
  rock.scale.set(.94,.83,.91);
  rock.name='Tide gate';
  rock.position.set(edge+12,0,219);
  return rock;
}
