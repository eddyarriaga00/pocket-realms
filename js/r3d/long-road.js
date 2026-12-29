// What the forest left on the old logging road, and the arm that reaches for
// the child at the end of it. Built once, on the first frame that needs it.
// Everything static is merged by material. Nothing here allocates per frame.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { patchValleyTrees } from './character.js';
import { ROAD, PATH } from '../eclipse/hunt.js';

const lam=(color,o={})=>new T.MeshLambertMaterial({color,...o});
const noise=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};

export function makeLongRoad(ground){
  const root=new T.Group(),bins=new Map();
  const M={bark:lam('#3a2b25'),pale:lam('#8f7a68'),mud:lam('#17131a',{transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
    print:lam('#0b0910',{transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),
    iron:lam('#2b2c33'),paper:lam('#b9b3a8',{side:T.DoubleSide}),rope:lam('#6f6257'),leaf:lam('#26402f',{side:T.DoubleSide}),berry:lam('#c2274e',{emissive:'#4a0a1c'}),
    rag:lam('#54404f',{side:T.DoubleSide}),copper:lam('#8a5a48'),gouge:lam('#a58d79')};
  const put=(mat,geo,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{
    geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz)));
    for(const k of Object.keys(geo.attributes))if(k!=='position'&&k!=='normal')geo.deleteAttribute(k);
    const g=geo.index?geo.toNonIndexed():geo;(bins.get(mat)||bins.set(mat,[]).get(mat)).push(g);
    return g;
  };
  const cyl=(a,b,h,n=7)=>new T.CylinderGeometry(a,b,h,n);
  // All the road, rut and print samples share this arc-length table.
  const len=PATH.slice(1).map(([x,z],i)=>Math.hypot(x-PATH[i][0],z-PATH[i][1]));
  const total=len.reduce((a,b)=>a+b,0);
  const along=u=>{
    let d=u*total;for(let i=0;i<len.length;i++){if(d<=len[i]||i===len.length-1){const k=Math.min(1,d/len[i]),a=PATH[i],b=PATH[i+1];
      return {x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,dx:(b[0]-a[0])/len[i],dz:(b[1]-a[1])/len[i],total}}d-=len[i]}
  };
  /* the road itself: wet packed earth, broken at the edges where the verge has crept in */
  { const n=170,pos=[],col=[],idx=[],W=[-1.45,-.95,-.3,.3,.95,1.45],A=[0,.9,.96,.96,.9,0];
    for(let i=0;i<=n;i++){const p=along(i/n),end=Math.min(1,Math.min(i,n-i)/9);
      for(let q=0;q<6;q++){const w=W[q]*(1+(q===0||q===5?(noise(i*2+q)-.5)*.5:(noise(i+q*31)-.5)*.12)),x=p.x-p.dz*w,z=p.z+p.dx*w,v=.8+noise(i*7+q)*.35;
        pos.push(x,ground(x,z)+.03,z);col.push(.150*v,.118*v,.118*v,A[q]*end)}
      if(i<n)for(let q=0;q<5;q++){const o=i*6+q;idx.push(o,o+1,o+6,o+1,o+7,o+6)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,4));g.setIndex(idx);g.computeVertexNormals();
    const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:.42,metalness:0,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
    m.receiveShadow=true;m.renderOrder=-1;root.add(m); }
  /* two cart ruts, long out of use and full of water */
  for(const side of [-.52,.52]){
    const pos=[],n=150;let pl=null,pr=null;
    for(let i=0;i<=n;i++){
      const p=along(i/n),w=.09+noise(i+side*9)*.05,wob=Math.sin(i*.7+side)*.07,cx=p.x-p.dz*(side+wob),cz=p.z+p.dx*(side+wob);
      const l=[cx-p.dz*w,0,cz+p.dx*w],r=[cx+p.dz*w,0,cz-p.dx*w];
      l[1]=ground(l[0],l[2])+.045;r[1]=ground(r[0],r[2])+.045;
      const gap=noise(i*3+side)<.05; /* roots and leaves have closed some of it */
      if(pl&&!gap)pos.push(...pl,...pr,...l,...pr,...r,...l);
      pl=l;pr=r;
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
    /* seen from above whichever way the strip winds */
    M.mud.side=T.DoubleSide;put(M.mud,g,0,0,0);
  }
  /* a child's prints, running south, and beside them the long ones with no heel */
  for(let i=0;i<64;i++){
    const p=along(.06+i*.0135),s=i%2?.1:-.1,x=p.x-p.dz*s,z=p.z+p.dx*s;
    put(M.print,new T.CircleGeometry(.055,8),x,ground(x,z)+.055,z,-Math.PI/2,0,Math.atan2(p.dx,p.dz)+s,1,1.9,1);
    if(i%5===1&&i>6){const o=.62,u=p.x-p.dz*o,v=p.z+p.dx*o,y=ground(u,v)+.055,a=Math.atan2(p.dx,p.dz);
      put(M.print,new T.CircleGeometry(.1,9),u,y,v,-Math.PI/2,0,a,1,2.6,1);
      for(const t of [-1,0,1])put(M.print,new T.CircleGeometry(.03,5),u-p.dz*t*.09+p.dx*.33,y,v+p.dx*t*.09+p.dz*.33,-Math.PI/2,0,a,1,2.8,1)}
  }
  /* the travelling lantern, trodden flat, and what its owner dropped */
  { const [x,z]=[ROAD.lantern[0]+.55,ROAD.lantern[1]-.35],y=ground(x,z);
    put(M.iron,cyl(.12,.14,.04,6),x,y+.03,z,.16,0,.12);put(M.iron,cyl(.02,.13,.1,6),x+.24,y+.05,z+.1,1.3,0,.5);
    for(let i=0;i<4;i++)put(M.iron,cyl(.008,.008,.3,4),x+.1+i*.05,y+.05,z-.06+i*.05,1.35,i*.9,.4);
    put(M.iron,new T.TorusGeometry(.09,.008,4,10),x-.15,y+.03,z+.16,-1.4,0,0);
    put(M.paper,new T.PlaneGeometry(.2,.24),x+.05,y+.04,z+.22,-1.5,0,.6);put(M.paper,new T.PlaneGeometry(.14,.2),x-.2,y+.035,z-.12,-1.6,0,-.4);
    put(M.rag,new T.PlaneGeometry(.55,.34,3,2),x-.5,y+.045,z+.2,-1.5,0,.9);
    /* rice balls in a bamboo leaf, one bitten */
    put(M.leaf,new T.PlaneGeometry(.34,.16),x-.45,y+.03,z-.3,-1.52,0,.4);put(M.paper,new T.SphereGeometry(.055,7,5),x-.5,y+.06,z-.3,0,0,0,1,.8,1);put(M.paper,new T.SphereGeometry(.045,6,5),x-.38,y+.05,z-.28,0,0,0,1,.7,.7);
  }
  /* an abandoned snare on the verge */
  { const x=439.9,z=269.4,y=ground(x,z);
    put(M.bark,cyl(.03,.04,.8,6),x,y+.38,z,.12,0,.2);put(M.copper,new T.TorusGeometry(.13,.007,4,16),x+.16,y+.16,z,0,.4,0);put(M.copper,cyl(.006,.006,.5,3),x+.04,y+.44,z,0,0,-.35);
    for(let i=0;i<3;i++)put(M.bark,cyl(.012,.018,.34,4),x+.32,y+.14,z-.14+i*.14,0,0,.1*(i-1)); }
  /* a clawed trunk beside the prayer cord, and a post for its other end */
  const cord=[[ROAD.tags[0]-1.55,ROAD.tags[1]-.9],[ROAD.tags[0]+1.5,ROAD.tags[1]-1.25]];
  { const [x,z]=cord[0],y=ground(x,z);put(M.bark,cyl(.27,.4,3.5,10),x,y+1.7,z,0,0,.03);
    put(M.gouge,cyl(.02,.24,.5,7),x+.02,y+3.6,z,.2,0,.25);
    for(let i=0;i<4;i++){const a=.5+i*.17;put(M.gouge,new T.BoxGeometry(.045,1.05-i*.12,.03),x+Math.sin(a)*.315,y+1.5+i*.05,z+Math.cos(a)*.315,.06,a,.2)}
    const [u,v]=cord[1],w=ground(u,v);put(M.bark,cyl(.075,.1,2.1,7),u,w+1,v,.05,0,-.05); }
  /* the cedar that came down across the road */
  { const [cx]=ROAD.trunk,cz=ROAD.trunk[1]-1.15,y=ground(cx,cz);
    put(M.bark,cyl(.36,.47,8.4,12),cx+.2,y+.32,cz,0,.05,Math.PI/2+.02);
    put(M.gouge,cyl(.355,.355,.05,12),cx-4.02,y+.24,cz+.22,0,.05,Math.PI/2);
    put(M.bark,new T.CircleGeometry(1.15,11),cx+4.5,y+.7,cz-.22,0,-Math.PI/2+.05,0);put(M.bark,cyl(1.05,.5,.35,11),cx+4.45,y+.7,cz-.22,0,.05,Math.PI/2);
    for(let i=0;i<9;i++){const a=i/9*6.283;put(M.bark,cyl(.02,.07,.9,5),cx+4.6,y+.7+Math.sin(a)*1.15,cz-.22+Math.cos(a)*1.15,Math.PI/2-a,0,.3)}
    // The raised branches can fill the lens after the vault. Give them
    // one shared tree fade, keeping the log, handholds and quest props solid.
    const crown=lam(0xffffff,{vertexColors:true,side:T.DoubleSide});
    crown.onBeforeCompile=patchValleyTrees;
    function bough(mat,geo,...pose){
      const part=put(crown,geo,...pose);
      const rgb=new Float32Array(part.attributes.position.count*3);
      for(let i=0;i<rgb.length;i+=3)mat.color.toArray(rgb,i);
      part.setAttribute('color',new T.BufferAttribute(rgb,3));
    }
    for(const [k,h,r] of [[-3.1,1.2,.5],[-2.2,1.5,-.4],[-1.5,.8,.7],[2.1,1.1,-.6]])bough(M.bark,cyl(.025,.07,h,5),cx+k,y+.55+h*.35,cz-.1,r,0,r*.7);
    for(let i=0;i<12;i++)bough(M.leaf,new T.ConeGeometry(.24,.7,5),cx-3.6+noise(i)*2.2,y+.5+noise(i+9)*.9,cz-.5+noise(i+20)*1,1.2+noise(i),i,0,1,1,.45);
    // Broken lengths of ridged bark and pale scrape marks share the
    // trunk's material batches. Leave the central hand holds clear.
    for(let i=0;i<48;i++){
      const x=noise(i+35)*7.3-3.5,r=.41+.013*x;
      const a=i*.39,w=.022+.026*noise(i+19);
      put(i%11===0?M.pale:i%3===0?M.rope:M.bark,cyl(w*.4,w,.26+noise(i+41)*.68,5),
        cx+x,y+.32+.02*x+r*Math.cos(a),cz-.05*x+r*Math.sin(a),0,.05,1.59);
    }
    /* a low stub to put a foot on, just where the road meets it */
    put(M.pale,cyl(.07,.1,.34,6),cx+.35,y+.26,cz+.52,1.15,0,0); }
  /* berries: the bush stays, the fruit goes */
  const berries=new T.Group();
  { const x=ROAD.berries[0]+.85,z=ROAD.berries[1]-.4,y=ground(x,z);
    for(let i=0;i<46;i++){const a=noise(i)*6.283,r=noise(i+50)*.42,h=.15+noise(i+90)*.58;put(M.leaf,new T.SphereGeometry(.1,5,3),x+Math.cos(a)*r,y+h,z+Math.sin(a)*r,noise(i),a,noise(i+3),1,.35,.7)}
    for(let i=0;i<8;i++)put(M.bark,cyl(.008,.016,.7,4),x+(noise(i)-.5)*.3,y+.3,z+(noise(i+7)-.5)*.3,(noise(i+2)-.5)*.9,0,(noise(i+4)-.5)*.9);
    const gs=[];for(let i=0;i<30;i++){const a=noise(i+200)*6.283,r=.2+noise(i+250)*.27,g=new T.SphereGeometry(.028,6,5);g.translate(x+Math.cos(a)*r,y+.2+noise(i+290)*.55,z+Math.sin(a)*r);gs.push(g)}
    berries.add(new T.Mesh(mergeGeometries(gs),M.berry));root.add(berries); }
  for(const [mat,geos] of bins){const m=new T.Mesh(mergeGeometries(geos),mat);m.castShadow=mat!==M.mud&&mat!==M.print;m.receiveShadow=true;root.add(m)}
  /* the prayer slips hang from the cord and move in the wind */
  const slips=[];
  { const [a,b]=cord,ya=ground(...a)+1.72,yb=ground(...b)+1.68,sag=u=>Math.sin(Math.PI*u)*.34,pts=[];
    for(let i=0;i<=16;i++){const u=i/16;pts.push(new T.Vector3(a[0]+(b[0]-a[0])*u,ya+(yb-ya)*u-sag(u),a[1]+(b[1]-a[1])*u))}
    root.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.016,5),M.rope));
    const g=new T.PlaneGeometry(.11,.36,1,2);g.translate(0,-.18,0);
    for(let i=1;i<14;i++){if(i===5||i===9)continue;const m=new T.Mesh(g,M.paper);m.position.copy(pts[i+1]);m.rotation.y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);m.scale.y=.7+noise(i)*.5;slips.push(m);root.add(m)} }

  /* the arm: twelve joints of bone and wet cloth. Two halves so a cut can part them. */
  const arm=new T.Group(),N=13,links=[],bone=lam('#b8b0a2'),wet=lam('#0d0c12'),white=new T.MeshBasicMaterial({color:'#ffffff'});
  const linkG=new T.CylinderGeometry(.6,1,1,7).rotateX(Math.PI/2),knob=new T.SphereGeometry(1,7,5);
  for(let i=0;i<N;i++){const g=new T.Group(),l=new T.Mesh(linkG,i%3===1?wet:bone),k=new T.Mesh(knob,i===7?white:bone);g.add(l,k);g.userData={l,k};l.castShadow=true;arm.add(g);links.push(g)}
  const hand=new T.Group(),fingers=[];
  for(let i=0;i<5;i++){const f=new T.Group(),a=new T.Mesh(new T.CylinderGeometry(.022,.034,.42,5).translate(0,.21,0).rotateX(Math.PI/2),bone),tip=new T.Group(),c=new T.Mesh(new T.ConeGeometry(.024,.4,5).translate(0,.2,0).rotateX(Math.PI/2),wet);tip.position.z=.42;tip.add(c);f.add(a,tip);f.userData={tip};f.position.x=(i-2)*.07;f.rotation.y=(i-2)*.24;hand.add(f);fingers.push(f)}
  arm.add(hand);
  // A tapered fracture, with both ends dying away from the white joint.
  // The bright core and dark lip retain the two existing draw calls.
  const fracture=(length,width)=>{
    const g=new T.PlaneGeometry(length,width,16,1),pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)*2/length,fall=1-x*x;
      pos.setY(i,pos.getY(i)*fall+.095*x*x+.012*Math.sin(14*x)*fall);
    }
    return g;
  };
  const seam=new T.Mesh(fracture(1.84,.038),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,side:T.DoubleSide,depthWrite:false,fog:false}));
  const dark=new T.Mesh(fracture(2.02,.118),new T.MeshBasicMaterial({color:'#000000',transparent:true,side:T.DoubleSide,depthWrite:false,fog:false}));
  dark.renderOrder=4;seam.renderOrder=5;arm.add(dark,seam);arm.visible=seam.visible=dark.visible=false;
  const p=new T.Vector3(),q=new T.Vector3();
  function curve(out,u,a,k,t){ // from the shoulder, up and over, down to the child
    const [x0,z0]=a.from,[x1,z1]=a.to,e=u*k,arc=Math.sin(Math.PI*Math.min(1,e))*.75;
    out.set(x0+(x1-x0)*e+Math.sin(t*9+u*6)*.05*u,0,z0+(z1-z0)*e);
    out.y=ground(out.x,out.z)+(1-e)*2.15+arc*.45+.16;
    return out;
  }
  function reach(a,t){
    arm.visible=!!a;if(!a)return;
    const k=Math.max(.03,Math.min(1,a.k)),cut=a.cut||0,fall=Math.max(0,cut-.42);
    for(let i=0;i<N;i++){
      const u=i/N,g=links[i];curve(p,u,a,k,t);curve(q,(i+1)/N,a,k,t);
      const r=.075-.035*u,gone=cut&&i>=7;
      if(cut&&!gone){const back=Math.max(0,1-cut*.9);p.y+=cut*.5;q.y+=cut*.5;g.visible=back>.05;g.scale.setScalar(1)}
      else g.visible=true;
      if(gone){const f=Math.min(1,fall*1.6);p.y+=(ground(p.x,p.z)+.06-p.y)*f*f;q.y+=(ground(q.x,q.z)+.06-q.y)*f*f;p.x+=f*.036*(i-7);q.x+=f*.036*(i-6);g.visible=fall<2.2}
      g.position.copy(p);g.lookAt(q);
      const L=p.distanceTo(q);g.userData.l.scale.set(r,r,L);g.userData.l.position.z=L/2;g.userData.k.scale.setScalar(r*(i===7?1.7:1.3));
    }
    hand.position.copy(q);hand.lookAt(q.x+(a.to[0]-a.from[0]),q.y-.5,q.z+(a.to[1]-a.from[1]));hand.visible=!cut||fall<2.2;
    for(let i=0;i<5;i++){const f=fingers[i],grip=cut?1.1+Math.sin(t*22+i)*.12*Math.max(0,1-fall):.2+Math.sin(t*5+i)*.1;f.rotation.x=grip*.6-.35;f.userData.tip.rotation.x=grip}
    const on=cut>0&&cut<1.5;seam.visible=dark.visible=on;
    if(on){curve(p,7/N,a,k,t);seam.position.copy(p);dark.position.copy(p);
      const w=Math.min(1,cut*14),o=Math.max(0,1-Math.max(0,cut-.55)*1.1);
      for(const m of [seam,dark]){m.rotation.set(0,1.12,-.68);m.scale.set(w,o*(1+Math.max(0,.2-cut)*6),1);m.material.opacity=o}}
  }
  root.add(arm);
  return {root,tick(view,t,wind=1){
    berries.visible=!view?.seen?.berries;
    for(let i=0;i<slips.length;i++)slips[i].rotation.x=Math.sin(t*2.6+i*1.3)*.22*wind+.16*wind;
    reach(view?.arm,t);
  }};
}
