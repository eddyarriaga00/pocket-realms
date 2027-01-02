import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Small static pieces share one vertex-coloured draw per movable prop.
export function workshop(){
  const parts=[];
  function place(shape,color,x,y,z){
    const g=shape.index?shape.toNonIndexed():shape;
    g.deleteAttribute('uv');
    g.translate(x,y,z);
    const rgb=new T.Color(color),p=g.attributes.position;
    const colors=new Float32Array(p.count*3);
    // Bake the foot shadow and worn lip before merging the turned pieces.
    // Use local height so the same glaze works at any table elevation.
    if(shape.isLatheGeometry||shape.type==='LatheGeometry'){
      g.computeBoundingBox();
      const {min,max}=g.boundingBox,span=max.y-min.y;
      for(let i=0;i<p.count;i++){
        const h=span>.001?(p.getY(i)-min.y)/span:.65;
        const rim=Math.max(0,h-.9)*1.65;
        const shade=.63+.44*h+rim;
        colors[i*3]=rgb.r*shade;
        colors[i*3+1]=rgb.g*shade;
        colors[i*3+2]=rgb.b*(shade+.065*(1-h));
      }
    }else for(let i=0;i<p.count;i++)rgb.toArray(colors,3*i);
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    parts.push(g);
  }
  function turn(x,y,z,profile,color,n=16){
    place(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),color,x,y,z);
  }
  function rod(a,b,r,color,end=r,n=6,open=false){
    const from=new T.Vector3(...a),to=new T.Vector3(...b);
    const center=from.clone().lerp(to,.5);
    const g=new T.CylinderGeometry(end,r,from.distanceTo(to),n,1,open);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),to.sub(from).normalize()));
    place(g,color,center.x,center.y,center.z);
  }
  function finish(name,extra){
    if(extra)parts.push(extra);
    const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}));
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.name=name;
    mesh.userData.chapterProp=true;
    return mesh;
  }
  return {place,turn,rod,finish};
}

export function meadowBurr(){
  const {place,rod,finish}=workshop();
  place(new T.IcosahedronGeometry(.014,0),0xa5662b,0,0,0);
  for(let i=0;i<18;i++){
    const y=(i+.5)/9-1,r=Math.sqrt(1-y*y),a=i*2.4;
    const x=r*Math.cos(a),z=r*Math.sin(a);
    rod([x*.01,y*.01,z*.01],[x*.023,y*.023,z*.023],.004,i%2?0xf3c47a:0xecd18b,.0006,4,true);
  }
  return finish('Meadow burr');
}

// A skim of first ice at the sheltered edge of the spring. Bake the
// broken and unbroken positions once, then move one small batch on contact.
export function springIce(){
  const base=[],travel=[],colors=[];
  const tint=new T.Color();
  function shard(a,b,c,i){
    const x=(a[0]+b[0]+c[0])/3,z=(a[1]+b[1]+c[1])/3;
    const dz=z-.1,dx=x+.5;
    const push=Math.max(0,1-Math.hypot(dx,dz)*2);
    const vx=push*(dx<0?.06:.26),vz=push*(dz<0?-.28:.28);
    const level=base.length*.000002;
    function corner(p,size,color){
      const u=(p[0]-x)*size,v=(p[1]-z)*size;
      base.push(x+u,level,z+v);
      travel.push(vx-u*push*.57,push*(.01+v*.1),vz-v*push*.57);
      tint.setHex(color);
      colors.push(tint.r,tint.g,tint.b);
    }
    const blue=[0x659bb4,0x7babbd,0x6f9ebc,0x78b3cd][i%4];
    for(const [l,r] of [[a,b],[b,c],[c,a]]){
      corner(l,.97,0xceeff0);corner(r,.97,blue);corner(a,0,0x477893);
    }
  }
  let prev;
  for(let i=0;i<=6;i++){
    const z=-.43+i*.15;
    const row=[[-Math.sqrt(.658**2-z*z),z],[-.436+.044*Math.sin(i*4),z+.054*Math.cos(i*3)],
      [-.23+.043*Math.cos(i*2),z+.03*Math.sin(i*4)]];
    if(prev)for(let j=0;j<2;j++){
      shard(prev[j],row[j],row[j+1],i+j);
      shard(prev[j],row[j+1],prev[j+1],i+j+2);
    }
    prev=row;
  }
  const g=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(base,3);
  g.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const ice=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true}));
  ice.name='First frost';
  ice.userData.chapterProp=true;
  ice.userData.open=amount=>{
    if(ice.userData.split===amount)return;
    ice.userData.split=amount;
    for(let i=0;i<base.length;i++)pos.array[i]=base[i]+travel[i]*amount;
    pos.needsUpdate=true;
  };
  return ice;
}

// The childhood pail is stitched hide. Daniel's wooden well bucket
// belongs to the later household years.
// The leather bail pivots on its two rim pegs. FOLD lays it outside the rim.
export const BAIL={y:.302,r:.24,fold:2.018};
export function pailBail(){
  const {rod,finish}=workshop();
  for(let i=0;i<12;i++){
    const point=a=>[.205*Math.cos(a),BAIL.r*Math.sin(a),0];
    rod(point(i*Math.PI/12),point((i+1)*Math.PI/12),.013,0x9b6843);
  }
  const bail=finish('Pail handle');
  bail.position.y=BAIL.y;
  return bail;
}
export function springPail(folded=false,bare=false){
  const {turn,rod,place,finish}=workshop();
  turn(0,0,0,[[0,0],[.16,0],[.204,.32],[.196,.34],[.18,.32],[.15,.015]],0x763a22);
  for(const y of [.04,.29]){
    const r=.165+y*.135;
    turn(0,y,0,[[r,0],[r+.006,.022]],0x44251c);
  }
  for(let i=0;i<9;i++){
    const h=.062+i*.023;
    rod([.053,h,.152+h*.14],[.067,h+.01,.148+h*.14],.0035,0xd0ac76);
  }
  for(let i=0;i<12&&!bare;i++){
    // The leather loop falls against the outside of the rim when set
    // down. An upright loop would run straight through the mare's nose.
    const point=a=>folded?[.205*Math.cos(a),.302-.102*Math.sin(a),.213*Math.sin(a)]:
      [.205*Math.cos(a),.302+.24*Math.sin(a),0];
    rod(point(i*Math.PI/12),point((i+1)*Math.PI/12),.013,0x9b6843);
  }
  for(const s of [-1,1]){
    rod([s*.187,.302,0],[s*.211,.302,0],.022,0x754328);
    rod([s*.21,.302,0],[s*.216,.302,0],.012,0xe9b971);
  }
  // The inside floor is visible before the first scoop.
  if(!folded)turn(0,.015,0,[[.15,0],[0,0]],0x482a22);
  const water=new T.LatheGeometry([new T.Vector2(.175,0),new T.Vector2(0,0)],16).toNonIndexed();
  place(water,0x538a91,0,.267,0);
  const pail=finish('Leather pail');
  // Keep the liquid horizontal as the leather tilts. Intersect a level
  // plane with the tapered lining, clipping at the floor on the deep dip.
  if(!folded){
    const pos=pail.geometry.attributes.position,disc=water.attributes.position;
    const offset=pos.count-disc.count;
    const range={start:offset*3,count:disc.count*3};
    let last=0;
    pail.userData.fillAt=angle=>{
      if(last===angle)return;
      last=angle;
      pail.geometry.setDrawRange(0,angle==null?offset:Infinity);
      if(angle==null)return;
      const s=Math.sin(angle),c=Math.cos(angle);
      const level=Math.max(.019, .267*c-.145*s);
      for(let i=0;i<disc.count;i++){
        const u=disc.getX(i)/.175,v=disc.getZ(i)/.175;
        const h=(level-.148*u*s)/(c+.097*u*s);
        const radius=angle===0?.175:.148+.097*h;
        if(h<.016)pos.setXYZ(i+offset,(level-.016*c)/s,.016,v*.149);
        else pos.setXYZ(i+offset,u*radius,h,v*radius);
      }
      pos.clearUpdateRanges();
      pos.updateRanges.push(range);
      pos.needsUpdate=true;
    };
  }
  pail.scale.setScalar(.82);
  return pail;
}

export function makeBucket(repair){
  const {turn,place,rod,finish}=workshop();
  const iron=0x494048;
  // Slightly tapered staves with exposed end grain and a dark wet interior.
  for(let i=0;i<14;i++){
    const arc=Math.PI/7,angle=i*arc,h=.366+.005*Math.sin(i*8);
    const profile=[[.14,0],[.172,h-.006],[.17,h],[.155,h],[.139,.23],[.125,.02]];
    const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),1,angle,arc-.007);
    g.computeVertexNormals();
    place(g,[0x97512b,0xab6a3c,0x81452b,0xb87946][i%4],0,0,0);
  }
  for(const y of [.055,.288]){
    const r=.145+y*.088;
    turn(0,y,0,[[r-.007,0],[r,0],[r+.003,.034],[r-.004,.036]],iron,14);
    for(const side of [-1,1])place(new T.IcosahedronGeometry(.011),0xb59763,0,y+.017,side*(r+.002));
  }
  turn(0,.23,0,[[.146,0],[0,0]],0x385d69);
  turn(0,.232,0,[[.11,0],[.104,0]],0x719496);
  for(const s of [-1,1]){
    rod([s*.158,.306,0],[s*.196,.306,0],.027,iron);
    rod([s*.186,.306,0],[s*.142,.563,0],.012,iron);
    rod([s*.142,.563,0],[s*.105,.59,0],.012,iron);
    const split=repair?0:.025;
    rod([s*split,.59,0],[s*.116,.59,0],.021,0xbe834b,.024,10);
    if(repair==='pair')rod([s*.012,.59,0],[s*.102,.59,0],.026,s>0?0x975233:0x804128,.03,10);
  }
  if(repair==='wrap')for(let i=-4;i<=4;i++)
    place(new T.TorusGeometry(.025,.005,4,10).rotateY(1.49),i%2?0xccac76:0xad8458,i*.009,.59,0);
  return finish('Well bucket');
}

