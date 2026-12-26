// One opaque batch per facade, including glass, tile courses and timberwork.
// All instances of a cut share geometry, even after leaving the ash trail.
import * as T from 'three';

const cuts=new Map(),tone=new T.Color();
let finish;
export function batch(){
  const pos=[],colors=[];
  function tri(a,b,c,col){
    pos.push(...a,...b,...c);
    tone.set(col);
    for(let i=0;i<3;i++)colors.push(tone.r,tone.g,tone.b);
  }
  function quad(a,b,c,d,col){
    tri(a,b,c,col);tri(c,d,a,col);
  }
  function box(x,y,z,w,h,d,col,angle=0){
    const s=Math.sin(angle),c=Math.cos(angle);
    const pt=(u,v,l)=>[x+(u*w*c-v*h*s)/2,y+(u*w*s+v*h*c)/2,z+l*d/2];
    const a=pt(-1,-1,1),b=pt(1,-1,1),e=pt(1,1,1),f=pt(-1,1,1);
    const A=pt(-1,-1,-1),B=pt(1,-1,-1),E=pt(1,1,-1),F=pt(-1,1,-1);
    quad(a,b,e,f,col);quad(B,A,F,E,col);
    quad(b,B,E,e,col);quad(A,a,f,F,col);
    quad(f,e,E,F,col);quad(A,B,b,a,col);
  }
  function geometry(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  return {tri,box,quad,geometry};
}
function instance(geo,face){
  finish??=new T.MeshLambertMaterial({vertexColors:true});
  const m=new T.Mesh(geo,finish);
  m.castShadow=m.receiveShadow=m.userData.kit=true;
  m.rotation.y=-(face||0)*Math.PI/2;
  return m;
}
const beam=0x422c2a,oak=0x86523b,stone=0x564951,brass=0xe2a453;
const amber=new T.Color(3.5,1.25,.25);
const walls=[0xc99369,0xb47d59,0xc5937c,0xd1ad82],slate=[0x493f4b,0x623b38,0x514452,0x49333a];
export function kilnBuilding(o){
  const [i,j,a,b]=o.rect,w=o.face&1?b:a,d=o.face&1?a:b;
  const tint=(i*3+j)%4,hall=o.kind==='guild',forge=o.kind==='smith';
  const key=[w,d,tint,hall,forge,!!o.tide,!!o.prism,!!o.garden].join('/');
  if(!cuts.has(key)){
    const {box,tri,geometry}=batch();
    const light=o.garden?new T.Color(2.1,1.27,.54):o.prism?new T.Color(.42,1.6,2.7):amber;
    const wall=o.garden?[0xd7b089,0xd8cab2,0xd4ae8e,0xab9885][tint]:o.prism?[0x8783a4,0xbac4db,0xc6b1ab,0x918da8][tint]:o.tide?[0xc4bc9f,0x709698,0x97aaa3,0xaab9c0][tint]:walls[tint];
    const roof=o.garden?[0x264344,0x274638,0x354944,0x3e5152][tint]:o.prism?[0x302952,0x343058,0x35456f,0x263852][tint]:o.tide?[0x203e4c,0x324054,0x295956,0x3f5061][tint]:slate[tint];
    const h=hall?2.64:2.16,z=d/2;
    const rise=Math.min(1.46,w*.36),angle=Math.atan2(rise,w*.5);
    box(0,h*.5,0,w,h,d,wall);
    box(0,.24,0,w+.1,.55,d+.1,stone);
    for(const y of [.54,h-.12])box(0,y,0,w+.13,.115,d+.13,beam);
    for(const sign of [-1,1]){
      const edge=w*.5*sign;
      tri([-edge,h,sign*z],[edge,h,sign*z],[0,h+rise,sign*z],wall);
      box(0,h+rise*.42,sign*(z+.045),.13,rise,.14,beam);
      for(const end of [-1,1]){
        box(edge,h/2,end*z,.16,h,.16,beam);
        box(sign*w*.24,h+rise*.35,end*(z+.05),w*.39,.105,.11,beam,-sign*angle*.84);
      }
      const len=Math.hypot(w*.5,rise)+.38;
      box(sign*(w*.25+.095),h+rise*.5-.04,0,len,.20,d+.62,roof,-sign*angle);
      for(let k=0;k<6;k++){
        const dist=(len-.14)*(k+1)/6;
        box(sign*dist*Math.cos(angle),h+rise+.107-dist*Math.sin(angle),0,.064,.057,d+.65,k===5?oak:beam,-sign*angle);
      }
      for(let k=1;k<d-1;k+=2){
        const side=k-z;
        box(edge,h*.52,side,.15,h,.12,beam);
        box(edge,h*.59,side+.47,.06,.77,.57,beam);
        box(edge*1.004,h*.59,side+.47,.075,.59,.43,light);
        box(edge,h*.59,side+.47,.12,.048,.47,oak);
      }
      box(sign*.55,.87,z+.064,.16,1.74,.19,beam);
      for(let n=1.13;n<w*.5-.29;n+=1.32){
        const x=sign*n;
        box(x,1.26,z+.043,.75,.96,.10,beam);
        box(x,1.26,z+.105,.58,.78,.05,light);
        box(x,1.26,z+.136,.058,.79,.064,oak);
        box(x,1.3,z+.136,.59,.067,.065,oak);
        box(x,.77,z+.14,.88,.11,.29,oak);
        box(x,1.81,z+.12,.9,.106,.28,beam);
        if(n+.6<w*.5)box(x+sign*.54,h/2,z+.04,.099,h,.096,beam);
      }
    }
    box(0,h+rise+.1,0,.31,.25,d+.76,beam);
    box(0,.83,z+.06,.96,1.66,.1,oak);
    for(let k=-2;k<=2;k++)box(k*.182,.84,z+.121,.017,1.55,.02,beam);
    for(const y of [.32,1.27])box(0,y,z+.137,.91,.10,.042,beam);
    box(.32,.84,z+.195,.094,.115,.1,brass);
    box(0,1.71,z+.16,1.53,.155,.58,beam);
    box(0,.06,z+.19,1.36,.18,.45,stone);
    const accent=hall?0x87353a:forge?0xac5226:0x255058;
    box(0,2.13,z+.115,.45,.71,.092,accent);
    box(0,2.17,z+.18,.21,.21,.035,brass,Math.PI/4);
    for(const side of forge?[-1,1]:[1]){
      const x=w*.29*side;
      box(x,h+.64,-.3,.5,2.05,.56,stone);
      for(const y of [1.37,1.63])box(x,h+y,-.3,.61,.12,.66,beam);
    }
    if(o.garden){
      // A climbing rose on each end of the lintel. Keep all the leaves
      // in the opaque facade so they share its geometry and shadow pass.
      for(const s of [-1,1]){
        for(let i=0;i<9;i++){
          const x=s*(.55+i*(w*.5-.71)/9),y=h-.18-Math.sin(i*.6+tint)*.09;
          const v=z+.26;
          tri([x-.28,y+.1,v],[x+.27,y+.1,v],[x+.07*s,y-.21-(i%3)*.084,v+.14],i%2?0x455e38:0x264432);
          if(i%3===1)box(x,y-.14,v+.11,.12,.13,.08,tint%2?0xf0ab96:0xffdfaf,i);
        }
      }
    }
    if(o.prism){
      // Brass ridge finials and the glaziers' eight-point rose.
      for(const s of [-1,1]){
        box(s*w*.48,h-.09,z+.109,.15,.81,.18,brass);
        box(0,h+rise+.42,s*z,.064,.64,.064,brass);
        box(0,h+rise+.77,s*z,.19,.19,.13,light,Math.PI/4);
      }
      const y=h+rise*.50,r=Math.min(.44,rise*.39);
      box(0,y,z+.16,2*r,2*r,.09,roof,Math.PI/4);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        const pt=(v,b)=>[r*v*Math.sin(b),y+r*v*Math.cos(b),z+.218];
        tri(pt(.12,a),pt(1,a+.31),pt(.82,a-.32),i%2?brass:light);
      }
      box(0,y,z+.234,r*.59,r*.59,.068,brass,Math.PI/4);
    }
    if(o.tide){
      // Copper fish vanes, drying poles, salt-stained boards and shutters.
      for(let i=0;i<5;i++)box(0,.68+i*.29,z+.005,w,.023,.022,0x586060);
      for(const s of [-1,1]){
        box(s*.895,1.23,z+.18,.18,.92,.05,roof);
        box(s*1.44,1.23,z+.18,.21,.92,.05,roof);
        box(s*w*.43,h+.31,z+.23,.09,.85,.095,oak);
        box(s*w*.43,h+.043,z+.24,.27,.55,.028,tint%2?0x196273:0xb55f42);
        box(s*w*.43,h+.02,z+.26,.127,.127,.02,brass,Math.PI/4);
      }
      const top=h+rise+.67;
      box(0,top-.27,.33,.045,.53,.045,brass);
      box(0,top,.33,.66,.094,.075,brass);
      for(const s of [-1,1]){
        box(-.34,top+s*.067,.33,.21,.06,.07,brass,-s*.69);
        box(.06,top+s*.054,.33,.16,.06,.07,brass,s*.55);
      }
    }
    cuts.set(key,geometry());
  }
  return instance(cuts.get(key),o.face);
}

