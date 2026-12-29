import {stoneSurface} from '../eclipse/ridge.js';

// Cave roofs as hillside rock. Pure geometry, in tile units, so it can be
// checked against the real height pass. The gameplay mask is never pruned or expanded.
export const SMALLEST_ROOF = 6;
const SIDES = [[0,-1,[0,0],[1,0]],[0,1,[0,1],[1,1]],[-1,0,[0,0],[0,1]],[1,0,[1,0],[1,1]]];
const RINGS = [0,.28,.64,1];

function patches(lid,N){
  const seen=new Uint8Array(N*N),out=[];
  for(let k=0;k<N*N;k++){
    if(!lid[k]||seen[k])continue;
    const patch=[k];seen[k]=1;
    for(let h=0;h<patch.length;h++)for(const d of [1,-1,N,-N]){
      const m=patch[h]+d;
      if(lid[m]&&!seen[m]){seen[m]=1;patch.push(m);}
    }
    out.push(patch);
  }
  return out;
}

// Walls crossing each roof's traveller-wide main entrance.
function blocking({a,b,n},walls,ground,positions){
  const found=new Set();

  const close=walls.filter(({e})=>Math.abs(e.a[0]-a[0])<=6&&Math.abs(e.a[1]-a[1])<=6);
  for(const u of [.22,.5,.78])for(const lift of [.25,.8,1.35]){
    const at=out=>{
      const x=a[0]+(b[0]-a[0])*u+n[0]*out,z=a[1]+(b[1]-a[1])*u+n[1]*out;
      return [x,ground(x,z)+lift,z];
    };
    let from=at(-.45);
    for(const dist of [0,.6,1.2,1.8,2.4,3]){
      const to=at(dist);
      for(const {e,start,end} of close){
        if(found.has(e))continue;
        for(let q=start;q<end;q+=9)if(crossesAt(from,to,positions,q)){
          found.add(e);break;
        }
      }
      from=to;
    }
  }
  return found;
}
function crossesAt(a,b,p,q){
  return intersection(a,b,p[q],p[q+1],p[q+2],p[q+3],p[q+4],p[q+5],p[q+6],p[q+7],p[q+8]);
}
export function crosses(from,to,[a,b,c]){
  return intersection(from,to,...a,...b,...c);
}
function intersection(from,to,x,y,z,bx,by,bz,cx,cy,cz){
  const dx=to[0]-from[0],dy=to[1]-from[1],dz=to[2]-from[2];
  const ex=bx-x,ey=by-y,ez=bz-z,fx=cx-x,fy=cy-y,fz=cz-z;
  const px=dy*fz-dz*fy,py=dz*fx-dx*fz,pz=dx*fy-dy*fx,det=ex*px+ey*py+ez*pz;
  if(Math.abs(det)<1e-9)return false;
  const sx=from[0]-x,sy=from[1]-y,sz=from[2]-z,u=(sx*px+sy*py+sz*pz)/det;
  if(u<0||u>1)return false;
  const qx=sy*ez-sz*ey,qy=sz*ex-sx*ez,qz=sx*ey-sy*ex,v=(dx*qx+dy*qy+dz*qz)/det,w=(fx*qx+fy*qy+fz*qz)/det;
  return v>=0&&u+v<=1&&w>=0&&w<=1;
}

