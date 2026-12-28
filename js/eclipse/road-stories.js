// A single persistent token per story. No live timers, NPC schedules or inventory
// keys are needed to carry a letter across a chapter change.
import {woodWorld,brokenRoad,woodSites,nellReply} from './woodland.js';
import {wardStage} from './growth.js';
import {hollow} from './hollow.js';
import {meadowStops} from './meadow-stops.js';
import {outposts} from './outlands.js';
import {watchersThread} from './watchers-thread.js';

const step=(at,verb,subject,hint,speaker,line,...actions)=>({at,verb,subject,hint,speaker,line,actions});
const act=(label,next,reply,reward)=>({label,next,reply,reward});
const end=(at,line)=>({done:true,at,line});
function tale(id,title,stages){
  return {id,title,step(f,day){
    const key=f.errands?.[id];
    if(key===undefined)return stages.start(f,day);
    return typeof key==='string'&&key!=='start'&&Object.hasOwn(stages,key)?stages[key](f,day):null;
  }};
}

function letter(f,day){
  return end('yard',nellReply(f,day)||'I left the map for Nell. The courier says to check the rack tomorrow morning.');
}
const mile=tale('mile','Small Boots',{
  start:(f,day)=>step('leanto','Read','Wax seal','Read the courier’s letter at the lean-to west of the cricket meadow.',
    'Pass courier',f.meadow?.comb==='left'&&(f.meadow.paid||day>f.meadow.day)?
      '“Whoever left the honey, my daughter Nell ate it by the spoonful. Her first delivery is due over the river. The mist hides the turn. Could you mark it for her?”':
      '“My daughter Nell has her first delivery. In the mist she missed the turn by the river and had to walk home in the dark. Could you mark the way for her?”',
    act('Take the marking kit','kit','Inside the satchel I find a little brass lamp and a roll of white wool. The courier drew a cross at the south end of the old bridge.')),
  kit:f=>step('bridge','Mark','South post','Take the marking kit to the south end of the old bridge.','You',
    (f.rescue==='bridge'?'The span is gone. I can still mark the turn to the slates. ':'The post comes up to my chin. ')+
    'A lamp would show Nell the turn at night. White wool would last through the rain, but she’d have to feel for it.',
    act('Hang the lamp low','lamp','I shield the flame with my hand until it holds. I’ll draw the turn for Nell on the supply rack by the cottage.'),
    act('Tie a trail of white knots','knots','I tie the last knot where a small hand can reach. I’ll draw the turn for Nell on the supply rack by the cottage.')),
  lamp:f=>directions(f,true),
  knots:f=>directions(f,false),
  warm:letter,
  wool:letter
});
function directions(f,light){
  const via=f.rescue==='bridge'?'the slates below the broken bridge':'the bridge';
  return step('yard','Draw','Nell’s route','Draw Nell’s route at the supply rack west of the cottage.','You',
    'I smooth the paper against the boards. I draw '+via+' and '+(light?'a little sun below the rail.':'a row of loops, just high enough for Nell.')+
      (brokenRoad(f)?' I almost draw Elias at the door.':' I draw Elias at the door, much taller than the house.'),
    act('Tuck it under the strap',light?'warm':'wool',
      'I fold the map into the courier’s pouch. Two parcels fall out, tied with a strip of paper. “For the mapmaker. I’ll leave her reply here tomorrow.”','food'));
}