const glow=['#ffac56',2.8,2.12,4.6];
export function kilnLamp(o){
  if(!cuts.has('lamp')){
    const {box,geometry}=batch();
    box(0,1,0,.15,2,.15,beam);
    box(0,.29,0,.32,.67,.32,stone);
    box(0,2.21,0,.34,.58,.34,amber);
    for(const s of [-1,1])for(const t of [-1,1])
      box(s*.17,2.21,t*.17,.044,.61,.044,beam);
    for(const y of [.65,1.58,1.84,2.5])box(0,y,0,.28,.066,.28,brass);
    for(const y of [1.93,2.53])box(0,y,0,.51,.1,.51,beam);
    box(0,2.63,0,.34,.13,.34,stone);
    box(0,2.77,0,.105,.24,.105,brass);
    cuts.set('lamp',geometry());
  }
  const m=instance(cuts.get('lamp'),o.face);
  m.userData.light=()=>glow;
  return m;
}

// Concentric firebrick paths. Sample the actual plateau so the rings stay
// clear of the ash without introducing a second flat terrain or decal pass.
export function kilnPaving(x,z,height){
  const {quad,geometry}=batch();
  const rock=[0x735a56,0x826a61,0x675658,0x755d59,0x927366,0x705857,0x8a6b5b];
  const pt=(r,a)=>{
    const u=x+r*Math.sin(a),v=z+r*Math.cos(a);
    return [u,height(u,v)+.033,v];
  };
  for(let ring=0;ring<18;ring++){
    const r=.17+ring*.372,n=5+ring*4;
    for(let i=0;i<n;i++){
      const hash=(i*79+ring*31+i*ring*17)%83;
      if(ring>=15&&hash<(ring-15)*24)continue;
      const a=(i+ring*.37)*Math.PI*2/n;
      const b=a+Math.PI*2/n-.018/r;
      const R=r+.35+(hash%5)*.002;
      const col=ring===5||ring===14?hash%4?0xac754a:brass:rock[hash%rock.length];
      quad(pt(r,a),pt(R,a),pt(R,b),pt(r,b),col);
    }
  }
  return instance(geometry(),0);
}