export function supperWare(){
  const {turn,rod,place,finish}=workshop();
  const glazes=[0x284f59,0x673125,0x453340];
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const x=side*.38,y=.663,z=(i-1)*.74;
      turn(x,y,z,[[.058,0],[.058,.018],[.085,.029],[.122,.076],[.13,.115],[.119,.117],[.109,.081],[.062,.036],[0,.036]],glazes[i]);
      turn(x,y,z,[[.131,.105],[.131,.117],[.118,.118]],0xe8bc78);
      turn(x,y,z,[[.116,.094],[0,.094]],0xb4672f);
      for(let j=0;j<4;j++){
        const a=j*2.4+i+side;
        place(new T.OctahedronGeometry(1).scale(.029,.005,.014).rotateY(a),j?0x76934a:0xffdda4,x+.059*Math.cos(a),y+.096,z+.056*Math.sin(a));
      }
      // Lay the first pair to the left, leaving a lane clear for the letter.
      const dir=i===0?-1:1;
      rod([x-.06,.675,z+dir*.19],[x+.06,.675,z+dir*.19],.012,0x738b88);
      for(const offset of [-.017,.017])
        rod([x+offset,.69,z+dir*.135],[x+offset*1.45,.69,z+dir*.338],.004,0x482421,.008);
    }
    const z=side*.73;
    turn(0,.681,z,[[.062,0],[.082,.015],[.084,.035],[.068,.021],[0,.021]],0x9a6734);
    turn(0,.7,z,[[.034,0],[.035,.18],[.032,.192],[0,.181]],0xffdb9c,10);
    rod([0,.884,z],[0,.907,z],.004,0x321d16);
    turn(0,.898,z,[[0,0],[.022,.027],[.014,.048],[0,.088]],0xffb643,8);
  }
  return finish('Six supper settings');
}

export function stableYard(ground){
  const {place,rod,finish}=workshop();
  const x=445.25,z=203.6,y=ground(x,z);
  for(const dx of [-.8,.8]){
    rod([dx,-.12,0],[dx,.82,0],.065,0x66422b,.054,9);
    for(let i=0;i<4;i++)place(new T.TorusGeometry(.068,.009,4,10).rotateX(Math.PI/2+.09),0xc29b66,dx,.66+i*.022,0);
  }
  rod([-.95,.7,.045],[.95,.7,.045],.046,0x926749,.04,9);
  rod([.95,.7,.045],[1.11,.7,.045],.04,0xcca977,.012);
  for(let i=0;i<4;i++)place(new T.TorusGeometry(.055,.012,4,12).rotateY(Math.PI/2),0xb89362,-.38+.023*i,.7,.045);
  place(new T.TorusGeometry(.082,.011,4,14).scale(1,1.8,1),0xac8558,-.33,.527,.088);
  // Charred trough with bevelled lip, stained boards, straps and forged pins.
  const h=ground(446.35,204.75)-y;
  function board(dx,dy,dz,w,height,d,c){
    place(new T.BoxGeometry(w,height,d),c,1.1+dx,h+dy,1.15+dz);
  }
  board(0,.068,0,1,.04,.34,0x40291e);
  for(const s of [-1,1]){
    board(s*.5,.161,0,.042,.217,.36,0x543424);
    board(s*.32,.025,0,.13,.092,.42,0x39241b);
    for(let i=0;i<3;i++)board(0,.095+i*.063,s*.17,1,.06,.038,[0x39251e,0x583727,0x764931][i]);
    board(0,.254,s*.17,1.04,.019,.043,0x9e724a);
    for(const dx of [-.4,.4]){
      board(dx,.16,s*.193,.047,.21,.012,0x383237);
      for(const dy of [.102,.222])place(new T.IcosahedronGeometry(.012),0xaf8557,1.1+dx,h+dy,1.15+s*.201);
    }
  }
  // Loose straw catches the light along the tips. Seed by blade index.
  for(const [u,v,r] of [[443.75,203.95,.26],[444,203.75,.18],[443.6,204.2,.14]]){
    const base=ground(u,v)-y;
    place(new T.IcosahedronGeometry(1,1).scale(r,r*.42,r),0x907039,u-x,base,v-z);
    for(let i=0;i<36;i++){
      const a=i*2.4,b=.65+.43*Math.sin(17*i);
      const blade=new T.ConeGeometry(.015,r*1.5,3).rotateZ(1.23).rotateY(a);
      place(blade,[0xe3bd66,0xb48b43,0xcc9b4c][i%3],
        u-x+r*b*.55*Math.cos(a),base+r*(.39-.19*b),v-z-r*b*.55*Math.sin(a));
    }
  }
  const yard=finish('Kasumi’s rail');
  yard.position.set(x,y,z);
  return yard;
}

// The false bottom has been lifted. A curled recipe peeks out of the lacquer.
export function recipeTin(){
  const {turn,place,finish}=workshop();
  turn(0,0,0,[[0,0],[.101,0],[.105,.012],[.105,.138],[.099,.138],[.097,.066],[0,.066]],0x153d3c,28);
  for(const y of [.009,.022,.121,.136])
    turn(0,y,0,[[.106,0],[.106,.004],[.098,.004]],0xc78943,28);
  place(new T.CylinderGeometry(.035,.035,.006,24).rotateX(Math.PI/2),0xb06a31,0,.071,.105);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    place(new T.SphereGeometry(.009,7,5),0xffdc91,.017*Math.sin(a),.071+.017*Math.cos(a),.11);
  }
  for(let i=0;i<10;i++){
    const a=i*.14;
    const y=.086+.143*Math.sin(a),z=.078-.143*(1-Math.cos(a));
    place(new T.BoxGeometry(.095,.022,.002).rotateX(-a),0xffe2a7,0,y,z);
    if(i>2)place(new T.BoxGeometry(i%3===0 ? .043 : .072,.003,.001).rotateX(-a),
      0x56342a,-.005,y+.002*Math.sin(a),z+.002*Math.cos(a));
  }
  const tin=finish('Elias’s recipe');
  tin.castShadow=false;
  return tin;
}

export function stableBrush(){
  const {place,rod,finish}=workshop();
  place(new T.BoxGeometry(.022,.074,.142),0xa5552a,0,0,0);
  for(let i=-3;i<=3;i++){
    place(new T.BoxGeometry(.039,.069,.018),i%2?0xc49352:0xe8c588,.027,0,i*.019);
  }
  rod([-.01,0,-.05],[-.045,0,-.03],.011,0x533020);
  rod([-.045,0,-.03],[-.045,0,.03],.011,0x533020);
  rod([-.045,0,.03],[-.01,0,.05],.011,0x533020);
  return finish('Grooming brush');
}

// The old ferry lies on its side. A single batch includes the broken frames,
// clinker planks, wet gunwale and the far end of the mooring line.
export function ferryBones(){
  const {place,rod,finish}=workshop();
  const hull=['#51413c','#433638','#604d42'];
  function frame(i,side,t){
    const z=i*.52-1.82, w=1-.21*z*z;
    return [side*(.13+.68*Math.sin(t*1.43))*w,.1+(.74+.14*z*z)*t*t,z+.08*t*z];
  }
  rod([0,.11,-2.17],[0,.09,2.18],.105,hull[1],.08);
  for(let i=0;i<8;i++){
    for(const side of [-1,1]){
      const broken=side<0?[1,4,6].includes(i):i===3;
      const limit=broken?(i===4?2:3):5;
      for(let j=0;j<limit;j++){
        const p=frame(i,side,j/5),q=frame(i,side,(j+1)/5);
        rod(p,q,.056,hull[i%3],j===limit-1&&broken ? .023 : .054,6,j<limit-1);
      }
      if(!broken){
        const [x,y,z]=frame(i,side,1);
        rod([x,y-.02,z],[x,y+.016,z],.048,'#977c59',.024);
      }
    }
  }
  const across=new T.Vector3(1,0,0),up=new T.Vector3(0,1,0),along=new T.Vector3(0,0,1);
  // Broad planks split lengthwise from the breach, leaving the ribs
  // exposed on the near side. Run the grain along the hull, not across it.
  const caulk=['#30282a','#48352f','#503833','#71503c'];
  function plank(a,b,h,depth,color,side){
    const dir=new T.Vector3().subVectors(b,a);
    const len=dir.length(),q=new T.Quaternion().setFromUnitVectors(along,dir.normalize());
    const center=a.clone().lerp(b,.5);
    place(new T.BoxGeometry(depth,h,len+.011).applyQuaternion(q),color,center.x,center.y,center.z);
    if(!side)return;
    // One flush grain face per board, following its exact local plane.
    const grain=new T.PlaneGeometry(.68*len,.009).rotateY(side*Math.PI/2)
      .translate(side*(depth/2+.0015),.021,0).applyQuaternion(q);
    place(grain,0x2e2222,center.x,center.y,center.z);
  }
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const side=(j,t)=>new T.Vector3(...frame(j,s,t)).addScaledVector(across,.049*s);
    for(let j=0;j<4;j++){
      const t=.37+j*.158;
      const torn=s<0?i>=1&&i<=5&&j>0:i===3&&j>=1;
      const a=side(i,t),b=side(i+1,t);
      if(torn){
        if(i===1||i===3||i===5)for(let k=-1;k<=1;k++){
          const from=i===5?b:a,to=i===5?a:b;
          const chip=from.clone().lerp(to,.24+.19*Math.sin(i+4*j+k*2));
          chip.y+=.043*k;
          plank(from.clone().addScaledVector(up,.043*k),chip,.039,.045,k===0?0x8e6945:0x32272b);
        }
        continue;
      }
      const h=.103+.024*j;
      plank(a,b,h,.058,caulk[(j+2*i)%4],s);
    }
  }
  // Lift the bow above the water and break the stern down to splinters.
  rod([0,.08,-1.81],[0,1.42,-2.36],.12,hull[2],.064,7);
  for(const side of [-1,1]){
    for(let j=1;j<=5;j++)rod(frame(0,side,j/5),[0,.07+.267*j,-1.82-j*.106],.067,hull[j%3],.048,6,true);
    for(let j=1;j<5;j++)rod(frame(7,side,j/5),[0,.06+.248*j,1.91+j*.061],.07,hull[j%3],.037,6,true);
  }
  for(const i of [1,3,5]){
    const a=frame(i,-1,.5),b=frame(i,1,.5);
    rod(a,b,.063,hull[2],.053,4,true);
  }
  rod([0,.09,1.87],[.11,1.25,2.14],.091,hull[0],.052);
  for(let i=0;i<4;i++)place(new T.TorusGeometry(.081,.018,5,12).rotateX(1.32),'#94755b',.081,.89+i*.033,2.05);
  return finish('Burned ferry • broken frames');
}

