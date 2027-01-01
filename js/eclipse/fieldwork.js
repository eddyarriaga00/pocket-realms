import {insert} from './insert.js';

export const actions={
  wardLab:'Join the ward',inkRoom:'Lift the copy',nightRoom:'Take watch',
  bolt:'Catch the bolt',cairn:'Set the stones',watch:'Listen down the road',
  snag:'Steady the branch',escort:'Answer the child',notes:'Compare the sketches',
  soundPost:'Sound the post',wellTest:'Work the winch',dispatch:'Examine the evidence',echo:'Trace the line'
};
const shots={
  wardLab:['The copper circuit','The last joint is cold. You turn it towards the light.','The ward holds. Something tugs on the copper.','Feel the pull'],
  inkRoom:['The copyist’s desk','Kei holds the first page still. The ink shows through the copy.','The crosses meet. Only the red hook points the wrong way.','Show Kei'],
  nightRoom:['The night watch','Copper. Silver. Silver. Copper.','A fifth knock comes from beneath the floor. You let it pass.','Stand watch'],
  bolt:['The keeper’s door','The bolt jumps under your palm. A nail scratches the other side.','You press down hard. Someone draws breath at the height of the keyhole.','Listen'],
  cairn:['Where the river bends','Elias picks out the flat stones. One for each name.','He ties the last strip of scarf. The rain darkens it to the colour of a plum.','Say their names'],
  watch:['Beyond the gate','The cart creaks once. Two knocks answer from the pines.','“I hear you!” The knocking stops. A small voice asks, “Can you see my hand?”','Call to Sen'],
  brace:['A sleeve in the thorns','A leather guard slides between bark and cloth.','“My sister made the little yellow stitches too.”','Wait for an exhale'],
  escort:['Two sets of tracks','The first light comes on. The child takes your sleeve.','A second light. A small boot comes down on your heel. You’re both inside.','Count at the gate'],
  notes:['The hidden bearings','“Keep the corner still. There, under the scorch mark.”','Three arrowheads emerge. The other student stops chewing her pencil. “You see them too?”','Read the margin'],
  soundPost:['The red post','The brass key touches the wood.','Two answers. Just like the night you found the child. This time the post is solid.','Check the field book'],
  wellTest:['The well','The winch stops. The pail hangs still.','The other shadow keeps moving. It slides across the sun.','Test the reflection'],
  cuff:['The torn cuff','Three threads meet across the tear. A fourth begins to stitch itself.','Sen cuts it just short of your skin.','Pull away'],
  dispatch:['The missing page','Ink runs up your finger. There’s writing on the back.','In your own hand, “Sen went down the stairs. I came back.”','Show Sen'],
  echo:['Below the arch','You rub chalk across the studs. One line. Then another.','A stair beneath the arch. Its first step is the width of your key.','Lay down the key']
};
const sounds={
  bolt:[[.85,'latch'],[2.71,'rustle'],[3.35,'latch'],[4.29,'hunterInhale']],
  nightRoom:[[.82,'cord'],[1.67,'answerCord'],[2.52,'answerCord'],[3.37,'cord'],[4.7,'deny']],
  watch:[[.36,'rustle'],[1.36,'cord'],[1.77,'cord'],[3.14,'answerCord'],[3.55,'answerCord']],
  escort:[[1.2,'cord'],[2.5,'answerCord'],[3.4,'step']],
  soundPost:[[2.44,'cord'],[3.26,'answerCord'],[3.72,'answerCord']],
  wellTest:[[.74,'rustle'],[2.25,'latch'],[3.85,'hunterInhale']],
  cuff:[[.45,'page'],[2.47,'threadCut']],
  cairn:[[.65,'step'],[1.87,'step'],[3.69,'step'],[4.67,'rustle']]
};
export function fieldwork(part,finish){
  const id=part.id==='snag'?'brace':part.id==='dispatch'&&part.evidence==='cuff'?'cuff':part.id;
  const [title,start,end,exit]=shots[id],rope=part.tool==='rope';
  const before=id==='brace'&&rope?'The rope takes the weight of the branch.':
    id==='brace'&&part.tool==='lamp'?'The lamp catches a glint of gold thread.':start;
  const lamp=part.tool==='lamp';
  const crossing=id==='escort'&&(rope||lamp);
  insert(id,title,crossing?[
    rope?'The first light comes on. A little fist closes around the rope.':'The first light comes on. The child lifts the lamp.',
    'A second light. Two sets of wet footprints lead inside the gate.'
  ]:[before,end],finish,{exit,rope,lamp,keeperBolt:id==='bolt',cues:sounds[id]});
}
