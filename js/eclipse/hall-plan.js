import {hallHint,hallStation,fieldStop} from './first-class.js';
import {RW,RH,RDOOR} from '../rooms.js';

const hallLabels=[
  ['shelf','Roll',65,49],['altar','Oath',180,49],['study','Desks',295,49],
  ['orrery','Brass sun',95,391],['exit','South door',265,391]
];
function reading(key,f){
  const h=f.hall;
  switch(key){
    case 'shelf':return h.register?['Your account',h.register==='child'?
      'You began with the child’s voice. Compare your timing with the student at the desk.':
      h.register==='guard'?'You began with the empty post. Check where the lamp would have cast its shadow.':
      'Your account is in the register. The second account is at the desks.']:
      ['The school register','Either north shelf takes your key. Sen wants the part you remember most clearly.'];
    case 'study':return h.notes?['Bearings in the margin','Copper east · Silver west · Gold south. The page is scorched along the fold.']:
      ['The witness desks','A student has left a drawing beneath the blotter. Bring your account from the register.'];
    case 'orrery':return h.aligned?['A stray reading','The rings have stopped. One point of light remains outside the ward. Take the reading to Sen.']:
      ['The brass sun','Work from the south side. '+(h.notes?'Copper east, silver west, gold south.':'The diagram at the desks gives the three bearings.')];
    case 'altar':return h.oath?['First oath',h.oath==='glass'?'You chose to test the glass. Follow its needle from the post.':h.oath==='people'?'You chose to count people. Compare the shadows with the people casting them.':'Sen asked you to check the reading in the ward.']:
      ['The keeper’s oath','The inscription faces the central aisle. Read it once the brass sun stands still.'];
    case 'exit':return ['Back to the ward',fieldStop(f)?.hint||'The south mat opens onto the arch. You can return to finish the lesson.'];
  }
}