// A split ledge with a weathered bevel, a damp lower band and distinct
// fracture planes. Everything, including the cuts, stays in the shore batch.
export function ferryLanding(){
  const {place,rod,finish}=workshop();
  const shale=[0x696574,0x645f6c,0x545465,0x434756,0x434857];
  const rock=[],tint=[],tone=new T.Color();
  function face(a,b,c,color,light){
    rock.push(...a,...b,...c);
    tone.set(color).multiplyScalar(light);
    for(let i=0;i<3;i++)tint.push(tone.r,tone.g,tone.b);
  }
  function ledge(x,y,z,w,d,seed,top){
    const n=seed>5?8:10,cut=[],rim=[],wet=[],base=[];
    for(let i=0;i<n;i++){
      const a=2*Math.PI*(i+.33+.11*Math.sin(seed+i))/n;
      const r=.91+.082*Math.sin(14.1*i+seed*2.7);
      const dx=w*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6*r;
      const dz=d*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.65*r;
      const v=Math.sin(i*7.7+seed*6);
      cut.push([x+dx,y,z+dz]);
      rim.push([x+dx*1.12,y-.027-.012*v,z+dz*1.1]);
      wet.push([x+dx*1.17+.026*v,Math.min(y-.073,-.085)+.018*v,z+dz*1.16]);
      base.push([x+dx*1.32,-.43,z+dz*1.4+.021*v]);
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n,k=.9+.093*Math.cos(i*2.29+seed);
      face([x,y,z],cut[j],cut[i],top,k);
      const band=(a,b,color,light)=>{
        face(a[i],a[j],b[i],color,k*light);
        face(b[i],a[j],b[j],color,(k+.11)*light);
      };
      band(cut,rim,top,1.08);
      band(rim,wet,0x635d62,.89);
      band(wet,base,0x363842,.82);
    }
  }
  for(let i=0;i<5;i++){
    const x=i*.295,y=.142-i*.068,z=.07*Math.sin(i*2.3);
    ledge(x,y,z,i?.174:.204,.514+.044*Math.cos(i*1.7),i,[0x978776,0x83786b,0x797269,0x5a5957,0x40484d][i]);
    // Narrow triangular scars in small fans. Only the upper lip catches light.
    for(let j=0;j<6;j++){
      const u=x-.102+.039*j+.006*Math.sin(i+j);
      const v=z+.305+.024*Math.cos(j*2+i);
      const dx=.012+.009*Math.sin(i*5+j);
      const a=[u-.006,y+.002,v],b=[u+.005,y+.002,v+.004];
      const end=[u+dx,y+.002,v-.049-.017*Math.cos(j*2.1+i)];
      face(a,b,end,0x4e443e,1);
      face(b,[u+.012,y+.002,v],end,0xceb998,.9);
    }
    for(let j=0;j<19;j++){
      const u=x+.115*Math.cos(j*4+2*i),v=z+.272*Math.sin(j*1.7+i)-.047;
      const r=.004+.014*(j%4)/4;
      face([u-r,y+.001,v],[u+r,y+.001,v+.003],[u,y+.001,v-r*.54],j%3?0x564c43:0xcbbca0,.8);
    }
    for(const s of [-1,1]){
      const u=x+.038*Math.cos(i*2+s),v=z+s*(.544+.04*Math.sin(i));
      ledge(u,y-.103-.049*Math.sin(i*3+s),v,.192,.187,11+i*s,shale[i]);
      for(let j=0;j<7;j++){
        const a=u+.119*Math.cos(j*4+s),b=v+.118*Math.sin(j*3.06);
        const h=y-.098-.049*Math.sin(i*3+s);
        const r=.013+.008*(j%3),moss=j%4?0x676234:0xaf9760;
        const l=[a-r,h,b],m=[a,h,b+r*.72],n=[a+r,h,b-.004],o=[a,h,b-r*.66];
        const tip=[a,h+r*.36,b];
        face(l,m,tip,moss,1);face(m,n,tip,moss,.9);
        face(n,o,tip,moss,1.2);face(o,l,tip,moss,.83);
      }
    }
  }
  ledge(-.467,-.132,.351,.55,.66,19,0x554e4e);
  ledge(.29,-.008,-.679,.27,.226,21,0x564d46);
  for(let i=0;i<8;i++){
    const a=i*.79;
    ledge(.284+.206*Math.cos(a),.013+.018*Math.sin(2*a),-.68+.154*Math.sin(a),
      .076,.073,24+i,shale[i%5]);
  }
  // A pocket of the last tide in the shale below the steps. Use the
  // landing's vertex colours and batch, including the slivers of sky.
  const pool=[-.51,.084,.27],edge=[],bank=[];
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,r=1+.09*Math.sin(5*a)+.13*Math.cos(3*a);
    const dx=.33*r*Math.cos(a),dz=.235*r*Math.sin(a);
    edge.push([pool[0]+dx,pool[1],pool[2]+dz]);
    bank.push([pool[0]+dx*1.18,.097+.011*Math.cos(a*4),pool[2]+dz*1.17]);
  }
  for(let i=0;i<16;i++){
    const j=(i+1)%16;
    face(pool,edge[j],edge[i],0x6594a1,.92+.12*Math.cos(i*.4));
    face(edge[i],edge[j],bank[i],0x59606b,1);
    face(bank[i],edge[j],bank[j],0x3a4651,1);
    const foot=k=>[bank[k][0],-.19,bank[k][2]];
    face(bank[i],bank[j],foot(i),0x494558,1);
    face(foot(i),bank[j],foot(j),0x393746,1);
  }
  for(const [u,v,w] of [[-.66,.21,.08],[-.46,.408,.085],[-.34,.364,.036],[-.53,.15,.105]]){
    face([u-w,.087,v],[u,.087,v+.016],[u+w,.087,v],0xc4dce5,1);
  }
  const stone=new T.BufferGeometry();
  stone.setAttribute('position',new T.Float32BufferAttribute(rock,3));
  stone.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  stone.computeVertexNormals();
  // The rope is frayed where it meets the tide. Keep its fibres and
  // circling wet line distinct from the fresh charcoal on the page.
  const post=[.29,-.37,-.65];
  // The dark water stain and pale salt line are the mark copied for Daniel.
  const wet=[.28,.28,-.67],salt=[.279,.3,-.671];
  rod(post,wet,.096,'#3d3031',.092,10,true);
  rod(wet,salt,.092,'#c4ac84',.092,10,true);
  rod(salt,[.26,1.01,-.71],.092,'#64493a',.082,10,true);
  rod([.26,1.01,-.71],[.2598,1.016,-.7103],.082,'#a18058',.08,10);
  for(let i=0;i<6;i++)place(new T.TorusGeometry(.101,.021,4,10).rotateX(1.51),i%2?'#c49c6d':'#9e784f',.269,.62+.038*i,-.696);
  rod([.2,.8,-.62],[.16,.44,-.53],.02,'#af8655');
  for(let i=0;i<5;i++)rod([.16,.44,-.53],[.117+i*.021,.367-.013*(i%2),-.51],.005,'#c19768',.003);
  // The line dives under the tide before it reaches the remains.
  const point=t=>[.31+1.88*t,.718-.55*t-.94*t*t,-.69+.59*t];
  for(let i=0;i<9;i++){
    rod(point(i/9),point((i+1)/9),.019,i<5?'#ad8359':'#594233',.019,6,true);
  }
  // Drag marks in the shale, with burnt chips from the wreck.
  for(let i=0;i<9;i++){
    const u=-.049+.022*i,v=.106+.036*Math.sin(1.56*i);
    rod([u,.144,v],[u+.013,.146,v+.013],.004,i%3?0x32252a:0x68443a,.002,4);
  }
  // A rusted staple beside the last wrap. The surviving chain hangs
  // slack from it, with the last links resting on the bottom.
  rod([.25,.494,-.675],[.407,.494,-.607],.027,0x47352d,.023,6);
  const anchor=new T.Vector3(.39,.49,-.61),linkUp=new T.Vector3(0,1,0);
  for(let i=0;i<15;i++){
    const t=i/14,a=1.33-.97*t;
    const along=new T.Vector3(Math.cos(a),-Math.sin(a),-.1).normalize();
    const link=new T.TorusGeometry(.035,.009,4,10).scale(.86,1.64,1)
      .rotateY(i%2?.37:1.94).applyQuaternion(new T.Quaternion().setFromUnitVectors(linkUp,along));
    place(link,i<3?0x98725b:i%3?0x5e4c43:0x776055,anchor.x,anchor.y,anchor.z);
    anchor.addScaledVector(along,.089);
  }
  return finish('Ferry landing • five low steps',stone);
}

