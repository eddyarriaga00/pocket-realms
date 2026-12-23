// Ground speeds in world pixels per second, before terrain and equipment.
export function groundPace(stance,riding,horse,gallop=0,sprint=0){
  if(riding)return horse ? 52+44*gallop : 84;
  if(stance)return stance==='crawl' ? 7 : 14;
  return 64*(1+.1*sprint);
}

// The stick is already dead-zoned and curved. Recover some of its low
// range in stealth without changing direction or bypassing the dead zone.
export function stanceGain(magnitude){
  return magnitude>.02 && magnitude<1 ? magnitude**(-.32) : 1;
}

export function horseGait(tilesPerSecond){
  return tilesPerSecond<.15 ? 0 : tilesPerSecond<2.6 ? 1 : tilesPerSecond<5 ? 2 : 3;
}
