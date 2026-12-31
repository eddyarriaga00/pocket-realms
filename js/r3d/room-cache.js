// The room on screen, plus one finished room in reserve.
// A household's clocks, speech and positions move without changing what gets built.
const settled=house=>{
  if(!house)return house;
  const {time,close,until,next,focus,ack,text,speaker,people,...built}=house;
  return {...built,people:people.length};
};
export const layoutSignature=L=>JSON.stringify({...L,house:settled(L.house)});

export function roomCache(build,scene){
  let live=null,spare=null;
  const make=(key,v)=>({key,layout:v.L,story:!!v.L.chapter,sign:layoutSignature(v.L),fx:build(v)});
  const fits=(key,v)=>spare?.key===key&&spare.sign===layoutSignature(v.L);
  const keep=room=>{spare?.fx.dispose();spare=room};
  return {
    prepare(key,v){
      if(live?.key!==key&&!fits(key,v)){
        keep(make(key,v));
        return spare.fx.g;
      }
    },
    show(key,v){
      // A fresh visit can change the furniture without changing the address.
      // Only compare signatures on a transfer, never in the steady frame loop.
      if(live?.key===key){
        if(live.layout===v.L)return live.fx;
        if(live.sign===layoutSignature(v.L)){live.layout=v.L;return live.fx}
      }
      let next=null;
      if(fits(key,v)){next=spare;spare=null}
      else if(spare?.key===key)keep(null);
      if(live){
        scene.remove(live.fx.g);
        // Story rooms change between visits, so a used one is never kept.
        if(live.story||live.key===key)live.fx.dispose();else keep(live);
      }
      live=next||make(key,v);
      scene.add(live.fx.g);
      return live.fx;
    },
  };
}