export function clinicMarker(){
  const {place,rod,finish}=workshop();
  rod([0,-.55,0],[.1,1.9,0],.134,'#584335',.082,8);
  rod([.1,1.87,0],[.34,3.3,-.17],.083,'#69513e',.04);
  rod([.067,1.16,.02],[-.35,1.4,.4],.06,'#63483b',.041);
  rod([-.35,1.4,.4],[-1.2,1.37,.69],.042,'#84614b',.015);
  for(let i=0;i<3;i++){
    const y=i===0?1.38:1.69+.46*i;
    const x=i===0?-.98:.1,z=i===0?.61:0;
    const sign=i===2?1:-1;
    rod([x,y,z],[x+.51*sign,y+.23,z],.029,'#694939',.009);
    for(let j=0;j<13;j++){
      const leaf=new T.OctahedronGeometry(1).scale(.102,.019,.048).rotateZ(.27+j*.14).rotateY(j*2.4);
      place(leaf,['#688341','#427453','#ab8b46'][j%3],x+sign*(.24+.03*j),y+.13+j*.013,z+.09*Math.sin(j*2.4));
    }
  }
  for(let i=0;i<4;i++)place(new T.TorusGeometry(.05,.019,5,12).rotateY(1.86),i===1?'#4270aa':'#eee2c8',-.687+i*.031,1.388,.497);
  rod([-.96,1.39,.603],[-1.36,1.27,.705],.019,'#63483b',.002);
  const tree=finish('Clinic linen • trail fork');
  const tail=workshop();
  // Both tails share the same knot. A continuous rippled surface keeps
  // light out of the seams. The two crosses are the clinic's laundry mark.
  for(const side of [-1,1]){
    const length=side<0?.648:.437;
    const point=(u,v,front=0)=>[
      side*(.035+v*.19)+u,
      -v+side*u*.19,
      .018*Math.sin(13*v)+.006*Math.cos(54*u+v*6)+front
    ];
    const cloth=new T.PlaneGeometry(1,1,6,20),pos=cloth.attributes.position;
    for(let i=0;i<pos.count;i++){
      const u=pos.getX(i)*.107,v=(.5-pos.getY(i))*length;
      pos.setXYZ(i,...point(u,v));
    }
    cloth.computeVertexNormals();
    tail.place(cloth,side<0?'#e2d1b4':'#cdbb9b',0,0,0);
    for(const u of [-.044,.044]){
      for(let v=.016;v<length-.03;v+=.039){
        tail.rod(point(u,v,.002),point(u,v+.026,.002),.0025,'#94694a',.0025,4,true);
      }
    }
    if(side<0)for(const v of [.486,.58]){
      for(const d of [-1,1]){
        tail.rod(point(d*.023,v-.023,.006),point(-d*.023,v+.023,.006),.007,'#16478b');
      }
    }
    for(let i=0;i<11;i++){
      const u=-.047+i*.0094;
      tail.rod(point(u,length),point(u-.004,length+.013+.007*Math.sin(5*i)),.002,'#dccdae',.0008,3,true);
    }
  }
  const strip=tail.finish('Elena’s blue stitches');
  strip.material.side=T.DoubleSide;
  strip.position.set(-.64,1.38,.5);
  tree.add(strip);
  return {tree,strip};
}

// A shallow wave runs off the stone treads. One sheet, fading away
// into the sea at three edges. The broken lip follows the wet line.
export function tideLace(){
  const vertices=[],colors=[],rgb=new T.Color();
  function vertex(v){
    vertices.push(v[0],v[1],v[2]);
    rgb.set(v[3]);
    colors.push(rgb.r,rgb.g,rgb.b,v[4]);
  }
  let prev;
  for(let i=0;i<=60;i++){
    const z=(i-30)*.045,k=Math.min(1,(1.35-Math.abs(z))*2.3);
    const ripple=.019*Math.cos(i*1.72)+.03*Math.sin(i*.55);
    const x=.16*z*z+ripple,h=-.066*z*z;
    const foam=.39+.23*Math.cos(i*.72)+.14*Math.sin(i*3.73);
    const row=[
      [x-.024,h,z,0x98bac8,0],
      [x,h+.004,z,0xf7fcff,k*foam],
      [x+.019+foam*.03,h,z,0xa0cddd,k*.67],
      [x+.083-ripple,h-.006,z,0x395775,k*.72],
      [x+.23,h-.022,z,0x34516f,k*.77],
      [x+.279+ripple,h-.028,z,0x7eaabb,k*(.21+foam*.38)],
      [x+.32,h-.035,z,0x2f4768,k*.69],
      [x+.89,h-.101,z,0x253f61,k*.75],
      [x+1.55,h-.26,z,0x2a4665,k*.62],
      [x+2.18,-.423,z,0x344961,0]
    ];
    if(prev)for(let j=1;j<row.length;j++){
      vertex(prev[j-1]);vertex(row[j-1]);vertex(prev[j]);
      vertex(row[j-1]);vertex(row[j]);vertex(prev[j]);
    }
    prev=row;
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  const wash=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));
  wash.name='Retreating tide';
  return wash;
}

// The Arlens' harvest. The pack, bindings and cut ends share one draw.
export function feverPack(){
  const {rod,place,finish}=workshop();
  const leather=0x743423;
  const bag=new T.LatheGeometry([[0,-.15],[.125,-.15],[.177,-.115],[.173,.012],
    [.142,.077],[.151,.116],[.12,.117],[.1,.06],[0,.05]].map(([r,h])=>new T.Vector2(r,h)),12);
  place(bag.scale(1,1,.66),leather,0,0,0);
  place(new T.TorusGeometry(.145,.013,5,12).rotateX(Math.PI/2).scale(1,1,.66),0xe39648,0,.107,0);
  for(const x of [-.1,.1]){
    place(new T.BoxGeometry(.024,.286,.177),0x391e20,x,0,0);
    place(new T.BoxGeometry(.038,.042,.187),0xe5af54,x,.037,0);
    rod([x,.13,0],[x*.7,.215,0],.012,0x69391c);
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*.033,dz=i%2?.04:-.045;
    rod([x,.056,dz],[x*1.33,.19+.041*(i%3),dz],.027,i%2?0xe9b861:0xe68930,.014);
    rod([x,.18,dz],[x*1.65,.255-.025*(i%3),dz*1.44],.019,0x879543,.001);
  }
  return finish('Fever root • harvest pack');
}
// The two short ends stay in Daniel's fist when the loaded pack falls.
export function packHandle(){
  const {rod,finish}=workshop();
  for(const s of [-1,1]){
    rod([s*.07,-.085,0],[s*.043,0,0],.012,0x87442b);
    rod([s*.039,0,0],[s*.051,0,0],.017,0xe5af54);
  }
  rod([-.043,0,0],[.043,0,0],.015,0x532d22);
  return finish('Fever root • grip');
}
export function fordSpray(){
  const {rod,place,finish}=workshop();
  for(let i=0;i<3;i++){
    const ring=new T.TorusGeometry(.55+i*.22,.023-i*.004,4,22,4.5);
    place(ring.rotateX(Math.PI/2).rotateY(i*2.2),0x7dc6d8,0,.01,0);
  }
  for(let i=0;i<32;i++){
    const a=i*2.39996,r=.48+(i%5)*.107;
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    rod([x*.79,.04,z*.79],[x,.11+.054*(i%7),z],.023,i%3?0xa1d8d0:0xecfff9,.008,4);
  }
  return finish('East fork • white water');
}

// A single draw for the bark, pale rings and split on a sawyer's stump.
export function cedarSeat(){
  const {rod,finish}=workshop();
  const axis=(h,end,r,tint,top=r)=>rod([0,h,0],[0,end,0],r,tint,top,14);
  axis(-.1,.295,.26,0x503425,.211);
  axis(.295,.3,.194,0xd8a362);
  axis(.3,.301,.162,0x946239);
  axis(.301,.302,.159,0xc88f54);
  axis(.302,.303,.081,0x945634);
  axis(.303,.304,.075,0xbc8243);
  for(let i=0;i<14;i++){
    const a=i*Math.PI/7,x=Math.cos(a),z=Math.sin(a);
    rod([x*.252,-.06,z*.252],[x*.207,.284,z*.207],.028,i%3?0x68452b:0x382619,.012,4);
  }
  return finish('Roadside • cut cedar');
}

// Open footboard for the splinted leg. The folded cover, rails, wheels
// and brass fasteners all travel in a single draw.
export function familyCart(){
  const {place,rod,finish}=workshop();
  const oak=0x8f5129,iron=0x41383b,brass=0xe0aa55,teal=0x22605c,cream=0xd6ad76;
  const plank=(w,h,d,c,x,y,z)=>place(new T.BoxGeometry(w,h,d),c,x,y,z);
  rod([-.42,.245,-.07],[.42,.245,-.07],.037,iron);
  for(let i=-2;i<=2;i++)plank(.112,.054,.91,i%2?oak:0x784628,.115*i,.319,-.19);
  for(const s of [-1,1]){
    const x=s*.346;
    // Curved iron tyre, inset wooden felly and brass hub.
    for(const [r,t,c] of [[.226,.021,iron],[.202,.017,oak]])
      place(new T.TorusGeometry(r,t,5,24).rotateY(Math.PI/2),c,x,.245,-.07);
    for(let i=0;i<5;i++){
      const y=.202*Math.cos(i*Math.PI/5),z=.202*Math.sin(i*Math.PI/5);
      rod([x,.245-y,-.07-z],[x,.245+y,-.07+z],.012,0xae6b3a,.012,5,true);
    }
    rod([x,.245,-.07],[x+s*.068,.245,-.07],.048,brass,.031,9);
    plank(.042,.05,.927,oak,s*.233,.278,-.187);
    rod([s*.233,.278,.267],[s*.233,.554,.818],.032,oak);
    rod([s*.233,.554,.812],[s*.233,.554,1.04],.035,iron);
    plank(.044,.45,.045,oak,s*.228,.225,.61);
    for(const z of [-.615,.205]){
      plank(.045,.26,.045,iron,s*.262,.433,z);
      rod([s*.262,.566,z],[s*.262,.586,z],.031,brass,.017);
    }
    plank(.03,.103,.84,oak,s*.265,.452,-.205);
    plank(.032,.013,.84,0xc48551,s*.265,.51,-.205);
  }
  for(let i=0;i<3;i++)plank(.51,.085,.035,oak,0,.41+i*.103,-.61);
  plank(.477,.08,.81,teal,0,.388,-.164);
  for(const x of [-.175,.175])plank(.025,.084,.815,cream,x,.388,-.164);
  for(const [y,z,r] of [[.493,-.43,.074],[.616,-.48,.064]]){
    rod([-.23,y,z],[.23,y,z],r,0x823644,r,12);
    for(const s of [-1,1])rod([s*.145,y,z],[s*.167,y,z],r+.004,cream,r+.004,12,true);
  }
  return finish('Arlen handcart');
}

