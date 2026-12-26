// The public result, the lane and the last morning at the north arch.
// Only the actors move. Checkpoints retain the spot the player walked to.
import * as T from 'three';
import {reach,fist} from './pose.js';
import {supperNote,print} from './college-action.js';
import {supperProp,gateProp} from './handcraft.js';

const pi=Math.PI,smooth=T.MathUtils.smoothstep;
// World x/z, height in rig units, yaw, pitch, wide & narrow distance and fill.
const views={
  marks:[416.33,193.15,1.17,.095,.13,2.19,2.54,1.5],
  award:[416.32,193.18,1.22,-.035,.16,1.78,1.97,1.03],
  steps:[415.18,197.07,1.22,-.12,.15,2.06,2.29,1.61],
  desk:[416.31,199.49,1.16,.09,.14,1.9,2.08,1.4],
  note:[416.59,199.18,1.11,.02,1.525,.79,.83,.38],
  walk:[416.37,199.6,1.09,2.96,.13,2.35,2.53,3.9],
  names:[416.45,193.38,1.1,-.055,1.525,.75,.81,.28],
  promise:[416.66,193.26,1.16,.04,.165,2.18,2.67,1.85],
  light:[416.32,193.42,1.32,.23,.09,1.49,1.65,.96],
  seal:[416.4,193.09,1.18,.28,.41,1.93,2.03,.83]
};
export function frameAdmission(s,aspect,gentle){
  const [x,z,h,yaw,tilt,wide,tall,fill]=views[s.beat];
  const t=s.time=gentle?4:s.elapsed;
  const pan=gentle?0:smooth(t,0,3.75),narrow=smooth(1/aspect,.78,1.46);
  const detail=s.beat==='seal'?smooth(t,1.1,3.1):0;
  const walk=s.walk=s.beat==='walk'?1.75*smooth(t,.4,3.83):0;
  s.still=gentle;
  const reading=s.beat==='note'||s.beat==='names';
  s.at.x=x+pan*(reading ? .007 : .04)-.06*detail;
  s.at.y=z-walk+.074*detail+(reading ? .025+.036*(1-narrow) : 0);
  s.y=h-.081*(1-narrow)-.17*detail;
  s.pitch=tilt+detail*.52;
  s.yaw=yaw+.056*pan;
  s.dist=wide+(tall-wide)*narrow-.075*pan-1.04*detail;
  s.rim=fill-.58*detail;
}

function fieldBook(root,review){
  const book=new T.Group();
  root.add(book);book.name='Sen’s field book';
  print(book,.41,.288,0,0,0,(c,w,h)=>{
    c.fillStyle='#552c21';c.fillRect(0,0,w,h);
    for(const x of [12,258]){
      c.fillStyle='#cbab79';c.fillRect(x,12,242,h-22);
      c.fillStyle='#f1deb4';c.fillRect(x+4,8,234,h-24);
      c.fillStyle='#382323';c.font='italic 36px Georgia';
      c.fillText(x===12?(review?'First count':'The road'):(review?'Revised':'Lesson I'),x+23,61);
      for(let i=0;i<9;i++){
        c.fillStyle=i%2?'#b29a75':'#c6ac82';c.fillRect(x+19,89+i*26,196,2);
        if(review||x===12){
          c.fillStyle='#554032';
          for(let j=0;j<4;j++)c.fillRect(x+19+j*48,81+i*26,22+(i+j)%3*8,4);
        }
      }
    }
    c.fillStyle='#a53228';c.fillRect(245,9,9,h-10);
    if(review){
      c.strokeStyle='#a53228';c.lineWidth=4;
      c.beginPath();c.ellipse(148,160,51,20,-.09,0,2*pi);c.stroke();
    }
  });
  return book;
}