// Only on the conversation layer. The furnace, kiln posts and glaze samples
// form one opaque draw. One unlit batch carries the mouth of the fire.
export function firingRoom(){
  const room=new T.Group(),solid=batch(),hot=batch();
  const {box,quad}=solid;
  room.name='Vara · the firing room';
  box(0,1.3,-2.6,12,6,.24,0x895b45);
  box(0,-.07,0,12,.12,12,stone);
  for(let k=-6;k<=6;k++){
    box(k*.88,1.36,-2.39,.115,3.54,.22,beam);
    for(let i=0;i<7;i++)box(k*.88+.44,i*.48,-2.47,.82,.035,.06,oak);
  }
  function vessel(x,y,z,glaze,size){
    const rings=[[0,.65],[.1,.7],[.55,1],[.74,.96],[.9,.57],[1,.57],[1.08,.68]];
    const p=(i,k)=>{
      const [h,r]=rings[i],a=k*Math.PI/6;
      return [x+size*.59*r*Math.sin(a),y+h*size,z+.59*size*r*Math.cos(a)];
    };
    for(let i=0;i<rings.length-1;i++)for(let k=0;k<12;k++)
      quad(p(i,k),p(i,k+1),p(i+1,k+1),p(i+1,k),i===3||i===5?brass:glaze);
  }
  for(let j=0;j<4;j++){
    const y=.28+j*.55;
    box(-1.39,y,-1.67,3.56,.084,.74,beam);
    for(let i=0;i<7;i++)
      vessel(-2.86+.45*i,y+.042,-1.96,[0x387f93,0x9c5835,0x77b2ae,0xd29965][(i+j*3)%4],.23+.035*((i+j)%4));
  }
  for(const x of [-3.1,.25])box(x,1.22,-1.7,.13,2.44,.14,oak);
  box(1.49,1.43,-2.06,1.96,3,.82,stone);
  box(1.49,.77,-1.59,1.5,1.33,.2,0x2c1a22);
  hot.box(1.49,.72,-1.47,1.17,1.06,.05,0xe8420c);
  for(let i=0;i<19;i++){
    const h=.08+.58*Math.sin(4.3*i)**2;
    hot.box(.97+i*.057,.21+h/2,-1.427,.06,h,.06,i%3?0xff940e:0xffcd51,.076);
  }
  for(let i=0;i<11;i++){
    const a=i*Math.PI/10;
    box(1.49+.72*Math.cos(a),1.17+.72*Math.sin(a),-1.4,.28,.211,.54,i%2?0x66372b:0x945642,a);
  }
  for(let i=0;i<6;i++)for(const s of [-1,1])
    box(1.49+.72*s,i*.188+.065,-1.42,.28,.17,.53,0x67382b);
  for(let i=0;i<3;i++)box(1.49,1.99+i*.28,-1.53,1.92,.075,.14,beam);
  for(let i=0;i<6;i++)box(1.03+i*.18,.5,-1.37,.038,.89,.055,beam);
  box(1.49,.93,-1.36,1.28,.052,.055,beam);
  box(0,.6,.58,3.35,.155,.57,oak);
  for(let i=0;i<4;i++)vessel(-.61+i*.37,.68,.52,i===2?0x7aadaf:0xb06944,.16);
  const walls=instance(solid.geometry(),0);
  walls.castShadow=false;
  room.add(walls,new T.Mesh(hot.geometry(),new T.MeshBasicMaterial({vertexColors:true})));
  room.traverse(m=>m.layers.set(2));
  return room;
}

