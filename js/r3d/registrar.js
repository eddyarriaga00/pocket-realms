import * as T from 'three';

// Authored around the unscaled head in the rest pose. A rolled brim, a
// hand-stitched band and a beaten brass seal share one indexed mesh.
let felt;
export function registrarHat(){
  if(felt)return felt.clone();
  const xyz=[],rgb=[],idx=[],t=new T.Color(),N=48;
  function vertex(x,y,z,color,shade=1){
    xyz.push(x,y,z);
    t.set(color).multiplyScalar(shade);
    rgb.push(t.r,t.g,t.b);
    return xyz.length/3-1;
  }
  function ring(r,h,dx,color,warp=0,tilt=0){
    const base=xyz.length/3;
    for(let i=0;i<N;i++){
      const a=i*Math.PI*2/N,s=Math.sin(a),c=Math.cos(a);
      const v=.025*c-.033*s+.022*Math.sin(3*a-.45);
      const w=r*(1+.016*Math.cos(5*a)+.008*Math.sin(8*a));
      vertex(dx+s*w,h+v*warp-s*tilt,c*w*1.07-.018,color,.94+.064*Math.cos(7*a));
    }
    return base;
  }
  function join(a,b,start=0,step=1){
    for(let i=start;i<N;i+=step){
      const j=(i+1)%N;
      idx.push(a+i,a+j,b+i,b+i,a+j,b+j);
    }
  }
  const red=0x9a213c,burgundy=0x561632,gold=0xe2ab54;
  function sweep(rows){
    let prior;
    for(const row of rows){
      const now=ring(...row);
      if(prior!==undefined)join(prior,now);
      prior=now;
    }
  }
  sweep([[.001,2.081,0,burgundy],[.191,2.081,0,burgundy],[.375,2.057,0,burgundy,.74],
    [.46,2.068,0,0x71213e,1],[.467,2.077,0,gold,1],[.46,2.087,0,gold,1],
    [.443,2.089,0,red,1],[.38,2.078,0,red,.76],[.268,2.112,0,red,.21],
    [.235,2.172,0,burgundy],[.217,2.233,-.006,red],[.174,2.285,-.021,red],
    [.137,2.355,-.033,burgundy,0,-.023],[.118,2.383,-.016,red,0,-.022],
    [.077,2.459,.028,red,0,.048],[.053,2.489,.098,0xc43445,0,.061],
    [.032,2.483,.169,red,0,.038],[.001,2.434,.247,burgundy]]);
  sweep([[.261,2.119,0,gold,.1],[.26,2.133,0,gold,.1],[.258,2.137,0,0x342335,.1],
    [.235,2.195,-.004,0x462435],[.235,2.199,-.004,gold],[.23,2.209,-.004,gold]]);
  join(ring(.251,2.153,0,0xffdf9b),ring(.249,2.161,0,0xd99244),0,2);
  // Faceted enamel diamond inset in the front of the band.
  function seal(size,z,col,apex){
    const base=vertex(.055-size,2.165,z,col);
    vertex(.055,2.165+size*1.25,z,col,1.28);
    vertex(.055+size,2.165,z,col,.74);
    vertex(.055,2.165-size*1.25,z,col,.62);
    vertex(.055,2.165,z+apex,col,1.65);
    for(let i=0;i<4;i++)idx.push(base+i,base+(i+1)%4,base+4);
  }
  seal(.067,.266,gold,.014);seal(.045,.281,0x27a8b1,.029);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(idx);g.computeVertexNormals();
  g.translate(0,-.049,0);
  felt=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:13,specular:0x292023,side:T.DoubleSide}));
  felt.name='Register seal';
  return felt;
}
