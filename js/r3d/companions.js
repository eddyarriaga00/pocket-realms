import {coatBuilder} from './coat.js';
import * as T from 'three';

// One vertex-painted surface per moving part. Share immutable geometry across
// animals of the same coat, but keep pose, tint and hit flash per individual.
const patterns = new Map();
// Authored cross sections are [station, centre, half-width, depth, x].
// Catmull-Rom between them keeps silhouettes round without more draws.
function round(rows,sub){
  const out=[], last=rows.length-1;
  for(let j=0;j<=last;j++)for(let k=0;k<(j<last?sub:1);k++){
    const t=k/sub;
    out.push([0,1,2,3,4].map(c=>{
      const at=i=>rows[Math.max(0,Math.min(last,i))][c]||0;
      const a=at(j-1),b=at(j),d=at(j+1),e=at(j+2);
      const v=b+.5*t*(d-a+t*(2*a-5*b+4*d-e+t*(3*(b-d)+e-a)));
      return c===2||c===3?Math.max(0,v):v;
    }));
  }
  return out;
}
// Centre, half-width and depth of a smoothed surface at any station.
function section(rows,p){
  let i=1; while(i<rows.length-1&&rows[i][0]<p)i++;
  const a=rows[i-1],b=rows[i],t=Math.max(0,Math.min(1,(p-a[0])/(b[0]-a[0]||1)));
  return [1,2,3].map(c=>a[c]+(b[c]-a[c])*t);
}
// Smoothstep that also runs downhill when the edges are reversed.
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};

