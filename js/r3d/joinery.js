// Shaped woodwork and linen. Every part is baked into one vertex-coloured
// mesh when the piece or room is built, with nothing to update per frame.
import * as T from 'three';

export const WOOD=6, CLOTH=0; // surface kinds read by surfPatch

// A box with its arrises planed off. The narrow facets catch paler, as worn
// edges do.
function eased(w,h,d,r){
  const half=[w/2,h/2,d/2];
  r=Math.min(r,...half.map(n=>n*.8));
  const at=(s,face)=>s.map((v,i)=>v*(i===face?half[i]:half[i]-r));
  const position=[],edge=[],indices=[];
  const a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3();
  function poly(pts,worn){
    a.fromArray(pts[1]).sub(n.fromArray(pts[0]));b.fromArray(pts[2]).sub(n);
    a.cross(b);
    const out=pts.reduce((sum,p)=>sum+a.x*p[0]+a.y*p[1]+a.z*p[2],0);
    if(out<0)pts.reverse();
    const offset=edge.length;
    for(const p of pts){position.push(...p);edge.push(worn)}
    for(let i=1;i<pts.length-1;i++)indices.push(offset,offset+i,offset+i+1);
  }
  const signs=[-1,1];
  for(let k=0;k<3;k++){
    const i=(k+1)%3,j=(k+2)%3;
    for(const s of signs)poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
      const c=[0,0,0];c[k]=s;c[i]=u;c[j]=v;return at(c,k);
    }),0);
    // The four edges running along this axis.
    for(const u of signs)for(const v of signs){
      const c=t=>{const p=[0,0,0];p[k]=t;p[i]=u;p[j]=v;return p};
      poly([at(c(-1),i),at(c(1),i),at(c(1),j),at(c(-1),j)],1);
    }
  }
  for(const x of signs)for(const y of signs)for(const z of signs)poly([0,1,2].map(k=>at([x,y,z],k)),1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  g.userData.edge=edge;
  return g;
}

// Pale growth rings, multiplied over the vertex colours indoors.
export function paintGrain(c,w,h){
  c.fillStyle='#fffaf3';c.fillRect(0,0,w,h);
  for(let i=0;i<52;i++){
    const y=i*2.51;
    c.strokeStyle=i%3?'#4a1c1218':'#39182b32';c.beginPath();c.moveTo(0,y);
    c.bezierCurveTo(35,y+3,63,y+7*Math.sin(i*1.64),128,y);c.stroke();
  }
}

export function workshop(){
  const parts=[],stack=[new T.Matrix4()];
  const local=new T.Object3D(),tint=new T.Color();
  // Templates only live for this build. Ten identical spindles need one lathe.
  const templates=new Map();
  function shape(key,make){
    if(!templates.has(key))templates.set(key,make());
    return templates.get(key);
  }
  let count=0,indexCount=0;
  function add(g,color,x,y,z,{rx=0,ry=0,rz=0,surf=WOOD,paint}={}){
    local.position.set(x,y,z);local.rotation.set(rx,ry,rz);local.updateMatrix();
    const pose=stack[stack.length-1].clone().multiply(local.matrix);
    parts.push({g,color,pose,surf,paint});
    count+=g.attributes.position.count;
    indexCount+=g.index?.count??g.attributes.position.count;
  }
  // Write the final buffers once. Only rotations and translations are used,
  // so the upper 3x3 transforms the normals without a per-vertex inverse.
  function finish(){
    const pos=new Float32Array(count*3),normal=new Float32Array(count*3);
    const col=new Float32Array(count*3),kind=new Float32Array(count),uv=new Float32Array(count*2);
    const p=new T.Vector3(),n=new T.Vector3(),rotation=new T.Matrix3();
    // Keep shared vertices along curved faces, including every lathe and pillow.
    const indices=count<65535?new Uint16Array(indexCount):new Uint32Array(indexCount);
    let at=0,part=0,next=0;
    for(const {g,color,pose,surf,paint} of parts){
      const {position,normal:ns}=g.attributes,idx=g.index?.array,worn=g.userData.edge;
      rotation.setFromMatrix4(pose);
      const shade=1+.075*Math.sin(++part*12.9898);
      tint.set(color);
      for(let i=0,len=idx?.length??position.count;i<len;i++)indices[next++]=at+(idx?idx[i]:i);
      for(let j=0;j<position.count;j++,at++){
        p.fromBufferAttribute(position,j).applyMatrix4(pose).toArray(pos,3*at);
        n.fromBufferAttribute(ns,j).applyMatrix3(rotation).normalize().toArray(normal,3*at);
        if(paint)tint.set(paint(j));
        let k=shade*(worn?.[j]?1.2:1)*(n.y<-.5?.74:1);
        if(surf===WOOD&&p.y<.13)k*=.8+1.5*Math.max(0,p.y);
        col[at*3]=tint.r*k;col[at*3+1]=tint.g*k;col[at*3+2]=tint.b*k;
        kind[at]=surf;
        const flat=Math.abs(n.y)>.6;
        uv[at*2]=(flat?p.x:p.x+p.z)*.7;
        uv[at*2+1]=(flat?p.z:p.y)*1.6;
      }
    }
    parts.length=count=indexCount=0;
    templates.clear();
    const g=new T.BufferGeometry();
    g.setIndex(new T.BufferAttribute(indices,1));
    for(const [name,data,size] of [['position',pos,3],['normal',normal,3],['color',col,3],['surf',kind,1],['uv',uv,2]])
      g.setAttribute(name,new T.BufferAttribute(data,size));
    g.computeBoundingSphere();
    return g;
  }
  const kit={
    // Everything built by fn is placed at (x,z), facing yaw.
    at(x,z,yaw,fn){
      const m=new T.Matrix4().makeRotationY(yaw).setPosition(x,0,z);
      stack.push(stack[stack.length-1].clone().multiply(m));
      fn();
      stack.pop();
    },
    board(color,w,h,d,x,y,z,o={}){
      const r=o.r??.016;
      add(shape('b'+[w,h,d,r],()=>eased(w,h,d,r)),color,x,y,z,o);
    },
    // Lathe profile of [radius, height] pairs, listed from the foot up.
    turned(color,profile,x,y,z,o={}){
      const seg=o.seg??8;
      add(shape('l'+seg+':'+profile,()=>new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),seg)),color,x,y,z,o);
    },
    leg(color,x,y,z,h,r,o={}){
      this.turned(color,[[0,0],[r*.62,0],[r,.07*h],[r*.56,.15*h],[r*.82,.3*h],[r*.95,.52*h],[r*.54,.67*h],
        [r*.9,.72*h],[r*.6,.77*h],[r,.82*h],[r,h],[0,h]],x,y,z,o);
    },
    // A flat outline cut from a plank, standing in the XY plane.
    cut(color,points,thick,x,y,z,o={}){
      const g=new T.ExtrudeGeometry(new T.Shape(points.map(([u,v])=>new T.Vector2(u,v))),
        {depth:thick,bevelEnabled:false});
      add(g.translate(0,0,-thick/2),color,x,y,z,o);
    },
    cushion(color,w,h,d,x,y,z,o={}){
      const g=new T.BoxGeometry(w,h,d,6,2,6),p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i)*2/w,v=p.getZ(i)*2/d;
        p.setXYZ(i,p.getX(i)*(1-.07*v**4),p.getY(i)*(1-.56*Math.max(u**4,v**4)),p.getZ(i)*(1-.07*u**4));
      }
      g.computeVertexNormals();
      add(g,color,x,y,z,{surf:CLOTH,...o});
    },
    // Draped cloth: shape(u,v) gives a point, dye(i,j) the colour of a square.
    cloth(nx,nz,shape,dye){
      const position=[],dyes=[];
      for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
        const q=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>shape(a/nx,b/nz));
        for(const k of [0,1,2,0,2,3]){position.push(...q[k]);dyes.push(dye(i,j))}
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(position,3));
      g.computeVertexNormals();
      add(g,0,0,0,0,{surf:CLOTH,paint:i=>dyes[i]});
    },
    get empty(){return !parts.length},
    build:finish
  };
  return kit;
}

