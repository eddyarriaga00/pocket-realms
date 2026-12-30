// On Beat: one fresh tap just after a blow lands answers it. An early tap
// still queues the next blow, it just earns nothing. Never saved.
export const BEAT=.2;
export const beatPower=[1,1.15,1.25,1.35];
export function tempo(){
  let weapon='',landed=-1,early=false,ready=false,level=0;
  const reset=()=>{landed=-1;early=ready=false;level=0};
  const open=now=>!early&&landed>=0&&now-landed<=BEAT+1e-8;
  return {
    reset,open,
    press(now,id){
      if(ready)return;
      if(landed<0){early=true;return}
      ready=id===weapon&&open(now);
      landed=-1;
    },
    swing(id,chained){
      level=ready&&chained&&id===weapon?Math.min(3,level+1):0;
      weapon=id;landed=-1;early=ready=false;
      return level;
    },
    land(now,id){if(id===weapon)landed=now},
  };
}
