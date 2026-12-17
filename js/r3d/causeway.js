import * as T from 'three';

// Paint a small repeating section for the existing street atlas. Shared edges
// wrap across the tile. No additional GPU texture or fragment noise passes.
export function paving(ctx, px, random, walk) {
  const tile=document.createElement('canvas');
  const size=tile.width=tile.height=px*6;
  const g=tile.getContext('2d'), rows=walk?10:18, cols=walk?6:12;
  const palette=walk?['#ada097','#bcada0','#ae9a8b','#aea3a1','#b29e93']
                    :['#575562','#58515a','#544f55','#69616a','#4e4e5a','#615760'];
  g.fillStyle=walk?'#6f6262':'#332e3b';
  g.fillRect(0,0,size,size);
  for(let j=0;j<rows;j++){
    const y=Math.round(j*size/rows), h=Math.round((j+1)*size/rows)-y;
    const offset=j%2*.5, w=size/cols;
    for(let i=0;i<cols;i++){
      const x=Math.round((i+offset)*w), right=Math.round((i+offset+1)*w);
      const fill=palette[Math.floor(random()*palette.length)], chip=1+random()*2;
      const dent=random(), fleck=random();
      for(const u of right>size?[x,x-size]:[x]){
        const v=u+right-x-1;
        g.fillStyle=fill;
        g.beginPath();g.moveTo(u+chip,y);g.lineTo(v-1,y);g.lineTo(v,y+1);
        g.lineTo(v,y+h-chip);g.lineTo(v-chip,y+h-1);g.lineTo(u+1,y+h-1);
        g.lineTo(u,y+h-2);g.lineTo(u,y+chip);g.closePath();g.fill();
        g.fillStyle='rgba(255,231,190,.22)';
        g.fillRect(u+chip,y,v-u-chip-1,1);
        g.fillRect(u+1,y+chip,1,h-chip-2);
        g.fillStyle='rgba(25,18,34,.25)';
        g.fillRect(u+2,y+h-2,v-u-chip-2,1);
        g.fillRect(u+2+dent*(w-6),y+2+fleck*(h-5),2,1);
      }
    }
  }
  return ctx.createPattern(tile,'repeat');
}

// String the college colours on a single cord between each pair of posts.
// Keep the flags in the same culled, indexed draw as the posts and rope.
export function bunting(parts, ax, az, bx, bz, y, sag) {
  const dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz), n=Math.max(3,Math.floor(d/1.18));
  const heights=t=>y-sag*4*t*(1-t);
  const pts=[],positions=[],colors=[],indices=[];
  const color=new T.Color();
  for(let i=0;i<=n;i++){
    const t=i/n;
    pts.push(new T.Vector3(ax+t*dx,heights(t),az+t*dz));
  }
  parts.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,.024,3,false));
  function tri(a,b,c,tint){
    const k=positions.length/3;
    positions.push(...a,...b,...c);
    color.set(tint);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
    indices.push(k,k+1,k+2);
  }
  for(let i=0;i<n;i++){
    const left=pts[i],right=pts[i+1], dye=['#8e2347','#196166','#27395f'][i%3];
    const point=(u,h,fold)=>[left.x+u*(right.x-left.x)+dz/d*fold,
      left.y+u*(right.y-left.y)-h,left.z+u*(right.z-left.z)-dx/d*fold];
    const a=point(.19,0,0),b=point(.81,0,0),c=point(.5,.84,.12);
    const l=point(.22,.09,.01),r=point(.78,.09,.01),m=point(.5,.37,.09);
    tri(a,b,r,'#e7ae53');tri(a,r,l,'#e7ae53');
    tri(l,r,m,dye);tri(l,m,c,dye);tri(m,r,c,dye);
  }
  const flags=new T.BufferGeometry();
  flags.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  flags.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  flags.setIndex(indices);flags.computeVertexNormals();parts.push(flags);
}

export function tintPosts(parts){
  for(const part of parts){
    if(part.hasAttribute('color'))continue;
    const count=part.attributes.position.count;
    const c=new T.Color(part.type==='TubeGeometry'?'#402d25':part.type==='OctahedronGeometry'?'#e3aa56':'#59352e');
    const data=new Float32Array(count*3);
    for(let i=0;i<count;i++)c.toArray(data,i*3);
    part.setAttribute('color',new T.BufferAttribute(data,3));
  }
}