export function openHallPlan(root,p,view,close,journal){
  const f=p.stats.lostForest,h=f.hall,wing=view.L.campus;
  const done=wing&&h[view.L.chapter];
  const goal=wing?(done?'exit':'class'):hallStation(h);
  const labels=wing?[['peer',wing.student,93,49],['class','Bench',267,49],['exit','Hall',180,391]]:hallLabels;
  const pieces=wing?view.L.pieces.map(([k,x,z,w,d,o])=>[o.act?.course?'class':k,x,z,w,d]):
    view.L.pieces.filter(([k])=>labels.some(([id])=>id===k));
  if(wing){
    const peer=view.L.house.people[0];
    pieces.push(['peer',peer.x,peer.z,.8,.8]);
  }
  pieces.push(['exit',RDOOR,RH-.2,2,.4]);
  const px=p.x/16-view.x,pz=p.y/16-view.y;
  root.innerHTML='<header><div><small>AETHERIS · FIRST CLASS</small><h2>Entrance hall</h2></div><button aria-label="Close map">✕</button></header><div class="surveyField"><canvas width="720" height="900" aria-label="Entrance hall floor plan, north up"></canvas></div><aside><span>● You</span><span>◆ Next</span><span>○ Selected</span></aside><section aria-live="polite"><small></small><h3></h3><p></p></section><footer><button>Journal</button><button>Resume</button></footer>';
  root.querySelector('header button').onclick=root.querySelector('footer button:last-child').onclick=close;
  root.querySelector('footer button').onclick=journal;
  if(wing){
    root.querySelector('h2').textContent=wing.name;
    root.querySelector('canvas').setAttribute('aria-label',wing.name+' floor plan, north up');
  }
  const field=root.querySelector('.surveyField'),c=field.querySelector('canvas').getContext('2d');
  c.scale(2,2);
  const X=x=>26+x*22,Y=z=>110+z*22;
  const buttons=new Map();
  let selected;
  function circle(x,y,r,color,fill=false){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);
    if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.stroke()}
  }
  function paint(){
    const ink='#101320',gold='#ffa1cd',blue='#91f2e6';
    c.fillStyle=ink;c.fillRect(0,0,360,450);
    const glow=c.createRadialGradient(180,225,10,180,225,200);
    glow.addColorStop(0,'#464563');glow.addColorStop(1,'#191f35');
    c.fillStyle=glow;c.fillRect(X(0),Y(0),22*RW,22*RH);
    c.lineWidth=1;
    for(let x=0;x<RW;x++)for(let z=0;z<RH;z++){
      c.strokeStyle='#baadce24';c.strokeRect(X(x),Y(z),22,22);
    }
    c.strokeStyle='#c19965';
    for(const n of [0,5])c.strokeRect(X(0)-n,Y(0)-n,22*RW+2*n,22*RH+2*n);
    c.textAlign='center';c.font='bold 12px Georgia';c.fillStyle=gold;c.fillText('N',180,95);
    c.fillStyle=blue;
    if(wing){
      for(const [k,x,z,w,d] of pieces)if(k!=='peer'&&k!=='exit'&&k!=='class'){
        c.fillStyle='#948396';c.fillRect(X(x)-w*11,Y(z)-d*11,w*22,d*22);
      }
    }else for(const [kind,x,z,,,o] of view.L.pieces){
      if(kind!=='portal')continue;
      const name={wardLab:'← Wards',inkRoom:'Ink →',nightRoom:'Dorm ↓'}[o.act.wing];
      c.fillText((h[o.act.wing]?'✓ ':'')+name,X(x)+(x<1?22:x>13?-20:0),Y(z)+4);
    }
    for(const [key,,u,v] of labels){
      const button=buttons.get(key);
      button.setAttribute('aria-pressed',selected===key);
      const color=key===goal?gold:selected===key?blue:'#b39476';
      for(const [kind,x,z,w,d] of pieces){
        if(key!==kind)continue;
        const a=X(x),b=Y(z);
        if(key===selected){
          c.strokeStyle=blue;c.beginPath();c.moveTo(u,v);c.lineTo(a,b);c.stroke();
        }
        c.fillStyle=ink;c.strokeStyle=color;c.lineWidth=2;
        if(key==='orrery'){
          circle(a,b,24,ink,true);
          for(const r of [9,16,24,32])circle(a,b,r,color);
          for(const i of [0,1,2])if(i<(h.pins||0))circle(a+[9,-16,0][i],b+[0,0,24][i],4,gold,true);
        }else{
          c.fillRect(a-w*11,b-d*11,w*22,d*22);c.strokeRect(a-w*11,b-d*11,w*22,d*22);
          for(let i=-1;i<=1;i++)c.fillRect(a+i*9-2,b-3,4,6,color);
        }
        if(key===goal){
          c.save();c.translate(a,b);c.rotate(Math.PI/4);c.fillStyle=gold;c.fillRect(-6,-6,12,12);c.restore();
        }
      }
    }
    circle(X(px),Y(pz),9,ink,true);circle(X(px),Y(pz),6,'#edffff',true);
    const [title,text]=wing?({
      peer:[wing.student,'Look for your classmate by the west benches.'],
      class:[wing.course,done?'Completed. Practise again at the centre table.':wing.lesson],
      exit:['Entrance hall','Cross the mat to return to Sen. Your work here is optional.']
    })[selected||goal]:selected?reading(selected,f):view.L.house?.fieldBrief||hallHint(h);
    root.querySelector('section small').textContent=selected?'FIELD NOTES':'NEXT · '+labels.find(([id])=>id===goal)[1].toUpperCase();
    root.querySelector('h3').textContent=title;root.querySelector('p').textContent=text;
  }
  for(const [id,name,u,v] of labels){
    const button=document.createElement('button');button.textContent=name;
    button.style.left=u/3.6+'%';button.style.top=v/4.5+'%';
    button.onclick=()=>{selected=selected===id?null:id;paint()};
    field.append(button);buttons.set(id,button);
  }
  paint();root.querySelector('header button').focus({preventScroll:true});
}
