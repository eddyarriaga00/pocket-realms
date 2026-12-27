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
  {"0": "city", "2": "city", "4": "table", "12": "supper", "14": "desk", "25": "form"},
  {"0": "desk", "9": "tuition"},
  {"0": "academy", "1": "exam", "2": "model", "8": "exam"},
  {"0": "letter", "6": "academy", "10": "notches", "12": "door"},
  {0:'stairs',3:'mara',9:'bird'},
  {0:'kitchen',4:'niko',9:'lantern',17:'binding'},
  {0:'siblings',9:'dawn'}
];
const descriptions={
  stairs:'Three students hurry down the candlelit stairs.',
  mara:'Mara raises a lantern beside the door to Room 306.',
  bird:'A paper bird rests beside the key in the strip of light beneath the door.',
  kitchen:'Chairs hang upside down over a flooded kitchen.',
  niko:'Niko balances on a table above black water.',
  lantern:'A crimson scarf loops over the brass lantern.',
  binding:'A white slash cuts through the black binding.',
  siblings:'Mara gathers Niko into her arms in the rain.',
  dawn:'Paper birds fly over the college rooftops at dawn.',
  river:'Elias carries the baby along the snowy riverbank.',
  boots:'Elias and the child lean over a pair of mended boots.',
  map:'Two matches span a blue river on the map between Elias and the child.',
  bell:'A brass bell hangs from a white thread at the door.',
  spoon:'A spoon falls into the crack beneath a cup.',
  knot:'Elias and the child reach for a knot in the white thread.',
  escape:'The child drops into the snow outside the cottage window.',
  cairn:'A folded blue cloak rests on the stones of the cairn.',
  bank:'You crawl onto the riverbank after escaping the glassback.',
  splint:'Elena holds a light as the child checks the splint on Daniel’s leg.',
  broken:'The broken rope bridge hangs over the river.',
  roots:'A pack of fever root drifts among the rocks.',
  table:'The Arlens set six places around the table.',
  desk:'You and Amelia bend over an open book by candlelight.',
  form:'A pear-shaped magnet holds the signed agreement.',
  model:'A wooden cart sits on the model bridge in front of Sen.',
  notches:'A familiar line of notches is cut into the doorframe.',
  cover:'The child and Elias approach their cottage at sunset.',
  war:'Families cross between two rival banners in the last light of day.',
  crossing:'At the snowy crossing, two travelers watch Elias cradle their baby.',
  home:'A lamp burns outside the keeper’s cottage at dusk.',
  measure:'The child stands beside Elias at the red measuring post.',
  breach:'Elias stands inside a ring of gold as black cracks spread across the floor.',
  tea:'Two cups and an empty chair at the cottage table.',
  study:'A pear lies beside the open book as you study by candlelight.',
  ravine:'Tracks run past a lamp on the snowy riverbank.',
  beast:'A glassback hangs upside down between the pines. A red lash crosses the river.',
  slash:'A black and white cut crosses the red lash above the river.',
  rescue:'A glassback chases Daniel and Elena across a rope bridge.',
  ticket:'Daniel holds out a ferry token beside Elena.',
  city:'Lamps line the cobbled approach to Aetheris.',
  supper:'Lily leans close to you at supper beside Amelia.',
  tuition:'A sealed envelope lies beside a stack of schoolbooks.',
  academy:'The traveler approaches the great clock at Aetheris.',
  exam:'Examiner Sen waits across the table behind the model bridge.',
  letter:'The new student walks home with a sealed letter.',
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