export function familyFlask(){
  const {turn,rod,finish}=workshop();
  turn(0,0,0,[[0,-.068],[.042,-.068],[.056,-.041],[.055,.022],[.027,.05],[.022,.079],[0,.079]],0x246b6a,12);
  for(const y of [-.043,.014,.069])turn(0,y,0,[[y>.05?.025:.057,0],[y>.05?.025:.057,.01]],0xf1b957,12);
  rod([0,.079,0],[0,.092,0],.019,0xb8783a,.022);
  // Stitched leather sleeve with a brass sun on the side facing the child.
  turn(0,0,0,[[.057,-.033],[.056,.014]],0x66372a,12);
  rod([0,-.009,.055],[0,-.009,.06],.018,0xca893d,.016,8);
  rod([0,-.009,.06],[0,-.009,.062],.01,0xffda8a,.009,4);
  for(const side of [-1,1])for(let j=1;j<=3;j++){
    const a=side*j*.42,x=.057*Math.sin(a),z=.057*Math.cos(a);
    rod([x,-.016,z],[x,-.003,z],.0018,0xe9b56d,.0018,4,true);
  }
  return finish('Arlen tea flask');
}

// Close-up of the linen later carried to Daniel. The folded edges and
// the drawing share one batch. Record the end of each stroke so a cold
// restore can show the finished owl without replaying the hand motion.
export function supperCloth(){
  const {place,finish}=workshop(),strokes=[];
  let end=0;
  function add(shape,color,x,y,z){
    end+=shape.index?.count??shape.attributes.position.count;
    place(shape,color,x,y,z);
  }
  for(let i=0;i<3;i++)
    add(new T.BoxGeometry(.132,.012,.114).rotateY((i-2)*.072),[0xb37b58,0xe1b384,0xb9815c][i],0,i*.012,0);
  const patch=(x,z,w,d,c,y,angle=0)=>add(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2).rotateY(angle),c,x,y,z);
  for(const side of [-1,1]){
    patch(side*.053,0,.005,.114,0x703328,.0304);
    patch(side*.046,0,.0016,.114,0x77352c,.0304);
    for(let i=-6;i<=6;i++)patch(side*.053,i*.008,.0012,.004,0xffdeac,.0308,.17);
    for(let i=-5;i<=5;i++)patch(i*.0076,side*.049,.004,.0014,0xefd1a2,.0304);
  }
  strokes.push(end);
  // Uneven flour ridges and a few loose grains around each impression.
  for(const side of [-1,1]){
    const x=side*.021,z=-.014+side*.002;
    for(let i=0;i<4;i++){
      const r=.016-i*.0036;
      const arc=new T.RingGeometry(r-.0028,r,19,1,.46*i,Math.PI*(i===2?1.76:1.98));
      arc.rotateX(-Math.PI/2).scale(1,1,1.21).rotateY(-side*.26);
      add(arc,i%2?0xfff0d2:0xf6ddb3,x,.031,z);
    }
    for(let i=0;i<17;i++){
      const a=i*2.4,r=.017+.001*(i%6);
      patch(x+Math.sin(a)*r,z+Math.cos(a)*r*1.12,.001+(i%3)*.0006,.0015,0xffefd7,.0314,a);
    }
    strokes.push(end);
  }
  for(const side of [-1,1]){
    patch(.006*side,.016,.005,.024,0x732d1e,.0315,-side*.55);
    patch(.006*side+.002,.016,.0016,.021,0xffe8bf,.0319,-side*.55);
    strokes.push(end);
  }
  const mesh=finish('Flour bird');
  mesh.userData.strokes=strokes;
  return mesh;
}

// The napkin and the offcut are alternatives from the last supper.
export function cartMemory(cloth){
  const {place,rod,finish}=workshop();
  if(cloth){
    for(let i=0;i<3;i++)
      place(new T.BoxGeometry(.132,.012,.114).rotateY(.084*i),i===1?0xc79b69:0xe1bb83,0,i*.012,0);
    for(const x of [-.021,.021])
      place(new T.SphereGeometry(.019,7,4).scale(.86,.18,1.2),0xffefd7,x,.031,-.022);
    rod([-.014,.033,.004],[.012,.033,.009],.004,0x96381c);
    rod([.012,.033,.009],[0,.033,.028],.004,0x96381c);
    for(const x of [-.051,.051])rod([x,.031,-.054],[x,.031,.054],.003,0x96381c);
  }else{
    const profile=new T.Shape();
    profile.moveTo(0,0);profile.lineTo(.168,0);profile.lineTo(.168,.092);profile.closePath();
    const wedge=new T.ExtrudeGeometry(profile,{depth:.116,bevelEnabled:false}).rotateY(-Math.PI/2);
    place(wedge,0xb37744,.058,0,0);
    for(const x of [-.03,.021])
      rod([x,.016,.024],[x,.091,.16],.003,0x784725);
  }
  return finish(cloth?'Flour bird':'Wheel chock');
}

// One moving mesh per shot. The room owns it and releases it with the set.
export function careProp(kind){
  const {place,rod,turn,finish}=workshop();
  if(kind==='stool'){
    for(const x of [-.16,.16])for(const z of [-.14,.14])rod([x,0,z],[x*.88,.29,z*.88],.036,0x6b3921,.032,5);
    place(new T.BoxGeometry(.42,.05,.39),0x8e5229,0,.295,0);
    return finish('Washhouse step');
  }
  if(kind==='remedy'){
    turn(0,0,0,[[.001,-.092],[.052,-.092],[.06,-.076],[.06,.015],[.028,.048],[.028,.07],[.034,.072],[.034,.085],[.001,.085]],0x185659);
    turn(0,0,0,[[.061,-.056],[.061,-.004]],0xffe8bd);
    for(const y of [-.047,-.016,.062])turn(0,0,0,[[y>0?.03:.062,y],[y>0?.03:.062,y+.007]],0x97652d);
    rod([0,.08,0],[0,.109,0],.025,0xbd8749,.027,10);
    return finish('Elena’s bell medicine');
  }
  if(kind==='spoon'){
    rod([-.023,0,0],[.155,0,0],.014,0xca8441,.007,8);
    place(new T.SphereGeometry(.042,12,8).scale(1.3,.33,.87),0xf4d39a,.174,0,0);
    place(new T.SphereGeometry(.03,10,6).scale(1.3,.24,.8),0x873928,.174,.009,0);
    return finish('Third bell spoon');
  }
  if(kind==='cloth'){
    for(let i=0;i<3;i++){
      const x=i*.005;
      place(new T.BoxGeometry(.133,.097,.014),i===1?0xabc7c9:0xe8f2e4,x,-i*.009,i*.013);
      for(const y of [-.023,-.036])place(new T.BoxGeometry(.134,.006,.016),0x2276a4,x,y-i*.009,i*.013);
    }
    return finish('Lily’s folded linen');
  }
  place(new T.IcosahedronGeometry(.052,1).scale(1.3,.8,.65),0xaf5620,0,0,0);
  place(new T.IcosahedronGeometry(.045,1).scale(1.26,.72,.6),0xffd58b,0,-.007,.013);
  for(let i=0;i<4;i++)place(new T.IcosahedronGeometry(.005,0),0x9a5d26,(i-1.5)*.019,.007*Math.sin(7*i),.038);
  return finish('Leo’s breakfast crust');
}