const debt=tale('ledger','Walkers Pass Free',{
  start:f=>step('wheel','Read','Hidden tally','Look under the broken wheel at the Old Tollhouse.','Reed cutter',
    f.woods?.paid?'“He took two berries from you too? There’s a ledger wedged behind the wheel. He wrote us all down. Even the ones who couldn’t pay.”':
    '“A spoke fell out of this wheel. Behind it I found a list of people Corvin charged to walk the road. My name’s halfway down. On the back it says walkers pass free.”',
    act('Lift the loose spoke','list','I free the ledger. Two pages are stuck together with red clay. The potters at Kiln End use steam to lift labels.')),
  list:()=>step('kiln','Steam','Stuck pages','Hold the ledger over the potters’ steam at Kiln End.','Kiln porter',
    '“Mind your fingers. There. See the seal? Proof of a free road. The front lists every family who paid. Take it to his barrier. If you show the names, he’ll know who spoke.”',
    act('Leave the names as proof','public','I keep both pages. People can claim what they paid. I can’t promise they won’t be recognized.'),
    act('Burn the page of names','private','I feed the names to the kiln. The seal survives. Nobody can use my copy to find those families.')),
  private:f=>postNotice(f,true),
  public:f=>postNotice(f,false),
  shielded:()=>end('bend','The free-road seal hangs at the barrier. No names. No one can tell which families came forward.'),
  exposed:()=>end('bend','The ledger hangs in public. Families can claim their tolls, but anyone can read their names.')
});
function postNotice(f,privateList){
  const fled=f.woods?.corvinFled===true;
  return step('bend','Post','Free road','Post the seal at Corvin’s barrier west of the north bank.','You',
    (fled?'Corvin is gone. His board is still here. ':'Corvin watches from the bend. He hasn’t seen the seal yet. ')+
    (privateList?'I turn the paper over. No names show through.':'A dozen names in brown ink. Someone has drawn a shaking line under the last one.'),
    act(privateList?'Nail up the seal':'Pin both pages in sight',privateList?'shielded':'exposed',
      fled?'I find a parcel from the reed cutter under the board. The next person to walk this way will know the road is free.':
      'I take the reed cutter’s parcel. The seal is enough to call Corvin’s bluff. I can face him when I’m ready.',privateList?'medicine':'wood'));
}

const echo=tale('bell','A Bell for Two',{
  start:f=>step('bell','Listen','Second bell','Listen beneath the bronze bell at Snowbell in the northern pass.','You',
    'One long note behind me. Two quick ones from the east. A child has scratched a fox into the beam, with two little strokes beneath its paw.',
    act('Follow the sound','fox','I know the outline of those ears. There’s a stone fox under a red gate east of the pass.')),
  fox:f=>step('shrine','Lift','Paper prayer','Lift the paper prayer at Hollow Shrine, east of Snowbell.','Kiln porter',
    '“My brother made that answering bell out of river clay. I used to hear it on the road home. Now the wind rings it for an empty house. I can’t decide where it belongs.”',
    act('Carry it back to his hearth','house','I wrap the bell in my scarf. Two cups are drawn beside a broken chimney on the back of the prayer. Ash Lodge.'),
    act('Keep it on the pass','pass','I take the bell down for a moment. It could hang beside the big one, where the porter takes his cart.')),
  house:f=>step('hearth','Hang','Clay bell','Hang the clay bell by the two cups at Ash Lodge.','You',
    brokenRoad(f)?'I know what it is to listen for a sound in an empty house. I find a nail beside the cups.':'One blue cup, one brown. The little bell will fit under the shelf.',
    act('Hang it by the cups','home','The bell gives a soft knock. Inside the blue cup is a packet from the porter. “For carrying him home.”','medicine')),
  pass:()=>step('bell','Hang','Clay bell','Hang the little bell beside the bronze one at Snowbell.','You',
    'I find a second hook under the eaves. There’s a dark ring in the wood. The little bell hung here once before.',
    act('Let the two bells answer','pair','I pull the rope once. Two notes, just a breath apart. The porter left a wrapped supper behind the post.','food')),
  home:()=>end('hearth','The clay bell rings below the two cups at Ash Lodge. The big bell in the pass rings alone.'),
  pair:()=>end('bell','The brothers’ bells hang together at Snowbell. One long note, then two short ones.')
});

