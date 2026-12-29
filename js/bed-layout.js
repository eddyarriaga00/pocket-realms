export const TRAIL_COTS=[[434,208.12,'Woodpile cot'],[436.2,237.6,'Meadow cot']];
// Half width and half length in tiles. The pillow lies along the north end.
export const BED={raised:{hw:.56,hl:1.06},roll:{hw:.51,hl:.975}};

// Keep both ends and the bedside clear of seeded trunks and undergrowth.
export function cotClearance(x,z,r){
  if(x<431||x>439||z<205||z>241)return false;
  for(const [u,v] of TRAIL_COTS)
    if(Math.abs(x-u)<BED.raised.hw+r&&Math.abs(z-v)<BED.raised.hl+r)return true;
  return false;
}