// The last supper. Origins are the grips, except for the bag and inkpot
// that stand on the trestle. Keep each accessory to one draw call.
export function supperProp(kind){
  if(kind==='spoon')return careProp(kind);
  const {place,rod,turn,finish}=workshop();
  const brass=0xc4893f,leather=0x512822;
  if(kind==='pen'){
    rod([0,-.073,0],[0,.18,0],.003,0xf8deb4,.008);
    rod([0,-.075,0],[0,-.052,0],.001,0x1b1824,.005);
    for(let i=0;i<12;i++)
      rod([0,.047+i*.012,0],[0,.08+i*.012,.037*Math.sin(.24*(i+1))],.01,i%2?0x456887:0x7391a3,.004);
  }else if(kind==='ink'){
    turn(0,0,0,[[.05,0],[.055,.014],[.055,.06],[.032,.079],[.032,.1],[0,.1]],0x152032);
    turn(0,.092,0,[[.035,0],[.036,.01],[.028,.011]],brass);
  }else if(kind==='satchel'){
    place(new T.BoxGeometry(.36,.237,.119),leather,0,.12,0);
    place(new T.BoxGeometry(.37,.135,.147),0x803d2c,0,.175,0);
    for(const x of [-.11,.11]){
      place(new T.BoxGeometry(.041,.249,.159),0x381f1b,x,.13,0);
      place(new T.BoxGeometry(.062,.046,.016),brass,x,.108,.08);
      place(new T.BoxGeometry(.036,.021,.018),leather,x,.108,.08);
    }
    place(new T.TorusGeometry(.082,.012,6,16,Math.PI),leather,0,.235,0);
  }else if(kind==='boots'){
    for(const x of [-.091,.091]){
      turn(x,-.028,0,[[.076,0],[.059,.16],[.063,.23],[0,.24]],leather);
      turn(x,-.036,0,[[.08,0],[.08,.036],[.063,.036]],0x9a5631);
      place(new T.SphereGeometry(1,12,8).scale(.071,.067,.128),0x663027,x,.211,.056);
      place(new T.BoxGeometry(.145,.026,.26),0x2c1918,x,.263,.056);
      for(let i=0;i<3;i++)rod([x-.031,.04*i+.039,.062],[x+.031,.04*i+.045,.062],.007,brass);
    }
  }else if(kind==='coin'){
    turn(0,0,0,[[0,0],[.033,0],[.034,.01],[0,.01]],0xe09247);
  }else if(kind==='dumpling'){
    place(new T.SphereGeometry(1,12,7).scale(.052,.034,.036),0xffd69b,0,0,0);
    for(let i=-2;i<=2;i++)rod([.014*i,.019,-.005],[.014*i,.039,.009],.008,0xffe3b1);
  }else throw Error('Unknown supper prop '+kind);
  return finish('Arlen '+kind);
}

// The key and the folded paper share the proportions of the close-up
// played when the player chooses Release the key.
export function gateProp(kind){
  const {turn,place,rod,finish}=workshop();
  const brass=0xe7ac53,red=0x933732;
  if(kind==='key'){
    place(new T.TorusGeometry(.031,.008,6,18).rotateX(Math.PI/2),brass,-.077,0,0);
    rod([-.048,0,0],[.095,0,0],.009,brass);
    for(let i=0;i<3;i++)rod([.05+.018*i,0,0],[.05+.018*i,0,.019+(i%2)*.016],.006,brass);
  }else if(kind==='envelope'){
    place(new T.BoxGeometry(.44,.026,.302),0x663920,0,0,0);
    place(new T.BoxGeometry(.376,.014,.253),0xf4e3bd,0,.019,0);
    for(const s of [-1,1])rod([s*.187,.027,-.122],[0,.027,.006],.003,0xb08d58);
    turn(0,.028,0,[[.039,0],[.04,.01],[0,.01]],red);
    turn(0,.038,0,[[.027,0],[.024,.001]],brass);
  }else if(kind==='ruler'){
    place(new T.BoxGeometry(.035,.285,.014),0xd69b55,0,0,0);
    for(let i=0;i<17;i++)place(new T.BoxGeometry(i%4 ? .01 : .024,.003,.016),0x583426,.005,i*.016-.126,0);
  }else if(kind==='cord'){
    rod([0,-.5,0],[0,.5,0],.006,0xff3850);
  }else if(kind==='lamp'){
    place(new T.TorusGeometry(.056,.009,6,18),brass,0,-.046,0);
    for(const y of [-.108,-.295])rod([0,y-.012,0],[0,y+.012,0],.103,0x51342c,.108,8);
    for(const x of [-.063,.063])for(const z of [-.063,.063])rod([x,-.12,z],[x,-.285,z],.008,brass);
    turn(0,-.28,0,[[.071,0],[.071,.164]],0xffdf93,8);
  }else throw Error('Unknown gate prop '+kind);
  return finish('Aetheris '+kind);
}

// The player draws on the first tread. Build the trail once. The tip and
// revealed triangles always share a segment, even after a long frame.
export function ferryNotebook(){
  const {place,rod,finish}=workshop();
  const root=new T.Group(),up=new T.Vector3(0,1,0);
  root.name='Shore notebook';
  place(new T.BoxGeometry(.293,.009,.286),0x442225,0,.005,0);
  place(new T.BoxGeometry(.28,.008,.274),0x967452,.002,.013,0);
  place(new T.BoxGeometry(.276,.002,.27),0xb59974,.002,.018,0);
  for(let i=-2;i<=2;i++)
    place(new T.TorusGeometry(.016,.002,4,10),0xad793c,-.134,.01,i*.05);
  for(const z of [-.097,.105]){
    rod([-.105,.02,z],[.119,.02,z],.0013,0x975241,.0006,4,true);
    place(new T.BoxGeometry(.01,.001,.01).rotateY(.785),0x903935,-.105,.02,z);
  }
  // Two grains in the margin, like the children on Elias's flour map.
  for(const x of [.09,.104]){
    const seed=new T.IcosahedronGeometry(.004).scale(1,.53,2.1).rotateY(x*110);
    place(seed,0x663731,x,.02,-.078);
  }
  root.add(finish('Linen bound sketchbook'));
  function stroke(points){
    const path=[],tri=[];
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i];
      const n=Math.ceil(Math.hypot(u-x,v-z)*400);
      for(let j=0;j<n;j++)path.push([x+(u-x)*j/n,z+(v-z)*j/n]);
    }
    path.push(points.at(-1));
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i];
      const a=Math.atan2(v-z,u-x),w=.0026+.0007*Math.sin(i*2);
      const dx=w*Math.sin(a),dz=w*Math.cos(a);
      tri.push(x+dx,z-dz,x-dx,z+dz,u+dx,v-dz,u+dx,v-dz,x-dx,z+dz,u-dx,v+dz);
    }
    const geo=new T.BufferGeometry();
    const vertices=[];
    for(let i=0;i<tri.length;i+=2)vertices.push(tri[i],.02,tri[i+1]);
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    const line=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x372222}));
    root.add(line);
    return {line,path};
  }
  const steps=[[-.087,-.064]];
  for(let i=0;i<5;i++){
    const x=-.05+i*.036,z=-.065+i*.028;
    steps.push([x,z],[x+.002,z+.027]);
  }
  const stair=stroke(steps);
  const tide=stroke([[-.086,.081],[-.082,-.067],[-.053,-.075],[-.042,-.064],[-.045,.078],
    [-.086,.081],[-.086,.01],[-.046,.009],[-.022,-.001],[0,.014],
    [.022,-.004],[.043,.012],[.067,-.006],[.092,.011]]);
  const stick=new T.Mesh(new T.CylinderGeometry(.009,.004,1,6).translate(0,.5,0),
    new T.MeshLambertMaterial({color:0x332829}));
  stick.name='Willow charcoal';
  stick.castShadow=true;
  root.add(stick);
  return {root,up,stick,trace(note,progress){
    const first=note==='steps';
    stair.line.visible=first;tide.line.visible=!first;
    const {line,path}=first?stair:tide;
    const i=Math.round(T.MathUtils.clamp(progress,0,1)*(path.length-1));
    line.geometry.setDrawRange(0,i*6);
    stick.position.set(path[i][0],.02,path[i][1]);
  }};
}

// The same basket and jug recur at three locations. Bake the weave, seams
// and handles into the prop, leaving only the lifted sheet and pump movable.
export function laundryProp(kind){
  const {turn,rod,place,finish}=workshop();
  const box=(w,h,d,c,x,y,z)=>place(new T.BoxGeometry(w,h,d),c,x,y,z);
  const oak=0x60351f,reed=0xaa6937,brass=0xdeab58,blue=0x1c5082,linen=0xe1d6bc;
  if(kind==='basket'){
    turn(0,0,0,[[0,-.18],[.142,-.18],[.176,-.04],[.159,-.035],[.126,-.16],[0,-.16]],oak,20);
    for(let i=0;i<11;i++){
      const r=.145+i*.0032;
      turn(0,-.18+i*.013,0,[[r,0],[r+.003,.006],[r,.012]],i%4===1?0xce9251:reed,20);
    }
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,c=Math.cos(a),s=Math.sin(a);
      rod([.147*c,-.179,.147*s],[.179*c,-.044,.179*s],.004,oak);
    }
    for(const side of [-1,1]){
      for(const z of [-.056,.056])rod([side*.161,-.071,z],[side*.19,0,z],.008,reed);
      rod([side*.19,0,-.06],[side*.19,0,.06],.012,oak);
    }
    for(let i=0;i<3;i++)box(.25,.032,.19,i===1?0xb4ac96:linen,0,-.108+i*.034,0);
    return finish('Washhouse basket');
  }
  if(kind==='cloth'){
    // Curl the hem over the front of the folded stack. The edge has
    // two softer creases beside the stitched crosses and a loose corner.
    const fold=new T.PlaneGeometry(.218,1,16,9),v=fold.attributes.position;
    const path=[[-.086,-.006],[-.079,.011],[-.035,.014],[.032,.013],[.067,.013],
      [.08,.008],[.086,-.003],[.086,-.024],[.086,-.054],[.089,-.082]];
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),row=Math.floor(i/17),[z,y]=path[row];
      const drape=.006*Math.sin(68*x)+.003*Math.cos(129*x);
      const edge=Math.pow(x/.109,4);
      v.setXYZ(i,x,y+drape*.63-.009*edge,z+(row>4?edge*.012+drape*.36:0));
    }
    fold.computeVertexNormals();
    place(fold,0xd3c5a9,0,0,0);
    for(const h of [-.012,-.004])box(.209,.008,.153,0xb8a487,0,h,0);
    for(const y of [-.072,-.064])box(.218,.003,.002,blue,0,y,.091);
    for(const x of [-.03,.03])for(const side of [-1,1])
      rod([x-.016,-.024-.016*side,.092],[x+.016,-.024+.016*side,.092],.0045,blue);
    const sheet=finish('Two blue stitches');
    sheet.material.side=T.DoubleSide;
    return sheet;
  }
  if(kind==='jug'){
    turn(0,0,0,[[0,-.118],[.064,-.118],[.095,-.047],[.088,.008],[.052,.064],[.06,.103],
      [.054,.108],[.046,.095],[.042,.063],[.076,.005],[0,-.076]],0x226365,20);
    for(const [y,r] of [[-.09,.079],[-.042,.096],[-.027,.095],[.089,.06]])
      turn(0,y,0,[[r,0],[r,.008]],brass,20);
    for(const side of [-1,1]){
      rod([.066*side,.045,0],[.127*side,.05,0],.01,brass);
      rod([.127*side,.05,0],[.127*side,-.048,0],.012,oak);
      rod([.127*side,-.048,0],[.08*side,-.06,0],.01,brass);
    }
    return finish('Fever ward pitcher');
  }
  if(kind==='pump'){
    rod([0,0,0],[0,.69,0],.058,0x305556);
    for(const y of [.035,.51,.608,.67])rod([0,y,0],[0,y+.02,0],.068,brass);
    rod([0,.52,0],[0,.52,.315],.028,0x305556);
    rod([0,.546,.31],[0,.457,.31],.033,brass);
    box(.265,.05,.25,oak,0,.157,.31);
    for(const x of [-.09,.09])box(.035,.16,.21,reed,x,.08,.31);
    return finish('Ward pump');
  }
  rod([0,0,0],[0,0,.23],.015,brass);
  rod([-.204,0,.23],[.204,0,.23],.018,oak);
  for(const x of [-.196,.196])rod([x-.009,0,.23],[x+.009,0,.23],.022,brass);
  return finish('Sticking pump handle');
}

