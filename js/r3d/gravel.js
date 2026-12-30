// Where loose stone gathers. Seeded by world position only, so a rebuild,
// reload or camera turn lays the same heaps and bare stretches.
export function gravelHash(x,z){
  let h=Math.imul(Math.round(x*64)|0,0x27d4eb2d)^Math.imul(Math.round(z*64)|0,0x165667b1);
  h=Math.imul(h^h>>>15,0x2c1b3c6d);
  h=Math.imul(h^h>>>13,0x297a2d39);
  return ((h^h>>>16)>>>0)/4294967296;
}

// 0 is swept bare, 1 is a heap. Patches are a metre or two across.
export function gravelClump(x,z){
  const u=x*.83,v=z*.83,i=Math.floor(u),j=Math.floor(v);
  const s=u-i,t=v-j,a=s*s*(3-2*s),b=t*t*(3-2*t);
  const n=(gravelHash(i,j)*(1-a)+gravelHash(i+1,j)*a)*(1-b)+
    (gravelHash(i,j+1)*(1-a)+gravelHash(i+1,j+1)*a)*b;
  const k=Math.min(1,Math.max(0,(n-.28)/.44));
  return k*k*(3-2*k);
}

// Loose, half-buried fans of stone on the smaller paths. Keep the
// original random stream for nearby flowers and props independent.
export function scatterGravel(add,rock,chip,height,x,z,tone,width,depth,yaw){
  const heap=gravelClump(x,z), luck=gravelHash(x,z);
  if(luck>.28+.78*heap)return;
  const u=x+.4*(gravelHash(x,z+2)-.5),v=z+.5*(gravelHash(z,x+7)-.5);
  const size=.3+.48*heap+.32*gravelHash(z,x);
  const h=.157*size;
  add(rock,tone,u,height(u,v)-h*(.035+.2*luck),v,width*size,h,depth*size*(.61+.58*luck),
    .25*(luck-.5),yaw+luck*2.7,.21*(heap-.5));
  const count=1+Math.floor(heap*4);
  for(let i=0;i<count;i++){
    const t=gravelHash(x+i+13,z), a=yaw+(t-.5)*3.9;
    const r=width*size*.39+.055+.23*gravelHash(z+i,x+4);
    const px=u+Math.cos(a)*r,pz=v+Math.sin(a)*r;
    const d=.048+.102*gravelHash(px,pz);
    add(chip,tone,px,height(px,pz)-.04*d,pz,d,d*(.28+.31*t),d*(.6+.5*luck),.1,a,.17);
  }
}

// Both soil materials use the same variation. Sample four corners
// together, without sine noise or another texture on the terrain.
export const gravelShader=`
  // Vary size, tilt, burial and chipped faces from one world-space seed.
  vec4 stoneSeed(vec2 cell){
    vec4 p=fract(cell.xyxy*vec4(.1031,.103,.0973,.1099));
    p+=dot(p,p.wzxy+33.33);
    return fract((p.xxyz+p.yzzw)*p.zywx);
  }
  float gravelDrift(vec2 p){
    vec2 cell=floor(p), f=fract(p); f*=f*(3.-2.*f);
    vec4 a=fract((cell.x+vec4(0.,1.,0.,1.))*.1031+(cell.y+vec4(0.,0.,1.,1.))*.0973);
    a*=a+33.33;
    a=fract(a*(a+11.79));
    return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
  }
`;