export const stories=[mile,watchersThread,debt,echo];
const cues={pair:'bell',home:'violetChime',lamp:'brassTurn',knots:'cord',tied:'cord',rested:'cord',shared:'cupDown'};
const gifts={food:['cooked',2],medicine:['tonic',1],wood:['wood',5]};
export const storyById=id=>stories.find(q=>q.id===id);
export const sites={
  leanto:{x:meadowStops.leanto.x,z:meadowStops.leanto.z+.94,name:'Wayfarers’ lean-to'},
  bridge:{x:440.65,z:226.55,name:'South bridge post'},
  yard:{x:woodSites.yard.x,z:woodSites.yard.z+1.25,name:'Supply rack'},
  bend:{x:woodSites.bend.x,z:woodSites.bend.z+1.27,name:'Toll barrier'},
  rock:{x:hollow.x,z:hollow.z+.65,name:'Listening Rock'}
};
for(const site of outposts)sites[site.id]={x:site.light.x,z:site.light.z+1.45,name:site.name};
export const ready=f=>woodWorld(f)&&!!f.away&&!wardStage(f);
export const reach=1.37;
const near=(s,x,z)=>(s.x-x)**2+(s.z-z)**2<=reach*reach;
const starts={mile:'leanto',thread:'rock',ledger:'wheel',bell:'bell'};
const here=Object.values(sites);
export function location(q,f,day){
  const stage=q.step(f,day);
  if(stage?.done)return;
  const at=stage?.at||(!f.errands?.[q.id]&&starts[q.id]);
  if(at)return sites[at];
}
// Cheap spatial rejection before building any dialogue. Multiple stories may
// share a stop. An unfinished visit gets priority over a new invitation.
export function roadOffers(f,x,z,day,available){
  if(!ready(f))return;
  let close=false;
  for(const s of here)if(Math.abs(s.x-x)<=reach&&near(s,x,z)){close=true;break}
  if(!close)return;
  let start;
  for(const q of stories){
    const token=f.errands?.[q.id];
    if(!token&&!near(sites[starts[q.id]],x,z))continue;
    const stage=q.step(f,day);
    if(!stage||stage.done||!near(sites[stage.at],x,z))continue;
    const offer={k:stage.verb,sub:stage.subject,roadStory:q.id,token};
    if(available&&!available(offer))continue;
    if(token)return offer;
    start??=offer;
  }
  return start;
}
export function inspectStep(f,x,z,day,offer){
  if(!ready(f)||!offer||offer.token!==f.errands?.[offer.roadStory])return;
  const q=storyById(offer.roadStory);
  if(!q)return;
  const s=q.step(f,day);
  if(!s||s.done||!near(sites[s.at],x,z))return;
  return s;
}
export function chooseStep(f,x,z,day,offer,key){
  const s=inspectStep(f,x,z,day,offer);
  const choice=s?.actions.find(a=>a.next===key);
  if(!choice)return;
  const q=storyById(offer.roadStory);
  const state={...f.errands,[q.id]:key};
  if(q.id==='mile'&&(key==='warm'||key==='wool'))state.posted=day;
  const next=q.step({...f,errands:state},day);
  if(!next)return;
  f.errands=state;
  return {next,reply:choice.reply,sound:cues[key]||(next.done?'quest':'page'),
    xp:next.done?24:0,gift:next.done?gifts[choice.reward]:undefined};
}

