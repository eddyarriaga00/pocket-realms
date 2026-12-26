import {cutContact} from './contact.js';
import {forms} from './boxing.js';
// Traveling Aetheris students borrow a patch of clear road. Positions and
// scores exist only for the demonstration. No combatants enter the enemy list.
export function practiceGround(n,p,tile,blocked){
  // At a trading post keep the whole ring beyond both the doorway and
  // the staff's route. A blocked yard should never push a fight indoors.
  if(n.post){
    const {door}=n.post.site;
    for(const depth of [4,5,6])for(const offset of [0,-1,1,-2,2]){
      const x=door.x+offset*tile,y=door.y+depth*tile;
      let clear=true;
      for(let i=-2;i<=2&&clear;i++)for(let j=-1;j<=2;j++){
        if(blocked(x+i*tile,y+j*tile,6)){clear=false;break}
      }
      if(clear)return {x,y,direction:1};
    }
    return null;
  }
  for(const radius of [3,4,5])for(const direction of [1,-1])for(const side of [0,2,-2]){
    const x=n.x+side*tile,y=n.y+direction*radius*tile;
    // Keep the actors and the short camera track on the same clear side.
    if(Math.abs(p.x-x)<2*tile&&(p.y-y)*direction>=-tile)continue;
    let clear=true;
    for(let i=-2;i<=2&&clear;i++)for(let j=0;j<=3;j++){
      if(blocked(x+i*tile,y+direction*j*tile,6)){clear=false;break}
    }
    if(clear)return {x,y,direction};
  }
  return null;
}

const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
// Contact is the origin of the pose clock. Keep the striking arm extended
// through one slow frame, then recover. No independent render timer or queue.
export function ringStroke(a,offset,form,cut,slow=1){
  const steel=a.weapon==='blade';
  const impact=steel?cutContact[cut]:forms[form][2];
  const duration=(steel?.64:forms[form][1])*slow;
  a.form=form;a.cut=cut;
  a.u=Math.max(0,Math.min(1,impact+(offset<0?offset:Math.max(0,offset-.072))/duration));
}

// Keep each lesson on the same side of the line of action. The first
// strike comes through at 1.02, a successful read answers it at 1.50.
const first=1.02,reply=1.5,reset=2.67;
export function exchange(pair,camera,site,tile,round,winner,t,gentle){
  const [rin,rival]=pair,steel=rin.weapon==='blade';
  const {x,y,direction:d}=site;
  const contact=winner?first:reply;
  const back=ease((t-1.96)/.71);
  const attack=ease((t-.38)/.56)*(1-back);
  const follow=ease((t-1.12)/.32)*(1-back);
  const evade=ease((t-.45)/.46)*(1-ease((t-1.07)/.31));
  const lean=ease((t-contact)/.24)*(1-ease((t-1.97)/.56));
  const spacing=steel?.98:.82;
  const touch=steel?(round===1?1.04:.89):round===1?.45:.435;
  const close=2*spacing-touch;
  const out=!winner&&(steel||round===2)?evade:0;
  const inside=winner?attack:follow+(1-follow)*attack*(steel?.38:round===0?.7:.56);
  rin.x=x+d*tile*(-spacing+close*.47*inside-.145*winner*lean);
  rival.x=x+d*tile*(spacing-close*.53*attack+.15*(1-winner)*lean);
  rival.y=y;
  rin.y=y+d*tile*out*(round===1?-.28:.35);
  rin.beat=steel&&round===1&&!winner?evade:0;
  rin.duck=!steel&&!winner&&round===0&&t>.39&&t<1.08;
  rin.dash=!gentle&&!winner&&t>1.06&&t<1.16;
  rin.plant=t<.38||t>.85&&t<1.97||t>=reset;
  rival.plant=t<.38||t>.87&&t<1.97||t>=reset;
  rin.stance=winner&&lean>.3?'stag':'guard';
  rival.stance=!winner&&lean>.3?'stag':round!==1&&t<.69?'wind':'guard';
  ringStroke(rival,t-first,round===0?'hook':round===1?'cross':'over',round===0?2:round===1?3:0,1.49);
  ringStroke(rin,winner?-2:t-reply,round===0?'rise':round===1?'body':'return',round===0?1:round===1?3:0,steel&&round===1?.94:1.44);
  const move=gentle?0:ease((t-.16)/1.14)*(1-back);
  const side=round===1?-1:1;
  camera.at.x=x/tile+move*((rin.x+rival.x)*.5-x)/tile;
  camera.yaw=(d===1?0:Math.PI)+side*(.18+.28*move);
  camera.pitch=.115-.062*move;
  camera.y=.83+.09*move;
  camera.dist=(steel?3.69:3.21)-(steel?1.12:1.15)*move;
}