export function makeAdmission(scene,person,cast,porter,ground,tile){
  const root=new T.Group(),cache=new Map();
  const aim=new T.Vector3(),wrist=new T.Vector3(),pole=new T.Vector3();
  const threadEnd=new T.Vector3(),up=new T.Vector3(0,1,0);
  scene.add(root);
  function prop(kind,f,P){
    let m=cache.get(kind);
    if(!m){
      if(kind==='letter'){
        m=supperNote(root,f.seen.lastMeal,P.name,f.family,!['name','draw'].includes(f.seen.lastMeal));
        m.name='Letter at the gate';
      }else if(kind==='grant'){
        m=supperNote(root,null,null,null,true);m.name='Scholarship';
      }else if(kind==='book')m=fieldBook(root,!!f.seen.review);
      else{
        m=kind==='satchel'?supperProp(kind):gateProp(kind);
        root.add(m);
      }
      cache.set(kind,m);
    }
    m.visible=true;
    return m;
  }
  function play(s,P,look,dt){
    for(const m of cache.values())m.visible=false;
    const {beat,time:t,still}=s,f=P.stats.lostForest;
    const {Sen,Amelia,Elena,Daniel}=cast;
    const base=ground(s.at.x*tile,s.at.y*tile);
    const walk=beat==='walk'&&!still&&t>.4&&t<3.84;
    function actor(a,x,z,yaw,u,v,talk=false,lean=0,h=.96){
      return person(a,a===P?look:a.look,x*tile,z*tile,yaw,dt,{
        height:a===P?1:a.height,always:true,still:!walk,unarmedScene:true,weapon:'fist',snap:40,
        pitch:lean,look:aim.set(u,base+h,v),talk:!still&&talk&&t<4.5
      });
    }
    function hand(rig,side,x,h,z,w=1,close=.5){
      const ch=rig.ch;
      reach(ch,side,wrist.set(x,base+h,z),w,pole.set(0,-1,.18));
      fist(ch,side,w*close);
      return ch.bones['DEF-hand'+side].getWorldPosition(wrist);
    }
    if(beat==='marks'||beat==='award'){
      const giving=beat==='award',pass=giving?smooth(t,.18,1.83):0;
      const sen=actor(Sen,415.94,193.11,1.04,416.73,193.16,true,.046*pass);
      const hero=actor(P,416.72,193.15,-1.11,416.04,193.14,false,.04*pass,1-.23*pass);
      const paper=prop('grant',f,P),u=416.15+.34*pass,v=193.335;
      const h=.727+.068*Math.sin(pi*pass);
      paper.scale.setScalar(.74);
      paper.position.set(u,base+h,v);
      paper.rotation.set(-.38-.5*pass,.24-.38*pass,.07-.09*pass);
      hand(sen,'R',u-.111,h-.027,v+.022,giving?1-smooth(t,1.05,1.56):1);
      if(giving)hand(hero,'L',u+.109,h-.035,v+.022,smooth(t,.18,.87));
      return hero;
    }
    if(beat==='steps'){
      const a=actor(Daniel,414.82,196.91,1.15,415.49,197.15,true);
      const hero=actor(P,415.49,197.15,-1.39,414.82,196.91);
      hand(a,'R',415.27,.9,197.14,smooth(t,.4,1)*(1-smooth(t,2.4,3.14)),.04);
      return hero;
    }
    if(beat==='desk'){
      const ruler=!!f.dawn?.visits?.class,slide=smooth(t,.42,1.72);
      const a=actor(Amelia,ruler?416.136:415.975,199.49,ruler?1.34:1.03,416.68,199.44,true,ruler ? .11*slide : .03);
      const hero=actor(P,416.68,199.46,-1.04,415.94,199.45,false,0,ruler ? .65 : .98);
      const bag=prop('satchel');
      bag.position.copy(hand(hero,'L',416.355,.714,199.63));
      bag.position.y-=.25;bag.scale.setScalar(.8);
      if(ruler){
        // Follow the bag even when the hero's arm can't reach the full
        // target. The inserted end must stay inside the leather.
        const m=prop('ruler'),insert=smooth(t,.98,1.81);
        const u=bag.position.x-.1-.075*(1-smooth(t,.42,1.03));
        const top=bag.position.y+.457-.27*insert;
        const length=Math.min(.285,top-bag.position.y-.032);
        m.position.set(u,top-length/2,bag.position.z);
        m.scale.y=length/.285;
        m.visible=insert<1;
        m.rotation.z=.12*(1-slide);
        hand(a,'R',u-.028,top-base-.063,bag.position.z,1-smooth(t,1.44,1.82));
      }else{
        hand(a,'R',416.24,.86,199.63,smooth(t,.26,.89)*(1-smooth(t,1.37,2.21)),.08);
      }
      return hero;
    }
    if(beat==='note'||beat==='names'){
      const book=beat==='note',u=book?416.59:416.45,v=book?199.18:193.38;
      const hero=actor(P,u,v+.403,pi,u,v,false,.035,.73);
      actor(Amelia,u-.71,v+.08,1.08,u,v,false,.07,.76);
      const paper=prop(book?'book':'letter',f,P);
      const h=.747-.027*smooth(t,.14,1.32);
      paper.position.set(u,base+h,v);
      const marked=book||!['draw','name'].includes(f.seen.lastMeal);
      paper.rotation.set(-1.06-.237*smooth(t,.1,1.72),marked?0:pi,.025);
      paper.scale.setScalar(book ? .92 : .76);
      for(const side of [-1,1])hand(hero,side<0?'L':'R',u+side*(book ? .178 : .11),h-.034,v+.065,1,.32);
      return hero;
    }
    if(beat==='walk'){
      const z=199.6-s.walk;
      const glance=smooth(t,0,.69)*(1-smooth(t,1.84,2.48));
      actor(Amelia,415.97,z+.055,pi-.36*glance,416.63,z-.6,true);
      return actor(P,416.76,z,pi+.24*glance,415.97,z-1.03);
    }
    if(beat==='promise'){
      const visits=f.seen.promiseHome==='visits',both=visits||f.seen.promiseHome==='letters';
      const reply=both?smooth(t,1.69,2.22):0;
      const hero=actor(P,416.05,193.29,1.13,416.83+.35*reply,193.15);
      const dad=actor(Daniel,416.84,193.17,-1.09,416.05,193.29,!reply,.045);
      const sister=actor(Amelia,417.36-.09*reply,193.37,-1.44,416.05,193.29,reply,.11*reply);
      actor(Elena,417.96,193.27,-1.26,416.05,193.29);
      const bag=prop('satchel');
      bag.position.copy(hand(hero,'R',416.32,.71,193.51));bag.position.y-=.25;
      bag.scale.setScalar(.8);
      if(!both)hand(dad,'L',416.46,.566,193.54,smooth(t,.15,1.08)*(1-smooth(t,1.8,2.7)));
      if(visits)hand(sister,'R',417.02,.84,193.21,reply*(1-smooth(t,2.35,2.89)),.07);
      return hero;
    }
    if(beat==='light'){
      const cord=s.signal?s.signal==='rope':f.seen.farewell==='wrist';
      const lift=smooth(t,.32,2.04);
      const hero=actor(P,416.33,193.31,-.18,416.07,193.88,true,.036,cord ? .7 : .79+.5*lift);
      const m=prop(cord?'cord':'lamp');
      if(cord){
        const tug=smooth(t,.42,.88)-smooth(t,.88,1.3)+smooth(t,1.5,1.9)-smooth(t,1.9,2.74);
        // The kept red thread already wraps the right glove. Stretch only
        // the free end between actual hand positions as the left draws back.
        threadEnd.copy(hand(hero,'R',416.22,.76+.03*tug,193.58));
        const pulling=hand(hero,'L',416.35+.122*tug,.735,193.59);
        m.position.lerpVectors(threadEnd,pulling,.5);
        pole.subVectors(pulling,threadEnd);
        m.scale.y=pole.length();
        m.quaternion.setFromUnitVectors(up,pole.normalize());
      }else{
        m.position.copy(hand(hero,'R',416.068,.81+.352*lift,193.53));
      }
      return hero;
    }
    const clerk=actor(porter,416.28,192.84,.42,416.56,193.6,true,.08,.73);
    const hero=actor(P,416.91,193.43,-2.09,416.35,193.13,false,.092,.7);
    const tray=prop('envelope'),key=prop('key'),place=smooth(t,.32,1.13);
    tray.position.set(416.39,base+.69,193.16);
    key.position.copy(tray.position);
    key.position.y+=.037+.147*(1-place);key.position.z+=.076;
    key.rotation.y=.26*(1-place);
    hand(clerk,'L',416.608,.679,193.088);
    hand(clerk,'R',416.303,.742+.147*(1-place),193.214,1-smooth(t,1.13,1.82));
    return hero;
  }
  return {play,dispose(){
    scene.remove(root);
    root.traverse(o=>{
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
  }};
}
