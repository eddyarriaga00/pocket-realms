// Installed WebKit sometimes gives both innerHeight and dvh the dimensions
// of the previous display. Screen axes can still have portrait orientation.
export function viewportBounds(w,h,screen,visual,installed,editing=false){
  const bounds={height:h,edge:0};
  if(!w||!h||visual&&Math.abs(visual.scale-1)>.01)return bounds;
  const visible=visual?.height||h;
  const keyboard=visible<h-48||editing&&visible<h-2;
  if(keyboard)return bounds;
  // Ignore a stale visual viewport from the other orientation.
  const aligned=!visual?.width||Math.abs(visual.width-w)<=2;
  if(aligned&&visible>h&&visible-h<=96)bounds.height=Math.ceil(visible);
  if(!installed||editing)return bounds;
  const full=Math.abs(screen.width-w)<=2?screen.height:Math.abs(screen.height-w)<=2?screen.width:0;
  // The same Duo strip can be 55 CSS pixels at 2x or 110 at 1x.
  const missing=full-h;
  if(missing>0&&missing<=Math.min(144,h*.15)){
    bounds.height=full;
    // Paint through the uncertain strip, but keep touch targets reachable
    // when both WebKit measurements still end above the physical edge.
    bounds.edge=Math.max(0,full-(aligned?Math.max(h,visible):h));
  }
  return bounds;
}