export function ringLesson(site,tile,steel,gentle,fx,leave){
  const panel=document.createElement('dialog');
  panel.id='roadRing';
  panel.setAttribute('aria-label','Aetheris practice bout');
  panel.innerHTML='<header><b role="img"></b><button aria-label="Leave practice">Leave</button></header><footer><p aria-live="polite"></p><nav></nav></footer>';
  const score=panel.querySelector('b'),line=panel.querySelector('p'),nav=panel.querySelector('nav');
  const {x,y,direction:d}=site;
  const pair=[{name:'Rin',avatar:4},{name:steel?'Osric':'Nara',avatar:steel?6:3}];
  const weapon=steel?'blade':'fist';
  const camera={id:'cine-road-ring',at:{x:x/tile,y:y/tile},gnd:true,snap:true,
    yaw:d===1?0:Math.PI,pitch:.18,dist:3.8,y:.5};
  const pose=()=>exchange(pair,camera,site,tile,round,winner,t,gentle);
  let phase='read',t=0,round=0,winner=0,landed=false;
  for(const a of pair)Object.assign(a,{weapon,points:0,hit:0});
  const rival=pair[1].name;
  const reads=steel?[
    ['Osric draws back for a heavy cut. Call Rin’s next move.','Slip aside','Rush straight in','Osric can’t turn once the cut starts.'],
    ['Osric turns his point to follow Rin’s feet.','Circle again','Beat his blade','His point has to go wide before Rin steps in.'],
    ['Osric takes a long step. His sword hand is still low.','Close the gap','Back away','The safest place is inside his reach.']
  ]:[
    ['Nara plants her feet for a wide hook. Call a move for Rin.','Duck inside','Trade hooks','There’s room under Nara’s elbow.'],
    ['Nara guards her chin.','Jab high','Go to the body','When the hands rise, the ribs open.'],
    ['Nara leans into the next punch.','Sidestep','Stand firm','A small step makes her miss by a mile.']
  ];
  function updateScore(){
    const marks=a=>'<span aria-hidden="true" data-score="'+a.points+'"><i></i><i></i></span>';
    score.innerHTML='Rin'+marks(pair[0])+'<em></em>'+marks(pair[1])+rival;
    score.setAttribute('aria-label','Rin '+pair[0].points+', '+rival+' '+pair[1].points);
  }
  function read(){
    phase='read';t=0;
    pose();
    const r=reads[round];
    line.textContent=r[0];
    nav.innerHTML='<button>'+r[1]+'</button><button>'+r[2]+'</button>';
  }
  function exit(){panel.close();panel.remove();leave()}
  panel.querySelector('header button').onclick=exit;
  panel.oncancel=e=>{e.preventDefault();exit()};
  panel.onkeydown=e=>e.stopPropagation();
  nav.onclick=e=>{
    if(e.target.tagName!=='BUTTON')return;
    if(phase==='end'){exit();return}
    if(phase==='point'){round++;read();return}
    if(phase!=='read')return;
    const chosen=e.target===nav.firstChild?0:1;
    winner=chosen===round%2?0:1;
    pose();
    phase='fight';t=0;landed=false;nav.replaceChildren();
    line.textContent='';
  };
  document.body.append(panel);panel.showModal();read();updateScore();
  return {pair,camera,tick(dt){
    if(phase!=='fight')return;
    const prev=t;t+=Math.min(dt,.065);
    pose();
    if(prev<.8&&t>=.8)fx('step',pair[1]);
    if(pair[0].beat&&prev<first&&t>=first)fx('beat',pair[0]);
    if(!winner&&prev<1.16&&t>=1.16)fx('rush',pair[0]);
    if(!landed&&t>=(winner?first:reply)){
      landed=true;pair[winner].points++;pair[1-winner].hit++;
      fx('hit',pair[1-winner]);updateScore();
      line.textContent=pair[winner].name+' scores. '+reads[round][3];
    }
    if(t>=reset){
      phase=pair[winner].points===2?'end':'point';
      nav.innerHTML=phase==='end'?'<button>Return to the road</button>':'<button>Next exchange</button>';
      if(phase==='end')line.textContent=pair[winner].name+' wins. '+(winner?'“Speed only helps if you read the other hand.”':'“You saw it before I did. Where did you learn that?”');
    }
  }};
}
