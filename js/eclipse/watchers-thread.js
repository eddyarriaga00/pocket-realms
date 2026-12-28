// The watcher and the child are never named, and nobody learns the child's fate.
// Progress is one token, so age and the breach only ever change the wording.
import {brokenRoad} from './woodland.js';

const inspected=f=>brokenRoad(f)?f.hollow?.seen===2:f.hollow?.seen===1||f.hollow?.seen===2;
const act=(label,next,reply,reward)=>reward?{label,next,reply,reward}:{label,next,reply};
const stage=(at,verb,subject,hint,speaker,line,...actions)=>({at,verb,subject,hint,speaker,line,actions});
const done=(at,line)=>({done:true,at,line});

const stages={
  start:f=>stage('rock','Inspect','Clean cup',
    'At the Listening Rock, lift the unused cup. Who was it waiting for?','You',
    brokenRoad(f)?'The shaking moved the clean cup. Under it lies a cork float with a little carved face. The net mender carves those for children.':
      'One cup never gets used. Under it is a cork float with a little face. The net mender carves those for children.',
    act('Take the cork float','float','The float fits in my palm. Its owner may know who the clean cup is for. Reedbank’s skiff is the place to ask.')),
  float:()=>stage('boat','Read','Bow seat',
    'At Reedbank’s skiff, look for word about the child’s cork float.','Net mender’s note',
    '“Found a small face in cork? I carved it. Its child was lost the night the ferry burned. Their grown-up can’t climb to the rock now. Look behind the cups at Ash Lodge.”',
    act('Follow the note to Ash Lodge','note','I put the note back under the bow seat. Behind the cups, the watcher left something.')),
  note:()=>stage('hearth','Search','Behind cups',
    'At Ash Lodge, search behind the two cups for the watcher’s words.','Watcher’s note',
    '“I said, wait by the post. I went back for a blanket. The ferry was burning when I came out. I have kept watch since. I cannot climb now. Should the waiting go on?”',
    act('Keep watch: float to the bridge','keep','I take the knotted cord. At the old bridge, anyone coming home could see the float.'),
    act('End the watch: share the cup','release','I take the knotted cord. Ending a watch is not forgetting. The clean cup is still waiting at the rock.')),
  keep:f=>stage('bridge','Tie','Cork float',
    'At the old bridge, tie up the float so the child might know it.','You',
    f.rescue==='bridge'?'The span is gone, but people still cross the old slates below. I find a post where the little face can watch them.':
      brokenRoad(f)?'The road has broken, and people still come this way. I turn the little face toward anyone crossing.':
      'I stand on my toes and turn the little face toward anyone crossing.',
    act('Tie the float facing the road','tied','It knocks softly against the wood. A watch needs someone to count it. I carry the cord back to the rock.')),
  tied:f=>stage('rock','Knot','Watcher’s cord',
    'Return to the Listening Rock. Tie the next knot for the watcher.','You',
    'Each knot sits one handspan from the last. The hand that tied them cannot reach this bed now. Mine can.',
    act('Tie one knot with my own span','kept',
      brokenRoad(f)?'My knot lands a little off from the others. I leave it that way. Someone else is keeping watch now.':
        'My knot comes up short. My hand is small. I leave it that way. Someone else is keeping watch now.','wood')),
  release:()=>stage('rock','Take','Clean cup',
    'Back at the Listening Rock, take the clean cup so someone can use it.','You',
    'The unused cup is where the watcher left it. No one else can take this last turn for me.',
    act('Take the clean cup','cup','I wrap the cup in my sleeve. The Wayfarers’ lean-to could give it to someone thirsty.')),
  cup:()=>stage('leanto','Leave','Clean cup',
    'At the Wayfarers’ lean-to, leave the clean cup for someone who needs it.','You',
    'The cup has stayed clean for one person. I can leave it for them forever, or let someone thirsty hold it.',
    act('Fill it and turn the handle out','shared','I fill it and turn the handle where cold hands can find it. Take the cord to the mender’s skiff.')),
  shared:()=>stage('boat','Mend','Torn net',
    'Return to Reedbank’s skiff. Give the watcher’s cord one last job.','You',
    'A torn net lies under the bow seat. The watcher’s cord is still strong. Every knot in it has been waiting.',
    act('Tie the cord into the torn net','rested','The first knot holds. I leave the little float beside it, face up, for the mender to take home.','food')),
  kept:()=>done('bridge','The cork face watches the old bridge. I tied the next knot at the rock. The child’s fate is unknown; the watch is shared.'),
  rested:()=>done('leanto','The clean cup waits at the lean-to for anyone thirsty. The watcher’s cord holds a net. No one was forgotten.')
};

const pending='You’ve got the look of someone holding one end of a story. Take your time. A wet knot won’t be hurried.';
const callbacks={
  float:'That face in cork is my work. I left word under the bow seat of the skiff.',
  note:'Behind the cups at Ash Lodge. I promised to say that much, and no more.',
  keep:pending,tied:pending,release:pending,cup:pending,shared:pending,
  kept:'I told them a small face is watching the bridge. They asked which way it looks. Then they slept.',
  rested:'I told them their cup has water in it. They cried, then asked if the net held. It does.'
};

export const watchersThread={
  id:'thread',
  title:'The Clean Cup',
  step(f,day){
    if(!f)return null;
    const token=f.errands?.thread;
    if(token===undefined)return inspected(f)?stages.start(f):null;
    return typeof token==='string'&&token!=='start'&&Object.hasOwn(stages,token)?stages[token](f):null;
  },
  callback(f,npc,day){
    const token=f?.errands?.thread;
    return npc==='Net mender'&&typeof token==='string'&&Object.hasOwn(callbacks,token)?callbacks[token]:null;
  }
};