// A conversation topic, never a replacement for an interrupted confession.
// People only speak to what passed through their hands.
export function roadTalk(f,name,day){
  if(!f?.errands||!woodWorld(f))return;
  const {ledger,mile,bell}=f.errands;
  const waiting=(mile==='warm'||mile==='wool')&&!nellReply(f,day);
  if(name==='Net mender'){
    const line=watchersThread.callback(f,name);
    if(line)return ['The clean cup',line];
  }
  if(name==='Pass courier'){
    if(waiting)return ['Will Nell be all right?', 'I’ll walk a little way behind her. Far enough that if she turns round, she’ll have done it herself.'];
    if(mile==='warm')return ['Did Nell make it?','Came home with soot right up to her eyebrows. Trimmed the wick herself. She asked if the little sun on your map was the same one she carried.'];
    if(mile==='wool')return ['Did Nell make it?','She made it. When she got back she tied the same knots in my bootlaces. So I could find my boots in the dark.'];
    if(mile==='kit')return ['Nell’s first delivery','The south post is where she lost the path. Hang something low enough for a little one to find.'];
    if(mile==='lamp'||mile==='knots')return ['Nell’s first delivery','Leave her a map in my pouch on the supply rack. She’s going to insist on reading it herself.'];
  }
  if(name==='Elias'&&!brokenRoad(f)){
    if(waiting)return ['I drew you on a map','Taller than the house? Well. I’d better get somebody to raise the door.'];
    if(mile==='warm')return ['The low lantern','Saw the little sun you drew. I went out and lowered our lamp a notch. Funny what you stop noticing once you grow tall.'];
    if(mile==='wool')return ['The white knots','I took that bend with my eyes shut. Your knots got me across. Don’t tell the hound. He already thinks I need leading home.'];
  }
  if(name==='Reed cutter'){
    if((ledger==='exposed'||ledger==='shielded')&&!f.woods?.corvinFled)
      return ['The toll board','I saw you tack it up. He’s standing in front of the seal. Make him read it out loud.'];
    if(ledger==='shielded')return ['The missing names','My sister can walk that road again. She won’t get her berries back. She says you made the better trade.'];
    if(ledger==='exposed')return ['The posted names','Four families came for their share. My sister saw her name and went straight home. I wish you’d asked us.'];
    if(ledger==='list')return ['The stuck ledger','Don’t pull it apart dry. Take it to Kiln End or you’ll lose the seal.'];
    if(ledger==='public'||ledger==='private')return ['The seal','The bend west of the north bank. Put it where someone on foot can read it.'];
  }
  if(name==='Kiln porter'){
    if(bell==='pair')return ['The brothers’ bells','I stop the cart under them now. Even with my eyes closed I know which one he made. His always comes in a little late.'];
    if(bell==='home')return ['The brothers’ bells','I took the long way home. Made tea for one. When I put my cup back, I heard him. Just once.'];
    if(bell==='house'||bell==='pass')return ['The clay bell','Hold it by the string. If you carry it in your palm it can’t sing.'];
    if(ledger==='shielded')return ['The seal','Even with the kiln hot, I could still read the names for a second. Then they were gone.'];
    if(ledger==='exposed')return ['The seal','The first man off the road today brought me his receipt. He thought I was the one paying out.'];
  }
}

// Offsets and distance are in tiles. Target height uses the character scale. The lens stays on the open side of a ruin.
const lens={
  leanto:[0,-.82,.87,3.78,.19,.24],yard:[0,-1.13,1.02,3.72,-.22,.26],
  bridge:[.49,-.83,.76,3.62,.35,.28],rock:[.38,-1.11,.75,3.4,-.4,.21],
  bend:[-.08,-1.17,.92,3.92,.24,.26],
  boat:[-.14,-1.25,.81,3.84,.42,.26],kiln:[0,-1.29,.91,3.78,.4,.21],
  wheel:[0,-1.21,.93,3.56,.06,.17],hearth:[0,-1.72,2.29,2.85,-.095,.066],
  shrine:[0,-1.3,.99,3.69,.08,.16],bell:[0,-1.35,1.41,4.58,.32,.23]
};
export function roadShot(panel,seconds,wide,gentle){
  const key=panel.dataset.place,s=sites[key];
  const [dx,dz,y,dist,yaw,pitch]=lens[key];
  const slide=gentle?0:1-Math.exp(-Math.max(0,seconds)*.68);
  return {id:'road-story-'+key,at:{x:s.x+dx,y:s.z+dz},yaw:yaw+.042*slide,
    pitch,y,dist:dist*(wide?1:1.1)-.22*slide,gnd:true,snap:true};
}
