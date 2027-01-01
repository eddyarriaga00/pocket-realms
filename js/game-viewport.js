// Installed WebKit sometimes gives both innerHeight and dvh the dimensions
// of the previous display. Screen axes can still have portrait orientation.
export function viewportBounds(w,h,screen,visual,installed,editing=false,layout){
  const bounds={height:h,edge:0};
  if(!w||!h||visual&&Math.abs(visual.scale-1)>.01)return bounds;
  const visible=visual?.height||h;
  // Ignore a stale visual viewport from the other orientation.
  const aligned=!visual?.width||Math.abs(visual.width-w)<=2;
  if(aligned&&(visible<h-48||editing&&visible<h-2))return bounds;
  if(aligned&&visible>h&&visible-h<=96)bounds.height=Math.ceil(visible);
  if(!installed||editing)return bounds;
  // Standards-mode clientHeight measures this window, even when the screen
  // still describes the folded display. Never expand to an unrelated axis.
  const display=Math.abs(screen.width-w)<=2?screen.height:Math.abs(screen.height-w)<=2?screen.width:0;
  const client=Math.abs(layout?.clientWidth-w)<=2?layout.clientHeight:0;
  const limit=h+Math.min(144,h*.15);
  const full=Math.max(bounds.height,display<=limit?display:0,client<=limit?client:0);
  if(full>h){
    bounds.height=full;
    // Paint through the uncertain strip, but keep touch targets reachable
    // when both WebKit measurements still end above the physical edge.
    bounds.edge=Math.max(0,full-(aligned?Math.max(h,visible):h));
  }
  return bounds;
}

let watched;
// Runs from the title onward. Events and short settling retries catch WebKit
// publishing the real height late after launch, unfolding or resuming.
export function watchViewport(){
  if(watched)return watched;
  const standalone=matchMedia('(display-mode: standalone), (display-mode: fullscreen)');
  const field='input:not([type=range],[type=checkbox],[type=radio],[type=button]),textarea,[contenteditable=true]';
  const editing=()=>!!document.activeElement?.matches(field);
  const read=()=>viewportBounds(innerWidth,innerHeight,screen,window.visualViewport,
    navigator.standalone||standalone.matches,editing(),document.documentElement);
  // On WebKit an open dialog can keep its old media-query inset when
  // rotating straight from short landscape to the unfolded display.
  const touch=matchMedia('(pointer:coarse)');
  // WebKit can change the viewport while retaining the previous orientation's
  // media rules. Only revalidate a stale sheet, once after the screen turns.
  const landscape=matchMedia('(orientation: landscape)');
  landscape.addEventListener?.('change',()=>requestAnimationFrame(()=>{
    if(!touch.matches)return;
    const css=getComputedStyle(document.documentElement).getPropertyValue('--hud-wide').trim();
    if(!css||Number(css)===Number(landscape.matches))return;
    const probe=document.createElement('style');
    probe.textContent='@media (orientation: landscape){:root{--hud-wide:1}}';
    document.head.append(probe);
    requestAnimationFrame(()=>probe.remove());
  }));
  let lastW,lastH,height,edge;
  function apply(next){
    const style=document.documentElement.style;
    if(innerWidth!==lastW||innerHeight!==lastH){
      const ratio=innerWidth/innerHeight;
      const corner=touch.matches&&(innerWidth<=720&&ratio>=.61&&ratio<=.8||
        innerHeight<=720&&ratio>=1.25&&ratio<=1.7);
      document.documentElement.toggleAttribute?.('data-duo-corner',corner);
    }
    if(next.height!==height)style.setProperty('--window-h',next.height+'px');
    if(next.edge!==edge)style.setProperty('--window-edge',next.edge+'px');
    ({height,edge}=next);lastW=innerWidth;lastH=innerHeight;
  }
  function sync(){
    if(innerWidth&&innerHeight)apply(read());
    return height;
  }
  function kick(){
    if(!innerWidth||!innerHeight||document.hidden)return;
    const next=read();
    if(innerWidth===lastW&&innerHeight===lastH&&next.height===height&&next.edge===edge)return;
    apply(next);
    dispatchEvent(new Event('resize'));
  }
  // WebKit often sends several lifecycle events for the same transition.
  let retries=[];
  const settle=()=>{
    retries.forEach(clearTimeout);
    retries=document.hidden?[]:[0,100,350,800,1500].map(ms=>setTimeout(kick,ms));
  };
  // A closed software keyboard can leave the page scrolled, showing a blank strip.
  const unscroll=()=>{
    if((scrollX||scrollY)&&!editing()&&Math.abs((window.visualViewport?.scale||1)-1)<=.01)scrollTo(0,0);
  };
  document.addEventListener('focusout',event=>{
    if(event.target.matches?.(field))for(const ms of [100,350,800])setTimeout(unscroll,ms);
  });
  addEventListener('resize',sync);
  for(const type of ['load','pageshow','focus','orientationchange'])addEventListener(type,settle);
  for(const type of ['visibilitychange','fullscreenchange','webkitfullscreenchange','focusout'])document.addEventListener(type,settle);
  screen.orientation?.addEventListener?.('change',settle);
  standalone.addEventListener?.('change',settle);
  window.visualViewport?.addEventListener('resize',kick);
  setInterval(kick,1000);
  sync();settle();
  return watched={sync,get edge(){return edge}};
}
