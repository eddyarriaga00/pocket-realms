// The public guide and How to play use the same starting chapters as the
// creator. Browsing a year here never touches the draft or the selected save.
import {openings} from './starts.js';

const firstSteps={
  child:['Three crickets','Tap Listen in the south meadow. Follow the glow, crouch in the grass and tap Catch. Stop at the raised palm. Tap Catch when the jar appears.'],
  canon:['The logging road','Follow the drifting lights through the rain. Stay on the road to the birches and choose Light beside the lamp.'],
  age13:['A handle for two','Find Daniel by the red post east of home. Choose Mend to help him fix the bucket.'],
  age14:['Marks at the well','Walk south to the well. Choose Trace beside Amelia and follow the marks in the stone.'],
  age15:['Room to grow','Look for Lily in the lane north of the well. Choose Unfold to let out your cuff.'],
  age16:['The first assignment','Find Amelia north of the well and choose Study. Count the posts as you go.'],
  age17:['Winter at the washhouse','Meet Lily at the washhouse door. Choose Check to see Leo before the night shift.'],
  age18:['The exam fee','Find Daniel at the washhouse. Choose Collect to pick up your wages before the exam.']
};

export function openingGuide(root,initial='child'){
  const select=root.querySelector('select'),text=root.querySelector('p'),heading=root.querySelector('strong');
  select.replaceChildren(...openings.map(([key,age,name])=>new Option('Age '+age+' · '+name,key)));
  select.value=Object.hasOwn(firstSteps,initial)?initial:'child';
  const read=()=>{
    const [name,step]=firstSteps[select.value];
    heading.textContent=name;
    text.textContent=step;
  };
  select.onchange=read;
  read();
}

// This is advice about the active mechanic, never an instruction to repeat
// an opening quest. The live objective is supplied independently by the HUD.
export function fieldTip(f,{bugs=false,hunter=false,repel=0,counters=0,testing=false,riding=false,near=false,floor=1}={}){
  if(f.done||f.college)return ['The register','Tap your objective for the assignment. If you marked another task, look in Story for your next meeting. Speak to the person who gave you the work to turn it in.'];
  if(f.away){
    if(near)return ['Back on the trail',(riding?'Tap Horse to dismount. ':'')+'You’re at the return point. Once the area is clear, choose Resume story beside the controls.'];
    const place=f.storyPlace?.label||'the cottage';
    return ['Pick up the trail',(floor===1?'':'Return to the first floor. ')+'Go back to '+place+' on foot. Once the fighting stops, choose Resume story. Your level and supplies come with you.'];
  }
  if(hunter&&repel&&counters>=repel)return ['Through the gap',repel===1?'The echo is broken. Run to the lamp.':'Both hands are open. Run to the red post.'];
  if(hunter&&repel&&testing)return ['Wait for the other hand','Hold still while the Hunter listens for your boots. When it reaches again, tap Strike echo.'];
  if(hunter&&repel)return ['Wait for the hand','Draw the Hunter close. When its hand opens, tap Strike echo. If it listens for you, hold still.'];
  if(hunter)return ['Keep him quiet','Tap Soothe when the baby stirs and Hush if he cries. Throw your voice to draw the Hunter away, then move.'];
  if(bugs)return firstSteps.child;
  if(riding)return ['From the saddle','Slow down near the marker. Tap Horse to dismount before speaking to someone or examining a clue.'];
  if(f.child&&!f.child.done)return ['Along the trail','Move the stick gently to walk. Let go beside a landmark and look for a named action. Tap the objective to check what you last did.'];
  if(f.age>=13)return ['In the ward','Walk up to the person in your objective. Look for the named action beside the controls. If you left a conversation unfinished, check Story before moving on.'];
  return ['Follow the thread','Follow the landmark in your objective. When you reach it, stop and look for the named action. Tap the objective to read the full instruction.'];
}

export function saveAdvice(hardcore){
  return 'A small checked page beside Pause confirms a save on this device. Open Pause for the last save time. '+(hardcore?'Hardcore gives you one life. Death is permanent. Backup transfers are unavailable.':
    'A local backup can recover a missing save. For a separate copy, open Journeys and choose Backup & restore. Keep your code private.');
}