export function* caveRock({N,H,Ht,lid,cave,road,noise,hash,access=()=>1,grade=false}){
  const n1=N+1;
  // A roof over a tile or two reads as a slab left in the sky. `lid` itself
  // still says where a traveller is in a cave, so only a copy is pruned.
  const roofed=lid.slice();
  for(const patch of patches(roofed,N))if(patch.length<SMALLEST_ROOF)for(const k of patch)roofed[k]=0;
  const ground=(x,z)=>stoneSurface(H,n1,Math.max(0,Math.min(N-.001,x)),Math.max(0,Math.min(N-.001,z)));

  const grid=(a,x,z)=>{
    const i=Math.min(N-1,Math.max(0,x|0)),j=Math.min(N-1,Math.max(0,z|0)),u=x-i,v=z-j,q=j*n1+i;
    return (a[q]*(1-u)+a[q+1]*u)*(1-v)+(a[q+n1]*(1-u)+a[q+n1+1]*u)*v;
  };
  const inner=(x,z)=>{
    for(const a of [-.25,.25])for(const b of [-.25,.25])if(!roofed[((z+b)|0)*N+((x+a)|0)])return 0;
    return 1;
  };
  const topY=(x,z)=>grid(Ht,x,z)+.08+noise(x*.93+3,z*.93)*.45+inner(x,z)*(.25+noise(x*.41,z*.41+7)*.8);
  const ceil=(i,j)=>Math.min(Ht[j*n1+i]-.45,H[j*n1+i]+2.7+noise(i*.7,j*.7)*.9);

  const roofs=patches(roofed,N).map(patch=>{
    const edges=[];
    for(const k of patch){
      const i=k%N,j=(k/N)|0;
      for(const [dx,dz,a,b] of SIDES){
        const m=(j+dz)*N+i+dx;
        if(roofed[m])continue;
        edges.push({k,m,n:[dx,dz],a:[i+a[0],j+a[1]],b:[i+b[0],j+b[1]],
          mouth:!!road?.[m],open:!road?.[m]&&!!cave[m]});
      }
    }
    // Prefer a broad, downhill approach with space to step inside. Keep
    // both ends of longer passages open, along with any crossing roads.
    const bySide=new Map(edges.map(e=>[e.k*4+SIDES.findIndex(([x,z])=>x===e.n[0]&&z===e.n[1]),e]));
    for(const e of edges){
      const [dx,dz]=e.n,across=dx?N:1,step=e.m-e.k;
      const side=SIDES.findIndex(([x,z])=>x===dx&&z===dz);
      e.beside=[-across,across].map(offset=>bySide.get((e.k+offset)*4+side)).filter(Boolean);
      const x=e.m%N+.5,z=Math.floor(e.m/N)+.5;
      const rise=ground(x+dx*2,z+dz*2)-ground(x-dx,z-dz);
      e.score=12*access(e)+e.beside.length*5+2*(roofed[e.k-step]||0)
        +Number(e.open)+Number(e.mouth)*6-Math.max(-1,Math.min(3,rise));
    }
    const openBest=list=>{
      const best=list.reduce((a,b)=>a.score>=b.score?a:b);
      best.mouth=true;
      for(const e of best.beside)e.mouth=true;
      return best;
    };
    const front=openBest(edges);
    front.main=true;
    const back=edges.filter(e=>e.m-e.k===front.k-front.m&&e.open&&
      (e.a[0]-front.a[0])*front.n[0]+(e.a[1]-front.a[1])*front.n[1]<=-3);
    if(back.length)openBest(back);
    for(const e of edges)e.beside=null;
    return {patch,edges};
  });
  // Hollow the floor towards daylight. Only inside the crag or on its
  // immediate lip, never across a road. Keep the original ceiling heights.
  const cuts=new Map();
  if(grade)for(const {edges} of roofs){
    const {a,b,n:[dx,dz]}=edges.find(e=>e.main);
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
    const innerY=ground(x-dx,z-dz),outerY=ground(x+dx*3,z+dz*3);
    const floor=Math.max(.3,Math.min(innerY,outerY+.42));
    for(let d=-2;d<=2;d++)for(const side of [-1.5,-.5,.5,1.5]){
      const i=x+d*dx+side*dz,j=z+d*dz+side*dx,q=j*n1+i;
      if(i<1||j<1||i>=N||j>=N||[0,-1,-N,-N-1].some(o=>road?.[j*N+i+o]))continue;
      const limit=floor+Math.max(0,d)*.14;
      if(H[q]<=limit)continue;
      const edge=Math.abs(side)===1.5?.44:1,blend=Math.abs(d)===2?.56:1;
      const y=H[q]-Math.min(1.6,H[q]-limit)*edge*blend;
      cuts.set(q,Math.min(cuts.get(q)??Infinity,y));
    }
  }
  for(const [q,y] of cuts)H[q]=y;

  function* build(){
    const shell={pos:[],tone:[],hill:[]},under={pos:[],tone:[],hill:[]},boulders=[],mouths=[],walls=[];
    const cells=new Map(),ids=new Map();
    // Every face is wound towards `ref`, so flat normals light the right side.
    const face=(out,ref,a,b,c,ta,tb,tc)=>{
      const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
      if((uy*vz-uz*vy)*ref[0]+(uz*vx-ux*vz)*ref[1]+(ux*vy-uy*vx)*ref[2]<0){[b,c]=[c,b];[tb,tc]=[tc,tb];}
      out.pos.push(...a,...b,...c);out.tone.push(ta,tb,tc);
    };
    const quad=(out,ref,a,b,c,d,ta,tb,tc,td)=>{
      face(out,ref,a,b,c,ta,tb,tc);face(out,ref,a,c,d,ta,tc,td);
    };
    const emit=({patch,edges},index)=>{
      const before=[shell.tone.length,under.tone.length,boulders.length,mouths.length,walls.length];
      const wallRanges=[];
      const id=index+1,from=[shell.pos.length,under.pos.length];
      for(const k of patch){
        const i=k%N,j=(k/N)|0;
        for(let v=0;v<2;v++)for(let u=0;u<2;u++){
          const c=[[0,0],[0,.5],[.5,.5],[.5,0]].map(([a,b])=>{const x=i+u/2+a,z=j+v/2+b;return [x,topY(x,z),z];});
          quad(shell,[0,1,0],...c,0,0,0,0);
        }
        const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([x,z])=>[x,ceil(x,z),z]);
        // Darker under the middle of the hill, so the recess reads as deep.
        quad(under,[0,-1,0],...c,...c.map(([x,,z])=>inner(x,z)));
      }
      // Broken slabs framing the entrance. Splayed footstones, tilted
      // lintels and a cross-grain crown leave a clear lane in the middle.
      const front=edges.find(e=>e.main),[dx,dz]=front.n;
      const cx=(front.a[0]+front.b[0])*.5,cz=(front.a[1]+front.b[1])*.5;
      const block=(side,out,bottom,height,radius,depth,slant,seed)=>{
        const ring=(level,scale)=>Array.from({length:7},(_,k)=>{
          const angle=(k+seed+.24*level)*Math.PI*2/7,w=scale*(.74+.41*hash(k+seed,cz+level));
          const across=side+level*slant+Math.cos(angle)*radius*w;
          const f=out+Math.sin(angle)*depth*w;
          return [cx+dz*across+dx*f,bottom+level*height+across*.09+.16*hash(seed,k),cz+dx*across+dz*f];
        });
        const levels=[ring(0,.89),ring(.48,1.08),ring(.83,.88),ring(1,.49)];
        for(let k=0;k<7;k++){
          const h=(k+1)%7;
          for(let r=0;r<3;r++){
            const l=levels[r],u=levels[r+1],x=l[k][0]-cx,z=l[k][2]-cz;
            quad(shell,[x-dz*side-dx*out,.24,z-dx*side-dz*out],l[k],l[h],u[h],u[k],.82-r*.29,.8-r*.29,.53-r*.26,.55-r*.26);
          }
          if(k>0&&k<6)for(const end of [0,3]){
            const row=levels[end];
            face(shell,[0,end?1:-1,0],row[0],row[k],row[h],0,0,0);
          }
        }
      };
      const low=ground(cx,cz),lip=Math.min(ceil(...front.a),ceil(...front.b));
      for(const sign of [-1,1]){
        const seed=hash(cx+sign,cz),side=sign*(1.76+.24*seed);
        const floor=ground(cx+side*dz+dx*.7,cz+side*dx+dz*.7);
        const base=Math.min(floor,low)-1.2;
        block(side,.34,base,Math.max(2,lip-base+.75+seed),.74,.86,-.4*sign,seed);
        block(side*1.19,1,base,Math.max(1.4,lip-base-.8+seed),.9,.84,-.28*sign,seed+2);
        block(sign*1.08,.45,Math.max(low+1.72,lip-.44),.96+seed*.4,.64,.88,-.48*sign,seed+3);
      }
      block(.03,.24,Math.max(low+1.76,lip-.04),1.02,1.13,.87,.27,cz);
      const lean=new Map(),key=p=>p[1]*n1+p[0];
      for(const e of edges)if(!e.mouth)for(const p of [e.a,e.b]){
        const s=lean.get(key(p))||[0,0];s[0]+=e.n[0];s[1]+=e.n[1];lean.set(key(p),s);
      }
      // Keep every apron out of the ground in front of a mouth.
      const open=edges.filter(e=>e.mouth);
      const clear=(x,z)=>{
        for(let pass=0;pass<2;pass++)for(const {a,b,n} of open){
          const out=(x-a[0])*n[0]+(z-a[1])*n[1],tx=b[0]-a[0],tz=b[1]-a[1],side=(x-a[0])*tx+(z-a[1])*tz;
          if(out<-.6||out>3.2||side<=.001||side>=.999)continue;
          const to=lean.has(key(a))&&(side<.5||!lean.has(key(b)))?0:1;
          x+=(to-side)*tx;z+=(to-side)*tz;
        }
        return [x,z];
      };
      const profile=(x,z,n)=>{
        const len=Math.hypot(n[0],n[1]),nx=n[0]/len,nz=n[1]/len;
        const spread=1.22+noise(x*1.3,z*1.3)*.84, top=topY(x,z);
        const foot=ground(x+nx*spread,z+nz*spread)-.35;
        return RINGS.map((t,r)=>{
          const rough=r===1||r===2?noise(x*2.1+r*5,z*2.1-r*3)-.5:0;
          // Ledges: the upper rock juts, the talus runs out at the foot.
          const out=spread*[0,.43,.71,1][r]+rough*.8;
          const [px,pz]=r?clear(x+nx*out,z+nz*out):[x,z];
          const y=r===3?ground(px,pz)-.35:top+(foot-top)*[0,.2,.72][r]+rough*.55;
          return [px,y,pz];
        });
      };
      const shared=new Map(),column=(p,n)=>{
        const name=p+'/'+n;
        if(!shared.has(name))shared.set(name,profile(p[0],p[1],n));
        return shared.get(name);
      };
      // Sink both ends until the whole run between them is under the rendered ground.
      const settle=(p,q)=>{
        let gap=0;
        for(let s=1;s<48;s++){
          const f=s/48;
          gap=Math.max(gap,p[1]+(q[1]-p[1])*f-ground(p[0]+(q[0]-p[0])*f,p[2]+(q[2]-p[2])*f)+.06);
        }
        p[1]-=gap;q[1]-=gap;
      };
      for(const e of edges){
        if(e.mouth)continue;
        const {a,b,n}=e,line=[a,[(a[0]+b[0])/2,(a[1]+b[1])/2],b];
        e.lines=line.map((p,s)=>{
          const at=s===1?n:lean.get(key(p));
          return column(p,at[0]||at[1]?at:n);
        });
        for(let s=0;s<2;s++)settle(e.lines[s][3],e.lines[s+1][3]);
        e.jambs=[];
        for(const [s,end,other] of [[0,a,b],[2,b,a]]){
          if(!open.some(f=>[f.a,f.b].some(p=>p[0]===end[0]&&p[1]===end[1])))continue;
          const base=[end[0],ground(end[0],end[1])-.35,end[1]];
          settle(base,e.lines[s][3]);
          e.jambs.push({s,base,ref:[end[0]-other[0],0,end[1]-other[1]]});
        }
      }
      for(const e of edges){
        const {a,b,n}=e,mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],line=[a,mid,b];
        const roof=line.map(([x,z])=>[x,topY(x,z),z]);
        const low=[ceil(...a),(ceil(...a)+ceil(...b))/2,ceil(...b)];
        const brow=line.map(([x,z],s)=>{
          const jut=e.mouth&&s===1?.34:0;
          return [x+n[0]*jut,(roof[s][1]+low[s])/2+(jut?.12:0),z+n[1]*jut];
        });
        for(let s=0;s<2;s++){
          const ref=[n[0],0,n[1]],p=line[s],q=line[s+1];
          quad(shell,ref,[p[0],low[s],p[1]],[q[0],low[s+1],q[1]],brow[s+1],brow[s],1,1,.3,.3);
          quad(shell,ref,brow[s],brow[s+1],roof[s+1],roof[s],.3,.3,0,0);
        }
        if(e.mouth){mouths.push(e);continue;}
        walls.push(e);
        const lines=e.lines,start=shell.pos.length;
        for(let s=0;s<2;s++)for(let r=0;r<RINGS.length-1;r++)
          quad(shell,[n[0],.6,n[1]],lines[s][r],lines[s+1][r],lines[s+1][r+1],lines[s][r+1],RINGS[r],RINGS[r],RINGS[r+1],RINGS[r+1]);
        // Stone jambs close the cut ends beside each mouth.
        for(const {s,base,ref} of e.jambs)
          for(let r=0;r<RINGS.length-1;r++)face(shell,ref,base,lines[s][r],lines[s][r+1],1,RINGS[r],RINGS[r+1]);
        wallRanges.push({e,start,end:shell.pos.length});
        const [x,y,z]=lines[1][3],size=hash(x*3.1,z*5.7);
        if(size>.4&&!road?.[e.m])boulders.push([x,ground(x,z),z,.16+(size-.4)*.55,hash(z*7,x*2)]);
      }
      // If a steep side spills into the approach, undo only this roof.
      // Each retry permanently opens at least one additional edge.
      const blocked=blocking(front,wallRanges,ground,shell.pos);
      if(blocked.size){
        for(const e of blocked)e.mouth=true;
        shell.pos.length=from[0];under.pos.length=from[1];
        [shell.tone.length,under.tone.length,boulders.length,mouths.length,walls.length]=before;
        return emit({patch,edges},index);
      }
      for(const k of patch)ids.set(k,id);
      for(let v=from[0];v<shell.pos.length;v+=3)shell.hill.push(id);
      for(let v=from[1];v<under.pos.length;v+=3)under.hill.push(id);
    };
    for(let i=0;i<roofs.length;i++){
      emit(roofs[i],i);
      if(i%8===7)yield (i+1)/roofs.length*.8;
    }
    // A compact ray index, without retaining triangle objects and JS
    // vertex arrays for the lifetime of the world.
    const count=shell.pos.length+under.pos.length;
    const xyz=new Float32Array(count),owner=new Uint16Array(count/9);
    xyz.set(shell.pos);xyz.set(under.pos,shell.pos.length);
    for(let q=0;q<count;q+=9){
      owner[q/9]=q<shell.pos.length?shell.hill[q/3]:under.hill[(q-shell.pos.length)/3];
      if(q&&q%147456===0)yield .8+.2*q/count;
      const left=Math.floor(Math.min(xyz[q],xyz[q+3],xyz[q+6]));
      const right=Math.floor(Math.max(xyz[q],xyz[q+3],xyz[q+6]));
      const top=Math.floor(Math.min(xyz[q+2],xyz[q+5],xyz[q+8]));
      const bottom=Math.floor(Math.max(xyz[q+2],xyz[q+5],xyz[q+8]));
      for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
        const key=j*N+i;
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(q);
      }
    }
    return {shell,under,boulders,mouths,walls,cover:{cells,xyz,owner},ids};
  }
  return {...(yield* build()),cuts,roofed,ceil};
}