// Keep the existing 128 by 96 rug canvas and weave a local motif into its dye.
export function hearthRug(c,dye,village){
  const flax='#e6c794',ink='#271923';
  c.fillStyle=dye;c.fillRect(0,0,128,96);
  c.lineJoin='round';
  function line(points,color=flax,width=2){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  for(const [margin,color,width] of [[2,ink,4],[5,flax,1],[12,flax,2],[15,ink,1]]){
    c.strokeStyle=color;c.lineWidth=width;
    c.strokeRect(margin,margin,128-2*margin,96-2*margin);
  }
  for(const y of [8,88])for(let x=8;x<=120;x+=8)line([[x-2,y+1],[x,y-1],[x+2,y+1]]);
  for(const x of [8,120])for(let y=16;y<=80;y+=8)line([[x-1,y-2],[x+1,y],[x-1,y+2]]);
  for(const x of [29,64,99]){
    const r=x===64?28:10;
    line([[x-r,48],[x,48-r],[x+r,48],[x,48+r],[x-r,48]],ink,4);
    line([[x-r,48],[x,48-r],[x+r,48],[x,48+r],[x-r,48]]);
  }
  if(village==='boat'){
    line([[50,48],[78,48],[71,54],[57,54],[50,48]]);
    line([[65,46],[65,34],[55,45],[61,45]]);
    line([[58,58],[64,60],[70,58]]);
  }else if(village==='bell'){
    line([[54,52],[58,47],[59,41],[64,37],[69,41],[70,47],[74,52],[54,52]]);
    line([[62,56],[66,56]],flax,3);
  }else{
    line([[64,33],[68,44],[78,48],[68,52],[64,63],[60,52],[50,48],[60,44],[64,33]]);
  }
  c.fillStyle='#170b1830';
  for(let y=0;y<96;y+=2)c.fillRect(0,y,128,1);
}

// Two-tone stoneware and arching leaves, in the room's existing timber batch.
export function herbPot(k,village){
  const glaze=village==='boat'?'#397272':'#a65636';
  k.turned(glaze,[[.13,0],[.13,.045],[.19,.18],[.17,.29],[.195,.315],[.19,.35],[.15,.35],[.15,.31],[0,.31]],0,0,0,{surf:CLOTH,seg:12});
  k.turned('#ebc788',[[.185,.23],[.182,.25]],0,0,0,{surf:CLOTH,seg:12});
  for(let i=0;i<13;i++){
    const a=i*2.4,reach=.28-i*.014,h=.26+.034*i;
    for(const side of [-1,1])k.cloth(2,5,(u,v)=>{
      const t=side*(u-.5)*(.018+.104*Math.sin(Math.PI*v)),r=.03+reach*v;
      return [Math.cos(a)*r-Math.sin(a)*t,.3+h*v+.11*Math.sin(Math.PI*v)-Math.abs(t)*.47,
        Math.sin(a)*r+Math.cos(a)*t];
    },j=>j?'#527643':i%2?'#85934c':'#6a9249');
  }
}
