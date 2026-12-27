import {coatBuilder} from './coat.js';
import * as T from 'three';

// One vertex-painted surface per moving part. Share immutable geometry across
// animals of the same coat, but keep pose, tint and hit flash per individual.
const patterns = new Map();
function sculpt(cat, hound, coat, bib, iris) {
  const fur = new T.Color(coat), light = new T.Color(bib);
  const dark = fur.clone().multiplyScalar(.29), mid = fur.clone().multiplyScalar(.63);
  const black = new T.Color(0x151315), leather = new T.Color(0x7e4941);
  const eye = new T.Color(iris), glint = new T.Color(0xfff2d9);
  const coatMesh=coatBuilder(),{parts,finish,loft,oval}=coatMesh;
  const sides=[-1,1];
  const back=(u,v,j)=>v<-.65?light:v>.3?(cat?(j%3===0?dark:mid):hound?dark:mid):fur;
  const chest=(u,v)=>v<-.15?light:fur;
  const ribs=[[-.55,.61,0,0],[-.51,.61,.135,.14],[-.43,.61,.19,.20],[-.34,.61,.208,.222],
    [-.25,.62,.19,.20],[-.16,.63,.175,.187],[-.08,.62,.18,.20],[0,.61,.19,.224],
    [.09,.6,.212,.244],[.18,.61,.222,.265],[.26,.63,.21,.26],[.34,.65,.185,.236],
    [.41,.67,.14,.19],[.47,.68,.093,.128],[.5,.69,0,0]];
  loft(ribs.map((row,i)=>[...row.map((v,k)=>cat&&k>0?v*(k===1?.86:.78):v),i>10?chest:back]),true,16);
  const neck=(u,v)=>v>.56?light:v<-.4?mid:fur;
  loft([[.51,.29,0,0,light],[.65,.3,.167,.174,neck],[.78,.36,.16,.17,neck],
    [.89,.438,.144,.164,neck],[1,.485,.125,.13,fur],[1.06,.5,0,0,fur]]
    .map(([y,z,w,h,c])=>[cat?y*.81:y,z,cat?w*.76:w,cat?h*.75:h,c]));
  finish();

  const eyelids=[];
  const mask=(u,v)=>v<-.38?light:Math.abs(u)<.25&&hound?light:fur;
  loft([[-.21,0,0,0,mid],[-.17,0,.119,.123,mid],[-.097,.006,.17,.17,fur],
    [0,0,.185,.176,mask],[.085,-.009,.165,.148,mask],[.14,-.019,.132,.117,mask],
    [.17,-.035,.085,.075,light],[.18,-.04,0,0,light]],true,16);
  const snout=cat?.218:hound?.365:.31;
  const bridge=(u,v)=>v>.25?fur:light;
  loft([[.066,-.066,.105,.084,bridge],[.16,-.061,.095,.082,bridge],
    [snout-.045,-.067,.081,.065,bridge],[snout,-.063,.058,.044,light],[snout+.008,-.06,0,0,light]],true);
  oval(0,-.116,snout-.07,.068,.033,.077,mid);
  oval(0,-.102,snout-.038,.074,.009,.046,black);
  loft([[-.076,snout,0,0,black],[-.05,snout,cat?.025:.055,.024,cat?leather:black],
    [-.03,snout,cat?.032:.059,.026,cat?leather:black],[-.018,snout,0,0,black]]);
  for(const s of sides){
    if(hound){
      loft([[-.205,-.05,0,0,dark,s*.19],[-.18,-.04,.032,.066,dark,s*.198],
        [-.105,-.032,.043,.103,mid,s*.21],[.015,-.038,.048,.114,mid,s*.202],
        [.096,-.052,.049,.093,dark,s*.173],[.136,-.06,.026,.066,mid,s*.14],[.14,-.06,0,0,mid,s*.124]]);
    }else{
      loft([[.045,-.04,.074,.049,fur,s*.093],[.135,-.045,.09,.055,mid,s*.121],
        [.204,-.052,.058,.042,fur,s*.14],[.298,-.064,0,0,dark,s*.177]]);
      loft([[.12,.008,0,0,mid,s*.125],[.149,.009,.049,.009,leather,s*.127],
        [.266,-.034,0,0,mid,s*.17]]);
    }
    const start=coatMesh.xyz.length/3;
    oval(s*.083,.018,.137,.046,.029,.026,dark,10,s*.27);
    oval(s*.083,.018,.149,.033,.021,.019,eye,10,s*.24);
    oval(s*.083,.018,.163,cat?.007:.016,.018,.007,black);
    oval(s*.076,.026,.17,.005,.005,.004,glint,6);
    eyelids.push([start,coatMesh.xyz.length/3]);
    oval(s*.09,.058,.129,.045,.014,.018,cat?dark:light,8,s*.25);
    if(cat){
      oval(s*.041,-.074,.185,.055,.036,.038,light);
      oval(s*.039,.106,.105,.012,.05,.014,dark,6,s*.2);
      for(let i=-1;i<=1;i++)oval(s*.147,-.078+i*.014,.194,.088,.002,.002,light,5,s*i*.16);
    }
  }
  finish();
  // Collapse the eye details to a dark line without adding a material or draw call.
  const shut=parts[1].attributes.position.clone();
  for(const [start,end] of eyelids)for(let i=start;i<end;i++)
    shut.setY(i,.018+(shut.getY(i)-.018)*.09);
  parts[1].morphAttributes.position=[shut];
  // Offset stifles and hocks, narrowing to pale socks and toe pads.
  for(const rear of [false,true]){
    const sock=cat?.11:.145;
    loft([[.026,0,.041,.043,light],[.09,0,.042,.045,light],[sock,rear?-.016:0,.038,.041,light],
      [.205,rear?-.048:0,.048,.054,fur],[.27,rear?.006:-.012,.048,.068,fur],
      [.37,rear?.085:-.023,.076,.095,fur],[.47,rear?.069:0,.092,.126,fur],
      [.565,0,.098,.132,fur],[.64,0,.08,.097,fur],[.701,0,0,0,mid]],false,10);
    oval(0,.044,.021,.058,.044,.078,light);
    for(const s of [-1,0,1])oval(s*.035,.029,.078,.026,.029,.039,light,6);
    finish();
  }
  // Fold the hind paws forward under the haunch, keeping the soles flat.
  const folded=parts[3].attributes.position.clone();
  const fold=[[.026,.22],[.075,.21],[.09,.16],[.085,.02],[.10,.015],
    [.164,.153],[.22,.14],[.25,.034],[.31,.006],[.35,0]];
  for(let i=0;i<folded.count;i++){
    const row=Math.floor(i/10);
    if(row<fold.length){
      const [y,z]=fold[row];
      folded.setY(i,y);
      folded.setZ(i,z+folded.getZ(i)-[0,0,-.016,-.048,.006,.085,.069,0,0,0][row]);
    }else folded.setZ(i,folded.getZ(i)+.22);
  }
  parts[3].morphAttributes.position=[folded];
  const path=cat?[[0,0,.034], [.13,-.13,.039],[.26,-.18,.038],[.4,-.2,.036],[.54,-.17,.033],[.64,-.11,.032],[.675,-.05,.027],[.66,0,0]]:
    hound?[[0,0,.052],[.08,-.125,.049],[.174,-.23,.043],[.292,-.297,.036],[.414,-.33,.026],[.49,-.33,0]]:
    [[0,0,.067],[.09,-.081,.085],[.19,-.072,.083],[.26,.014,.08],[.26,.146,.069],[.185,.206,.056],[.126,.166,0]];
  // Rotate each section perpendicular to the tail centreline.
  path.forEach(([y,z,r],i)=>{
    const prev=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)];
    const a=Math.atan2(next[1]-prev[1],next[0]-prev[0]);
    path[i][3]=a;
  });
  loft(path.map(([y,z,r],i)=>[y,z,r,r,cat?(i%2||i>=6?dark:fur):i>=4?light:fur]),false,10);
  path.forEach(([y,z,r,a],i)=>{
    for(let j=i*30;j<(i+1)*30;j+=3){
      const dz=coatMesh.xyz[j+2]-z;
      coatMesh.xyz[j+1]=y-dz*Math.sin(a); coatMesh.xyz[j+2]=z+dz*Math.cos(a);
    }
  });
  finish();
  return parts;
}

