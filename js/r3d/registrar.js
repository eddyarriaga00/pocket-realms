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

// The field smith's knitted cap has a folded, ribbed cuff. The bent pin
// crossing the cuff is the twin of the one Ilsa hands the student.
let smith;
export function bramCap(){
  if(smith)return smith.clone();
  const xyz=[],rgb=[],idx=[],t=new T.Color(),N=96;
  function add(x,y,z,color,shade){
    xyz.push(x,y,z);t.set(color).multiplyScalar(shade);
    rgb.push(t.r,t.g,t.b);
  }
  const ochre=0x9a5224,copper=0xcd8039,edge=0x623022;
  const rows=[
    [.125,1.984,edge],[.225,1.987,edge],[.237,1.997,ochre],[.238,2.007,copper],
    [.236,2.016,ochre],[.233,2.05,ochre],[.23,2.061,copper],[.221,2.066,edge],
    [.222,2.073,ochre],[.213,2.104,ochre],[.21,2.126,copper],
    [.195,2.146,ochre],[.168,2.173,ochre],[.105,2.197,ochre],[.001,2.217,edge]];
  rows.forEach(([r,y,color],j)=>{
    const q=(y-1.984)/.233;
    for(let i=0;i<N;i++){
      const a=2*Math.PI*i/N,s=Math.sin(a),c=Math.cos(a);
      const fold=.011*Math.cos(7*a+q)*q+.0021*(i%2);
      const lip=(.033*c-.013*s-.023)*(1-q);
      const x=(r+fold)*s-.033*q*q;
      const z=(r+fold)*c*1.075-.009-.029*q;
      add(x,y+lip,z,color,(i%2?.91:1.04)*(.95+.055*Math.sin(9*a+j*.5)));
      if(j){
        const u=(j-1)*N+i,v=(j-1)*N+(i+1)%N;
        idx.push(u,v,u+N,v,v+N,u+N);
      }
    }
  });
  // A bright ridge down each face of the pin catches the lantern light.
  function pin(x,y,w,h){
    const k=xyz.length/3;
    for(const [u,v,d,b] of [[-w,0,0,.6],[0,h,0,1.5],[w,0,0,.95],[0,-h,0,.5],[0,0,.008,1.3]]){
      const a=(x+u)/.236;
      add(.245*Math.sin(a),y+v+u*.31,.262*Math.cos(a)-.009+d,0xe4b05a,b);
    }
    for(let i=0;i<4;i++)idx.push(k+i,k+4,k+(i+1)%4);
  }
  pin(-.112,2.033,.056,.007);
  pin(-.084,2.042,.018,.017);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(idx);g.computeVertexNormals();
  smith=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:9,specular:0x14100e,side:T.DoubleSide}));
  smith.name='Twin nail';
  return smith;
}

// Pell reads impressions through a pair of brass folding spectacles.
// The open rims leave his animated eyes visible without a transparent pass.
let readers;
export function pellFrames(){
  if(readers)return readers.clone();
  const vertices=[],colors=[],indices=[],tint=new T.Color();
  function wire(path,r,color,closed=false){
    const base=vertices.length/3,n=path.length;
    for(let i=0;i<n;i++){
      const a=path[closed?(i+n-1)%n:Math.max(0,i-1)];
      const b=path[closed?(i+1)%n:Math.min(i+1,n-1)];
      const tangent=new T.Vector3().subVectors(b,a).normalize();
      const u=new T.Vector3(-tangent.y,tangent.x,0).normalize();
      const v=new T.Vector3().crossVectors(tangent,u);
      for(let j=0;j<6;j++){
        const phi=j*Math.PI/3;
        const point=path[i].clone().addScaledVector(u,r*Math.cos(phi)).addScaledVector(v,r*Math.sin(phi));
        vertices.push(point.x,point.y,point.z);
        tint.set(color).multiplyScalar(.83+.3*Math.sin(phi));
        colors.push(tint.r,tint.g,tint.b);
        if(!closed&&i===n-1)continue;
        const s=base+6*i,k=base+6*((i+1)%n),q=(j+1)%6;
        indices.push(s+j,s+q,k+j,k+j,s+q,k+q);
      }
    }
  }
  const pt=(x,y,z)=>new T.Vector3(x,y,z);
  for(const side of [-1,1]){
    const rim=[];
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,c=Math.cos(a);
      rim.push(pt(side*(.077+.059*c),1.913+.05*Math.sin(a),.207-.014*c));
    }
    wire(rim,.0047,0xb37b39,true);
    wire([pt(side*.134,1.921,.192),pt(side*.163,1.928,.145),pt(side*.192,1.94,.016)],.004,0x78411f);
    wire([pt(side*.127,1.932,.197),pt(side*.135,1.92,.195)],.007,0xffc65d);
  }
  wire([pt(-.018,1.916,.22),pt(-.011,1.928,.226),pt(.011,1.928,.226),pt(.018,1.916,.22)],.0048,0xe5b05f);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  readers=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:43,specular:0x806035}));
  readers.position.set(0,.005,-.017);
  readers.name='Folding spectacles';
  return readers;
}

// Nettle's herb comb. Curved leaves, brass ribs and three rowan berries
// share one opaque mesh and move with the head, clear of the loose tail.
let rowan;
export function nettleComb(){
  if(rowan)return rowan.clone();
  const xyz=[],rgb=[],idx=[],tint=new T.Color();
  function vertex(x,y,z,col,light){
    xyz.push(x,y,z);
    tint.set(col).multiplyScalar(light);
    rgb.push(tint.r,tint.g,tint.b);
    return xyz.length/3-1;
  }
  function leaf(dy,dz,w,col){
    const length=Math.hypot(dy,dz);
    for(let i=0;i<=8;i++){
      const t=i/8,bend=Math.sin(t*Math.PI);
      const width=w*bend*(i%2?.83:1);
      const x=-.193-.037*bend-.017*t,y=1.996+dy*t,z=.089+dz*t;
      const k=xyz.length/3;
      for(const a of [-1,-.24,-.065,.065,.24,1]){
        const rib=Math.abs(a)<1;
        vertex(x-.014*(1-Math.abs(a))*bend,y+a*width*dz/length,z-a*width*dy/length,
          rib?0xf3be5a:col,(a<0?.74:1.14)*(.8+.32*t));
      }
      if(i)for(let j=k;j<k+5;j++)idx.push(j-6,j,j+1,j-6,j+1,j-5);
    }
  }
  leaf(.114,-.099,.033,0x92b669);
  leaf(.053,-.135,.034,0x57a583);
  leaf(-.026,-.118,.028,0x91ae59);
  leaf(.091,.012,.022,0xb9c764);
  function berry(y,z,r,col){
    const n=10;
    for(let i=0;i<=6;i++){
      const phi=i*Math.PI/6,rho=r*Math.sin(phi),k=xyz.length/3;
      for(let j=0;j<n;j++){
        const a=j*Math.PI*2/n;
        vertex(-.221+rho*Math.cos(a),y+r*Math.cos(phi),z+rho*Math.sin(a),col,.99+.5*Math.cos(phi));
        const next=k+(j+1)%n;
        if(i)idx.push(k+j-n,k+j,next,k+j-n,next,next-n);
      }
    }
  }
  berry(2.02,.085,.022,0xe44a33);
  berry(1.994,.05,.019,0xb11739);
  berry(1.978,.091,.024,0xde2637);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(idx);g.computeVertexNormals();
  rowan=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:28,specular:0x493326,side:T.DoubleSide}));
  rowan.position.set(.047,-.004,.013);
  rowan.name='Rowan comb';
  return rowan;
}
