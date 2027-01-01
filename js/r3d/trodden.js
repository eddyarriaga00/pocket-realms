// The foot-worn way from the south meadow, over the ford, to the cottage lane.
// Positions in world tiles. Everything is seeded by position and built once.
import * as T from 'three';
import {trailX} from '../eclipse/forest.js';
import {fork} from '../eclipse/meadow-layout.js';
import {workshop} from './meadow-stops.js';
import {gravelClump,gravelHash,scatterGravel} from './gravel.js';

// Ground height here includes the invisible walking ramp. Tuck the dirt
// just under the outer riser (2.93 + .397/2 tiles from the ford centre)
// so the ramp cannot carry it up through the flagstones.
export const troddenLines=[
  [[trailX(218.5),218.5],[440.5,220.2],[440.5,220.9]],
  // Follows the old logging road, stepping west of two pines that stand in
  // it again once the story stops clearing them.
  [[440.5,227.1],[440.8,232.6],[440.9,237.4],[440.3,240.5],[441.2,243.2],
    [441.5,245.9],[440.4,248.5],[440.9,251],[440.4,253.4],[438.8,255.3],[437.1,257.3],[437.4,259]]
];

const spline=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
// [x, z, dirX, dirZ, left half width, right half width, taper]
export const troddenRuns=troddenLines.map((line,meadow)=>{
  const points=[];
  for(let i=0;i<line.length-1;i++){
    const a=line[Math.max(0,i-1)],b=line[i],c=line[i+1],d=line[Math.min(line.length-1,i+2)];
    const n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/.18);
    for(let j=i?1:0;j<=n;j++)points.push([spline(a[0],b[0],c[0],d[0],j/n),spline(a[1],b[1],c[1],d[1],j/n)]);
  }
  return points.map(([x,z],i)=>{
    const p=points[Math.max(0,i-1)],q=points[Math.min(points.length-1,i+1)];
    const l=Math.hypot(q[0]-p[0],q[1]-p[1]);
    const width=side=>.52+.36*gravelClump(x*.9+side*17,z*.9)+.14*gravelClump(x*2.6,z*2.6+side*9);
    // Only the meadow end fades out; the others meet the ford and the lane.
    const end=meadow?Math.min(1,(points.length-1-i)/11):1;
    const fade=.08+.92*end;
    return [x,z,(q[0]-p[0])/l,(q[1]-p[1])/l,width(-1)*fade,width(1)*fade,end];
  });
});

const near=new Map();
for(const run of troddenRuns)for(const p of run){
  for(let i=Math.floor(p[0]-2);i<=p[0]+2;i++)for(let j=Math.floor(p[1]-2);j<=p[1]+2;j++){
    const key=i+512*j;
    if(!near.has(key))near.set(key,[]);
    near.get(key).push(p);
  }
}
// Distance outside the worn edge, negative on bare earth, 9 when far away.
export function troddenEdge(x,z){
  const list=near.get(Math.floor(x)+512*Math.floor(z));
  let best=9;
  if(list)for(let i=0;i<list.length;i++){
    const p=list[i],dx=x-p[0],dz=z-p[1];
    const d=Math.sqrt(dx*dx+dz*dz)-(dz*p[2]-dx*p[3]<0?p[4]:p[5]);
    if(d<best)best=d;
  }
  return best;
}

const across=[-1,-.74,-.4,0,.4,.74,1];
// Append to the keeper lane's buffers, sharing its soil shader and draw.
export function troddenBed(terrain,positions,uv,colors,lane,indices){
  const col=new T.Color(),mix=new T.Color();
  for(const run of troddenRuns){
    const base=positions.length/3;
    run.forEach(([x,z,dx,dz,left,right,end],j)=>{
      for(let i=0;i<7;i++){
        const a=across[i],edge=Math.abs(a),half=a<0?left:right;
        const jitter=edge>.5?.74+.52*gravelHash(x+i,z):1;
        const u=x-dz*a*half*jitter,v=z+dx*a*half*jitter;
        const y=edge===1?-.035:.017+.012*(gravelHash(u,v)-.5)-.04*(1-end)**2;
        positions.push(u,terrain(u*16,v*16)+y,v);
        uv.push(u*.47,v*.47);lane.push(a);
        col.setHex(edge===1?0x41603c:edge>.5?0x6a5031:edge>0?0x8c5f3d:0xa57149);
        // Damp hollows, dry crowns and moss creeping in from the shoulders.
        const damp=gravelClump(u*.62+31,v*.62),dry=gravelClump(u*.5,v*.5+47);
        col.lerp(mix.setHex(0x3c302b),damp*.62*(1-edge*.3));
        col.lerp(mix.setHex(0xbc9468),dry*(1-damp)*.38*(1-edge));
        if(edge>.3)col.lerp(mix.setHex(0x4e6a2c),gravelClump(u*1.4+5,v*1.4+11)*edge*.7);
        col.multiplyScalar(.88+.24*gravelHash(v,u));
        colors.push(col.r,col.g,col.b);
        if(i&&j){
          const n=base+j*7+i;
          indices.push(n-8,n-7,n,n-8,n,n-1);
        }
      }
    });
  }
}

const stones=[0x8a8680,0x9b9285,0x6f7270,0xa99c86];
const moss=[0x4f6b2a,0x657d31,0x3d5a2e];
const leaves=[0x8d4a24,0xb07a32,0x6d3a22,0x9c5b2b,0x54402a];
const bark=0x4e3424,paleWood=0xb08a5e,cord=0xd9ad6a,red=0xa8322e;