export function companionModel(kind,coat,bib,iris='#ae7037'){
  const cat=kind==='cat', hound=kind==='hound';
  const material=new T.MeshLambertMaterial({vertexColors:true});
  const root=new T.Group(), spine=new T.Group();
  root.name=kind;
  root.add(spine);
  function surfaces(color){
    const key=[kind,color,bib,iris].join('/');
    if(!patterns.has(key))patterns.set(key,sculpt(cat,hound,color,bib,iris));
    return patterns.get(key);
  }
  const geometry=surfaces(coat);
  const body=new T.Mesh(geometry[0],material),head=new T.Mesh(geometry[1],material);
  const tail=new T.Mesh(geometry[4],material);
  spine.add(body,head,tail);
  head.position.set(0,cat?.798:1.015,.53);
  head.scale.setScalar(cat?.86:1);
  tail.position.set(0,cat?.59:.72,-.467);
  const height=cat?.48:.58;
  const legs=[0,1,2,3].map(i=>{
    const joint=new T.Group(), leg=new T.Mesh(geometry[i<2?2:3],material);
    leg.scale.set(cat?.76:1,height/.58,cat?.8:1);
    leg.position.y=-height;
    joint.add(leg); root.add(joint);
    joint.position.set((i%2?1:-1)*(cat?.09:.126),height,i<2?.26:-.35);
    return joint;
  });
  let seated=0,phase=0,sleep=0;
  return {root,mats:[material],tint(color){
    const next=surfaces(color||coat);
    body.geometry=next[0];head.geometry=next[1];tail.geometry=next[4];
    legs.forEach((l,i)=>l.children[0].geometry=next[i<2?2:3]);
  },tick(e,dt,t,speed=0){
    seated+=((e.sit?1:0)-seated)*(-Math.expm1(-dt*7));
    sleep+=((e.sleep?1:0)-sleep)*(-Math.expm1(-dt*4));
    const stride=(1-seated)*Math.min(.54,speed*.32), idle=t+(e.seed||0);
    phase=(phase+dt*(5+Math.min(4,speed)*2.4))%(Math.PI*2);
    // Lean into a scratch around the planted front paws. A seated hound
    // used to pull his muzzle away just as the hand arrived.
    const scratch=!cat&&e.reaction==='pet'&&e.response>0?Math.sin(Math.PI*e.response/2.4):0;
    const sitWeight=seated*(1-.81*scratch);
    const lean=sitWeight*(cat?.49:.57);
    spine.rotation.x=-lean;
    spine.position.set(0,height*(1-Math.cos(lean))-.26*Math.sin(lean)+.005*Math.sin(idle*3),
      .26*(1-Math.cos(lean))+height*Math.sin(lean));
    spine.position.y-=sleep*(height*.647-.009*Math.sin(idle*2.1));
    head.rotation.set(lean*.87+.046*Math.sin(idle*1.9),Math.sin(idle*.88)*(e.wag?.065:.21),.047*Math.sin(idle*1.3));
    head.morphTargetInfluences[0]=sleep;
    head.position.y=(cat?.798:1.015)-sleep*(cat?.19:.31);
    head.rotation.x+=sleep*.56;
    head.rotation.y+=sleep*.52;
    if(e.nuzzle){head.rotation.y+=Math.sin(idle*4)*.21;head.rotation.z+=cat?-.23:.22}
    if(e.response>0){
      const u=1-e.response/2.4, weight=Math.sin(Math.PI*u);
      head.rotation.x+=weight*(cat?.33:.16);
      head.rotation.z+=weight*(cat?-.17:.32);
      head.rotation.y*=1-weight;
      if(e.reaction==='feed'||e.reaction==='find')head.rotation.x+=weight*(.72+.14*Math.sin(u*28));
      if(e.reaction==='pet')head.rotation.x-=weight*(cat?.58:.04);
      if(e.reaction==='brush')head.rotation.z+=weight*.27*Math.sin(u*14);
    }
    tail.rotation.y=Math.sin(idle*(cat?1.65:e.wag?12:3))*(cat?.55:e.wag?.72:.17);
    tail.rotation.y=tail.rotation.y*(1-sleep)+sleep*(cat?1.42:1.14);
    tail.rotation.x=lean+(cat?-.18:hound?-.48:0)+.08*Math.sin(idle*2);
    for(let i=0;i<4;i++){
      const rear=i>1, joint=legs[i], swing=Math.sin(phase+(i===0||i===3?0:Math.PI))*stride;
      joint.rotation.x=swing-(rear?0:1.22*sleep);
      if(i===0&&e.reaction==='trick'&&e.response>0)
        joint.rotation.x-=(cat?1.48:1.31)*Math.min(1,e.response/.65,(2.4-e.response)/.85);
      if(rear)joint.children[0].morphTargetInfluences[0]=Math.min(1,sitWeight+sleep);
      joint.position.y=height*(Math.cos(swing)-(rear?0:.647*sleep)); // Paw tricks pivot at the shoulder, above the ground.
      joint.position.z=rear?-.35+.61*(1-Math.cos(lean)):.26;
    }
    root.position.y=e.joy>0?Math.abs(Math.sin(e.joy*9))*(cat?.06:.19):0;
  }};
}

