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