// Geometry for the reverse angle inside the infirmary. Static furnishings
// share a single draw, including the same cross stitch as the delivery.
export function bedsideProp(kind){
  const {turn,rod,place,finish}=workshop();
  const box=(w,h,d,c,x,y,z)=>place(new T.BoxGeometry(w,h,d),c,x,y,z);
  const oak=0x50332b,edge=0x86573b,brass=0xc28b4d,linen=0xe9d5ac,blue=0x28577a;
  if(kind==='cup'){
    turn(0,0,0,[[0,-.054],[.044,-.054],[.062,.037],[.063,.053],[.056,.055],[.051,.032],[.038,-.044],[0,-.044]],linen,24);
    for(const h of [.023,.033])turn(0,h,0,[[.063,0],[.063,.005]],blue,24);
    turn(0,.05,0,[[.064,0],[.064,.005],[.055,.006]],brass,24);
    return finish('Blue rim cup');
  }
  if(kind==='quilt'){
    // Arch the cloth across the sleeping boy, with folds falling to the rails.
    const g=new T.PlaneGeometry(.86,1,26,24),v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),z=-v.getY(i)*.69;
      const roll=.014*Math.sin(42*x+7*z)+.006*Math.sin(64*x-5*z);
      const fold=Math.max(0,1-10*z*z);
      v.setXYZ(i,x,roll+.022+.254*fold*(.93+.052*Math.cos(13*x)),z);
    }
    g.computeVertexNormals();
    place(g,0x5c858c,0,0,0);
    for(const i of [22,24])for(let j=0;j<24;j++){
      const a=i+j*27,b=a+27;
      rod([v.getX(a),v.getY(a),v.getZ(a)],[v.getX(b),v.getY(b),v.getZ(b)],.005,linen);
    }
    for(const sign of [-1,1]){
      box(.86,.22,.019,0x3a586b,0,-.089,sign*.34);
      for(const x of [-.35,-.31,.32,.36])box(.016,.215,.023,linen,x,-.088,sign*.34);
    }
    return finish('Ward coverlet');
  }
  if(kind==='tray'){
    box(.518,.042,.284,edge,0,-.021,0);
    for(const x of [-.212,.212])for(const z of [-.105,.105])
      rod([x,-.362,z],[x,-.04,z],.014,oak);
    turn(.187,0,0,[[0,0],[.043,0],[.049,.022],[.02,.03],[.022,.084],[0,.092]],brass);
    rod([.187,.083,0],[.187,.204,0],.019,linen);
    return finish('Medicine stand');
  }
  // Bed, turned posts and layered mattress.
  for(const x of [.209,1.42])for(const z of [-.344,.345]){
    rod([x,0,z],[x,.5,z],.037,oak);
    turn(x,.49,z,[[.046,0],[.04,.031],[.052,.052],[0,.088]],edge);
  }
  box(1.3,.12,.72,oak,.82,.278,0);
  box(1.26,.09,.678,linen,.82,.375,0);
  box(1.31,.012,.74,edge,.82,.315,0);
  box(.042,.54,.74,oak,1.42,.588,0);
  box(.055,.045,.78,edge,1.42,.87,0);
  const pillow=new T.SphereGeometry(1,16,10);
  pillow.scale(.23,.087,.295);
  place(pillow,linen,1.14,.448,0);
  box(.42,.049,.71,0x65868c,.747,.44,0);
  box(.42,.21,.04,0x466771,.747,.346,.35);
  for(const x of [.608,.662,.83,.884]){
    box(.014,.003,.71,linen,x,.466,0);
    box(.014,.21,.004,linen,x,.346,.371);
  }
  for(const x of [.29,.372])for(const d of [-1,1])
    rod([x-.023,.37-.023*d,.344],[x+.023,.37+.023*d,.344],.005,blue);
  // Two low stools, a dark timber screen and a shelf of tinctures.
  for(const [x,z,h] of [[-.32,.11,.417],[-.722,.035,.48]]){
    turn(x,h,z,[[0,-.054],[.165,-.054],[.168,-.012],[.16,0],[0,0]],edge,16);
    for(const i of [-1,1])for(const j of [-1,1])
      rod([x+i*.117,0,z+j*.117],[x+i*.085,h-.05,z+j*.085],.024,oak);
  }
  for(let i=-8;i<=8;i++)box(5,.065,.223,i%2?0x593a32:0x67443a,0,.101,.226*i);
  box(.1,3,3,0x503232,1.69,1.34,.3);
  box(5.6,3,.08,0x493134,0,1.3,-1.07);
  for(let i=-9;i<=9;i++)box(.287,2.3,.03,i%2?0x704438:0x654039,.3*i,1.12,-1.023);
  for(const h of [.26,1.48])box(5.6,.083,.09,oak,0,h,-.97);
  for(const x of [-1.52,-.18,1.22])box(.097,2.8,.11,oak,x,1.3,-.966);
  box(1.22,.05,.23,edge,.52,1.036,-.889);
  for(let i=0;i<6;i++){
    const x=.112+i*.159,h=i%2?.123:.084;
    turn(x,1.061,-.858,[[.051,0],[.056,.02],[.053,h],[.026,h+.028],[.028,h+.067],[0,h+.067]],i%3?0x235452:0x99472b,12);
    turn(x,1.061,-.858,[[.057,.022],[.056,.062]],0xcfae85,12);
    rod([x,1.126+h,-.858],[x,1.15+h,-.858],.022,brass);
  }
  return finish('Fever cot');
}

// The register and thread are small enough to show in close-up. Bake the
// room, chairs and crockery together, leaving only handled pieces separate.
export function arlenProp(kind){
  const {turn,rod,place,finish}=workshop();
  const box=(w,h,d,c,x,y,z)=>place(new T.BoxGeometry(w,h,d),c,x,y,z);
  const oak=0x593328,trim=0x835237,brass=0xe0a756,linen=0xf6dfb5,ink=0x241f33;
  if(kind==='blue'||kind==='green'){
    const colors=kind==='blue'?[0x6887ae,0x9bcbd9,0x587796]:[0x54997a,0x96ca88,0x49795b];
    for(let i=0;i<3;i++)place(new T.TorusGeometry(.041,.004,5,16).rotateY(Math.PI/2),colors[i],(i-1)*.013,0,0);
    return finish('Let-out stitches');
  }
  if(kind==='bowl'){
    turn(0,0,0,[[0,0],[.038,0],[.08,.038],[.081,.061],[.073,.062],[0,.011]],0x466b74);
    turn(0,.052,0,[[0,0],[.071,0],[0,.002]],0xbf5929);
    return finish('Sixth bowl');
  }
  if(kind==='cover'){
    box(.289,.006,.205,0x643527,0,0,.103);
    for(const k of [-1,1])box(.009,.01,.198,brass,k*.126,0,.102);
    box(.054,.01,.054,brass,0,0,.102);
    return finish('Register cover');
  }
  if(kind==='form'){
    box(.285,.008,.206,0x915638,0,0,0);
    box(.269,.003,.194,0xcfa679,0,.006,0);
    for(const k of [-1,1]){
      box(.249,.001,.002,trim,0,.008,.084*k);
      box(.002,.001,.168,trim,.124*k,.008,0);
    }
    for(let j=0;j<4;j++)box(.13-.018*(j%2),.001,.003,trim,-.029,.008,-.057+.013*j);
    turn(.088,.008,-.046,[[0,0],[.021,0],[.019,.004],[0,.005]],0x983423);
    return finish('Foster register');
  }
  if(kind==='pen'){
    rod([0,-.036,0],[0,.116,0],.0035,brass,.007);
    rod([0,.013,0],[0,.094,0],.006,ink);
    place(new T.SphereGeometry(1,10,6).scale(.015,.068,.006),0x78acbc,0,.147,0);
    return finish('Blue quill');
  }
  if(kind==='ink'){
    for(let i=0;i<18;i++)rod([i*.006,0,.004*Math.sin(i*2)],[.006*(i+1),0,.004*Math.sin((i+1)*2)],.0016,ink);
    return finish('Signed line');
  }
  if(kind==='print'){
    place(new T.SphereGeometry(1,12,5).scale(.012,.001,.016),ink,0,0,0);
    return finish('Thumbprint');
  }
  if(kind==='seat'){
    box(.33,.045,.32,trim,0,.319,0);
    box(.305,.033,.31,0x80343a,0,.353,0);
    for(const x of [-.13,.13])for(const z of [-.12,.12])box(.03,.31,.03,oak,x,.153,z);
    return finish('Supper stool');
  }
  // Wood-panelled corner, moonlit panes, shelf with six mismatched bowls.
  box(5,3,.06,0x925e48,0,1.38,-1.09);
  for(let j=-3;j<=5;j++)box(5,.03,.316,j%2?0x664232:oak,0,.005,j*.318);
  for(let i=-9;i<=9;i++)box(.252,2.7,.034,i%2?0x88533a:0x7b4839,.258*i,1.33,-1.042);
  for(const x of [-1.36,-.58,.58,1.36])box(.08,3,.115,oak,x,1.45,-1);
  for(const side of [-1,1]){
    box(.07,3,2.2,oak,side*1.387,1.38,.012);
    for(const h of [.32,1.64])box(.094,.08,2.2,trim,side*1.372,h,.012);
  }
  for(const y of [.32,1.64])box(4,.075,.09,oak,0,y,-.973);
  for(const x of [-.97,.97]){
    box(.684,.85,.038,0x364f72,x,1.098,-.994);
    box(.035,.85,.032,oak,x,1.098,-.958);
    box(.69,.034,.032,oak,x,1.098,-.958);
    box(.82,.04,.17,trim,x,.662,-.922);
    for(const sign of [-1,1])rod([x-.34,1.1,-.961],[x,1.1+sign*.412,-.961],.009,oak);
  }
  box(1.23,.038,.181,trim,0,1.275,-.934);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.176;
    turn(x,1.296,-.916,[[.034,0],[.07,.045],[.073,.061],[.067,.068],[0,.015]],[0x42777a,linen,0xb55842][i%3]);
  }
  for(let j=-2;j<=2;j++)box(.59,.061,.141,0x945a39,0,.514,j*.144);
  for(const x of [-.24,.24])for(const z of [-.3,.3])box(.05,.54,.05,oak,x,.276,z);
  box(.585,.06,.042,oak,0,.465,.319);
  box(.365,.004,.716,0x712637,0,.547,0);
  for(const x of [-.17,.17])box(.009,.001,.714,brass,x,.55,0);
  turn(.19,.548,-.241,[[0,0],[.036,0],[.041,.052],[.024,.065],[.027,.081],[0,.082]],ink);
  turn(-.214,.548,-.246,[[0,0],[.065,0],[.061,.018],[.026,.034],[.023,.071],[0,.082]],brass);
  rod([-.214,.62,-.246],[-.214,.786,-.246],.022,linen);
  return finish('Washhouse supper');
}

