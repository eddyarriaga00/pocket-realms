import {wings,campusLayout} from './campus.js';
// The chapter owns the exterior door. ROOM owns movement and saves the
// exact return point, so the pocket coordinates never enter a save.
export const chapterDoors=[
  ['keeperHome','Cottage',440.5,201.9],
  ['washHome','Arlen home',414.5,196.5],
  ['herbHall','Infirmary',418.5,202.5],
  ['starHall','Vestibule',416.5,193]
];
export function chapterOpen(p){
  const f=p.stats.lostForest;
  if(!f?.campaign||f.done||f.away||(f.child&&!f.child.done)||f.line!=null||[2,3,7].includes(f.step)||p.dead||p.car||p.riding||p.pk||p.jz>0)return false;
  if(f.dawn&&(f.step===0||f.step===8&&f.age===12))return false;
  return !(f.seen?.safeRoad&&f.step===9&&!f.seen.shelter);
}
export function chapterDoor(p,t,ward,reach=1.95){
  if(!chapterOpen(p))return;
  let closest;
  for(const [kind,sub,x,z] of chapterDoors){
    if(ward ? kind==='keeperHome' : kind!=='keeperHome')continue;
    const distance=Math.hypot(p.x/t-x,p.y/t-z);
    if(distance<reach){reach=distance;closest={k:'Inside',sub,chapterRoom:kind};}
  }
  return closest;
}

// Each footprint drives the renderer, collision, minimap and reach test.
export function chapterLayout(key,f){
  if(Object.hasOwn(wings,key))return campusLayout(key);
  const pieces=[];
  const put=(id,x,z,w,d,k,sub,text)=>pieces.push([id,x,z,w,d,{
    act:text?{k,sub,do:'find',find:key+':'+id,text}:{k,sub,do:'sit'}
  }]);
  const cottage=key==='keeperHome',wash=key==='washHome',clinic=key==='herbHall';
  const home=cottage||wash,school=key==='starHall';
  const name=cottage?'Elias’s cottage':wash?'The Arlen washhouse':clinic?'Ward infirmary':'Aetheris · Entrance hall';
  const color=cottage?'#97384a':wash?'#296d81':clinic?'#277463':'#494283';
  if(cottage&&f.step===8)pieces.push(['settle',6.25,2.64,1.22,.68,{}]);
  if(home){
    put('hearth',7,.89,3.25,1.55,'Warm','Hearth');
    put('quilt',2.02,2.02,2.12,3.36,'Rest','Bed');
    put('quilt',11.98,2.02,2.12,3.36,'Look',cottage?'Elias’s bed':'Folded quilt',cottage?
      (f.step<2?'His boots are still under the bed. One has a hole clear through the sole.':'He patched that boot three times. He always said good leather was too dear. Mine never leaked.'):
      (f.family==='time'?'Your name is sewn into the corner. The form is still in the drawer. No one has asked for the quilt back.':
       f.family==='accept'?'Your name is sewn into the corner. They made room before you said yes.':
       'Your name is sewn into the corner. The last stitch still has a long tail of blue thread.'));
    put('supper',wash?7:4.1,5.04,3.5,1.65,'Look','Supper',cottage?
      (f.step<2?'Two bowls. He always gives you the one without the crack.':'I reach for a second spoon. Across the table, there’s a pale ring where his bowl used to sit.'):
      'Each bowl has a different pattern around the rim.');
    put('shelf',1.02,6.8,1.45,2.27,'Read','Shelf',cottage?
      'There’s my first snare. He even drew the knot I tied backwards. Underneath, in his best hand, “Held until morning.”':
      'Daniel keeps the rent ledger here. A pressed violet marks the day you came home.');
    put('study',10.41,7.76,3.06,1.33,'Read',wash?'Schoolwork':'Field notes',wash?
      (f.age>=18?'Amelia has erased the line dividing the desk. The last page is blank except for five words. “For your first lecture. Amelia.”':
       f.seen?.homework==='six'?'You drew six gaps. Amelia has pencilled a tiny arrow beside the very first post. “Count again from here.”':
       f.seen?.homework==='seven'?'Seven posts in a row. A small tick in Amelia’s hand sits above each one.':
       f.seen?.linen==='bridge'?'A bridge spans the margin of Amelia’s sums. The far bank runs right off the page onto your half of the desk.':
       f.seen?.linen==='trade'?'Your needle holds the page open where Amelia has checked your sums. There’s a neat row of stitches in the cuff of her sleeve.':
       'Amelia has drawn a line down the desk. Her books stay on one side. The candle stands right in the middle.'):
      'A charcoal sketch of the north window. Three arrows point to the birches.');
    if(wash)put('wash',3.08,7.86,2.21,1.53,'Sort','Linens','Two blue stitches for the infirmary. Fold the clean edge inward.');
    else put('brew',10.22,4.97,2.34,1.16,'Smell','Apothecary','Bitter root, rainwater and a twist of orange peel. Elias never wrote down the peel.');
  }else{
    put(clinic?'brew':'altar',7,1.16,3.92,1.58,'Read',clinic?'Intake book':'First oath',clinic?
      'The last column asks who will walk the patient home. Daniel has signed it six times.':
      '“A keeper counts the last traveler twice. Once at the crossing and once at home.”');
    for(const side of [-1,1]){
      const x=7+side*4.62;
      // Keep the bookcases beside the two north windows, clear of the glass.
      put('shelf',x+side*.46,1.03,2.74,1.35,'Read',clinic?'Remedies':'Register',clinic?
        'Red wax means external use only. Someone has tied a second knot around every red bottle.':
        'The names are in order of admission. There is no column for family rank.');
      for(const z of [4.14,7.68]){
        if(clinic)put('quilt',x,z,2.05,2.77,'Rest','Cot');
        else put('study',x,z,3.26,1.4,'Study','Exam desk',z<5?
          'A bridge with a single missing plank. Someone pencilled in a path along the bank.':
          'A brass groove catches your pencil. In the margin, a student has drawn a way around the broken bridge.');
      }
    }
    if(!clinic)put('orrery',7,5.35,1.98,1.98,'Inspect','Orrery','A thin ring of silver slips across the sun. For an instant its shadow has a white edge.');
  }
  if(school&&f.hall)for(const [wing,c] of Object.entries(wings)){
    pieces.push(['portal',...c.gate,{act:{k:'Enter',sub:c.name,do:'wing',wing}}]);
  }
  return {name,pieces,people:[],alone:cottage&&f.step>=4,acc:color,wall:school?'#49506b':clinic?'#a5b8a9':cottage?'#6f5a47':'#b79a74',floor:school?'marble':clinic?'tile':'wood',chapter:key};
}

