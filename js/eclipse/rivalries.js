import {practiceGround,ringStroke} from './school-ring.js';

// Flat [left,right,top,bottom] boxes. Keep a bout cue at its fighter, or at the
// nearest clear line under or over whatever covers them. It is never dropped.
export function placeCue(x,y,half,rise,drop,width,height,sets){
  x=Math.max(half,Math.min(width-half,x));
  y=Math.max(rise,Math.min(height-drop,y));
  // Compare the baseline against expanded bounds. Stepping to the exact
  // boundary strictly advances even at fractional scales. Never undo the
  // addition with a subtraction, which can round back inside the same box.
  const seek=below=>{
    let line=y;
    scan: while(line>=rise&&line<=height-drop){
      for(const boxes of sets)for(let i=0;i<boxes.length;i+=4){
        if(x-half>=boxes[i+1]||x+half<=boxes[i])continue;
        const top=boxes[i+2]-drop,bottom=boxes[i+3]+rise;
        if(line>top&&line<bottom){
          line=below?bottom:top;
          continue scan;
        }
      }
      return line;
    }
  };
  const under=seek(true);
  if(under===y)return {x,y};
  const over=seek(false);
  return {x,y:under!=null&&(over==null||under-y<=y-over)?under:over??y};
}

// One record per pairing, independent of the number of visits or days played.
export const bouts = [
  {hosts:['ilsa','mei'],names:['Rin','Nara'],faces:[4,3],style:'fist',reason:'Nara says a courier can’t outrun a good guard.'},
  {hosts:['bram','kaji'],names:['Rin','Osric'],faces:[4,6],style:'blade',reason:'Osric wants the bridge watch to keep its sword title.'},
  {hosts:['pell','nettle'],names:['Nara','Tavi'],faces:[3,5],style:'fist',reason:'Tavi wants the students to let dockhands enter the trials.'},
];
export const ranks=[
  [0,'First step','Land two hits to ready a Quickstep dash.'],
  [4,'Lightfoot','Quickstep returns 5 stamina.'],
  [10,'Slipstream','Dash attacks recover 20% faster. Outdoor sprint +5%.'],
  [18,'Split path','Choose a discipline below. Switch freely.'],
  [30,'Blink','Perfect dodges ready your next dash immediately. Outdoor sprint +10%.'],
  [45,'Storm runner','A successful dash strike restores 8 stamina and readies a follow-up dash. Outdoor sprint +15%.']
];
// Only completed results and earned marks survive a reload. An unfinished
// exchange has no score to credit. Repair partial ledgers before the journal
// reads them and before the first automatic bout can start.
export function restoreRivalries(stats){
  const count=(v,fallback=0)=>{
    const n=typeof v==='string'&&/^\d+$/.test(v)?Number(v):v;
    return Number.isSafeInteger(n)&&n>=0?n:fallback;
  };
  if(stats.footwork!=null){
    const old=stats.footwork;
    const book=stats.footwork=typeof old==='object'?{...old}:{};
    book.xp=Math.min(45,count(book.xp));
  }
  if(stats.rivals==null)return;
  const records=stats.rivals=typeof stats.rivals==='object'?{...stats.rivals}:{};
  for(let i=0;i<bouts.length;i++){
    const r=records[i];
    if(!r||typeof r!=='object'||Array.isArray(r)){delete records[i];continue}
    r.wins=[count(r.wins?.[0]),count(r.wins?.[1])];
    r.won=count(r.won);
    r.lost=count(r.lost);
    r.heat=Math.min(5,count(r.heat));
    const last=count(r.last,-1);
    if(last===0||last===1)r.last=last;
    else delete r.last;
    if(r.paid!=null)r.paid=count(r.paid);
  }
}
export const mastery=stats=>stats.footwork?.xp||0;
export function sprintBonus(stats){
  const xp=mastery(stats);
  return xp>=45?.15:xp>=30?.10:xp>=10?.05:0;
}
export function train(stats,n){
  const old=mastery(stats),xp=Math.min(45,old+n);
  if(xp<=old)return;
  (stats.footwork??={}).xp=xp;
  return ranks.find(([at])=>old<at&&xp>=at)?.[1];
}
export function disciplineName(stats){
  return stats.footwork?.school==='bolt'?'Bolt':'Wind';
}
export function speedBook(stats){
  const xp=mastery(stats),current=ranks.filter(([at])=>at<=xp).at(-1);
  return `<details class="fieldGuide speedBook"><summary>Speedster · ${current[1]} · ${xp}/45${xp>=18?` · <span data-discipline>${disciplineName(stats)}</span>`:''}</summary>
    <p>Gain 1 mark for Quickstep, a rush counter or a perfect dodge in the wild. Each road pairing awards 3 marks for your first win of the day.</p>
    ${ranks.map(([at,name,tip])=>`<p><b>${xp>=at?'✦':at+' ·'} ${name}</b> · ${tip}</p>`).join('')}
    ${xp>=18?`<div class="uses"><button data-school="wind" aria-pressed="${stats.footwork.school!=='bolt'}">Wind · cheaper dashes</button><button data-school="bolt" aria-pressed="${stats.footwork.school==='bolt'}">Bolt · stronger dash strikes</button></div><p>Wind saves 3 stamina per dash and speeds up moving strikes. Bolt adds 25% damage to dash strikes.</p>`:''}
  </details>`;
}
export function rivalryBook(stats,day){
  return '<details class="jentry rivalBook"><summary>Road rivalries</summary><p>Practice with Rin is a lesson. To earn marks, find two people sparring near a trader and choose Step in. First to three touches wins. Walk away to withdraw.</p>'+
    bouts.map(({names,hosts,reason},i)=>{
      const r=stats.rivals?.[i],marks=Math.min(3,45-mastery(stats));
      const prize=!marks?'Speedster training complete':r?.paid===day?'Marks claimed today':
        'First win today · +'+marks+' speed mark'+(marks===1?'':'s');
      return `<article><h3>${names.join(' &amp; ')}</h3><p>${reason}</p>
        <p>${r?`${names[0]} ${r.wins[0]} · ${names[1]} ${r.wins[1]} · ${r.heat>=3?'Bitter rivals':r.heat?'Rivals':'Testing each other'}<br>Your bouts · Wins ${r.won} · Losses ${r.lost}`:'No recorded bouts'}</p>
        ${day!=null?`<p>${prize}</p>`:''}
        <button class="meet" data-meet="${hosts[0]}">Mark ${['Ilsa','Bram','Pell'][i]}’s trail</button></article>`;
    }).join('')+'</details>';
}
function record(stats,i){
  return (stats.rivals??={})[i]??={wins:[0,0],won:0,lost:0,heat:0};
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=x=>Math.max(0,Math.min(1,x));
const actor=(name,avatar,weapon,x,y)=>({name,avatar,weapon,x,y,attack:0,hit:0,points:0,plant:true,u:0,stance:'guard'});

export function circuit({tile,blocked,say,signal,sound,save,reward,random=Math.random}){
  let ring=null,wait=3,owner;
  function clear(delay=3){ring=null;wait=delay}
  function spawn(p,npcs){
    let host,best=10*tile,index;
    for(const n of npcs){
      const d=distance(n,p);
      if(d>=best)continue;
      const i=bouts.findIndex(b=>b.hosts.includes(n.id));
      if(i>=0){host=n;best=d;index=i}
    }
    if(!host)return;
    const site=practiceGround(host,p,tile,blocked);
    if(!site)return;
    const def=bouts[index],r=p.stats.rivals?.[index];
    const pair=def.names.map((name,i)=>actor(name,def.faces[i],def.style,site.x+(i?1:-1)*tile,site.y));
    ring={site,pair,index,age:0,round:0,phase:0,heat:r?.heat||0,score:0,joined:false,wind:0};
    const loser=r?.last===0?1:0;
    say(r?.last!=null?pair[loser].name+': “You took the last one. Again.”':def.reason);
  }
  function finish(p,day,winner){
    const {index,pair,joined}=ring,r=record(p.stats,index);
    let prize=0;
    if(joined){
      if(winner===-1){
        r.won++;
        if(r.paid!==day){r.paid=day;prize=Math.min(3,45-mastery(p.stats));if(prize>0)reward(prize)}
      }else r.lost++;
      r.playerWon=winner===-1;
    }else{
      r.wins[winner]++;
      r.heat=Math.min(5,r.heat+(r.last!=null&&r.last!==winner?2:1));
      r.last=winner;
    }
    say(winner===-1?(prize?'Victory · +'+prize+' speed mark'+(prize===1?'':'s'):'You win. “Next time I’ll watch your feet.”'):pair[winner].name+' wins · '+(joined?'“Try again when you’re ready.”':r.heat>=3?'The rivalry deepens.':'They agree to a rematch.'));
    ring.done=3;ring.pair[0].stance=ring.pair[1].stance='guard';
    ring.pair[0].dash=ring.pair[1].dash=false;
    save();
  }
  function spectators(p,dt,day){
    const b=ring,[a,c]=b.pair;
    const prev=b.phase;
    b.phase+=dt;
    const t=b.phase,span=4.5-b.heat*.23;
    const attacker=b.round%2?c:a,other=attacker===a?c:a;
    const quick=attacker.name==='Rin';
    const steel=a.weapon==='blade';
    const step=clamp((t-.9)/(quick?.32:.52))-clamp((t-2.32)/.65);
    const close=step*step*(3-2*step)*tile*(steel?.49:.765);
    a.x=b.site.x-tile+close;c.x=b.site.x+tile-close;
    attacker.dash=quick&&t>.93&&t<1.13;
    attacker.plant=other.plant=step===0||step===1;
    attacker.stance=t<1?'wind':'guard';
    other.stance='guard';
    if(prev<1.25&&t>=1.25){
      attacker.attack++;
      sound(steel?'swing':'punch');
    }
    if(prev<1.51&&t>=1.51){
      b.reversal=b.round>0&&random()<(p.stats.rivals?.[b.index]?.last===b.round%2 ? .45 : .22);
      if(b.reversal){other.attack++;sound('block')}
    }
    // Let the block read before the return. Both the visible arm and
    // the result use the same clock even if a render is skipped.
    const contact=b.reversal?1.94:1.51;
    const scorer=b.reversal?other:attacker,loser=b.reversal?attacker:other;
    ringStroke(attacker,t-1.51,quick?'slip':b.round%3===1?'body':'hook',b.round%3,1.18);
    ringStroke(other,b.reversal?t-1.94:-2,'return',3,1.14);
    if(t>=contact&&t<contact+.48)loser.stance='stag';
    if(prev<contact&&t>=contact){
      loser.hit++;
      scorer.points++;signal(scorer,scorer.name+' · '+scorer.points);sound('hit');
      if(scorer.points===3){finish(p,day,scorer===a?0:1);return}
    }
    if(t>=span){b.phase=0;b.round++;b.reversal=false}
  }
  function followThrough(a,dt){
    if(a.u>0&&a.u<1){
      a.after=(a.after||0)+dt;
      ringStroke(a,a.after,a.form,a.cut);
    }
    if(a.press>0)a.press=Math.max(0,a.press-dt*tile*1.8);
  }
  function point(p,day,player,voiced=false){
    const b=ring,a=b.foe;
    if(player){a.hit++;a.u=0;b.score++}else a.points++;
    if(!voiced)sound('hit');signal(a,player?'Touch!':'Tagged');
    if(!player)b.recoil++;
    b.counter=false;b.wind=0;b.rest=1.05;b.open=0;a.stance=player?'stag':'guard';a.dash=false;
    if(b.score===3||a.points===3)finish(p,day,player?-1:b.pair.indexOf(a));
  }
  function spar(p,dt,day){
    const b=ring,a=b.foe,d=distance(a,p);
    b.guardCd=Math.max(0,b.guardCd-dt);
    if(b.cover){
      const c=b.cover;
      c.age+=dt;
      const rise=clamp(c.age/.09),drop=clamp((c.age-c.hold)/.12);
      c.u=(c.weapon==='fist'?.47:.205)*rise*(1-drop);
      if(drop===1||p.dashT>0||p.wep!==c.weapon){
        b.cover=null;b.parried=false;
      }
    }
    if(a.brace>0)a.brace=Math.max(0,a.brace-dt);
    if(b.rest>0||b.open>0)followThrough(a,dt);
    if(b.rest>0){b.rest-=dt;return}
    if(b.open>0){b.open-=dt;if(b.open<=0)b.counter=false;a.stance='stag';return}
    if(b.wind>0){
      b.wind-=dt;
      const steel=a.weapon==='blade';
      const form=a.attack%3===0?'jab':a.attack%3===1?'cross':'rise';
      ringStroke(a,-b.wind,form,(a.attack+1)%3);
      const press=clamp(1-b.wind/.24);
      a.press=press*press*(3-2*press)*clamp(d/tile-(steel?1.04:.48))*tile;
      if(b.wind<=0){
        b.wind=0;a.attack++;a.stance=null;a.after=0;
        sound(a.weapon==='blade'?'swing':'punch');
        if(b.parried){
          b.parried=false;b.counter=true;b.open=.94;signal(a,'Counter!');sound(steel?'bladeBind':'guardCatch');
        }else if(d<(a.weapon==='blade'?25:19)&&!(p.dashT>0))point(p,day,false);
        else {b.open=1.05;signal(a,'Open!')}
      }
      return;
    }
    if(d>(a.weapon==='blade'?21:16)){
      const speed=a.name==='Rin'?64:41;
      const k=Math.min(.5,speed*dt/d);
      const x=a.x+(p.x-a.x)*k,y=a.y+(p.y-a.y)*k;
      a.stance=null;a.plant=false;a.dash=speed>50&&d>35;
      if(!blocked(x,y,4)){a.x=x;a.y=y;b.stuck=0}
      else if((b.stuck+=dt)>2){say('No clear footing. The bout ends in a draw.');clear(15)}
    }else{
      a.dash=false;a.plant=true;a.stance='wind';b.wind=.91-.045*b.heat-(a.name==='Rin'?.08:0);
      // A rival who lost to an early counter will feint once on the rematch.
      if(b.feint){b.wind+=.46;b.feint=false;signal(a,'Feint…')}
      else signal(a,'Watch…');
    }
  }
  return {
    get ring(){return ring},
    get fighting(){return !!ring?.joined&&!ring.done},
    clear,
    tick(p,dt,day,npcs,allowed,committed=false){
      if(owner!==p.stats){owner=p.stats;clear()}
      if(!allowed){if(ring)clear();return}
      if(!ring){if((wait-=dt)<=0){wait=1;spawn(p,npcs)}return}
      if(distance(p,ring.site)>(ring.joined?6:15)*tile){clear(12);return}
      if(ring.done){
        for(const a of ring.pair)followThrough(a,dt);
        if((ring.done-=dt)<=0)clear(55);
        return;
      }
      ring.age+=dt;
      if(ring.joined){
        if(ring.age>60){say('Time called · Draw');clear(20);return}
        // Honor a clean read made just before the end of the counter
        // window. The foe can still be missed if the player moves away.
        if(!committed)spar(p,dt,day);
      }else spectators(p,dt,day);
    },
    prompt(p){
      if(!ring||ring.done)return;
      if(ring.joined)return {k:'Yield',sub:'Leave bout',bout:ring};
      if(distance(ring.site,p)<2.4*tile)return {k:'Step in',sub:ring.pair[0].name+' · '+ring.pair[1].name,bout:ring};
    },
    enter(p,b){
      if(!b||b!==this.prompt(p)?.bout)return;
      if(b.joined){say('You step out of the ring.');clear(18);return}
      const r=p.stats.rivals?.[b.index];
      b.foe=b.pair[r?.last??(b.pair[1].points>b.pair[0].points?1:0)];
      b.joined=true;b.feint=!!r?.playerWon;b.age=0;b.rest=1;b.open=0;b.stuck=0;b.guardCd=0;b.recoil=0;b.deflect=0;
      const second=b.pair.find(a=>a!==b.foe);
      second.x=b.site.x+(second===b.pair[0]?-1.9:1.9)*tile;
      for(const a of b.pair){a.stance='guard';a.plant=true;a.u=0;a.dash=false}
      // The practice ground has already checked this corner for obstacles.
      // Keep the follower off the line between the two fighters.
      b.corner={x:b.site.x/tile+(second===b.pair[0]?-2:2),z:b.site.y/tile+2*b.site.direction};
      b.foe.points=0;
      say((r?.playerWon?'“I remember that last hit.” ':'')+'Strike on “Now” or dodge and hit back. First to 3.');
    },
    parry(p){
      const b=ring;
      if(!this.fighting||b.guardCd>0||b.rest>0||b.open>0||p.atkCd>0||p.dashT>0)return;
      b.guardCd=.72;b.deflect++;
      b.parried=b.wind>0&&b.wind<=.42&&distance(p,b.foe)<=(b.foe.weapon==='blade'?26:20);
      if(p.wep)b.cover={weapon:p.wep,form:'parry',angle:p.angle,cut:3,
        u:.001,age:0,hold:b.parried?b.wind+.075:.14};
      if(!b.parried)signal(p,'Too early');
    },
    read(p,id){
      if(!this.fighting||ring.rest>0||distance(ring.foe,p)>(id==='fist'?22:30))return 'miss';
      return this.ready?'hit':'block';
    },
    strike(p,day,id,read){
      const b=ring;
      if(!this.fighting||b.rest>0)return 'miss';
      if(read==='miss'||distance(b.foe,p)>(id==='fist'?22:30)){signal(p,'Closer');return 'miss'}
      if(read?read==='hit':this.ready){point(p,day,true,!!read);return 'hit'}
      signal(b.foe,'Guard');
      b.foe.brace=.16;
      if(!read)sound('block');
      return 'block';
    },
    get ready(){
      const b=ring;
      return !!(b?.joined&&!b.done&&b.rest<=0&&(b.open>0||!b.parried&&b.wind>0&&b.wind<=.42));
    },
    label(){
      if(!this.fighting)return '';
      const b=ring;
      return 'You '+b.score+' · '+b.foe.name+' '+b.foe.points+' · '+(b.rest>0?'Reset':b.counter?'Counter':b.open>0?'Strike':b.parried?'Parry':b.wind>0&&b.wind<=.42?'Now!':b.wind>0?'Wait':'Guard');
    }
  };
}
