// One familiar rhythm for the table, the north window and the birches.
// No real-time callbacks. A paused game cannot answer behind a menu.
export const replyGap=.41;
export const replyStart=slow=>slow?2.15:.55;
export function tension(age){
  return age>0&&age<.32?Math.sin(Math.PI*age/.32):0;
}
export function outsidePull(h){
  if(h?.escape!=='outside')return null;
  return h.slack?'look':h.tug?'second':'first';
}
export function slackDrop(age){
  const t=Math.max(0,Math.min(1,(age-.24)/.47));
  return t*t*(3-2*t);
}