// Store only known notebook keys. Never interpolate text from a save.
const finds={
  'keeperHome:quilt':['boots','Elias’s boots','The same bridge hangs above both beds. A moon over mine, a sunrise over his.'],
  'keeperHome:supper':['spoon','The good bowl','Elias always turned the chipped edge away from me.'],
  'keeperHome:shelf':['study','Field guide','He drew the knot backwards, just as I tied it. “Held until morning.”'],
  'keeperHome:study':['north-window','The north window','From the north window, make for the birches.'],
  'keeperHome:brew':['tea','The missing ingredient','A curl of orange peel takes the edge off bitter root.'],
  'washHome:quilt':['knot','The corner stitch','Someone stitched my name into the corner of the quilt.'],
  'washHome:supper':['supper','Six places','Lily has started counting six spoons without stopping.'],
  'washHome:shelf':['ticket','The pressed violet','Daniel marked my first day here in the rent ledger.'],
  'washHome:study':['desk','Half a desk','Amelia drew a line down the desk. Every week I get another inch.'],
  'washHome:wash':['stairs','The folded edge','Two stitches in blue mean the linen is for the infirmary.'],
  'herbHall:shelf':['tea','The second knot','A second knot warns anyone who cannot see the red wax.'],
  'herbHall:brew':['roots','The intake book','There is a space for the name of the person who will walk you home.'],
  'starHall:altar':['crossing','The first oath','Count the last traveler twice. Once at the crossing and once at home.'],
  'starHall:shelf':['study','School register','The register lists the students in the order they earned their places.'],
  'starHall:study':['model','A pencilled path','A student traced a second path along the riverbank.'],
  'starHall:orrery':['exam','A white edge','I saw Eclipse in the shadow of the brass sun.']
};
export function findScene(act,f){
  const [image,title]=finds[act.find];
  const winterBowl=act.find==='keeperHome:supper'&&winterCottage(f);
  let text=act.text;
  if(act.find==='washHome:supper'&&f){
    const spoon=f.household?.spoon;
    text=f.step===9&&spoon!==3
      ?spoon===2?'Leo’s bent spoon is in your hand. There’s a space for it by your bowl, next to Lily’s.':'Six bowls, five spoons. Lily starts counting again.'
      :'Six places. You can tell yours by the bend in the spoon.';
  }
  if(act.find==='keeperHome:supper'&&f?.household?.goodBowl){
    text=f.step<2?'You gave Elias the good bowl. The cracked one is still warm.':
      'My thumb finds the chip. The night we traded bowls, he turned it away from me. I still do it.';
  }
  // The supper note can predate the breach. It doesn't tell us whether
  // the child has turned the bowl at the empty table yet.
  if(winterBowl){
    if(f.bowlTurned===true)text=f.household?.goodBowl
      ?'The chip is still facing his chair. When we traded bowls, he reached across and turned it for me.'
      :'I left the chip facing his chair. The ring on the wood is just the size of his bowl.';
    else if(!f.household?.goodBowl)text='I turn the chip away like he taught me. I reach for a second spoon. There’s only a pale ring where his bowl used to sit.';
  }
  if(act.find==='keeperHome:brew'&&f?.household?.peel===3)
    text='Bitter root and water. He left the orange peel out of the recipe. I know how much now. One curl.';
  if(act.find==='keeperHome:study'){
    text=f?.step>=2&&(f.household?.slack||f.household?.escape==='safe')?'Two strokes by the lamp. I sent those. Where his answer should have been, I’ve rubbed the paper thin.':
      f?.step>=2&&!f.household?.tug?'Two short strokes where the line ends. The ink is brown now. I rub it with my thumb until the paper is warm.':
      f?.step>=2?'I traced these marks with Elias. I remember the cord going tight when I pulled it at the lamp.':
      f?.step===1&&f.seen?.measure?'Three arrows from the window to the lamp. Two marks by the birches. You count them again. Pull twice.':
      f?.household?.practiced?'Two marks beside the lamp. Two beside the window. Each time I pull twice, Elias answers twice.':
      'Three arrows lead from the north window to the birches. Two marks at each end of the line. “Come practice by the window,” Elias calls. “Right of the fire.”';
  }
  const emptyPlace=winterBowl&&!f.household?.goodBowl;
  const lines=[[image,emptyPlace?'His place':title,text]];
  if(act.find==='keeperHome:quilt'){
    const memory=f?.step>=2?
      'From his pillow I can see the moon above my bed. All those nights I thought he was watching the door. He was watching me.':
      '“Why did I get the dark one?” you asked when he hung the prints. “Look across the room,” he said. From your pillow, the sun is coming up over the bridge.';
    lines.push(['crossing',f?.step>=2?'From his pillow':'From my pillow',memory]);
  }
  if((act.find==='keeperHome:quilt'&&pillowUpdate(f))||
     (winterBowl&&f.roomNotes?.[act.find]&&f.bowlTurned!==true))
    return {action:'Update notebook',lines};
  return {action:act.find.startsWith('keeperHome:')&&f?.roomNotes?.[act.find]?'Close notebook':'Keep in notebook',lines};
}
// The two prints face south. The second shot looks across to the other
// bed, reversing the sightline when the child returns without Elias.
export function cottageView(find,page,after){
  if(find==='keeperHome:quilt')return page?(after?'moon':'dawn'):'boots';
  return {'keeperHome:shelf':'guide','keeperHome:study':'thread','keeperHome:supper':'bowl','keeperHome:brew':'root'}[find];
}
// This is a bookmark, never the outdoor quest's dialogue cursor. The player
// can walk past the house or finish a different memory before returning.
export function pillowPending(f){
  return f?.cottagePage==='moon'&&f.step>=4&&f.step!==8;
}
// The earlier view from the child's bed and the new view from Elias's
// pillow share a single notebook entry. Only the second marks pillowRead.
function pillowUpdate(f){
  return winterCottage(f)&&f.roomNotes?.['keeperHome:quilt']&&f.pillowRead!==true;
}
export function winterCottage(f){
  return f?.campaign&&f.edition===1&&!f.done&&f.mode!=='hardcore'&&f.dawn&&
    (f.step===4||f.step===5);
}
export function cottageHint(f){
  if(pillowPending(f))return ['From his pillow','Resume by Elias’s bed on the right. Exit south.'];
  const unvisited=[
    ['shelf','Elias kept a field guide on the west shelf.'],
    ['study','His field notes lie open on the south desk.'],
    ['quilt','His boots are at the foot of the bed on the right.'],
    ['supper','One bowl is still on the supper table.'],
    ['brew','The jars by his bed still smell of orange peel.']
  ].filter(([id])=>!f.roomNotes?.['keeperHome:'+id]);
  if(!unvisited.length&&pillowUpdate(f))
    return ['A second look','Revisit Elias’s bed on the right. Look across the room. Exit south.'];
  return unvisited.length?['Memories · '+(5-unvisited.length)+'/5',unvisited[0][1]+' Exit south.']:
    ['Home','Five memories in your notebook. Leave by the south mat.'];
}
function noteFor(id,f,fallback){
  const m=f.household||{};
  if(id==='keeperHome:study'&&(m.slack||m.escape==='safe'))return 'Two pulls by the birches. I waited for two back.';
  if(id==='keeperHome:study'&&f.campaign&&f.edition===1&&f.mode!=='hardcore'&&f.dawn&&f.step>=4)
    return m.tug?'I remember the pull of the cord in my hand under the birches.':'Elias drew a line from the window to the lamp. The ink has turned brown.';
  if(id==='keeperHome:quilt'&&f.pillowRead===true)return 'From his pillow I could see my bed under the moon. He was watching over me.';
  if(id==='keeperHome:supper'&&f.bowlTurned===true&&f.edition===1&&f.mode!=='hardcore')return m.goodBowl
    ?'I gave him the good bowl. He turned the chip on mine away from me. After he was gone, I did it myself.'
    :'I reached for a second spoon. His bowl left a pale ring across the table.';
  if(id==='keeperHome:supper'&&m.goodBowl)return 'I gave him the good bowl. He turned the chip on mine away from me.';
  if(id==='washHome:supper'&&f.step===9&&m.spoon!==3)return 'Lily counted six bowls. One place still needs a spoon.';
  return fallback;
}
export function roomNotes(f){
  const m=f.household||{};
  const scenes=[
    [m.peel===3,'Orange peel','Elias showed me the part of the recipe he never wrote down.'],
    [m.goodBowl,'A place for Elias','I switched our bowls. He turned the chipped edge away from my lip.'],
    [m.practiced,'At the window','One tug for wait. Two for safe. Two back for “I heard you.”'],
    [m.thread===3,'Two tugs','I tied the measuring thread around his wrist.'],
    [m.tea===3,'Three cups','I turned the chipped edge away, just as Elias used to do.'],
    [m.spoon===3,'Six places','Leo gave me his bent spoon. Lily counted me in.'],
    [m.desk,'The desk','Amelia moved the candle between us.'],
    [m.linen===3,'A stitched star','Lily showed me where to find her star in the bed linen.']
  ].filter(([done])=>done);
  const home=scenes.length?'<details class="jentry"><summary>At home · '+scenes.length+'</summary>'+
    scenes.map(([,name,line])=>'<p><b>'+name+'</b> · '+line+'</p>').join('')+'</details>':'';
  const notes=Object.entries(finds).filter(([id])=>f.roomNotes?.[id]);
  return home+(notes.length?'<details class="jentry"><summary>Found indoors · '+notes.length+' / '+Object.keys(finds).length+
    '</summary>'+notes.map(([id,entry])=>(id==='keeperHome:study'?'<img class="windowPlan" loading="lazy" src="icons/eclipse/north-window.svg" alt="The route from the window to the lamp by the birches">':'')+'<p><b>'+entry[1]+'</b> · '+noteFor(id,f,entry[2])+'</p>').join('')+'</details>':'');
}
