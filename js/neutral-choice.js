// Story answers start unfocused, so Enter or Space can't pick one by accident.
export function focusStory(box,buttons){
  const list=[...buttons||[]];
  if(list.length>1){box.tabIndex=-1;box.focus({preventScroll:true});}
  else list[0]?.focus({preventScroll:true});
}
export function arrowChoice(event,buttons){
  const step={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[event.key];
  if(!step||event.altKey||event.ctrlKey||event.metaKey||event.target?.matches?.('input,select,textarea'))return false;
  const list=[...buttons].filter(b=>!b.disabled&&!b.hidden);
  if(list.length<2)return false;
  const at=list.indexOf(event.target);
  list[at<0?(step>0?0:list.length-1):(at+step+list.length)%list.length].focus();
  event.preventDefault();
  return true;
}
// Gameplay input stops under a story page, so a controller presses its buttons here.
// Only a new press acts. With no box, presses are only tracked.
const STORY_PAD=[[0,'Space'],[12,'ArrowUp'],[13,'ArrowDown'],[14,'ArrowLeft'],[15,'ArrowRight']];
export function storyPad(gp,held,box){
  for(const [i,code] of STORY_PAD){
    const on=!!(gp.buttons[i]?.pressed||gp.buttons[i]?.value>.5);
    if(on===!!held[code])continue;
    held[code]=on;
    if(!on){dispatchEvent(new KeyboardEvent('keyup',{code}));continue;}
    if(!box)continue;
    const list=[...box.querySelectorAll('footer button')];
    if(i)arrowChoice({key:code,target:document.activeElement,preventDefault(){}},list);
    else (list.length===1?list[0]:list.find(b=>b===document.activeElement))?.click();
  }
}
