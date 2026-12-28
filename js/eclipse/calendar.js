// A civil day starts at 06:00 in Pocket Realms. Only the sky runs on solar
// time. Clocks, shop schedules and the College tower keep civil time.
export const seasons=['Spring','Summer','Autumn','Winter'];
export const seasonOf=day=>seasons[Math.floor((day-1)/7)%4];
const light={
  Spring:[.025,.57],Summer:[.008,.64],Autumn:[.045,.535],Winter:[.075,.46],
  Scene:[.04,.64]
};
export const sunrise=season=>(light[season]||light.Scene)[0];
export const sunset=season=>(light[season]||light.Scene)[1];
export const dark=(t,season)=>t<sunrise(season)||t>=sunset(season);
export function solarTime(t,season){
  const [rise,set]=light[season]||light.Scene;
  if(t<rise)return t*.04/rise;
  if(t<set)return .04+.6*(t-rise)/(set-rise);
  return .64+.36*(t-set)/(1-set);
}

// Only the night of the crossing and its later pursuits use the midnight
// lighting. The other days in Elias's memory follow their authored hours.
export const crossingNight=beat=>!!beat?.asElias&&dark(beat.hour,'Autumn');

export function storySeason(f,beat){
  if(beat){
    if(beat.asElias)return 'Autumn';
    return ({7:'Spring',8:'Winter',9:'Spring',10:'Summer',11:'Autumn'})[beat.age]||'Spring';
  }
  if(f.step===5&&f.cuts>=3)return 'Winter';
  if(f.step<6)return 'Autumn';
  if(f.step<10)return 'Spring';
  if(f.step===13&&f.dawn&&f.seen?.safeRoad&&!f.seen.handle)return 'Winter';
  if(f.step===14){
    if(f.seen?.thaw||f.seen?.homework||f.dialogueStop==='homework')return 'Spring';
    return f.seen?.brace||f.seen?.shaving||f.dialogueStop==='thaw'?'Winter':'Summer';
  }
  if(f.step===15)return f.cuts>=2?'Autumn':'Spring';
  if(f.step===16)return 'Winter';
  return f.step===13?'Summer':'Spring';
}

// Keep the rescue, breach, fever vigil, exam and directed shots on cue.
// Free walks use a local calendar so time here never spawns a free-roam raid.
const walks=new Set([5,9,10,11,12,13,14,15,17,18,21]);
// A bed can advance a walking chapter, never an authored hour or conversation.
export const canRestOnWalk=f=>!!(walks.has(f.step)&&(!f.child||f.child.done)&&f.line==null&&!f.interlude);
export function untilDawn(clock,story){
  // The civil day changes at 06:00, sometimes before the sun comes up.
  const rollover=clock.t>=sunset(clock.lightSeason)?1:0;
  const season=story?clock.lightSeason:seasonOf(clock.day+rollover);
  return rollover+sunrise(season)+.01-clock.t;
}
export function storyTime(f,beat,start,delta,season,locked){
  let key=beat?'child'+f.child.beat:f.step;
  // The results, supper and departure share one quest step, but span
  // two mornings. Seed the clock once per beat, including on resume.
  if(!beat&&f.publicExam){
    const m=f.seen;
    const page=f.interlude&&f.dialogueStop;
    if(f.step===20&&(m?.promiseHome||m?.review||m?.award||m?.lastMeal||m?.walk||page==='review'||page==='award')){
      if(m?.lastMeal||m?.walk||page==='walk'){key='departure';start=.075}
      else if(m?.award){key='supper';start=.535}
      else{key='results';start=.047}
    }else if(f.step===21)start=.09;
  }
  let sky=f.sky;
  if(!sky||sky.key!==key||sky.season!==season||!Number.isFinite(sky.t)||sky.t<0||sky.t>=1||!Number.isSafeInteger(sky.days)||sky.days<0){
    sky=f.sky={key,season,t:start,days:0};
  }
  const walk=!beat&&walks.has(f.step)&&!f.away;
  if(!locked&&f.line==null&&!f.interlude){
    if(walk){
      sky.t+=delta;
      if(sky.t>=1){sky.days+=Math.floor(sky.t);sky.t%=1}
    }else if(beat&&!beat.asElias&&['walk','seq'].includes(beat.kind)){
      // A late ride must still arrive before the lamp is lit.
      sky.t=Math.min(start+(beat.age===7 ? .009 : .045),sky.t+delta*.12);
    }
  }
  return sky;
}

export function civilTime(t){
  const minutes=Math.floor(((t+.25)%1)*1440+1e-8)%1440;
  return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
}

// Older checkpoints can omit either field. Start at the normal morning
// hour in that case, preserving midnight and the 06:00 rollover exactly.
export function restoredClock(save) {
  const day = Number.isSafeInteger(save.day) && save.day > 0 ? save.day : 1;
  const t = Number.isFinite(save.t) && save.t >= 0 && save.t < 1 ? save.t : .06;
  const season = seasonOf(day);
  return { day, t, season, lightSeason: season, night: dark(t, season) };
}

// Natural ticks and time skips must write to the same saved story clock.
// Update in place to avoid allocating a new clock on each simulation step.
export function advanceStoryClock(clock, f, beat, hour, delta, studio) {
  f.beforeHour ??= clock.t;
  const escaping = f.edition === 1 && f.step === 2 && !f.seen?.farewell;
  const rain = f.dawn && f.step <= 2;
  const start = beat?.hour ?? ((escaping || (rain && f.step < 2)) ? .69 : hour ?? .5);
  const season = storySeason(f, beat);
  const sky = storyTime(f, beat, start, delta, season, !!studio);
  clock.season = season;
  clock.t = studio ? (studio.hour ?? .5) : sky.t;
  clock.weatherDay = clock.day + sky.days + f.step + ((beat?.chapterDay||1)-1);
  if (beat?.asElias) clock.sceneWeather = beat.graves || beat.repel ? 'Rain' : beat.chapterDay===4 ? 'Clear' : 'Mist';
  else if (rain) clock.sceneWeather = 'Rain';
  else if (season === 'Winter' && (beat || f.step === 16 || f.step === 5 || f.step === 14))
    clock.sceneWeather = 'Snow';
  else clock.sceneWeather = beat || f.step <= 4 ? 'Clear' : 'Walk';
  clock.lightSeason = beat || f.step <= 4 || studio ? 'Scene' : season;
  clock.night = dark(clock.t, clock.lightSeason);
}