// Planks follow the grade of the square. Keep all the raised pieces clear
// of the walking plane and preserve the original landing and door colliders.
export function tideLanding(x,z,height){
  const {quad,geometry}=batch(),grain=[0x7b685b,0x957660,0x76574a,0x926851,0x886950];
  const pt=(a,b)=>[x+a,height(x+a,z+b)+.031,z+b];
  for(let row=-20;row<20;row++){
    const b=row*.32,w=Math.min(6.4,10.7-Math.abs(b));
    // Tar beneath the seams avoids bright lines from sand below the dock.
    const under=(u,v)=>[x+u,height(x+u,z+v)+.014,z+v];
    quad(under(-w,b),under(-w,b+.32),under(w,b+.32),under(w,b),0x342932);
    let a=-w,i=0;
    while(a<w-.03){
      const end=Math.min(w,a+(i===0?.83+.4*((row+20)%5):2.93));
      const id=(row*7+200+i++*3)%5;
      quad(pt(a,b),pt(a,b+.306),pt(end-.016,b+.306),pt(end-.016,b),grain[id]);
      a=end;
    }
  }
  // Brass compass inlays radiate from the ferry landing.
  const floor=(r,a)=>[x+r*Math.sin(a),height(x,z)+.054,z+r*Math.cos(a)];
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    quad(floor(.06,a),floor(.61,a-.38),floor(i%2?1.34:2,a),floor(.61,a+.38),i%2?0x4a8079:brass);
  }
  return instance(geometry(),0);
}