// Field hares run on the simulation's air timer. Keep the chapter's scripted
// grooming pose separate. One cached coat per biome, one material per animal.
const hareCoats=new Map();
function hareParts(coat){
  const {loft,oval,finish,parts}=coatBuilder();
  const fur=new T.Color(coat),ruff=new T.Color('#e8dfcd'),tip=new T.Color('#31292a');
  const flank=fur.clone().multiplyScalar(.65),guard=fur.clone().multiplyScalar(.39);
  const lining=new T.Color('#b27968'),eye=new T.Color('#130f0c'),glint=new T.Color('#fff3d1');
  const saddle=(u,v,i)=>v<-.6?ruff:v>.55?(i%3?flank:guard):fur;
  const sides=[-1,1];
  loft([[-.27,.19,0,0],[-.22,.19,.099,.122],[-.14,.195,.14,.16],
    [-.045,.183,.142,.157],[.05,.176,.116,.13],[.145,.19,.089,.119],
    [.19,.222,.072,.087],[.22,.24,0,0]].map(row=>[...row,saddle]),true);
  oval(0,.204,-.258,.052,.057,.07,(u,v)=>v>.1?flank:ruff);
  // Haunches fold around the rib cage. Keep the hocks free for push-off.
  for(const s of sides)oval(.093*s,.158,-.102,.068,.118,.121,saddle);
  finish();
  // Nape and tapered muzzle rotate about the base of the neck.
  loft([[-.092,.016,0,0,flank],[-.055,.038,.075,.096,flank],
    [.017,.05,.09,.099,saddle],[.082,.04,.079,.078,fur],
    [.139,.016,.061,.047,ruff],[.187,.016,.033,.028,ruff],[.197,.012,0,0,ruff]],true);
  oval(0,.028,.189,.021,.014,.014,tip);
  for(const s of sides){
    oval(s*.075,.079,.056,.018,.023,.038,fur);
    oval(s*.086,.074,.063,.013,.018,.021,eye);
    oval(s*.098,.081,.071,.003,.003,.003,glint,6);
    oval(s*.032,.002,.142,.035,.032,.044,ruff);
  }
  finish();
  // Build one ear in its own pivot space and instance it on each side.
  const ear=(u,v,i)=>i>=4?tip:v>.45?lining:v<-.4?flank:fur;
  loft([[0,0,.019,.018,fur],[.068,-.006,.032,.02,ear],[.15,0,.038,.018,ear],
    [.206,.007,.03,.013,ear],[.24,.012,.019,.01,ear],[.262,.016,0,0,tip]],false,8);
  finish();
  for(const s of sides){
    oval(s*.103,-.024,-.038,.039,.066,.047,flank);
    oval(s*.103,-.082,.021,.042,.026,.112,ruff);
  }
  finish();
  for(const s of sides){
    oval(s*.049,-.048,.009,.028,.084,.029,fur);
    oval(s*.049,-.12,.042,.029,.022,.057,ruff);
  }
  finish();
  return parts;
}

