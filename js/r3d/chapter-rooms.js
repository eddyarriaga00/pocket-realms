import * as T from 'three';

// Room-local instancing keeps the cost of a whole bookcase independent
// of its book count. buildRoom owns and releases every batch and canvas.
export function furnishChapter(L,g,shapes,canvasTex,glows,spin){
  g.name=L.chapter;
  const oak=0x673626,edge=0x341d22,honey=0xac6941,brass=0xf6b75b,ivory=0xffe4b2;
  const cottage=L.chapter==='keeperHome',bronze=0xb5743c;
  const school=L.chapter==='starHall',clinic=L.chapter==='herbHall',wash=L.chapter==='washHome';
  const accent=L.acc,inks=[0x326978,0x944055,0xb77839,0x4e436f,0x365244];
  const wood=[],round=[],lit=[],shade=[];
  const box=(x,y,z,w,h,d,c,a=0)=>wood.push([x,y,z,w,h,d,c,a]);
  const rod=(x,y,z,r,h,c)=>round.push([x,y,z,r,h,r,c]);
  const glow=(x,y,z,w,h,d,c,a=0)=>lit.push([x,y,z,w,h,d,c,a]);
  const shadow=(x,z,w,d)=>shade.push([x,.027,z,w,1,d,0xffffff]);
  function batch(items,geo,mat){
    if(!items.length)return;
    const mesh=new T.InstancedMesh(geo,mat,items.length);
    const temp=new T.Object3D(),color=new T.Color();
    items.forEach(([x,y,z,w,h,d,c,a=0,yaw=0],i)=>{
      temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,yaw,a);
      temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);mesh.setColorAt(i,color.set(c));
    });
    mesh.receiveShadow=true;g.add(mesh);return mesh;
  }
  function candle(x,y,z){
    rod(x,y+.024,z,.105,.048,brass);rod(x,y+.149,z,.056,.226,ivory);
    glow(x,y+.313,z,.064,.101,.054,0xffb63b,.16);
    glow(x,y+.294,z+.024,.039,.065,.043,0xfffbd7);
  }
  function bottle(x,y,z,c,h=.32){
    rod(x,y+h*.32,z,.11,h*.64,c);rod(x,y+h*.73,z,.063,h*.28,c);
    rod(x,y+h*.96,z,.057,h*.17,honey);rod(x,y+h*.33,z,.113,.067,ivory);
  }
  function bench(x,z,w,d,h){
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const u=x+sx*(w/2-.14),v=z+sz*(d/2-.14);
      box(u,h/2,v,.13,h,.13,oak);box(u,.12,v,.16,.071,.16,brass);
    }
    box(x,h-.14,z,w-.15,.18,d-.15,edge);
    for(let j=-1;j<=1;j++)box(x,h-.055,z+j*d/3,w,.11,d/3-.013,j?honey:0x92563b);
  }
  // Woven runner. Border lozenges follow the long edges and the centre
  // motif echoes the diamond on the college doors.
  const carpet=canvasTex(256,768,(c,w,h)=>{
    c.fillStyle=accent;c.fillRect(0,0,w,h);
    function diamond(x,y,r,fill){
      c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);
      c.closePath();c.fillStyle=fill;c.fill();
    }
    for(const a of [5,12,30,34]){
      c.lineWidth=a===12?5:2;c.strokeStyle=a===30?'#45233b':'#ffca73';
      c.strokeRect(a,a,w-a*2,h-a*2);
    }
    for(let i=0;i<3;i++){
      const y=142+i*242;
      diamond(128,y,89,'#302540');diamond(128,y,77,'#d09952');diamond(128,y,71,accent);
      diamond(128,y,48,'#302540');diamond(128,y,35,'#f5d094');diamond(128,y,27,accent);
      c.fillStyle='#fff1b3';c.fillRect(125,y-53,6,106);
    }
    for(let i=0;i<32;i++)for(const x of [22,234])diamond(x,28+23*i,6,'#f6d29b');
    for(let i=0;i<h;i+=3){c.fillStyle='rgba(18,8,30,.19)';c.fillRect(0,i,w,1)}
  });
  const rug=new T.Mesh(new T.PlaneGeometry(2.68,7.51).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:carpet}));
  rug.position.set(7,.018,5.55);rug.receiveShadow=true;g.add(rug);
  for(let i=0;i<34;i++)box(5.72+i*.078,.021,9.351,.038,.009,.098,ivory);

  // Tall timber gable behind the conversation camera's horizon.
  box(7,4.21,-.12,14,3.52,.2,0x392329);
  for(let i=0;i<7;i++){
    box(1+i*2,3.57,.025,1.91,2.04,.12,0x674235);
    for(const s of [-1,1])box(1+i*2+s*.47,3.21,.11,.105,1.66,.14,oak,s*.65);
  }
  for(let i=0;i<=7;i++){
    box(i*2,1.3,.09,.145,2.6,.19,oak);
    box(i*2,2.32,.136,.22,.21,.21,honey);
  }
  for(const y of [.18,.78,2.49]){
    box(7,y,.104,14,.14,.21,edge);
    for(const x of [.07,13.93])box(x,y,5,.15,.14,10,oak);
  }
  for(const side of [-1,1]){
    const x=7+side*3;
    box(x,1.55,.16,1.79,1.72,.1,edge);
    for(let j=-1;j<=1;j++){
      for(let k=0;k<3;k++)glow(x+j*.46,1.075+k*.47,.224,.411,.417,.036,
        cottage||school||clinic?[0xa2dfed,0x7ec7eb,0x638ac5][k]:[0xffca75,0xffad58,0xff8544][k]);
    }
    for(const a of [-1,1]){
      box(x+a*.803,1.54,.31,.22,1.51,.18,accent);
      box(x+a*.803,1.27,.32,.25,.078,.19,brass);
      box(x,1.54,.28,.056,1.03,.063,brass,a*.775);
    }
    box(x,.776,.31,1.9,.12,.47,honey);
    for(let j=1;j<=4;j++)box(7+side*6.88,1.28,j*2,.23,2.56,.17,oak);
  }
  // Relieve the blank back wall above the work surfaces. Each trade has
  // its own landmark, visible from the door even on a narrow display.
  if(school||clinic){
    box(7,1.39,.239,2.86,2.17,.19,edge);
    for(let i=-3;i<=3;i++){
      box(7+i*.367,1.41,.362,.348,2.04,.082,i%2?accent:0x25374e);
      for(const y of [.56,2.29])box(7+i*.367,y,.433,.082,.082,.061,brass,.785);
    }
    if(clinic){
      glow(7,1.733,.45,.246,1,.05,0xffebbd);
      glow(7,1.733,.45,1,.246,.05,0xffebbd);
      for(const s of [-1,1])for(let i=0;i<3;i++){
        box(7+s*.888,1.43+i*.21,.427,.281,.099,.05,0x9cc68f,s*.45);
      }
    }else{
      box(7,1.74,.47,.725,.725,.06,brass,.785);
      box(7,1.74,.517,.558,.558,.058,edge,.785);
      glow(7,1.74,.574,.081,1.26,.062,0x98edff);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        glow(7+.84*Math.sin(a),1.68+.495*Math.cos(a),.447,.046,.082,.031,0xffcb66,a);
      }
    }
  }
  for(const s of [-1,1]){
    const x=7+s*2.014;
    // Dress the gap between the hearth and the window.
    box(x,1.798,.296,1.034,.091,.437,honey);
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.269;
      if(wash){
        for(let j=0;j<=i;j++)box(u,1.891+j*.084,.318,.245,.082,.292,j===1?accent:ivory);
      }else bottle(u,1.85,.3,inks[i],.245+.11*Math.sin(i*1.5));
    }
    for(const v of [-1,1]){
      box(x+v*.359,1.683,.189,.088,.222,.247,edge);
      if(!wash){
        box(x+v*.228,1.474,.341,.029,.574,.041,honey);
        for(let i=-2;i<=2;i++)box(x+v*.228+i*.059,1.177,.339,.066,.437,.087,
          i%2?0x647047:0x87904b,i*.195);
      }else{
        box(x+v*.201,1.342,.384,.342,.793,.047,ivory);
        for(let j=0;j<2;j++)box(x+v*.201,1.049+j*.071,.414,.342,.029,.025,accent);
      }
    }
    // Brass studs and rowan planters frame the exit.
    const u=7+s*1.78;
    rod(u,.24,9.39,.239,.48,oak);
    for(const y of [.08,.421])rod(u,y,9.39,.245,.046,brass);
    for(let i=-3;i<=3;i++){
      box(u+i*.088,.634,9.39+.078*Math.cos(i*2),.111,.537,.094,i%2?0x315945:0x68945a,i*.288);
      if(i%2===0)rod(u+i*.146,.858-Math.abs(i)*.026,9.392,.073,.112,wash?ivory:0xe15838);
    }
    shadow(u,9.39,.89,.86);
    for(let i=0;i<6;i++){
      box(7+s*1.515,.019,2.23+i*1.27,.111,.017,.111,brass,.785);
    }
  }
  for(const [id,x,z,w,d] of L.pieces){
    shadow(x,z,w*1.55,d*1.58);
    if(id==='settle'){
      bench(x,z,w,d,.435);
      const spring=batch([[0,0,0,.217,.041,.068,brass],[-.073,.037,0,.052,.071,.057,edge],
        [.072,.023,0,.039,.091,.051,honey],[0,.052,0,.167,.022,.032,ivory]],
        shapes.box(1,1,1),new T.MeshLambertMaterial());
      spring.name='Window catch';spring.frustumCulled=false;
      const left=new T.Vector3(),right=new T.Vector3();
      g.userData.repairTick=bones=>{
        spring.visible=!!bones;
        if(!bones)return;
        bones['DEF-handL'].getWorldPosition(left);
        bones['DEF-handR'].getWorldPosition(right);
        spring.position.lerpVectors(left,right,.5).sub(g.position);
        spring.rotation.z=Math.atan2(left.y-right.y,left.x-right.x);
      };
      box(x,.485,z,w-.06,.115,d-.05,accent);
      for(const s of [-1,1])box(x+s*.52,.7,z-.32,.103,1.09,.105,oak);
      for(const y of [.76,1.03])box(x,y,z-.32,1.11,.18,.074,honey);
    }else if(id==='hearth'){
      box(x,1.22,z,2.73,2.44,.97,0x514053);
      box(x,.69,z+.54,1.94,1.27,.22,0x231522);
      for(const side of [-1,1])for(let i=0;i<5;i++)
        box(x+side*1.22,.154+i*.301,z+.45,.59,.28,.63,[0x928184,0x756576,0x86757c][i%3]);
      box(x,1.439,z+.47,2,.27,.59,0x978585);
      box(x,1.65,z+.435,3.25,.19,.86,oak);
      box(x,.079,z+.679,3.21,.15,.71,0x675964);
      // A continuous tapered flame with a hot core, instead of bars.
      const fire=new T.Mesh(new T.PlaneGeometry(1.87,1.12),new T.ShaderMaterial({
        uniforms:{phase:{value:0}},transparent:true,depthWrite:false,
        vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec2 v;uniform float phase;
          void main(){
            float x=v.x*2.-1.,y=v.y;
            float u=x+.1*y*sin(8.*y+phase)+.041*sin(phase*1.7+x*12.);
            float h=.63+.22*sin(15.*u+phase*.61)+.12*cos(25.*u-phase*.77);
            float heat=h*(1.-u*u)-y;
            vec3 tint=mix(vec3(1.,.19,.035),vec3(1.,.79,.18),smoothstep(.0,.285,heat));
            tint=mix(tint,vec3(1.,.99,.76),smoothstep(.31,.58,heat));
            gl_FragColor=vec4(tint,smoothstep(-.049,.068,heat));
          }`
      }));
      fire.position.set(x,.794,z+.734);g.add(fire);
      g.userData.fire=fire.material.uniforms.phase;
      for(const side of [-1,1]){
        box(x,.328,z+.84,1.78,.13,.15,edge,side*.117);
        candle(x+side*1.24,1.75,z+.64);
      }
      box(x,2.108,z+.595,.61,.61,.109,brass,.785);
      box(x,2.108,z+.667,.464,.464,.105,accent,.785);
      glow(x,2.108,z+.731,.075,.526,.03,0xffdf94);
      glows.push([x,.93,z+1.12,'#ff7a2c']);
      if(cottage){
        // Recessed stone voussoirs around the firebox, with a brass keystone.
        for(let i=-5;i<=5;i++){
          const a=i*.244;
          box(x+1.04*Math.sin(a),.58+.78*Math.cos(a),z+.83,.241,.31,.178,
            [0xb09983,0x907b72,0x77646a][Math.abs(i)%3],-a);
        }
        box(x,1.35,z+.94,.135,.135,.04,brass,.785);
        for(let n=-5;n<=5;n++){
          box(x+n*.144,.24+.037*Math.sin(n*7),z+.94,.137,.088,.12,edge,n*.75);
          glow(x+n*.144,.25+.037*Math.sin(n*7),z+1.005,.078,.027,.015,n%2?0xff983d:0xff4b1e,n*.75);
        }
        for(const s of [-1,1]){
          box(x+s*.71,.41,z+.991,.048,.43,.052,0x231c28);
          rod(x+s*.71,.644,z+.991,.056,.068,bronze);
          // Sprigs of wintergreen, red rowan berries and brass curtain rings.
          for(let i=0;i<10;i++){
            const u=x+s*(.28+i*.128),y=1.76-.071*Math.sin(i*.37);
            for(const k of [-1,1])
              box(u,y+k*.055,z+.904,.179,.061,.052,k<0?0x265443:0x679057,k*s*.59);
            if(i%3===0)rod(u,y,z+.95,.041,.079,0xc43332);
          }
          for(let i=0;i<5;i++){
            const u=x+s*(2.28+i*.041);
            box(u,1.576,.417,.055,1.55,.08,i%2?0x4b2036:0x80364a,s*.035);
            box(u,1.31,.464,.059,.068,.034,brass);
          }
        }
        // A kettle hangs to one side so the flame remains visible.
        const u=x+.49,v=z+.929,iron=0x252031;
        for(const [r,h,c] of [[.148,.47,iron],[.195,.54,iron],[.223,.61,iron],[.216,.68,iron],[.194,.75,bronze],[.15,.812,iron]])
          rod(u,h,v,r,.075,c);
        rod(u,.872,v,.053,.06,brass);
        for(let j=-4;j<=4;j++){
          const a=j*.37;
          box(u+.204*Math.sin(a),.708+.315*Math.cos(a),v,.092,.025,.025,bronze,-a);
        }
        box(u,1.213,v,.026,.419,.027,iron);
        box(u-.24,.704,v,.093,.265,.092,iron,.72);
        cottageAir(g,canvasTex);
      }
      if(L.alone){
        // The two small boots beneath the mantel from the window memory.
        for(const side of [-1,1]){
          box(x+side*.125,.16,z+1.14,.211,.178,.339,oak);
          rod(x+side*.125,.271,z+1.076,.105,.285,edge);
          rod(x+side*.125,.378,z+1.076,.116,.05,honey);
        }
      }
    }else if(id==='quilt'){
      bench(x,z,w,d,.38);
      box(x,.52,z,w-.11,.28,d-.1,ivory);
      box(x,.72,z-d*.31,w*.69,.18,.55,0xfff1d0);
      box(x,.671,z+d*.14,w-.034,.098,d*.68,accent);
      for(let j=0;j<5;j++)box(x,.729,z+d*(.36-j*.094),w-.052,.023,j===0?.085:.021,j?0x462942:brass);
      for(const s of [-1,1]){
        box(x+s*(w/2-.082),.571,z-d/2+.12,.135,1.14,.135,oak);
        rod(x+s*(w/2-.082),1.15,z-d/2+.12,.093,.114,brass);
      }
      box(x,.773,z-d/2+.12,w-.21,.46,.11,oak);
      if(cottage&&x>7){
        for(const s of [-1,1]){
          const u=x+.13*s;
          box(u,.081,z+d*.48,.213,.135,.35,edge);
          rod(u,.189,z+d*.46,.105,.24,oak);
          rod(u,.267,z+d*.46,.112,.035,bronze);
        }
      }
    }else if(id==='shelf'){
      box(x,1.05,z-d*.42,w,2.1,.12,edge);
      for(const s of [-1,1])box(x+s*(w/2-.064),1.06,z,.129,2.12,d,oak);
      for(let j=0;j<5;j++){
        const y=.18+j*.478;
        box(x,y,z,w,.089,d,j===4?honey:oak);
        if(j===4)break;
        for(let i=0;i<Math.floor((w-.28)/.239);i++){
          const u=x-w/2+.245+i*.239,v=z+d/2-.21;
          const c=inks[(i+j*3)%5],h=.255+.109*(.5+.5*Math.sin(i*71+j));
          if(clinic||wash||j===1)bottle(u,y+.05,v,c,h);
          else{
            box(u,y+h/2+.052,v,.21,h,.319,c);
            box(u,y+.119,v+.16,.19,.029,.013,brass);
          }
        }
      }
    }else if(id==='orrery'){
      for(const [r,y,h,c] of [[.96,.12,.24,edge],[.79,.265,.087,brass],[.24,.73,.916,oak],[.73,1.2,.126,brass]])
        rod(x,y,z,r,h,c);
      const shapesRing=new T.TorusGeometry(.747,.023,6,40);
      const orbit=new T.Group();orbit.position.set(x,1.94,z);g.add(orbit);spin.push(orbit);
      for(let i=0;i<3;i++){
        const ring=new T.Mesh(shapesRing,new T.MeshBasicMaterial({color:i===1?0x9eeaff:brass}));
        ring.rotation.set(.59+i*.71,.44*i,.27);orbit.add(ring);
      }
      const sun=new T.Mesh(shapes.sphere(.238,18,12),new T.MeshBasicMaterial({color:0xffda71}));
      orbit.add(sun);glows.push([x,2.64,z,'#869de1']);
    }else if(id==='wash'){
      for(const s of [-1,1]){
        const u=x+s*.52;
        rod(u,.384,z,.514,.766,oak);rod(u,.74,z,.522,.072,brass);rod(u,.786,z,.445,.02,0x75b7bb);
        for(let j=0;j<3;j++)box(u,.8+j*.06,z+.277,.53,.066,.409,j===1?accent:ivory);
      }
    }else{
      const h=id==='altar'?1.04:.82;
      bench(x,z,w,d,h);
      candle(x-w*.35,h,z-d*.24);
      if(id==='brew'){
        for(let j=0;j<6;j++)bottle(x-.51+j*.284,h,z-.148,inks[j%5],.28+(j%3)*.103);
        rod(x,h+.08,z+.206,.195,.16,0xc6b39c);
      }else if(id==='supper'){
        for(const s of L.alone?[1]:[-1,1])for(const a of wash?[-1,0,1]:[0]){
          const u=x+a*.97,v=z+s*.49;
          rod(u,h+.05,v,.233,.095,ivory);rod(u,h+.103,v,.18,.022,0xcb662c);
          rod(u+.318,h+.116,v,.074,.225,brass);
          if(cottage){
            rod(u-.284,h+.024,v,.062,.027,bronze);
            box(u-.438,h+.022,v,.246,.025,.034,honey);
            if(s<0)box(u+.174,h+.102,v,.109,.008,.014,edge);
          }
        }
        rod(x,h+.14,z,.199,.28,0x61322c);rod(x,h+.32,z,.105,.142,honey);
      }else{
        for(const s of [-1,1]){
          box(x+.269*s,h+.053,z,.54,.079,.716,0x582139);
          box(x+.252*s,h+.114,z,.477,.051,.661,ivory);
          for(let j=0;j<5;j++)box(x+.252*s,h+.146,z-.21+j*.083,.321,.009,.016,edge);
        }
        rod(x+.79,h+.1,z,.097,.2,0x213052);
        box(x+.85,h+.365,z,.044,.418,.041,ivory,-.37);
        if(id==='altar')glows.push([x,1.5,z,'#a9caff']);
      }
    }
  }
  // The same room may be reused across visits. Keep the changes in
  // independent batches so a completed errand needs no room rebuild.
  const props=g.userData.keepsakes=[];
  function keepsake(key,items,source=false){
    const mesh=batch(items,shapes.box(1,1,1),new T.MeshLambertMaterial());
    mesh.name=source?key+' source':key;mesh.userData.source=source?key:null;mesh.visible=false;props.push(mesh);
  }
  if(L.house?.recovery){
    const cups=[];
    for(const x of [3.29,4.91]){
      cups.push([x,.94,4.64,.21,.22,.21,ivory],[x,1.053,4.64,.168,.012,.168,0x8a4021],
        [x+.132,.953,4.64,.077,.089,.055,brass]);
    }
    keepsake('tea',cups);
  }
  if(wash){
    keepsake('spoon',[
      [6.67,.87,5.48,.06,.04,.36,0xe3c49d],
      [6.63,.88,5.28,.13,.044,.14,0xfbe1b7],
      [6.69,.91,5.68,.066,.096,.092,brass]
    ]);
    const sheet=[[11.98,.76,1.56,1.93,.063,.56,ivory],[11.98,.8,1.76,1.94,.018,.036,0x256289]];
    for(let i=0;i<4;i++)sheet.push([11.42,.799,1.54,.31,.02,.048,brass,0,i*Math.PI/4]);
    keepsake('linen',sheet);
  }else if(L.chapter==='keeperHome'&&!L.alone){
    const spool=[];
    for(let j=0;j<7;j++){
      const end=j===0||j===6;
      const r=end?.164:.125;
      spool.push([9.51,.855+j*.044,7.85,r,.045,r,end?brass:0xd51c36,0,j*.22]);
    }
    spool.push([9.68,.838,7.95,.37,.018,.026,0xed2740,0,-.51]);
    keepsake('thread',spool,true);
    keepsake('peel',Array.from({length:7},(_,i)=>[10.98+.105*Math.cos(i),.862,5.21+.105*Math.sin(i),.108,.067,.073,0xff952c,0,-i]),true);
    keepsake('peel',[-1,1].flatMap(s=>[0,1,2].map(i=>[4.02+i*.08,.947,5.04+s*.49+Math.sin(i*3.7)*.06,.064,.028,.092,0xffb22f])));
  }
  if(L.chapter==='keeperHome'&&!L.alone){
    escapeWindow(g,canvasTex);
    // Taper each fork to a point. The pale and dark ribbons share one
    // unlit mesh, so the seal can pulse without an extra scene light.
    const xyz=[],rgb=[];
    function fork(points){
      for(const edge of [true,false]){
        const y=edge?.041:.05;
        let last;
        for(let i=0;i<points.length;i++){
          const [x,z,width]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
          const theta=Math.atan2(b[1]-a[1],b[0]-a[0]);
          const dx=Math.sin(theta)*width*(edge?1.27:1),dz=-Math.cos(theta)*width*(edge?1.27:1);
          const pair=[[x-dx,y,z-dz],[x+dx,y,z+dz]];
          if(last){
            xyz.push(...last[0],...last[1],...pair[1],...last[0],...pair[1],...pair[0]);
            for(let k=0;k<6;k++)rgb.push(...(edge?[.89,.85,1]:[.005,.002,.019]));
          }
          last=pair;
        }
      }
    }
    fork([[5.72,2.89,0],[6.48,3.7,.04],[6.14,3.89,.048],[6.91,4.08,.13],[7.22,4.03,.084],[6.86,4.55,.144],[7.62,4.81,.082],[7.39,5.14,.045],[8.9,5.94,0]]);
    fork([[6.86,4.54,.069],[6.41,4.7,.045],[6.51,4.86,.02],[5.24,5.15,0]]);
    fork([[7.57,4.8,.048],[7.85,4.49,.029],[8.17,4.66,.013],[8.68,4.31,0]]);
    fork([[6.89,4.12,.043],[6.95,3.76,.017],[6.82,3.78,.018],[7.19,3.11,0]]);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    const crack=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
    crack.name='Breach beneath the cottage';g.userData.crack=crack;g.add(crack);
  }
  const grain=canvasTex(128,128,(c,w,h)=>{
    c.fillStyle='#fffaf3';c.fillRect(0,0,w,h);
    for(let i=0;i<52;i++){
      const y=i*2.51;
      c.strokeStyle=i%3?'#4a1c1218':'#39182b32';c.beginPath();c.moveTo(0,y);
      c.bezierCurveTo(35,y+3,63,y+7*Math.sin(i*1.64),128,y);c.stroke();
    }
  });
  batch(wood,shapes.box(1,1,1),new T.MeshLambertMaterial({map:grain}));
  batch(round,shapes.cylinder(1,1,1,12),new T.MeshLambertMaterial());
  batch(lit,shapes.box(1,1,1),new T.MeshBasicMaterial());
  const falloff=canvasTex(64,64,c=>{
    const grad=c.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,'#17091ac9');grad.addColorStop(.7,'#180d1e69');grad.addColorStop(1,'#180d1e00');
    c.fillStyle=grad;c.fillRect(0,0,64,64);
  });
  batch(shade,new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:falloff,transparent:true,depthWrite:false}));
}

// A single articulated sash and a rope with fixed GPU storage. The same
// room can be visited before and after the alarm, including on resume.
function escapeWindow(g,canvasTex){
  const outside=canvasTex(256,256,c=>{
    const sky=c.createLinearGradient(0,0,0,256);
    sky.addColorStop(0,'#222650');sky.addColorStop(.64,'#8adefc');sky.addColorStop(1,'#213455');
    c.fillStyle=sky;c.fillRect(0,0,256,256);
    c.fillStyle='#fffce1';c.beginPath();c.arc(153,69,27,0,7);c.fill();
    for(let j=0;j<2;j++)for(let i=0;i<18;i++){
      const x=i*16,y=80+44*j+30*Math.sin(21*i+6*j);
      c.fillStyle=j?'#162443':'#42648b';
      for(let k=0;k<6;k++){
        c.beginPath();c.moveTo(x,y+k*27);c.lineTo(x-14-k*3,y+k*27+47);
        c.lineTo(x+14+k*3,y+k*27+47);c.fill();
      }
    }
    for(const x of [12,48,221,242]){
      c.save();c.translate(x,0);c.rotate(.065*Math.sin(x));
      c.fillStyle='#b3cde0';c.fillRect(0,0,12,256);
      c.fillStyle='#24324e';
      for(let i=0;i<20;i++)c.fillRect(i%2*6,i*13,4+3*Math.sin(i+x),3);
      c.restore();
    }
    c.fillStyle='#ffd679';c.fillRect(122,185,5,10);
  });
  // Distant firs behind the fixed panes, with a clear sightline to the
  // opening sash when the alarm sounds. Both windows share one texture.
  const glass=new T.MeshBasicMaterial({map:outside,transparent:true,opacity:.72});
  const panes=new T.InstancedMesh(new T.PlaneGeometry(.411,.417),glass,18);
  const matrix=new T.Matrix4();
  let index=0;
  for(const x of [4,10])for(let j=-1;j<=1;j++)for(let k=0;k<3;k++){
    matrix.makeTranslation(x+j*.46,1.075+k*.47,.245);
    panes.setMatrixAt(index++,matrix);
  }
  // Sample continuous scenery across the leading rather than repeating
  // the moon in every pane.
  glass.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec2 pane=instanceMatrix[3].xy;
      vMapUv=(uv+vec2((pane.x-(pane.x<7.?4.:10.))/.46+1.,(pane.y-1.075)/.47))/3.;
      if(pane.x<7.)vMapUv.x=.46*(1.-vMapUv.x);
    `);
  };
  g.add(panes);
  const view=new T.Mesh(new T.PlaneGeometry(1.49,1.47),new T.MeshBasicMaterial({map:outside}));
  view.position.set(10,1.56,.354);view.name='Birches';g.add(view);
  const pane=new T.Mesh(new T.BoxGeometry(1.46,1.46,.045),
    new T.MeshBasicMaterial({color:0x85aed2,transparent:true,opacity:.69}));
  pane.geometry.translate(.73,0,0);pane.position.set(9.27,1.56,.38);g.add(pane);
  const bars=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x583427}),6);
  const o=new T.Object3D();
  [[.03,0,.06,1.46],[.73,0,.057,1.46],[1.43,0,.06,1.46],[.73,-.7,1.46,.06],[.73,.7,1.46,.06],[.73,0,1.46,.06]].forEach(([x,y,w,h],i)=>{
    o.position.set(x,y,.035);o.scale.set(w,h,.062);o.updateMatrix();bars.setMatrixAt(i,o.matrix);
  });
  pane.add(bars);
  const latch=new T.Mesh(new T.BoxGeometry(.21,.066,.064),new T.MeshBasicMaterial({color:0xffd589}));
  latch.position.set(1.35,0,.094);pane.add(latch);
  const cord=new T.InstancedMesh(new T.CylinderGeometry(.016,.016,1,6),new T.MeshBasicMaterial({color:0xff4550}),12);
  cord.frustumCulled=false;cord.name='Measuring thread';g.add(cord);
  const start=new T.Vector3(),end=new T.Vector3(),prev=new T.Vector3(),next=new T.Vector3(),dir=new T.Vector3(),up=new T.Vector3(0,1,0);
  g.userData.escapeTick=(dt,h,hero,keeper,gentle)=>{
    pane.visible=view.visible=!!h?.alarm;
    const target=h?.escape==='open'?-1.37:0;
    pane.rotation.y+=(target-pane.rotation.y)*(gentle?1:1-Math.exp(-7*dt));
    latch.rotation.z=pane.rotation.y;
    cord.visible=!!(h?.alarm&&h.mem.thread===3&&hero&&keeper);
    if(!cord.visible)return;
    hero.getWorldPosition(start).sub(g.position);
    keeper.getWorldPosition(end).sub(g.position);
    const sag=Math.min(.32,start.distanceTo(end)*.12,start.y*.65,end.y*.65);
    prev.copy(start);
    for(let i=1;i<=cord.count;i++){
      const t=i/cord.count;
      next.lerpVectors(start,end,t);next.y-=4*t*(1-t)*sag;
      dir.subVectors(next,prev);
      o.position.lerpVectors(prev,next,.5);o.scale.set(1,dir.length()+.002,1);
      o.quaternion.setFromUnitVectors(up,dir.normalize());o.updateMatrix();cord.setMatrixAt(i-1,o.matrix);
      prev.copy(next);
    }
    cord.instanceMatrix.needsUpdate=true;
  };
}