function sculpt(cat, hound, coat, bib, iris) {
  const fur = new T.Color(coat), light = new T.Color(bib);
  const dark = fur.clone().multiplyScalar(.29), mid = fur.clone().multiplyScalar(.63);
  // Pale coats keep soft markings; dark coats need them deeper to read.
  const marking = fur.clone().multiplyScalar(fur.r+fur.g+fur.b>1.2?.62:.3);
  const black = new T.Color(0x151315), leather = new T.Color(0x9a5a55);
  const pink = new T.Color(0x8c514b), sheen = new T.Color(0x6a636c);
  const eye = new T.Color(iris), glint = new T.Color(0xfff2d9);
  const coatMesh=coatBuilder(),{parts,finish,loft,oval}=coatMesh;
  const sides=[-1,1];
  const count=()=>coatMesh.xyz.length/3;
  const mix=(a,b,t)=>a.clone().lerp(b,t);
  // Markings are painted from position once the part is complete.
  let coats=[];
  function surface(rows,forward,n,color,dye){
    const start=count();
    loft(rows.map(r=>[r[0],r[1],r[2],r[3],color,r[4]]),forward,n);
    if(dye)coats.push([start,count(),dye]);
    return start;
  }
  function close(){
    finish();
    const g=parts[parts.length-1],p=g.attributes.position,c=g.attributes.color;
    for(const [start,end,dye] of coats)for(let i=start;i<end;i++){
      const k=dye(p.getX(i),p.getY(i),p.getZ(i),i-start);
      c.setXYZ(i,k.r,k.g,k.b);
    }
    coats=[];
  }
  // A tapered strand along a polyline: lids, mouth, whiskers and tufts.
  function strand(points,radius,color,n=4){
    const last=points.length-1,start=count()*3;
    loft(points.map((q,i)=>[i,0,i===0||i===last?0:radius,i===0||i===last?0:radius,color]),true,n);
    const xyz=coatMesh.xyz,up=new T.Vector3(),along=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
    points.forEach((q,i)=>{
      along.fromArray(points[Math.min(last,i+1)]).sub(a.fromArray(points[Math.max(0,i-1)])).normalize();
      up.set(0,1,0); if(Math.abs(along.y)>.92)up.set(1,0,0);
      a.crossVectors(up,along).normalize(); b.crossVectors(along,a);
      const r=i===0||i===last?0:radius*(1-.45*i/last);
      for(let k=0;k<n;k++){
        const u=Math.cos(k*2*Math.PI/n)*r,v=Math.sin(k*2*Math.PI/n)*r,at=start+(i*n+k)*3;
        xyz[at]=q[0]+a.x*u+b.x*v; xyz[at+1]=q[1]+a.y*u+b.y*v; xyz[at+2]=q[2]+a.z*u+b.z*v;
      }
    });
  }
  function turn(start,[cx,cy,cz],yaw,pitch=0){
    const xyz=coatMesh.xyz;
    for(let i=start*3;i<xyz.length;i+=3){
      const x=xyz[i]-cx,y=xyz[i+1]-cy,z=xyz[i+2]-cz;
      const h=y*Math.cos(pitch)+z*Math.sin(pitch),f=z*Math.cos(pitch)-y*Math.sin(pitch);
      xyz[i]=cx+x*Math.cos(yaw)+f*Math.sin(yaw);
      xyz[i+1]=cy+h; xyz[i+2]=cz+f*Math.cos(yaw)-x*Math.sin(yaw);
    }
  }

  // Trunk: deep chest, tucked waist and rounded hips.
  const ribs=round([[-.55,.61,0,0],[-.51,.61,.135,.14],[-.43,.61,.19,.20],[-.34,.61,.208,.222],
    [-.25,.62,.19,.20],[-.16,.63,.175,.187],[-.08,.62,.18,.20],[0,.61,.19,.224],
    [.09,.6,.212,.244],[.18,.61,.222,.265],[.26,.63,.21,.26],[.34,.65,.185,.236],
    [.41,.67,.14,.19],[.47,.68,.093,.128],[.5,.69,0,0]]
    .map(([z,y,w,h])=>[z,cat?y*.86:y,cat?w*.78:w,cat?h*.78:h]),cat?3:2);
  surface(ribs,true,20,fur,(x,y,z)=>{
    const [c,w,h]=section(ribs,z),v=Math.max(-1,Math.min(1,(y-c)/(h||1)));
    const ragged=.07*Math.sin(z*43)+.04*Math.sin(z*97+x*31);
    let k=fur;
    if(cat){
      const stripe=smooth(.25,.85,Math.cos(z*44+Math.sin(v*4.5)*1.15))*smooth(-.45,.05,v);
      k=mix(mix(fur,mid,smooth(.3,.9,v)*.6),marking,Math.max(stripe,smooth(.8,.95,v)));
    }else if(hound){
      // A ragged saddle blanket, the scent hound's signature.
      const saddle=smooth(.02,.3,v+ragged)*smooth(-.5,-.36,z+ragged*.6)*(1-smooth(.14,.3,z+ragged));
      k=mix(fur,dark,saddle);
    }else k=mix(fur,mid,smooth(.55,.95,v+ragged)*.8);
    const belly=smooth(cat?.55:.45,cat?.8:.66,-v+ragged);
    const chest=smooth(.24,.38,z+ragged*.5)*smooth(-.35,.1,-v);
    return mix(k,light,Math.max(belly,chest));
  });
  const neck=round([[.5,.26,0,0],[.57,.285,.122,.125],[.66,.31,.168,.174],[.78,.362,.154,.166],
    [.89,.432,.136,.154],[.99,.48,.124,.136],[1.06,.5,0,0]]
    .map(([y,z,w,h])=>[cat?y*.81:y,z,cat?w*.76:w,cat?h*.75:h]),2);
  const nape=surface(neck,false,16,fur,(x,y,z)=>{
    const [c,,h]=section(neck,y),v=(z-c)/(h||1),ragged=.09*Math.sin(y*61+x*47);
    let k=mix(fur,mid,smooth(.2,.8,-v)*.65);
    if(cat)k=mix(k,marking,smooth(.3,.85,Math.cos(y*58+x*9))*(1-smooth(-.1,.35,v)));
    return mix(k,light,smooth(.25,.62,v+ragged)*(1-smooth(.82,.95,y)));
  });
  close();

  // Lower the nape with the chin. Pivot just the neck around its base,
  // leaving the shoulder line and the planted feet undisturbed.
  const rest=parts[0].attributes.position.clone();
  const shoulder=cat?.47:.58;
  for(let i=nape;i<rest.count;i++){
    const dy=rest.getY(i)-shoulder,dz=rest.getZ(i)-.29;
    rest.setY(i,shoulder+.49*dy-.83*dz);
    rest.setZ(i,.29+.66*dy+.5*dz);
  }
  parts[0].morphAttributes.position=[rest];

  // Skull, wider across the cheeks for the cat.
  const skull=round([[-.205,0,0,0],[-.175,.004,.098,.104],[-.11,.008,.158,.16],[-.02,.006,.184,.176],
    [.065,-.002,.174,.162],[.128,-.012,.146,.132],[.17,-.028,.102,.092],[.192,-.04,0,0]]
    .map(([z,y,w,h])=>[z,y,w*(cat?1.07:hound?.98:1.03),h*(cat?.96:1)]),3);
  // Front of the skull at a face coordinate, for seating features on it.
  function front(x,y){
    for(let z=.192;z>-.02;z-=.003){
      const [c,w,h]=section(skull,z);
      if(w&&(x/w)**2+((y-c)/h)**2<=1)return z;
    }
    return -.02;
  }
  const eyeX=cat?.08:.077, eyeY=cat?.014:.024;
  surface(skull,true,24,fur,(x,y,z)=>{
    const ax=Math.abs(x),ragged=.004*Math.sin(y*70+z*40);
    const near=(px,py,r)=>1-smooth(r*.55,r,Math.hypot(ax-px,y-py));
    let k=mix(fur,mid,smooth(.02,-.16,z)*.55);
    if(cat){
      k=mix(k,light,near(eyeX,eyeY,.074)*.45);
      k=mix(k,marking,near(.15,-.015,.04)*.5);
      k=mix(k,light,smooth(-.045,-.085,y+ragged)*smooth(.02,.1,z));
    }else if(hound){
      // Blaze from crown to nose, with warm brow pips and darker eye patches.
      const blaze=(1-smooth(.014,.04+Math.max(0,-y)*.4,ax+ragged))*smooth(-.02,.06,z);
      k=mix(k,mid,near(eyeX+.012,eyeY,.078)*.7);
      k=mix(k,light,Math.max(blaze,smooth(-.065,-.105,y+ragged)*smooth(-.02,.08,z)));
    }else{
      const cheek=smooth(-.025,-.065,y+ragged)*smooth(-.04,.06,z);
      k=mix(k,light,Math.max(cheek,near(.135,-.05,.075)*.8));
    }
    return k;
  });

  const snout=cat?.222:hound?.365:.305;
  const muzzle=round(cat?[[.09,-.062,.098,.074],[.15,-.064,.083,.062],[.19,-.065,.064,.05],[.212,-.066,.042,.036],[snout,-.066,0,0]]
    :hound?[[.08,-.06,.112,.09],[.15,-.058,.09,.08],[.22,-.064,.076,.074],[.29,-.07,.074,.07],
      [.34,-.066,.064,.057],[.36,-.063,.045,.04],[snout+.008,-.062,0,0]]
    :[[.08,-.062,.112,.09],[.14,-.064,.085,.07],[.2,-.066,.06,.054],[.26,-.066,.046,.043],
      [.292,-.064,.034,.032],[snout+.008,-.063,0,0]],2);
  const square=hound?.72:1;
  const start=surface(muzzle,true,16,fur,(x,y,z)=>{
    const [c,w,h]=section(muzzle,z),v=(y-c)/(h||1),ragged=.08*Math.sin(x*150+z*80);
    if(cat)return mix(fur,light,Math.max(smooth(.55,-.05,v+ragged),smooth(.17,.205,z)*.8));
    const blaze=hound?1-smooth(.015,.045,Math.abs(x)):0;
    return mix(fur,light,Math.max(blaze,smooth(.45,-.15,v+ragged),hound?smooth(.27,.33,z):0));
  });
  // Scent hounds have a square, deep muzzle rather than a round tube.
  if(square<1)for(let i=start*3,j=0;i<coatMesh.xyz.length;i+=3,j++){
    const [,w]=section(muzzle,coatMesh.xyz[i+2]),u=Math.cos((j%16)*Math.PI/8);
    coatMesh.xyz[i]=w*Math.sign(u)*Math.abs(u)**square;
  }
  // A point on the muzzle skin: angle 0 is the side, negative is underneath.
  const lip=(z,a,s)=>{
    const [c,w,h]=section(muzzle,z);
    return [s*w*Math.abs(Math.cos(a))**square*1.015,c+h*Math.sin(a)*1.015,z];
  };
  const line=mix(mid,black,.72);
  if(cat){
    oval(0,-.107,.162,.052,.03,.042,light);
    for(const s of sides){
      oval(s*.033,-.075,.196,.045,.032,.034,light,10);
      for(let i=0;i<3;i++)oval(s*(.035+i*.012),-.066-(i%2)*.013,.227-i*.004,.0035,.0035,.003,mid,5);
      for(let i=-1;i<=1;i++)strand([[s*.055,-.073+i*.011,.218],[s*.125,-.072+i*.022,.214],
        [s*.19,-.079+i*.034,.19],[s*.235,-.094+i*.042,.158]],.0021,light,3);
      strand([[0,-.082,.228],[s*.016,-.095,.222],[s*.034,-.097,.21],[s*.05,-.089,.198]],.0036,line);
    }
    strand([[0,-.05,.232],[0,-.066,.234],[0,-.083,.228],[0,-.09,.222]],.003,line);
    surface(round([[-.062,snout+.004,0,0],[-.05,snout+.006,.012,.012],[-.039,snout+.004,.027,.017],
      [-.03,snout,.022,.014],[-.026,snout-.006,0,0]],2),false,10,leather);
  }else{
    // Lower jaw, then a soft lip line that lifts into a faint smile.
    surface(round([[.05,-.1,0,0],[.09,-.108,.078,.04],[.17,-.115,.062,.031],[snout-.08,-.112,.046,.024],
      [snout-.035,-.106,.028,.017],[snout-.018,-.102,0,0]],2),true,14,mix(light,mid,.25));
    for(const s of sides){
      if(hound)oval(s*.043,-.102,.25,.034,.036,.082,light,10);
      strand([lip(snout-.012,-1.45,s),lip(snout-.04,-.92,s),lip(snout-.09,-.82,s),
        lip(snout-.14,-.74,s),lip(snout-.185,-.5,s),lip(snout-.2,-.28,s)]
        .map(([x,y,z])=>[hound&&z<.33&&z>.18?x*1.04:x,y,z]),.0042,line);
      for(let i=0;i<3;i++)oval(...lip(snout-.06-i*.022,-.12-(i%2)*.14,s),.0035,.0035,.0035,mid,5);
    }
    const nw=hound?1:.76,tip=snout+.004;
    surface(round([[-.078,tip-.012,0,0],[-.068,tip-.004,.022*nw,.016*nw],[-.047,tip,.047*nw,.029*nw],
      [-.027,tip-.004,.044*nw,.026*nw],[-.014,tip-.018,0,0]],2),false,14,black);
    for(const s of sides)oval(s*.022*nw,-.048,tip+.025*nw,.011*nw,.009*nw,.006,new T.Color(0x030203),7,s*.45);
    oval(0,-.026,tip+.015*nw,.021*nw,.006,.012,sheen,8);
    strand([[0,-.066,tip+.02*nw],[0,-.086,tip+.008],[0,-.101,tip-.006],[0,-.108,tip-.02]],.0036,line);
  }

  const eyelids=[];
  let ear;
  for(const s of sides){
    // Seat each eye along the skull's own slope so it cannot float.
    const x=s*eyeX,z=front(x,eyeY);
    const yaw=Math.atan((front(x-.012,eyeY)-front(x+.012,eyeY))/.024)*.85;
    const pitch=Math.atan((front(x,eyeY-.012)-front(x,eyeY+.012))/.024)*.7;
    const at=[x,eyeY,z-.002],w=cat?.043:.034,h=cat?.034:.029;
    const first=count();
    oval(x,eyeY,z-.002,w*1.2,h*1.18,.011,line,12,s*(cat?.2:-.06));
    const iris=count();
    oval(x,eyeY,z+.003,w,h,.012,eye,12,s*(cat?.18:-.04));
    oval(x-s*.002,eyeY-.001,z+.0115,cat?.012:.022,cat?.028:.022,.006,black,10);
    oval(x+.01,eyeY+.011,z+.0185,.0075,.0075,.004,glint,8);
    oval(x-.009,eyeY-.01,z+.018,.0035,.0035,.003,glint,6);
    turn(first,at,yaw,pitch);
    eyelids.push([first,iris,count(),eyeY]);
    // Upper lid: a soft fold, higher toward the nose for a gentle gaze.
    const lid=count();
    const arc=[0,.14,.32,.5,.68,.86,1].map(t=>[x+s*w*1.3*Math.cos(Math.PI*(1-t)),
      eyeY+h*(1.16*Math.sin(Math.PI*t)+(cat?.2*(t-.5):.22*(.5-t))),z+.004+.008*Math.sin(Math.PI*t)]);
    strand(arc,cat?.0085:.01,cat?marking:mid,6);
    turn(lid,at,yaw,pitch);
    if(!cat){
      const pip=count(),px=s*.063,py=.084,pz=front(px,py);
      oval(px,py,pz-.002,.021,.011,.008,mix(fur,light,.72),8,s*-.18);
      turn(pip,[px,py,pz-.002],s*.36,.42);
    }
  }

  for(const s of sides){
    if(hound){
      // Long pendant ears, folded at the root and rounded at the bottom.
      surface(round([[-.22,.008,0,0,.196],[-.204,.004,.017,.046,.2],[-.158,-.008,.027,.075,.212],
        [-.072,-.022,.029,.073,.214],[.016,-.035,.031,.063,.198],[.082,-.047,.037,.056,.168],
        [.118,-.052,.026,.036,.132],[.132,-.054,0,0,.11]].map(r=>[...r.slice(0,4),s*r[4]]),2),
        false,14,dark,(x,y,z)=>mix(mix(dark,mid,smooth(-.05,.12,y)),fur,
          smooth(.035,.09,z+y*.12)*.55+smooth(.085,.13,y)*.5));
    }else{
      const rows=round(cat?[[.068,-.022,.072,.04,.096],[.125,-.028,.079,.036,.115],[.19,-.038,.06,.028,.137],
        [.25,-.05,.033,.018,.158],[.302,-.062,0,0,.176]]
        :[[.07,-.025,.074,.046,.094],[.125,-.03,.08,.042,.112],[.19,-.038,.062,.032,.132],
          [.248,-.048,.036,.022,.15],[.285,-.058,0,0,.163]],3).map(r=>[...r.slice(0,4),s*r[4]]);
      const inner=mix(pink,fur,.18),first=count();
      surface(rows,false,16,fur,(x,y,z,i)=>{
        const a=(i%16)*Math.PI/8,u=Math.abs(Math.cos(a)),tipped=smooth(.235,.29,y);
        if(Math.sin(a)>.2&&u<.8&&y>.08)return mix(inner,mid,Math.max(smooth(.5,.8,u),tipped));
        return mix(mix(fur,mid,.35),cat?marking:mid,tipped);
      });
      // Scoop the front face into a cup with a raised rim.
      const xyz=coatMesh.xyz;
      for(let i=first*3,j=0;i<xyz.length;i+=3,j++){
        const a=(j%16)*Math.PI/8,row=rows[Math.floor(j/16)];
        if(Math.sin(a)>0)xyz[i+2]=row[1]+row[3]*Math.sin(a)*(1.15*Math.cos(a)**2-.3);
      }
      turn(first,[s*.11,.12,-.035],s*.28);
      for(let i=0;i<3;i++)strand([[s*(.085+i*.012),.115+i*.012,-.03],[s*(.105+i*.016),.15+i*.014,-.012],
        [s*(.118+i*.022),.172+i*.02,-.016]],.0045,mix(light,inner,.25),3);
      if(cat&&s>0)ear=[first,count()];
      // Cheek ruffs widen the face into a wedge instead of a ball.
      for(let i=0;i<3;i++){
        const tone=cat?mix(fur,light,.12+i*.3):mix(light,fur,.12);
        strand([[s*.09,-.028-i*.03,.052-i*.008],[s*.155,-.048-i*.034,.05-i*.01],
          [s*(cat?.201-i*.016:.19-i*.015),-.062-i*.038,.018]],.034,tone,5);
      }
      if(cat)for(let i=0;i<2;i++)strand([[s*(.07+i*.02),.07,front(.07+i*.02,.07)],
        [s*(.092+i*.04),.098,front(.092,.098)+.012],[s*(.118+i*.055),.118,.14-i*.02]],.0017,light,3);
    }
  }
  if(cat){
    // Forehead M and cheek lines, laid onto the skull so they stay crisp.
    const mark=points=>strand(points.map(([x,y])=>[x,y,front(x,y)+.001]),.0072,marking);
    mark([[0,.062],[0,.092],[0,.122],[0,.15],[0,.166]]);
    for(const s of sides){
      mark([[.024,.064],[.036,.093],[.044,.122],[.05,.15],[.052,.165]].map(([x,y])=>[s*x,y]));
      mark([[.062,.078],[.075,.104],[.092,.118],[.108,.128]].map(([x,y])=>[s*x,y]));
      mark([[.126,.006],[.148,.002],[.166,-.008],[.18,-.022]].map(([x,y])=>[s*x,y]));
    }
  }
  close();
  // Collapse the eye details to a dark line without adding a material or draw call.
  const shut=parts[1].attributes.position.clone();
  // The iris sinks into the skull, leaving only the lash line.
  for(const [first,iris,end,y] of eyelids)for(let i=first;i<end;i++){
    shut.setY(i,y+(shut.getY(i)-y)*.09);
    shut.setZ(i,shut.getZ(i)+(i<iris?.004:-.035));
  }
  parts[1].morphAttributes.position=[shut];
  // One cat ear can flick outward from its root without a separate mesh.
  if(ear){
    const flick=parts[1].attributes.position.clone();
    for(let i=ear[0];i<ear[1];i++){
      const x=flick.getX(i)-.11,y=flick.getY(i)-.09,a=.34*smooth(.11,.2,y+.09);
      flick.setXY(i,.11+x*Math.cos(a)+y*Math.sin(a),.09+y*Math.cos(a)-x*Math.sin(a));
    }
    parts[1].morphAttributes.position.push(flick);
  }

  // Offset stifles and hocks, narrowing to pale socks and toe pads.
  const toe=mix(light,mid,.5),SUB=2,N=12;
  for(const rear of [false,true]){
    const sock=cat?.11:.145;
    const limb=round([[.022,0,.042,.044],[.09,0,.039,.043],[sock,rear?-.016:0,.037,.041],
      [.205,rear?-.048:0,.045,.052],[.27,rear?.006:-.012,.048,.068],
      [.37,rear?.085:-.023,.072,.092],[.47,rear?.069:0,.09,.124],
      [.565,0,.098,.132],[.64,0,.08,.097],[.701,0,0,0]],SUB);
    surface(limb,false,N,fur,(x,y,z)=>{
      const ragged=.012*Math.sin(x*130+z*90);
      let k=fur;
      if(cat)k=mix(fur,marking,smooth(.45,.9,Math.cos(y*66))*smooth(.15,.24,y)*(1-smooth(.46,.58,y)));
      else if(hound)k=mix(fur,dark,rear?smooth(.44,.62,y+z*.5)*.55:0);
      return mix(k,light,1-smooth(sock-.005,sock+(hound?.07:.04),y+ragged));
    });
    oval(0,.04,.018,.059,.04,.07,light,8);
    for(const [x,z] of [[-.041,.07],[-.015,.088],[.015,.088],[.041,.07]])
      oval(x,.024,z,.0175,.024,.03,light,6);
    for(const x of [-.028,0,.028])
      strand([[x,.052,.066],[x,.028,.108-Math.abs(x)*.55],[x,.01,.113-Math.abs(x)*.6]],.0034,toe,3);
    close();
    // The elbow folds back while the front paw stays flat. The hind paw
    // tucks closer to the belly in both the seated and recumbent poses.
    const bent=round(rear
      ? [[.022,.219],[.065,.204],[.076,.15],[.081,.025],[.09,-.021],
         [.139,.045],[.198,.078],[.254,.047],[.31,.012],[.366,0]]
      : [[.022,.325],[.062,.30],[.066,.252],[.07,.138],[.078,.036],
         [.099,-.035],[.16,-.043],[.23,-.01],[.294,0],[.353,0]],SUB);
    const leg=parts[rear?3:2],fold=leg.attributes.position.clone();
    for(let row=0;row<bent.length;row++){
      const [y,z]=bent[row];
      const turn=smooth(0,2*SUB,row)*(1-smooth(3*SUB,5*SUB,row))*1.45;
      const sin=Math.sin(turn),cos=Math.cos(turn);
      for(let j=row*N;j<(row+1)*N;j++){
        const dz=fold.getZ(j)-limb[row][1];
        fold.setY(j,y+dz*sin);
        fold.setZ(j,z+dz*cos);
      }
    }
    // Toe pads and claws move as a unit with the first cross section.
    for(let j=bent.length*N;j<fold.count;j++)fold.setZ(j,fold.getZ(j)+bent[0][1]);
    leg.morphAttributes.position=[fold];
  }

  const path=round((cat?[[0,0,.04],[.13,-.13,.046],[.26,-.18,.047],[.4,-.2,.046],[.54,-.17,.044],[.64,-.11,.042],[.675,-.05,.034],[.66,0,0]]
    :hound?[[0,0,.054],[.08,-.125,.052],[.174,-.23,.045],[.292,-.297,.037],[.414,-.33,.027],[.49,-.33,0]]
    :[[0,0,.067],[.09,-.081,.09],[.19,-.072,.09],[.26,.014,.086],[.26,.146,.074],[.185,.206,.058],[.126,.166,0]])
    .map(([y,z,r])=>[y,z,r,r]),2);
  // Rotate each section perpendicular to the tail centreline.
  const angle=path.map((row,i)=>{
    const prev=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)];
    return Math.atan2(next[1]-prev[1],next[0]-prev[0]);
  });
  const along=i=>i/(path.length-1);
  loft(path.map(([y,z,r],i)=>[y,z,r,r,(u,v)=>{
    const t=along(i);
    if(cat)return mix(fur,marking,t>.84?1:smooth(.1,.75,Math.cos(t*38)));
    if(hound)return mix(mix(fur,dark,smooth(-.1,.7,-v)*(1-t)),light,smooth(.62,.78,t+.035*u));
    return mix(fur,light,Math.max(smooth(.05,.65,v+.15*Math.sin(i*2.4)),smooth(.8,.95,t)));
  }]),false,10);
  path.forEach(([y,z],i)=>{
    for(let j=i*30;j<(i+1)*30;j+=3){
      const dz=coatMesh.xyz[j+2]-z;
      coatMesh.xyz[j+1]=y-dz*Math.sin(angle[i]); coatMesh.xyz[j+2]=z+dz*Math.cos(angle[i]);
    }
  });
  finish();
  // The tail falls to the side on the rug. Keep the root attached and
  // trace the last third back toward the flank, especially for the cat.
  const tucked=parts[4].attributes.position.clone();
  const ringSize=tucked.count/path.length;
  for(let i=0;i<path.length;i++){
    const t=along(i),a=t*(cat?3.42:2.77),r=path[i][2];
    const reach=cat?.185:.169;
    const y=-(cat?.252:.318)*smooth(0,.78,t);
    for(let j=0;j<ringSize;j++){
      const phi=j*Math.PI*2/ringSize;
      const radial=reach-r*Math.cos(phi);
      tucked.setXYZ(i*ringSize+j,reach-radial*Math.cos(a),y+r*Math.sin(phi),-radial*Math.sin(a));
    }
  }
  parts[4].morphAttributes.position=[tucked];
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
  let drink=0,bow=0,itch=0,pounce=0;
  let rest=0,sniff=0,scent=0,doze=0,twitch=0;
  // Fade a habit in and out inside its part of the resting cycle.
  const spell=(u,a,b)=>smooth(a,a+(b-a)*.3,u)*(1-smooth(b-(b-a)*.3,b,u));
  // The trail can rise by more than a whole paw between the hind and
  // front feet. Fit the legs below the shoulders so Care keeps its reach.
  function plant(ground,x,z,y,yaw,scale,dt){
    if(!ground){
      for(const joint of legs)joint.scale.y=1;
      return;
    }
    const sin=Math.sin(yaw),cos=Math.cos(yaw);
    const k=1-Math.exp(-dt*22);
    for(const joint of legs){
      const side=joint.position.x*scale;
      const leg=joint.children[0];
      const tuck=leg.morphTargetInfluences[0]*.219;
      const forward=(joint.position.z+(.04+tuck)*leg.scale.z-height*Math.sin(joint.rotation.x))*scale;
      const rise=ground(x+cos*side+sin*forward,z-sin*side+cos*forward)-y;
      const stretch=1-T.MathUtils.clamp(rise/(height*scale),-.19,.19);
      joint.scale.y+=(stretch-joint.scale.y)*k;
    }
  }
  // Skin points a hand can meet, read from the posed meshes. `inward` faces
  // from the palm into the fur; `side` is the ear or cheek from nearSide().
  const other=new T.Vector3(),middle=new T.Vector3();
  const ear=cat?[.198,-.05,.02]:[.238,.012,-.035];
  function nearSide(from){
    head.updateWorldMatrix(true,false);
    head.localToWorld(other.set(ear[0],ear[1],ear[2]));head.localToWorld(middle.set(-ear[0],ear[1],ear[2]));
    return other.distanceToSquared(from)<middle.distanceToSquared(from)?1:-1;
  }
  function contact(action,side,out,inward){
    if(action==='trick'){
      // The pad of the raised paw for a high five; its underside to hold.
      const leg=legs[0].children[0];
      leg.updateWorldMatrix(true,false);
      if(cat)out.set(0,.014,.108);else out.set(0,.035,-.028);
      leg.localToWorld(out);
      inward?.set(0,0,0);
      return out;
    }
    head.updateWorldMatrix(true,false);
    head.localToWorld(out.set(side*ear[0],ear[1],ear[2]));
    head.localToWorld(middle.set(0,ear[1],ear[2]));
    inward?.copy(middle).sub(out).normalize();
    return out;
  }
  return {root,cat,contact,nearSide,mats:[material],plant,tint(color){
    const next=surfaces(color||coat);
    body.geometry=next[0];head.geometry=next[1];tail.geometry=next[4];
    legs.forEach((l,i)=>l.children[0].geometry=next[i<2?2:3]);
  },tick(e,dt,t,speed=0,o){
    seated+=((e.sit?1:0)-seated)*(-Math.expm1(-dt*7));
    sleep+=((e.sleep?1:0)-sleep)*(-Math.expm1(-dt*4));
    const stride=(1-sleep)*(1-seated)*Math.min(.54,speed*.32), idle=t+(e.seed||0);
    phase=(phase+dt*(5+Math.min(4,speed)*2.4))%(Math.PI*2);
    // Lean into a scratch around the planted front paws. A seated hound
    // used to pull his muzzle away just as the hand arrived.
    const scratch=!cat&&e.reaction==='pet'&&e.response>0?Math.sin(Math.PI*e.response/2.4):0;
    // Keep paws planted between habits. The Care, sleep and travel poses
    // take precedence, including when the player calls a pet mid-stretch.
    const free=o?.calm&&speed<.12&&!e.sleep&&!e.sit&&!e.nuzzle&&!e.sniff&&!(e.response>0)&&!(e.joy>0);
    const cycle=free?rest%31:0,k=-Math.expm1(-dt*(free?9:21));
    drink+=((o?.water?spell(cycle,1,4.8):0)-drink)*k;
    bow+=(spell(cycle,12.2,16)-bow)*k;
    itch+=(spell(cycle,18,22)-itch)*k;
    pounce+=(spell(cycle,25,28)-pounce)*k;
    const sitWeight=Math.max(itch,seated*(1-sleep)*(1-.81*scratch));
    const lean=sitWeight*(cat?.49:.57);
    spine.rotation.x=-lean;
    spine.position.set(0,height*(1-Math.cos(lean))-.26*Math.sin(lean)+.005*Math.sin(idle*3),
      .26*(1-Math.cos(lean))+height*Math.sin(lean));
    spine.position.y-=sleep*(height*.56-.006*Math.sin(idle*2.1));
    body.morphTargetInfluences[0]=sleep;
    head.rotation.set(lean*.87+.046*Math.sin(idle*1.9),Math.sin(idle*.88)*(e.wag?.065:.21),.047*Math.sin(idle*1.3));
    const blink=(idle+(cat?1.31:.83))%(cat?5.1:3.9);
    head.morphTargetInfluences[0]=Math.max(sleep,1-smooth(.018,cat?.18:.09,Math.abs(blink-.2)));
    head.position.y=(cat?.798:1.015)-sleep*(cat?.323:.427);
    head.position.z=.53+sleep*(cat?.08:.113);
    head.rotation.x+=(.24-head.rotation.x)*sleep;
    head.rotation.y+=(.29-head.rotation.y)*sleep;
    head.rotation.z*=1-sleep;
    if(e.nuzzle){head.rotation.y+=Math.sin(idle*4)*.21;head.rotation.z+=cat?-.23:.22}
    if(e.response>0){
      const u=1-e.response/2.4, weight=Math.sin(Math.PI*u);
      head.rotation.x+=weight*(cat?.33:.16);
      head.rotation.z+=weight*(cat?-.17:.32);
      head.rotation.y*=1-weight;
      if(e.reaction==='feed'||e.reaction==='find')head.rotation.x+=weight*(.72+.14*Math.sin(u*28));
      if(e.reaction==='pet')head.rotation.x-=weight*(cat?.58:.04);
      // Eyes close under the hand.
      if(e.reaction==='pet')head.morphTargetInfluences[0]=Math.max(head.morphTargetInfluences[0],Math.min(1,weight*1.3));
      if(e.reaction==='brush')head.rotation.z+=weight*.27*Math.sin(u*14);
    }
    const calm=!!o?.calm&&speed<.12&&!e.sleep&&!e.nuzzle&&!e.sniff&&!(e.response>0)&&!(e.joy>0);
    rest=calm?rest+dt:0;
    // Settle gently, but get out of the way quickly once the pet is busy.
    const u=rest%31,ease=-Math.expm1(-dt*(calm?6:16));
    sniff+=((calm&&!cat&&!e.sit?spell(u,1.8,4.8):0)-sniff)*ease;
    scent+=((calm&&!cat?spell(u,7,9.8):0)-scent)*ease;
    doze+=((calm&&cat?spell(u,2,4.2):0)-doze)*ease;
    twitch+=((calm&&cat?spell(u,6,6.4)+spell(u,6.55,6.95):0)-twitch)*(-Math.expm1(-dt*24));
    // Borrow part of the sleeping nape so the neck follows a lowered nose.
    const dip=Math.max(bow,drink,pounce*.69);
    const low=Math.max(.6*sniff*(1-drink),dip)*(1-seated)*(1-sleep);
    body.morphTargetInfluences[0]=Math.max(sleep,low);
    head.position.y-=low*.427;
    head.position.z+=low*.113;
    head.position.y+=scent*.02;
    head.rotation.x+=low*(1.2+.08*Math.sin(rest*11))-scent*(.34+.035*Math.sin(rest*13));
    head.rotation.y*=1-.6*Math.max(sniff,scent);
    head.morphTargetInfluences[0]=Math.max(head.morphTargetInfluences[0],doze*(1-sleep));
    // Nod into the shallows, fold at the shoulders, then shake the ear.
    const lap=Math.sin(rest*16)*drink,rub=Math.sin(rest*22)*itch;
    head.position.y+=drink*(cat?.168:.149)+bow*(cat?.278:.207);
    head.position.z+=bow*.092;
    head.rotation.x+=lap*.085-.54*bow-.39*pounce;
    head.rotation.z+=itch*(.38+.065*rub);
    head.rotation.y+=.47*itch+.25*pounce*Math.sin(rest*6);
    spine.rotation.x+=.26*dip;
    spine.position.y-=.128*dip;
    tail.rotation.z=.22*pounce*Math.sin(rest*19);
    if(cat)head.morphTargetInfluences[1]=twitch*(1-sleep);
    tail.rotation.y=Math.sin(idle*(cat?1.65:e.wag?12:3))*(cat?.55:e.wag?.72:.17);
    tail.morphTargetInfluences[0]=sleep;
    tail.rotation.y*=1-sleep;
    tail.rotation.x=lean+((cat?-.18:hound?-.48:0)+.08*Math.sin(idle*2))*(1-sleep);
    const swingA=Math.sin(phase)*stride,liftA=Math.cos(phase)*stride;
    for(let i=0;i<4;i++){
      const rear=i>1,joint=legs[i],side=i===0||i===3?1:-1,swing=side*swingA;
      joint.rotation.x=swing;
      if(i===0&&e.reaction==='trick'&&e.response>0)
        joint.rotation.x-=(cat?1.48:1.31)*Math.min(1,e.response/.65,(2.4-e.response)/.85);
      joint.children[0].morphTargetInfluences[0]=rear?Math.min(1,sitWeight+sleep):sleep;
      // Lift on the forward swing and compensate for the toe tipping
      // down as the leg travels back underneath the shoulder.
      joint.position.y=height*Math.cos(swing)+(cat?.8:1)*
        (.095*Math.max(0,swing)+.105*Math.max(0,-side*liftA));
      joint.position.z=rear?-.35+.61*(1-Math.cos(lean)):.26;
      if(!rear){
        const swat=i===0?pounce*(.5+.5*Math.sin(rest*10)):0;
        const fold=.19*dip;
        joint.position.y-=fold;
        joint.rotation.x-=.83*bow+.47*drink+.48*pounce+.64*swat;
        const reach=height-fold+(cat?.078:.108)*bow+(cat?.025:.035)*drink+.036*pounce;
        joint.children[0].scale.y=reach/.58;
        joint.children[0].position.y=-reach;
      }else if(i===2){
        joint.rotation.x-=itch*1.2+.16*rub;
        joint.position.y+=itch*.105+.044*rub;
        joint.position.z+=itch*.17;
      }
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
