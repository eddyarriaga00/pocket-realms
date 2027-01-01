// Ground speeds in world pixels per second, before terrain and equipment.
// Story travel is eased. Classic and Hardcore keep the original pace.
export const FOOT_EASE=.85, RIDE_EASE=.8;
export function groundPace(stance,riding,horse,gallop=0,sprint=0,eased=false){
  if(riding)return horse ? (52+44*gallop)*(eased?RIDE_EASE:1) : 84;
  if(stance)return stance==='crawl' ? 7 : 14;
  return 64*(1+.1*sprint)*(eased?FOOT_EASE:1);
}

// The stick is already dead-zoned and curved. Recover some of its low
// range in stealth without changing direction or bypassing the dead zone.
export function stanceGain(magnitude){
  return magnitude>.02 && magnitude<1 ? magnitude**(-.32) : 1;
}

export function horseGait(tilesPerSecond){
  return tilesPerSecond<.15 ? 0 : tilesPerSecond<2.6 ? 1 : tilesPerSecond<5 ? 2 : 3;
}