// One opaque room and two unlit batches for the view through its open shutters.
// Only the ripples move. No extra lights, render targets or reflection pass.
export function chartHouse(){
  const room=new T.Group(),inside=batch(),horizon=batch(),wake=batch();
  const {box}=inside,post=0x3b302c,paint=0x2b626a;
  room.name='Wren · sounding house';
  box(0,-.07,0,16,.13,10,oak);
  for(let i=-6;i<=6;i++){
    const x=i*1.16+.55;
    box(x,1.49,-1.61,.113,4,.14,post);
    box(x+.58,.37,-1.65,1.16,.8,.1,paint);
    box(x+.58,2.95,-1.65,1.16,1.38,.11,paint);
    box(x+.58,2.11,-1.59,1.18,.065,.09,post);
    box(x+.58,2.22,-1.48,.88,.06,.09,brass);
    for(let j=0;j<4;j++)box(x,.81+j*.041,-1.61,.15,.024,.16,0xbb8e60);
  }
  box(0,.756,-1.56,16,.105,.39,oak);
  horizon.box(0,2,-8.8,42,14,.4,0xb9ded8);
  for(let i=0;i<15;i++){
    const h=.72+.5*Math.sin(i*5.63);
    const base=i*1.6-11;
    for(let k=0;k<12;k++){
      const x=base+k*.14,high=1.68+h*.55+.067*Math.sin(14.1*x)+.05*Math.sin(5*x);
      horizon.box(x,1.3,-8.06,.21,2*(high-1.3),.13,0x557c87);
      const top=high+.2+.25*Math.sin(17*x);
      horizon.tri([x-.13,high-.06,-7.91],[x+.13,high-.06,-7.91],[x,top,-7.91],0x557c87);
    }
    horizon.box(i*1.6-11,.94,-7.8,2.25,1.6-h*.45,.15,0x41636b,-.18);
  }
  horizon.box(0,.37,-7.4,39,2.3,.13,0x43888d);
  for(let i=1;i<=9;i++){
    const x=i*2.61-13.96;
    horizon.box(x,1.58,-7.2,.54,.1,.07,0x343d49);
    horizon.box(x,1.88,-7.2,.03,.62,.07,post);
    horizon.tri([x+.01,1.65,-7.14],[x+.27,1.65,-7.14],[x+.01,2.12,-7.14],i%2?0xffcf98:0xa74637);
  }
  for(let i=0;i<105;i++)
    wake.box(Math.sin(i*1.3)*10,.45+(i*41%100)*.0106,-7,.17+(i%6)*.06,.018,.04,i%4?0x70b8b9:0xffdfb3);
  // The pilot's desk, a lead line with brass weights, and the borrowed pencil.
  box(0,.59,.63,4,.09,.61,oak);
  for(let i=0;i<2;i++){
    box(-.22+i*.16,.64+i*.008,.62,.65,.008,.41,0xd1be9c);
    for(let j=0;j<6;j++)box(-.39+i*.16,.647+i*.008,.49+j*.05,.14,.004,.01,0x5d5149);
  }
  box(.043,.656,.62,.48,.008,.41,0xf6e6be);
  for(const side of [-1,1])box(.043+.217*side,.661,.62,.003,.002,.39,0xb39668);
  box(.328,.659,.63,.024,.024,.29,0xdba14a);
  box(.328,.659,.472,.023,.023,.029,0xf3cc91);
  box(.328,.659,.452,.01,.011,.014,0x332c32);
  // Jun's pencil drawing is part of the desk, visible only after the rescue.
  const sketch=batch();
  let strokes=0;
  const path=(pts,color)=>{
    for(let i=1;i<pts.length;i++){
      const [a,b]=pts[i-1],[c,d]=pts[i];
      // The short turns in the J and U need the same pencil width as a
      // long stroke. Overlap the ends to close the joints on small screens.
      const width=color===pencil?.0015:.001;
      const k=width/Math.hypot(c-a,d-b),x=(b-d)*k,z=(c-a)*k;
      const pt=(u,v,q)=>[.04+u+q*x,.663,.624+v+q*z];
      strokes+=6;
      sketch.quad(pt(a-z,b+x,1),pt(c+z,d-x,1),pt(c+z,d-x,-1),pt(a-z,b+x,-1),color);
    }
  };
  const pencil=0x362933;
  const fruit=[[0,-.094],[-.029,-.085],[-.04,-.048],[-.076,.01],[-.083,.053],[-.065,.092],[-.029,.109],[.01,.107],[.042,.11],[.081,.084],[.09,.047],[.079,.007],[.048,-.032],[.034,-.078],[0,-.094]];
  path(fruit,0x45322b);
  path(fruit.map(([x,z])=>[.94*x+.003,.93*z]),0x8d754e);
  path([[0,-.084],[.007,-.123],[.035,-.144]],0x523328);
  path([[.006,-.116],[-.041,-.15],[-.078,-.138],[-.038,-.105],[.006,-.116]],0x405438);
  for(let i=0;i<5;i++)path([[-.069+i*.009,.023+i*.013],[-.039+i*.01,.002+i*.015]],0x987859);
  // Add his signature to the same draw only once he answers to his name.
  const unsigned=strokes;
  path([[-.064,.132],[-.032,.129]],pencil);
  path([[-.046,.13],[-.046,.161],[-.055,.17],[-.066,.165],[-.069,.154]],pencil);
  path([[-.02,.132],[-.019,.159],[-.011,.169],[.004,.167],[.012,.158],[.013,.129]],pencil);
  path([[.027,.169],[.029,.131],[.058,.166],[.06,.126]],pencil);
  const drawing=instance(sketch.geometry(),0);
  room.add(drawing);
  for(const x of [-.69,.78]){
    box(x,1.85,-.86,.014,1.16,.014,0xe3ad74);
    for(let i=0;i<5;i++)box(x,1.37+i*.16,-.86,.04,.029,.04,brass);
    box(x,1.26,-.86,.092,.092,.075,brass,.785);
  }
  const sky=new T.Mesh(horizon.geometry(),new T.MeshBasicMaterial({vertexColors:true}));
  const water=new T.Mesh(wake.geometry(),new T.MeshBasicMaterial({vertexColors:true}));
  room.add(instance(inside.geometry(),0),sky,water);
  room.traverse(m=>{m.layers.set(2);m.castShadow=false});
  room.userData.pose=(t,gentle,night,show,signed)=>{
    drawing.visible=show;
    drawing.geometry.setDrawRange(0,signed?strokes:unsigned);
    water.position.x=gentle?0:.14*Math.sin(t*.84);
    sky.material.color.setHex(night?0x5672a9:0xffffff);
    water.material.color.setHex(night?0x7293c9:0xffffff);
  };
  return room;
}

