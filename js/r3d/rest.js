// Bed-local blocking. +z points towards the foot, +x towards the open side.
// The rig is posed over the normal idle sample, never over the previous pose.
import * as T from 'three';
import {reach as reachWrist,fist} from './pose.js';
import {ease} from '../eclipse/rest.js';

const hip=new T.Vector3(),side=new T.Vector3(),forward=new T.Vector3();
const axis=new T.Vector3(),rotation=new T.Quaternion(),parent=new T.Quaternion();
const wrist=new T.Vector3(),elbow=new T.Vector3();
const half=Math.PI/2;
function turn(bone,worldAxis,angle){
  if(!bone||!angle)return;
  bone.parent.getWorldQuaternion(parent).invert();
  axis.copy(worldAxis).applyQuaternion(parent);
  bone.quaternion.premultiply(rotation.setFromAxisAngle(axis,angle));
}
function place(point,b,x,y,z){
  const c=Math.cos(b.yaw),s=Math.sin(b.yaw);
  return point.set(b.x+c*x+s*z,y,b.z-s*x+c*z);
}
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));

function hipOffset(b,k){
  const pillow=b.kind==='built'?.45:b.kind==='home'?.56:.69;
  const bolster=b.kind==='cot'||b.kind==='roll';
  return .33*k-pillow+(bolster?.085:0);
}

export function restPose(ch,b,floor){
  const {root,bones:B}=ch,t=b.t,k=root.scale.x/.64;
  const sit=pulse(t,.78,1.63,7.12,7.99);
  const pivot=pulse(t,1.53,2.53,6.35,7.27);
  const lie=pulse(t,1.97,3.22,5.56,6.74);
  const breath=Math.sin((t-2.85)*3.5)*lie;
  const stretch=pulse(t,5.32,5.92,6.05,6.65);
  const bend=.27*pulse(t,.72,1.18,1.32,1.92)+.34*pulse(t,6.66,7.16,7.44,7.92);
  const belt=pulse(t,.06,.59,.68,1.09)+pulse(t,7.83,8.2,8.34,8.77);
  const yaw=b.yaw+half*(1-pivot);
  const pitch=bend-1.44*lie+.019*breath;
  root.rotation.set(pitch,yaw,0,'YXZ');
  side.set(Math.cos(yaw),0,-Math.sin(yaw));
  forward.set(Math.sin(yaw),0,Math.cos(yaw));

  // Locate the pelvis first so different ages share the same mattress.
  root.position.set(0,0,0);
  B['DEF-hips'].getWorldPosition(hip);
  const stand=hip.y;
  const rise=b.top+.095*k;
  const x=(b.edge+.18*k)*(1-sit)+(b.edge-.1*k)*sit*(1-pivot);
  // Slide up to the pillow while swinging both feet onto the blanket.
  const z=hipOffset(b,k)*pivot;
  place(root.position,b,x,floor+stand+(rise-stand)*sit,z).sub(hip);

  for(const sign of [-1,1]){
    const suffix=sign>0?'L':'R', leg=B['DEF-thigh'+suffix];
    const swing=pulse(t,1.31+.085*sign,2.18+.085*sign,6.58+.08*sign,7.46+.08*sign);
    const fold=sit*(1-swing),knee=Math.sin(swing*Math.PI);
    const low=b.top<.35;
    const thigh=(low?1.92:1.34)*fold+1.36*swing+.62*knee;
    turn(leg,side,-thigh-pitch);
    turn(B['DEF-shin'+suffix],side,(low?1.18:1.34)*fold+.57*knee);
    turn(B['DEF-foot'+suffix],side,.38*swing);
    const arm=B['DEF-upper_arm'+suffix];
    // Reach to the opposite hip, brace the descent, then stretch on waking.
    const reach=sign<0?belt:0;
    turn(arm,forward,sign*(.13*sit+.24*stretch)+reach*.38);
    turn(arm,side,.25*fold-.03*lie-1.96*stretch-.63*reach);
    turn(B['DEF-forearm'+suffix],side,-.27*sit-.42*reach-.24*stretch);
    turn(B['DEF-forearm'+suffix],forward,.79*reach-sign*.53*lie);
  }
  turn(B['DEF-spine003'],side,.026*breath-.1*stretch);
  turn(B['DEF-neck'],side,.22*lie+.26*belt+.19*foldHead(t));
  turn(B['DEF-head'],forward,-.16*lie);
  const shut=pulse(t,2.48,2.91,5.39,5.72);
  // Follow the moving hem with both hands. Keep elbows out of the ribs
  // and let go before the overhead stretch.
  const tuck=pulse(t,2.39,2.87,5.66,5.99);
  if(tuck>0){
    for(const sign of [-1,1]){
      const arm=sign>0?'L':'R';
      place(wrist,b,sign*.155*k,floor+b.top+(.327+.009*breath)*k,quiltHem(b,k)+.038*k);
      elbow.set(sign*Math.cos(b.yaw),-.42,-sign*Math.sin(b.yaw));
      reachWrist(ch,arm,wrist,tuck,elbow);
      fist(ch,arm,.25+.34*tuck-.26*shut);
    }
  }
  if(ch.mantle)ch.mantle.z=shut;
  else ch.setEyes?.(shut>.5);
  ch.vigilEyes=true; // animate() clears the lid override even on a mid-dream skip.
  root.updateMatrixWorld(true);
}
function foldHead(t){return pulse(t,1.15,1.63,1.8,2.6)+pulse(t,6.21,6.7,7.01,7.66)}

