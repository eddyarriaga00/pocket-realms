import * as T from 'three';

// Short guard hairs over a darker undercoat. Bake once, with mipmaps so
// the grain falls away cleanly into the solid colour at trail distance.
let fur;
export function wildCoat(g,fac=1){
  if(!fur){
    const n=128, pixels=new Uint8Array(n*n*4);
    let seed=97;
    for(let i=0;i<n*n;i++){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const shade=40+((seed>>>27)*.74|0);
      for(let j=0;j<4;j++){
        const at=4*((i-j*n+(j>>1))&(n*n-1));
        const v=pixels[at]+shade;
        pixels[at]=pixels[at+1]=pixels[at+2]=v;
        pixels[at+3]=255;
      }
    }
    fur=new T.DataTexture(pixels,n,n);
    fur.magFilter=T.LinearFilter;
    fur.minFilter=T.LinearMipmapLinearFilter;
    fur.wrapS=fur.wrapT=T.RepeatWrapping;
    fur.generateMipmaps=true;
    fur.needsUpdate=true;
  }
  if(g&&!g.hasAttribute('uv')){
    const p=g.attributes.position,uv=new Float32Array(2*p.count);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      uv[2*i]=fac*(z+.57*x-.36*y);
      uv[2*i+1]=fac*(y+.38*x+.33*z);
    }
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
  }
  return fur;
}