// Which hills stand between the camera and the traveller? Nearest the camera
// first, two at most; [0,0] when the view is clear.
export function caveHides(cover,N,from,to){
  const {cells,xyz:p,owner}=cover;
  const found=[0,0],a=[from.x,from.y,from.z],b=[to.x,to.y,to.z].map((v,c)=>a[c]+(v-a[c])*.92);
  // Visit exactly the grid cells crossed by the camera ray, once each.
  const dx=b[0]-a[0],dz=b[2]-a[2],sx=Math.sign(dx),sz=Math.sign(dz);
  let x=Math.floor(a[0]),z=Math.floor(a[2]);
  let tx=dx?(x+(dx>0?1:0)-a[0])/dx:Infinity;
  let tz=dz?(z+(dz>0?1:0)-a[2])/dz:Infinity;
  if(!Number.isFinite(dx+dz))return found;
  for(;;){
    const cell=cells.get(z*N+x);
    if(cell)for(const q of cell){
      const id=owner[q/9];
      if(id===found[0]||!crossesAt(a,b,p,q))continue;
      if(found[0]){found[1]=id;return found;}
      found[0]=id;
    }
    if(Math.min(tx,tz)>1)break;
    if(tx<tz){x+=sx;tx+=1/Math.abs(dx);}
    else{z+=sz;tz+=1/Math.abs(dz);}
  }
  return found;
}