// Dust and steam share one reusable transparent batch. The window light
// falls across the boards under the characters and stays off the walls.
function cottageAir(g,canvasTex){
  const pool=canvasTex(256,256,c=>{
    const soft=c.createRadialGradient(128,128,0,128,128,128);
    soft.addColorStop(0,'#ffd59288');soft.addColorStop(1,'#ff743100');
    c.fillStyle=soft;c.fillRect(0,0,256,256);
    c.shadowColor='#9edcff';c.shadowBlur=9;
    c.fillStyle='#91caff32';
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)c.fillRect(58+i*49,58+j*49,41,41);
  });
  for(const s of [-1,1]){
    const patch=new T.Mesh(new T.PlaneGeometry(2.7,4.8).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({map:pool,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.42}));
    patch.position.set(7+s*2.35,.031,2.71);patch.rotation.y=-s*.42;g.add(patch);
  }
  const soft=canvasTex(64,64,c=>{
    const a=c.createRadialGradient(32,32,0,32,32,32);
    a.addColorStop(0,'#fff');a.addColorStop(.32,'#ffffff7a');a.addColorStop(1,'#ffffff00');
    c.fillStyle=a;c.fillRect(0,0,64,64);
  });
  const air=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),52);
  air.name='Kettle steam and hearth sparks';air.frustumCulled=false;
  air.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(air);
  const stamp=new T.Object3D(),color=new T.Color();
  for(let i=0;i<air.count;i++)air.setColorAt(i,color.setHex(i<14?0x746563:i<32?0xff8d32:0xebd7a8));
  g.userData.air=(t,still)=>{
    air.visible=!still;
    if(still)return;
    for(let i=0;i<air.count;i++){
      const steam=i<14,ember=i<32;
      const f=(t*(steam?.58:ember?.79:.11)+i*.618)%1;
      const r=Math.sin(f*Math.PI)*(steam?.065+.18*f:ember?.047:.034);
      if(steam)stamp.position.set(7.17+f*.09*Math.sin(t*2+f*6),.82+f*.72,1.91+.04*Math.sin(i));
      else if(ember)stamp.position.set(6.88+.53*Math.sin(i*32)+f*.09*Math.cos(t+i),.31+f*.91,1.94);
      else stamp.position.set(7+(i%2?1:-1)*(2.45+.72*Math.sin(i)+.2*Math.cos(t+i)),.36+f*1.9,1.9+Math.sin(i*8));
      stamp.scale.set(r,r*(steam?1.72:1.24),1);stamp.rotation.x=-.43;
      stamp.updateMatrix();air.setMatrixAt(i,stamp.matrix);
    }
    air.instanceMatrix.needsUpdate=true;
  };
}
