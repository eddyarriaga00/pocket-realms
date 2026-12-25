import {insert} from './insert.js';

const cuts={
  pear:['One curl of skin','A drop of juice would give away a cut too deep.','The peel comes away in one curl. The pear is dry.'],
  shaving:['The repaired bench','One last ridge of pine catches your sleeve.','A shaving falls. Your sleeve passes over the join without a tug.'],
  knot:['Amelia’s knot','“Red comes off. Blue stays.” Amelia leans back against the cord.','The ribbon falls. The blue knot takes her weight.'],
  snag:['The south road','“Breathe out. I’ll get you free.”','The thorn falls away. Every yellow stitch is still in place.'],
  wardStrand:['Ward laboratory','The copper bites into the light. You feel a pulse inside the wire.','The loop drops. The ward keeps beating.'],
  seal:['The brass key','The porter watches the teeth of the key. You follow the crease beneath it.','In brown ink, “Report to Ilsa at the city register.”']
};
export function practiceCut(host,id,done,sound,firstClass=false){
  const [title,before,after]=cuts[id];
  const gate=id==='seal'&&firstClass;
  insert(id,title,[before,gate?'In Sen’s hand, “Bring the key to the north register. I found another account of the rescue.”':after],
    ()=>done(1),{exit:gate?'Step inside':'Continue',sound,cues:[[.4,'rustle'],[2.47,'threadCut'],[3.65,id==='seal'?'page':'cord']]});
}
