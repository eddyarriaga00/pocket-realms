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
export function ringLesson(site,tile,steel,gentle,fx,leave){
  const panel=document.createElement('dialog');
  panel.id='roadRing';
  panel.setAttribute('aria-label','Aetheris practice bout');
  panel.innerHTML='<header><b></b><button aria-label="Leave practice">Leave</button></header><footer><p aria-live="polite"></p><nav></nav></footer>';
  const score=panel.querySelector('b'),line=panel.querySelector('p'),nav=panel.querySelector('nav');
  const {x,y,direction:d}=site;
  const pair=[{name:'Rin',avatar:4},{name:steel?'Osric':'Nara',avatar:steel?6:3}];
  const weapon=steel?'blade':'fist';
  const camera={id:'road-ring',at:{x:x/tile,y:y/tile},gnd:true,snap:true,
    yaw:d===1?0:Math.PI,pitch:.18,dist:3.8,y:.5};
  let phase='read',t=0,round=0,winner=0,landed=false;
  for(const [i,a] of pair.entries())Object.assign(a,{x:x+(i?1:-1)*d*tile,y,weapon,points:0,hit:0,attack:0});
  const rival=pair[1].name;
  const reads=steel?[
    ['Osric draws back for a heavy cut. Call Rin’s next move.','Slip aside','Rush straight in','He has to finish the cut. Let it pass.'],
    ['Osric turns his point to follow Rin’s feet.','Circle again','Beat his blade','Clear the point before you step in.'],
    ['Osric takes a long step. His sword hand is still low.','Close the gap','Back away','The safest place is inside his reach.']
  ]:[
    ['Nara plants her feet for a wide hook. Call a move for Rin.','Duck inside','Trade hooks','Get under the hook before it gathers speed.'],
    ['Nara guards her chin.','Jab high','Go to the body','When the hands rise, the ribs open.'],
    ['Nara leans into the next punch.','Sidestep','Stand firm','A small step makes her miss by a mile.']
  ];
  const updateScore=()=>score.textContent='Rin  '+pair[0].points+'  ·  '+pair[1].points+'  '+rival;
  function read(){
    phase='read';t=0;
    pair[0].stance='guard';
    pair[0].cut=[1,3,0][round];
    pair[1].cut=[2,3,0][round];
    pair[0].form=round===1?'body':'';
    pair[1].stance=round===1?'guard':'wind';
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
    pair[0].stance=pair[1].stance=null;
    phase='fight';t=0;landed=false;nav.replaceChildren();
    line.textContent=steel?'Aetheris · Practice blades':'Aetheris · Open hand';
  };
  document.body.append(panel);panel.showModal();read();updateScore();
  return {pair,camera,tick(dt){
    if(phase!=='fight')return;
    const prev=t;t+=Math.min(dt,.065);
    // Anticipation, a quick passing step, a checked strike and a retreat.
    const step=ease((t-.4)/.38),rush=ease((t-.79)/.14),back=ease((t-1.4)/.6);
    const out=1-back,slide=winner===0?rush:step*.88;
    pair[0].x=x-d*tile*(1-out*slide*(steel?.79:.94));
    pair[1].x=x+d*tile*(1-out*step*(steel?.53:.69));
    pair[0].y=y+d*tile*(winner?0:.24)*Math.sin(Math.PI*step);
    // Plant the striking foot before the arm extends. A full running cycle
    // at the speed of the passing step would lift both feet during contact.
    pair[0].plant=t>=.86&&t<1.4;
    pair[1].plant=t>=.75&&t<1.4;
    pair[0].dash=!gentle&&!winner&&t>.69&&t<.8;
    pair[0].duck=!steel&&!winner&&round===0&&t>.3&&t<.79;
    if(!gentle){
      camera.dist=3.8-.76*step*out;
      camera.yaw=(d===1?0:Math.PI)+.28*step*out;
    }
    if(prev<.53&&t>=.53){pair[1].attack++;fx('step',pair[1])}
    if(!winner&&prev<.79&&t>=.79){pair[0].attack++;fx('rush',pair[0])}
    if(!landed&&t>=(winner?.82:1.02)){
      landed=true;pair[winner].points++;pair[1-winner].hit++;
      fx('hit',pair[1-winner]);updateScore();
      line.textContent=pair[winner].name+' scores. '+reads[round][3];
    }
    if(t>=2){
      pair[1-winner].stance='stag';
      phase=pair[winner].points===2?'end':'point';
      nav.innerHTML=phase==='end'?'<button>Return to the road</button>':'<button>Next exchange</button>';
      if(phase==='end')line.textContent=pair[winner].name+' wins. '+(winner?'“Speed only helps if you read the other hand.”':'“Elias taught you to watch the feet too?”');
    }
  }};
}
