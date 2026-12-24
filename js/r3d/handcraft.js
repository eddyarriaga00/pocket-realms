import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Small static pieces share one vertex-coloured draw per movable prop.
function workshop(){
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
  function rod(a,b,r,color,end=r,n=6){
    const from=new T.Vector3(...a),to=new T.Vector3(...b);
    const center=from.clone().lerp(to,.5);
    const g=new T.CylinderGeometry(end,r,from.distanceTo(to),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),to.sub(from).normalize()));
    place(g,color,center.x,center.y,center.z);
  }
  function finish(name){
    const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}));
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.name=name;
    mesh.userData.chapterProp=true;
    return mesh;
  }
  return {place,turn,rod,finish};
}

// The childhood pail is stitched hide. Daniel's wooden well bucket
// belongs to the later household years.
export function springPail(){
  const {turn,rod,finish}=workshop();
  turn(0,0,0,[[0,0],[.16,0],[.204,.32],[.196,.34],[.18,.32],[.15,.015]],0x763a22);
  for(const y of [.04,.29]){
    const r=.165+y*.135;
    turn(0,y,0,[[r,0],[r+.006,.022]],0x44251c);
  }
  turn(0,.267,0,[[.175,0],[0,0]],0x538a91);
  for(let i=0;i<9;i++){
    const h=.062+i*.023;
    rod([.053,h,.152+h*.14],[.067,h+.01,.148+h*.14],.0035,0xd0ac76);
  }
  for(let i=0;i<12;i++){
    const point=a=>[.2*Math.cos(a),.302+.24*Math.sin(a),0];
    rod(point(i*Math.PI/12),point((i+1)*Math.PI/12),.013,0x9b6843);
  }
  return finish('Leather pail');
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
      rod([x-.06,.675,z+.19],[x+.06,.675,z+.19],.012,0x738b88);
      for(const offset of [-.017,.017])
        rod([x+offset,.69,z+.135],[x+offset*1.45,.69,z+.338],.004,0x482421,.008);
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