// A petal for every landing, laid into individual pieces of fieldstone.
export function roseCourt(x,z,height){
  const {tri,quad,geometry}=batch();
  const point=(r,a,h=.033)=>{
    const u=x+r*Math.sin(a),v=z+r*Math.cos(a);
    return [u,height(u,v)+h,v];
  };
  const stone=[0x756659,0x887968,0x796d63,0x766759,0x726351];
  for(let j=0;j<10;j++){
    const n=10+j*5,step=Math.PI*2/n,r=j*.64+.03;
    for(let i=0;i<n;i++){
      const a=(i+.5*(j%2))*step,b=a+step*.979;
      if(j===9&&i%3===0)continue;
      quad(point(r,a),point(r+.615,a),point(r+.615,b),point(r,b),stone[(i*7+j)%5]);
      if(j===7||j===8)quad(point(r,a,.051),point(r+.067,a,.051),point(r+.067,b,.051),point(r,b,.051),brass);
    }
  }
  for(let k=0;k<10;k++){
    const a=k*Math.PI/5,t=(r,b)=>point(r,a+b,.062),tip=k%2?3.1:4.35;
    for(const side of [-1,1]){
      const hue=k%2?(side<0?0x305447:0x537256):(side<0?0x983546:0xd69280);
      tri(t(.51,0),t(2.46,.264*side),t(tip,0),hue);
      tri(t(.51,0),t(.59,.31*side),t(2.46,.264*side),brass);
      tri(t(.51,0),t(.51,side*.32),t(0,0),0xeec675);
    }
  }
  const m=new T.Mesh(geometry(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  m.receiveShadow=true;
  return m;
}
