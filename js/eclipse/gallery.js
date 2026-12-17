import {illustrate} from './paint.js';

// The last cue reached in a scene also selects the correct art on resume.
const cues=[
  {0:'war'}, {0:'crossing'}, {0:'home'}, {0:'measure',3:'breach',14:'home'},
  {0:'tea',4:'ravine'}, {0:'beast',5:'slash',7:'ravine',9:'tea'}, {0:'study'},
  {0:'rescue'}, {0:'ticket',9:'city'}, {0:'city',5:'supper',13:'city'},
  {0:'tuition'}, {0:'exam'}, {0:'letter',6:'academy',8:'door'}
];
const descriptions={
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
export function sceneArt(scene,beat){
  while(beat>0 && !cues[scene][beat])beat--;
  return cues[scene][beat];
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