// A low bedside arc, settling near the pillow. Scale for the short screen
// dimension rather than cropping the hero when the device folds or rotates.
export function restCamera(camera,look,b,floor,gentle){
  const t=b.t,low=gentle?.55:pulse(t,1.01,2.69,6.02,7.79);
  const near=gentle?0:pulse(t,2.35,4.23,5.21,6.72);
  const orbit=gentle?.5:ease(t,0,8.8);
  const scale=b.kind==='room'?1.35:1;
  const side=(b.edge+.16)*(1-low);
  const height=floor+(.59*scale)*(1-low)+(b.top+.14*scale)*low;
  const offset=-near*(b.kind==='built'?.13:.37)*scale;
  const yaw=.79+orbit*.66;
  const pitch=.18+.47*low+.15*near;
  const distance=((gentle?1.12:.96)-.26*near)*scale/(Math.tan(camera.fov*Math.PI/360)*Math.min(1,camera.aspect*1.38));
  place(look,b,side,height,offset);
  place(camera.position,b,side+Math.sin(yaw)*Math.cos(pitch)*distance,
    height+Math.sin(pitch)*distance,offset+Math.cos(yaw)*Math.cos(pitch)*distance);
  return look;
}

// Bake a small wave pattern once. A single texture also keeps the
// stitching sharp when the camera comes in close to the pillow.
let weaveTexture;
export function wovenTrim(){
  if(weaveTexture)return weaveTexture;
  const n=256,data=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const row=y>>4;
    const u=((x+16*row)%32)-16,v=y%16;
    const d=Math.min(x,y,n-1-x,n-1-y);
    const radius=Math.sqrt(u*u+v*v);
    const wave=radius<16&&radius%4<1;
    const trim=d===2||d===6||d===14||d===16||d===10&&((x+y)%6)<4;
    const light=trim?245:d<14?73:wave?222:158;
    const i=(n*y+x)*4;
    data[i]=light;data[i+1]=trim?181:light;data[i+2]=trim?85:light;data[i+3]=255;
  }
  const tex=new T.DataTexture(data,n,n);
  tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter;
  tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  weaveTexture=tex;
  return tex;
}

const drawAt=t=>pulse(t,2.33,3.36,5.51,6.53);
const quiltEnd=(b,k)=>b.kind==='built'?.63:hipOffset(b,k)+.81*k;
function quiltHem(b,k){
  const end=quiltEnd(b,k);
  return end+(hipOffset(b,k)-.135*k-end)*drawAt(b.t);
}

// One reusable strip of woven cloth. The near hem gathers at the feet,
// passes over the knees, then follows the sleeper's ribs. No cloth solver.
export function makeCover(scene){
  const cols=24,rows=24;
  const geometry=new T.PlaneGeometry(1,1,cols,rows);
  const positions=geometry.attributes.position;
  positions.setUsage(T.DynamicDrawUsage);
  const colors=new T.Float32BufferAttribute(new Float32Array(positions.count*3),3);
  geometry.setAttribute('color',colors);
  const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map:wovenTrim()});
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Travel quilt';
  mesh.frustumCulled=false;
  mesh.visible=false;
  scene.add(mesh);
  let lastKind;
  function weave(kind){
    const dye=new T.Color(kind==='built'?0x4671ae:kind==='room'?0x397982:kind==='home'?0xac4c68:0x9e404c);
    const thread=new T.Color(0xe6bc7c),border=new T.Color(0x422235);
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const d=Math.min(i,cols-i,j,rows-j);
      const stitch=j===2&&i%2===0;
      const c=d<2?thread:stitch?border:dye;
      const light=.93+.07*Math.cos((i+j)*Math.PI);
      colors.setXYZ(j*(cols+1)+i,c.r*light,c.g*light,c.b*light);
    }
    colors.needsUpdate=true;
    lastKind=kind;
  }
  return function cover(ch,b,floor){
    const draw=b?drawAt(b.t):0;
    mesh.visible=draw>0&&!!ch;
    if(!mesh.visible)return;
    if(lastKind!==b.kind)weave(b.kind);
    mesh.position.set(b.x,floor+b.top,b.z);
    mesh.rotation.y=b.yaw;
    const k=ch.root.scale.x/.64;
    const centre=hipOffset(b,k);
    const width=Math.min(.48*k,b.edge);
    const foot=quiltEnd(b,k);
    const breath=.009*Math.sin((b.t-2.85)*3.5);
    const hem=quiltHem(b,k);
    for(let j=0;j<=rows;j++){
      const v=j/rows,z=hem+(foot-hem)*v;
      const along=(z-centre)/k;
      const ribs=1-ease(along,0,.29);
      const lift=(.228+.073*ribs+breath*ribs+.074*ease(along,.24,.45))*(1-ease(along,.65,.81));
      for(let i=0;i<=cols;i++){
        const u=2*i/cols-1,x=width*u;
        const fall=1-ease(Math.abs(u),.31+.18*ribs,1);
        const folds=.009*Math.sin(u*23+v*4)+.005*Math.cos(24*v-u*6);
        const y=.025+fall*lift+folds+.013*Math.cos(u*12)*(1-v);
        positions.setXYZ(j*(cols+1)+i,x,k*y*ease(draw,0,.13),z+.012*Math.cos(8*u)*draw);
      }
    }
    positions.needsUpdate=true;
    geometry.computeVertexNormals();
  };
}