export function fieldHare(tint){
  const coat=tint==='#c9a87a'?'#ad8764':tint==='#ffd6e6'?'#b49086':tint?'#c8af8f':'#bdb8ae';
  if(!hareCoats.has(coat))hareCoats.set(coat,hareParts(coat));
  const parts=hareCoats.get(coat),mat=new T.MeshLambertMaterial({vertexColors:true});
  const root=new T.Group();
  root.name='FieldHare';
  function mount(i,parent,x,y,z){
    const mesh=new T.Mesh(parts[i],mat);
    mesh.position.set(x,y,z);mesh.receiveShadow=true;
    parent.add(mesh);return mesh;
  }
  const body=mount(0,root,0,0,0),head=mount(1,body,0,.265,.145);
  const a=mount(2,head,-.039,.115,-.01),b=mount(2,head,.039,.115,-.01);
  const back=mount(3,body,0,.108,-.124),front=mount(4,body,0,.142,.128);
  let phase;
  return {root,mats:[mat],tick(e,dt,t,speed){
    phase??=(e.x||0)*.27+(e.y||0)*.31;
    const time=t+phase;
    const run=e.air>0;
    const duration=Math.hypot(e.vx||0,e.vy||0)>45?.28:.2;
    const leap=run?1-Math.min(1,e.air/duration):0;
    const hop=run?Math.sin(leap*Math.PI):e.air==null&&speed>.3?Math.abs(Math.sin(t*10)):0;
    const graze=run||speed>.3?0:T.MathUtils.smoothstep(Math.sin(time*1.45),.08,.85);
    root.position.y=hop*(duration===.28?.205:.135);
    body.rotation.x=hop*(leap-.47)*1.24;
    body.scale.y=1+.016*Math.sin(time*4)-.06*graze;
    head.position.y=.265-.071*graze;
    head.position.z=.145+.027*graze;
    head.rotation.x=graze*1.11-hop*.15+.036*Math.sin(time*6);
    head.rotation.y=.16*Math.sin(time*1.87)*(1-hop);
    a.rotation.z=.16;b.rotation.z=-.16;
    a.rotation.x=-.33-hop*.86-.45*graze+.14*Math.sin(time*3.1);
    b.rotation.x=-.44-hop*.85-.37*graze+.17*Math.sin(time*2.45);
    front.rotation.x=-hop*1.06;
    back.rotation.x=hop*1.99;
    back.position.z=-.124-hop*.079;
  }};
}
