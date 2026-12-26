import * as T from 'three';

// One indexed, vertex-painted surface per articulated part. The current
// positions remain editable until finish(), for tail bends and blink masks.
export function coatBuilder(){
  const parts = [];
  let xyz=[], rgb=[], faces=[];
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(faces); g.computeVertexNormals();
    parts.push(g); xyz=[]; rgb=[]; faces=[];
  }
  // Cross sections run either up the limb or forward along the spine.
  // Each row gives station, centre, half-width, depth, pigment and lateral offset.
  function loft(rows, forward=false, n=12){
    for(let j=0;j<rows.length;j++){
      const [p,c,w,h,color,x=0]=rows[j], start=xyz.length/3;
      for(let i=0;i<n;i++){
        const a=i*2*Math.PI/n, u=Math.cos(a), v=Math.sin(a);
        if(forward)xyz.push(x+w*u,c+h*v,p);
        else xyz.push(x+w*u,p,c+h*v);
        const dye=typeof color==='function'?color(u,v,j):color;
        rgb.push(dye.r,dye.g,dye.b);
        if(j){
          const l=start+i,r=start+(i+1)%n;
          // At a pole all points of the ring coincide. Keep the
          // separate colours/normals but omit the zero-area half quad.
          if(rows[j-1][2]||rows[j-1][3]){
            if(forward)faces.push(l-n,r-n,l);
            else faces.push(l-n,l,r-n);
          }
          if(w||h){
            if(forward)faces.push(r-n,r,l);
            else faces.push(r-n,l,r);
          }
        }
      }
    }
  }
  function oval(x,y,z,w,h,d,color,n=8,tilt=0){
    const start=xyz.length;
    loft([-1,-.72,0,.72,1].map(v=>{
      const k=Math.sqrt(1-v*v);
      return [z+v*d,y,w*k,h*k,color,x];
    }),true,n);
    if(tilt)for(let i=start;i<xyz.length;i+=3)xyz[i+1]+=tilt*(xyz[i]-x);
  }
  return {loft,oval,finish,parts,get xyz(){return xyz}};
}
