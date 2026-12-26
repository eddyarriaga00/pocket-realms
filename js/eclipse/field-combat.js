// One link per successful swing, even if the arc catches several foes.
const cross = { name: 'Briar Cross', dashStrike:true, power: 1.45, reach: 4, color: '#efbcac' };
const sweep = { name: 'Reaping Arc', power: 1.15, reach: 9, color: '#bedfc6' };
const breaker = {
  name: 'Bell Breaker',
  power: 1.85,
  reach: 3,
  color: '#ffdda5',
};
const slip = {name:'Slip Cross',form:'slip',dashStrike:true,power:1.65,reach:3,color:'#bfe5ef',stagger:.45};
const reply = {name:'Rolling Counter',form:'return',power:1.15,reach:2,color:'#ffdda5',stagger:.48};
const hook = {name:'Liver Hook',form:'body',power:1.35,reach:1,color:'#f3d2aa',stagger:.38};
const upper = {name:'Rising Fist',form:'rise',power:2.1,reach:2,color:'#ffdda5',stagger:.8};
const hammer = {name:'Falling Hammer',form:'over',power:1,reach:2,color:'#ffe0ae',finish:true};
const riposte = {name:'Turn the Edge',form:'riposte',power:1.75,reach:0,color:'#dceafa'};
const check = {name:'Shoulder Check',form:'check',power:1.4,reach:0,color:'#f0bfaa'};

// Only intercept an incoming rush in front, never a retreat or a scripted attack.
export function intercept(e,p,id) {
  if(!wildFoe(e)||e.stun>0||e.shield||e.st<=0 ||
    !(e.kind==='wolf'&&e.state==='lunge'||e.kind==='boar'&&e.state==='charge'))return null;
  const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);
  if(d>24||dx*Math.cos(p.angle)+dy*Math.sin(p.angle)<d*.5 ||
     !(dx*Math.cos(e.la)+dy*Math.sin(e.la)<-d*.65))return null;
  return id==='fist'?check:id==='blade'||id==='twin'?riposte:null;
}

export function fieldChain() {
  let hits = 0,
    until = 0,
    dashUntil = 0,
    quickStep = false,
    weapon;
  function reset() {
    hits = until = dashUntil = 0;
    quickStep = false;
    weapon = null;
  }
  return {
    reset,
    dash(now,id=weapon) {
      if (!hits || now >= until || id!==weapon) return false;
      dashUntil = now + 0.65;
      if (hits < 2 || quickStep || !['blade','fist','twin'].includes(id))return false;
      quickStep=true;
      return true;
    },
    start(now, id, dodge=false) {
      if (weapon !== id || now >= Math.max(until, dashUntil)) reset();
      weapon = id;
      if(id==='fist')return now<dashUntil?slip:hits===3?hook:hits===4?upper:hits===5?hammer:dodge?reply:null;
      return now < dashUntil
        ? cross
        : hits === 3
          ? sweep
          : hits === 4
            ? breaker
            : null;
    },
    finish(now, cooldown, move, landed) {
      if (!landed || move === cross || move === breaker || move === hammer || move === slip) {
        reset();
        return;
      }
      hits++;
      until = now + cooldown + 0.55;
      dashUntil = 0;
    },
  };
}

// Ordinary hostile creatures only. Never divert a lesson or a scripted fight.
export function wildFoe(e) {
  return (
    (e.kind === 'wolf' ||
      e.kind === 'slime' ||
      e.kind === 'shade' ||
      e.kind === 'ember' ||
      e.kind === 'boar') &&
    !(
      e.fromBoss ||
      e.boss ||
      e.wb ||
      e.wbPart ||
      e.great ||
      e.forestShade ||
      e.hunter ||
      e.warden ||
      e.trial ||
      e.spire ||
      e.ramp ||
      e.raid ||
      e.dying ||
      e.elite ||
      e.rare
    )
  );
}

// Each survivor remembers its last two nearby losses. No global streak or
// per-frame searches. A newcomer cannot fear a battle it missed.
export function witnessLoss(e, fallen, now, radius) {
  if (e === fallen || e.dead || !wildFoe(e) || e.braveUntil > now) return false;
  const dx = e.x - fallen.x,
    dy = e.y - fallen.y;
  if (dx * dx + dy * dy > radius * radius) return false;
  const shaken = now - e.olderLoss <= 8;
  e.olderLoss = e.lastLoss;
  e.lastLoss = now;
  if (!shaken) return false;
  e.olderLoss = e.lastLoss = undefined;
  e.braveUntil = now + 12;
  e.fear = 2.5;
  // Cancel committed leaps, windups and projectiles still being readied.
  e.state = 'stalk';
  e.st = 1;
  e.sh = 1;
  e.sw = e.sd = 0;
  e.sr = 0.65;
  e.air = 0;
  e.hop = 0.5;
  e.aim = false;
  e.heading = null;
  return true;
}

export function retreat(e, player, dt, move) {
  e.fear = Math.max(0, e.fear - dt);
  if (e.fear > 2.15) return; // freeze before breaking ranks
  const a = Math.atan2(e.y - player.y, e.x - player.x);
  const step = dt * (e.kind === 'boar' ? 52 : 64);
  const x = Math.cos(a) * step,
    y = Math.sin(a) * step;
  e.face = x < 0 ? -1 : 1;
  e.walk = (e.walk || 0) + dt * 14;
  if (!move(e, x, y, 4)) move(e, -y, x, 4);
}
