import {seasonOf} from './eclipse/calendar.js';
// Time zero is 06:00. A front depends only on the floor and game clock,
// so looking ahead and restoring a save always produce the same weather.
const hours = [6, 10, 14, 18, 22];
export const frontAt = t => t >= 2/3 ? 4 : t >= .5 ? 3 : t >= 1/3 ? 2 : t >= 1/6 ? 1 : 0;
export function front(day, floor, slot, season=seasonOf(day)) {
  const seed = day * 71 + floor * 301 + slot * 23;
  const roll = n => { const x = Math.sin(seed * n) * 43758.5453; return x - Math.floor(x); };
  const r = roll(17);
  let kind = 'Clear';
  if(floor===1&&season==='Winter'){
    if(slot===4&&r<.35)kind='Blizzard';
    else if(r<.5)kind='Snow';
    else if(!slot&&r<.72)kind='Mist';
    else if(r>.78)kind='Breezy';
  }
  else if (day === 1 && floor === 1 && season==='Spring') kind = ['Clear','Showers','Breezy','Clear','Clear'][slot];
  else if (floor===1&&season==='Autumn'&&r<.32)kind=slot===0||slot===4?'Mist':'Rain';
  else if(floor===1&&season==='Summer'&&slot===2&&r<.25)kind='Thunderstorm';
  else if (!slot && r < (floor === 3 ? .48 : .24)) kind = 'Mist';
  else if ((floor === 1 || floor === 3) && slot < 4 && r < (floor === 3 ? .62 : .37))
    kind = floor === 1 && r < .10 ? 'Thunderstorm' : r < .24 ? 'Rain' : 'Showers';
  else if (r > .69) kind = 'Breezy';
  const rain = ({Showers:.42,Rain:.76,Thunderstorm:1})[kind] || 0;
  const wind = (kind === 'Blizzard' || kind === 'Thunderstorm' ? 4 : kind === 'Breezy' ? 2.8 : .7) + roll(29);
  const direction = Math.floor(roll(13)*8);
  return {kind, season, rain, wind, direction, hour:hours[slot], slot, floor, day};
}
export function outlook(day, floor, t) {
  const slot = frontAt(t);
  return [0,1,2].map(i=>front(day+Math.floor((slot+i)/5), floor, (slot+i)%5));
}
export function forecastHTML(day, floor, t, active) {
  if(active?.scene){
    const phase=active.scene==='Walk'?'Local weather':'Story weather';
    return '<div class="outlook"><div><small>'+phase+'</small><b>'+active.kind+'</b></div></div>';
  }
  return '<div class="outlook">' + outlook(day, floor, t).map((f,i)=>
    `<div><small>${i ? String(f.hour).padStart(2,'0')+':00' : 'Now'} · ${'↑↗→↘↓↙←↖'[f.direction]}</small><b>${f.kind}</b></div>`).join('') + '</div>';
}

// Scripted weather is a condition, not an extra hazard layered over a scene.
export function currentFront(day,floor,slot,season,scene){
  const f=front(day,floor,slot,season);
  f.scene=scene;
  const override=scene==='Walk'
    ? (f.kind==='Blizzard'?'Snow':f.kind==='Thunderstorm'?'Rain':null)
    : scene;
  if(override){
    f.kind=override;
    f.rain=override==='Rain' ? .76 : 0;
    f.wind=override==='Rain'?2.3:override==='Breezy'?2.8:override==='Snow'?1.4:.55;
  }
  return f;
}