// The winter bench and the well use the same pail as the playable lane.
export function yearProp(id){
  if(id==='split'||id==='pair'||id==='wrap'||id==='plain')return makeBucket(id==='split'?null:id);
  const {place,rod,finish}=workshop();
  const box=(w,h,d,c,x,y,z)=>place(new T.BoxGeometry(w,h,d),c,x,y,z);
  const brass=0xe0ac61,oak=0x75452d,iron=0x494048,ivory=0xffefc5;
  if(id==='bench'){
    for(let i=-2;i<=2;i++){
      box(.436,.049,.07,i%2?0x885333:0xa16a43,0,.222,i*.073);
      for(const a of [-1,1])box(.012,.006,.012,brass,a*.287,.247,i*.073);
    }
    for(const a of [-1,1]){
      box(.057,.055,.34,oak,a*.17,.176,0);
      for(const b of [-1,1])rod([a*.17,.072,b*.119],[a*.17,.183,b*.119],.038,oak,.049,8);
    }
    for(let i=0;i<7;i++)place(new T.TorusGeometry(.014,.0035,5,10,4.3).rotateY(.92*i),0xe2b270,.18-.019*i,.258,.145+.024*Math.sin(i*5));
    for(let i=0;i<4;i++)place(new T.TorusGeometry(.054,.006,4,16).rotateX(1.57),0xdca766,-.157,.253+.011*i,.121);
  }else if(id==='rasp'){
    rod([-.063,0,0],[.057,0,0],.022,oak,.016,9);
    rod([.048,0,0],[.067,0,0],.019,brass);
    box(.183,.015,.034,iron,.153,0,0);
    for(let i=0;i<13;i++)box(.005,.002,.033,0x99918a,.077+.013*i,.008,0);
  }else if(id==='slate'){
    box(.236,.014,.16,oak,0,0,0);
    box(.213,.005,.136,0x20232e,0,.008,0);
    for(let i=0;i<5;i++)box(.06+.03*(i%3),.002,.003,ivory,-.017,.011,.018*i-.039);
  }else if(id==='chalk'){
    rod([0,0,0],[.008,.055,0],.009,ivory,.014,7);
    rod([.008,.05,0],[.035,.216,0],.016,oak,.012,8);
    for(const h of [.062,.189,.203])rod([.16*h,h,0],[.16*h,h+.009,0],.017,brass);
  }else if(id==='ward'){
    // Only the near arc of the existing well is in the lane.
    const a=1.532;
    for(let i=-12;i<=12;i++){
      const t=.85+.057*i,u=Math.sin(t),v=Math.cos(t);
      for(const r of [a,a+.055]){
        place(new T.BoxGeometry(.089,.005,.009).rotateY(t),0xe6bf76,r*u,.002,r*v);
      }
      if(!(i%3))place(new T.BoxGeometry(.028,.006,.028).rotateY(t+.785),ivory,(a+.027)*u,.003,(a+.027)*v);
    }
  }else if(id==='pulse'){
    const ripple=new T.Mesh(new T.RingGeometry(.946,1,36).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({color:0x96eeff,transparent:true,depthWrite:false}));
    ripple.name='Stone vibration';
    return ripple;
  }else if(id==='shade'){
    // A single flat, unlit silhouette, rooted at the hero's boots.
    const disk=(x,z,w,d)=>place(new T.CircleGeometry(1,16).rotateX(-Math.PI/2).scale(w,1,d),0xffffff,x,0,z);
    disk(.25,0,.275,.066);disk(.59,0,.253,.139);disk(.88,0,.117,.087);
    for(const k of [-1,1]){
      disk(.21,k*.064,.23,.041);
      place(new T.PlaneGeometry(.31,.053).rotateX(-Math.PI/2).rotateY(-k*.51),0xffffff,.68,0,k*.137);
      disk(.813,k*.207,.068,.036);
    }
    const shape=finish('Shadow beyond the ward');
    shape.material.dispose();
    shape.material=new T.MeshBasicMaterial({color:0x1b1428,transparent:true,opacity:.84,depthWrite:false});
    shape.castShadow=shape.receiveShadow=false;
    return shape;
  }else if(id==='line'){
    for(let i=0;i<3;i++)box(.006,.004,.18-i*.016,ivory,.004*i,0,.006*i);
  }else if(id==='cord'||id==='cordLeft'){
    rod([0,0,0],[1,0,0],.005,0xdba366);
  }
  return finish('Arlen '+id);
}

// At the first supper the open book is foreground, close enough to see
// Amelia working out a bridge span. Page marks and bread share one draw.
export function sharedDesk(gift){
  const {place,rod,finish}=workshop();
  const ink=0x422c35,red=0x8d3036;
  const stroke=(x,z,u,v,color=ink,r=.004)=>rod([x,.144,z],[u,.144,v],r,color,r,4);
  for(const side of [-1,1]){
    stroke(.07*side,.25,.43*side,.25,red);
    for(let i=0;i<3;i++)stroke(side*(.087+i*.035),.206,side*(.107+i*.035),.206);
  }
  // An arch, a ruled baseline, and the seven posts at the ends of six spans.
  stroke(.068,.08,.44,.08);
  for(let i=0;i<=6;i++){
    const x=.08+i*.058;
    stroke(x,.106,x,.02);
    if(i)stroke(x-.058,.009-.135*Math.sin((i-1)*Math.PI/6),x,.009-.135*Math.sin(i*Math.PI/6),red,.006);
  }
  for(let j=0;j<5;j++){
    const z=.113-j*.066;
    for(let i=0;i<3;i++){
      const x=-.42+i*.108;
      stroke(x,z,x+.043+.012*Math.sin(i*8+j),z);
      stroke(x+.014,z-.011,x+.028,z+.009);
    }
  }
  stroke(-.13,-.19,-.09,-.16,red);
  stroke(-.09,-.16,-.06,-.227,red);
  place(new T.BoxGeometry(.086,.012,.159),red,-.126,.087,.41);
  if(gift){
    const share=gift==='share';
    for(const side of [-1,1]){
      const x=share?side*.627:-.82+side*.153,z=share?-.108:.016;
      const yaw=share?(side<0?Math.PI-.8:.8):side*.25;
      const bread=new T.SphereGeometry(1,share?8:14,8,Math.PI/2,share?Math.PI:2*Math.PI);
      place(bread.scale(.145,.093,.128).rotateY(yaw),0xeb963b,x,.064,z);
      if(share)place(new T.CircleGeometry(1,12).scale(.116,.078,1).rotateY(yaw-Math.PI/2),0xffdf95,x,.063,z);
      for(let i=-1;i<=1;i++){
        const dx=share?.068:i*.051,dz=share?i*.045:0;
        place(new T.SphereGeometry(1,6,4).scale(.009,.005,.034).rotateY(yaw+.37),
          0xffda86,x+dx*Math.cos(yaw)+dz*Math.sin(yaw),.156-(share?.01:0)-i*i*.006,z+dz*Math.cos(yaw)-dx*Math.sin(yaw));
      }
      for(let i=0;i<4;i++)place(new T.IcosahedronGeometry(.009+i*.001),0xf6be76,x-.056+i*.029,.01,z+.175+.033*Math.cos(i*4));
    }
  }
  return finish('Amelia’s bridge · '+(gift||'notes'));
}
