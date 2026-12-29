// Scroll the weapon strip with the touch handler. Every weapon must be
// reachable at full size, including the ones beyond the initial three.
function checkGear(){
  const strip=document.querySelector('#hbW'),bad=[];
  const hit=t=>{
    const r=t.getBoundingClientRect();
    if(r.width<44||r.height<44||r.left<-.5||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight+.5||
       !t.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))bad.push(t.id||t.dataset.wep);
  };
  const bag=document.querySelector('#bBag').getBoundingClientRect(),craft=document.querySelector('#bCraft').getBoundingClientRect();
  if(Math.abs(bag.x-craft.x)>1||Math.abs(bag.bottom-craft.top)>10)bad.push('Bag position');
  for(const t of document.querySelectorAll('#hotbar button:not([hidden])')){
    if(!t.getClientRects().length)continue;
    if(t.dataset.wep){
      const a=t.getBoundingClientRect(),b=strip.getBoundingClientRect();
      const dx=a.left<b.left?a.left-b.left:a.right>b.right?a.right-b.right:0;
      if(Math.abs(dx)>1){
        for(const type of ['touchstart','touchmove','touchend']){
          const e=new Event(type,{bubbles:true,cancelable:true});
          const touch={identifier:87,clientX:type==='touchstart'?100:100-dx,clientY:b.top+20,target:t};
          Object.assign(e,{touches:type==='touchend'?[]:[touch],changedTouches:[touch]});
          strip.dispatchEvent(e);
        }
      }
    }
    hit(t);
  }
  return bad;
}
module.exports=checkGear;