// One static mesh: scatter along the edges and a few things people left.
export function troddenDetail(terrain){
  const {cube,rock,log,bud,loop,twig,random,pick,add,beam,finish}=workshop();
  const height=(x,z)=>terrain(x*16,z*16);
  const leaf=(x,z,s)=>add(bud,pick(leaves),x,height(x,z)+.025+.012*random(),z,.15*s,.018,.085*s,
    (random()-.5)*.35,random()*6.28,(random()-.5)*.35);
  const root=(x,z,u,v,r)=>{
    const mx=(x+u)/2+(random()-.5)*.25,mz=(z+v)/2+(random()-.5)*.25;
    beam(bark,x,height(x,z)-.03,z,mx,height(mx,mz)+.045,mz,r,twig);
    beam(bark,mx,height(mx,mz)+.045,mz,u,height(u,v)-.01,v,r*.65,twig);
  };
  for(const run of troddenRuns)for(let j=3;j<run.length-3;j+=2){
    const [x,z,dx,dz,left,right]=run[j];
    const at=(side,out)=>{
      const half=(side<0?left:right)+out;
      return [x-dz*side*half,z+dx*side*half];
    };
    for(const side of [-1,1]){
      const clump=gravelClump(x*1.3+side*23,z*1.3);
      const [u,v]=at(side,-.14+.3*random());
      if(clump>.55)scatterGravel(add,rock,bud,height,u,v,pick(stones),.22,.24,random()*6.28);
      else if(clump<.25){
        // Moss cushions with a crown of short torn grass.
        for(let k=0;k<3;k++){
          const a=u+(random()-.5)*.42,b=v+(random()-.5)*.42,s=.12+.2*random();
          add(rock,pick(moss),a,height(a,b)+.004,b,s,s*.34,s*.8,0,random()*6.28,0);
        }
      }
    }
    // Crushed leaves gather in pockets, thin on the trodden crown.
    if(gravelClump(x*.72+71,z*.72)>.45){
      const side=gravelHash(x,z)<.5?-1:1;
      for(let k=0;k<11;k++){
        const [u,v]=at(side,-.38+.55*random());
        leaf(u+(random()-.5)*.5,v+(random()-.5)*.5,.6+random()*.7);
      }
    }
    if(j%14===3){
      const side=j%28===3?-1:1;
      const [u,v]=at(side,.55),[a,b]=at(side,-.45-.3*random());
      root(u,v,a,b,.085);
      root((u+a)/2,(v+b)/2,a+dx*.42,b+dz*.42,.048);
      // A washed-out lip of darker stones where rain leaves the path.
      for(let k=0;k<4;k++){
        const [p,q]=at(-side,-.08);
        const s=.09+.09*random();
        add(rock,0x564941,p+dx*k*.17,height(p+dx*k*.17,q+dz*k*.17),q+dz*k*.17,s,s*.4,s*1.5,0,Math.atan2(dx,dz),0);
      }
    }
  }
  // Flat stepping stones settle both approaches to the crossing.
  for(const [z,step] of [[220.55,-.46],[227.45,.46]])for(let i=0;i<3;i++){
    const x=440.5+(i===1?-.2:.18),v=z+step*i;
    add(rock,pick(stones),x,height(x,v),v,.72-.1*i,.085,.42,0,random()-.5,0);
    for(const s of [-1,1])for(let k=0;k<4;k++)leaf(x+s*(.5+.2*random()),v+(random()-.5)*.4,.8);
  }
  // At the lamp: oil jar, a bundle of spills, and a stone worn by knees.
  const jar=[439.1,210.72],spills=[439.93,210.28];
  let y=height(...jar);
  add(log,0x7a4c35,jar[0],y+.11,jar[1],.17,.22,.17);
  add(log,0x4b2d24,jar[0],y+.235,jar[1],.11,.04,.11);
  add(loop,cord,jar[0],y+.19,jar[1],.15,.15,.15,1.57);
  y=height(...spills);
  for(let i=0;i<6;i++)beam(i%2?paleWood:0x8e6a43,spills[0]-.03+i*.012,y+.03+(i%3)*.018,spills[1]-.14,
    spills[0]-.02+i*.01,y+.03+(i%3)*.018,spills[1]+.15,.017,twig);
  add(cube,red,spills[0],y+.062,spills[1],.11,.018,.035);
  add(rock,0x8b867c,439.5,height(439.5,211.12),211.12,.62,.055,.34,0,.08,0);
  // Under the red post: pale shavings from the notches and the measuring cord.
  for(let i=0;i<22;i++){
    const x=441.9+(random()-.5)*.9,z=206.26+random()*.24;
    add(bud,0xe2b981,x,height(x,z)+.036,z,.07,.012,.024,0,random()*6.28,(random()-.5)*.4);
  }
  y=height(441.55,206.28);
  for(let i=0;i<3;i++)add(loop,i?cord:red,441.55,y+.04+i*.012,206.28,.19-.022*i,.19-.022*i,.12,1.57);
  // A rail that came off the meadow fence, sinking into the grass.
  const [ax,az,bx,bz]=[439.05,256.12,440.18,256.34];
  beam(0x6f5138,ax,height(ax,az)+.035,az,bx,height(bx,bz)+.055,bz,.095,log);
  beam(paleWood,bx,height(bx,bz)+.055,bz,bx+.09,height(bx,bz)+.075,bz+.02,.05,twig);
  for(let i=0;i<34;i++){
    const a=random()*6.28,r=.2+random()*.55;
    leaf(fork.x+Math.cos(a)*r,fork.z+Math.sin(a)*r,.8);
  }
  const mesh=finish('Foot-worn way');
  mesh.receiveShadow=true;
  return mesh;
}
