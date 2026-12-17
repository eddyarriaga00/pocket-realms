import {illustrate} from './paint.js';

// The last cue reached in a scene also selects the correct art on resume.
const cues=[
  {"0": "boots", "4": "map", "6": "war", "9": "map"},
  {"0": "crossing", "7": "river"},
  {"0": "home", "5": "bell", "10": "ravine"},
  {"0": "measure", "3": "spoon", "11": "knot", "16": "escape", "17": "breach", "18": "cairn"},
  {"0": "tea", "5": "ravine"},
  {"0": "beast", "6": "slash", "8": "bank", "11": "tea"},
  {"0": "study"},
  {"0": "rescue", "7": "cost", "8": "splint"},
  {"0": "home", "6": "ticket"},
  {"0": "bus", "2": "city", "4": "table", "12": "supper", "14": "desk", "25": "form"},
  {"0": "desk", "9": "tuition"},
  {"0": "academy", "1": "exam", "2": "model", "8": "exam"},
  {"0": "letter", "6": "academy", "10": "notches", "12": "door"},
  {0:'stairs',3:'mara',9:'bird'},
  {0:'kitchen',4:'niko',9:'lantern',17:'binding'},
  {0:'siblings',9:'dawn'}
];
const descriptions={
  stairs:'Students hurry down the candlelit stairs.',
  mara:'Mara holds a brass lantern above her yellow coat.',
  bird:'A folded paper bird appears beneath the door.',
  kitchen:'Chairs hang upside down in a flooded cottage kitchen.',
  niko:'Niko balances on a table above black water.',
  lantern:'A red scarf is tied around the lantern.',
  binding:'A white slash cuts through the black binding.',
  siblings:'Mara embraces Niko in the rain.',
  dawn:'Paper birds fly over the college rooftops at dawn.',
  river:'Elias carries the baby along a moonlit river.',
  boots:'By the fire, Elias teaches you to tie a boot.',
  map:'Elias shows you the bridges on a map of the river.',
  bell:'A small brass bell hangs from a white thread above the door.',
  spoon:'A crack opens under a falling spoon.',
  knot:'You help Elias tie the white thread.',
  escape:'You jump through the window into snow.',
  cairn:'A blue cloak lies folded on a cairn beneath a tree.',
  bank:'You crawl onto the riverbank after escaping the glassback.',
  splint:'Elena holds a lantern as you splint Daniel’s leg.',
  broken:'The broken rope bridge hangs over the river.',
  roots:'Water sweeps the pack of fever root away.',
  bus:'City lights reflect in the window of your first bus ride.',
  table:'The family makes room for a sixth plate.',
  desk:'You and Amelia study together late into the night.',
  form:'A pear magnet holds your foster agreement on the fridge.',
  model:'A model of the river crossing stands on the exam table.',
  notches:'A familiar line of notches is cut into the doorframe.',
  cover:'A traveler in a red scarf faces a black sun above the forest.',
  war:'Families carry lanterns across a burning bridge beneath a ruined fortress.',
  crossing:'Two parents entrust their child and a brass bell to Elias in the moonlight.',
  home:'Lamplight glows through a mossy cottage beside a stream.',
  measure:'Elias measures the child against the cottage door.',
  breach:'The floor opens under Elias as he holds back the breach.',
  tea:'Two teacups steam by an empty chair, a bell, white thread and a book.',
  study:'The child studies by candlelight beside a sliced pear.',
  ravine:'Tracks disappear in the snow beside the rapids.',
  beast:'A horned glassback casts a red lash from upper left to lower right.',
  slash:'A black and white cut crosses the red lash above the river.',
  rescue:'The traveler sees the glassback chasing two people over a rope bridge.',
  ticket:'Daniel and Elena offer the young traveler a bus ticket.',
  city:'The bus passes Aozora harbor under a luminous barrier.',
  supper:'Lily falls asleep on the traveler’s sleeve while Amelia reads.',
  tuition:'A worn envelope passes across the table beside a stack of textbooks.',
  academy:'The traveler climbs the steps below a golden astronomical clock.',
  exam:'Examiner Sen looks across her desk in a vaulted hall.',
  letter:'The new student calls home with a scholarship letter in hand.',
  door:'A hairline of light spills beneath a closed door. A key lies on the floor.'
};
export function sceneArt(scene,beat,flags){
  while(beat>0 && !cues[scene][beat])beat--;
  const name=cues[scene][beat];
  return name==='cost'?(flags.rescue==='bridge'?'broken':'roots'):name;
}

export function gallery(canvas){
  let current;
  return (name,fallback)=>{
    if(current?.name===name)return;
    const image=new Image();
    const request=current={name,image};
    canvas.removeAttribute('data-picture');
    canvas.setAttribute('aria-label',descriptions[name]);
    image.decoding='async';
    image.src=new URL('../../icons/eclipse/'+name+'.webp',import.meta.url).href;
    image.decode().then(()=>{
      if(request!==current)return;
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
      canvas.dataset.picture=name;
    }).catch(()=>{
      if(request!==current)return;
      illustrate(canvas,fallback);
      canvas.dataset.picture='fallback';
    });
  };
}
