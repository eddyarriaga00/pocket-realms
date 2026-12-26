// One gesture owns the ruler. Extra fingers, a pointer leaving the button
// and a synthetic click after touchend must not release someone else's hold.
export function holdAtPost(m,sound,say){
  const stage=document.createElement('div'),btn=m.btn;
  stage.id='markStage';
  stage.append(btn);
  document.body.append(stage);
  let owner=null;
  const press=id=>{
    if(owner!==null||m.ph!==1)return false;
    owner=id;m.held=1;sound('rustle');
    return true;
  };
  const release=id=>{
    if(owner!==id||owner===null)return;
    owner=null;m.held=0;
    if(m.ph!==1||!m.k)return;
    btn.textContent='Keep holding';
    if(!m.slips++)say('Elias','“Take a breath. I’ll keep my thumb right here.”');
  };
  const blur=()=>release(owner);
  const key=e=>{
    if(!['Space','Enter','KeyE'].includes(e.code))return;
    e.preventDefault();
    if(e.type==='keyup')release(e.code);
    else if(!e.repeat)press(e.code);
  };
  btn.addEventListener('pointerdown',e=>{
    e.preventDefault();
    if(e.button===0&&press(e.pointerId)&&e.isTrusted)btn.setPointerCapture(e.pointerId);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    btn.addEventListener(type,e=>release(e.pointerId));
  for(const type of ['touchstart','touchend','pointerdown','click'])
    stage.addEventListener(type,e=>e.stopPropagation());
  addEventListener('blur',blur);
  addEventListener('keydown',key,true);
  addEventListener('keyup',key,true);
  m.off=()=>{
    removeEventListener('blur',blur);
    removeEventListener('keydown',key,true);
    removeEventListener('keyup',key,true);
    stage.remove();
  };
}
export function postShot(m,portrait,calm){
  const {fx,fy}=m.mp, angle=Math.atan2(fx,fy);
  const shot=(id,forward,side,yaw,dist,pitch,y)=>({
    id,at:{x:m.mp.x+fx*forward-fy*side,y:m.mp.y+fy*forward+fx*side},
    yaw:angle+yaw,dist:dist*(portrait?1:1.15),pitch,y,snap:true,post:m.ph,elapsed:m.t,low:1
  });
  const u=calm?0:Math.min(1,m.t/2.4),e=u*u*(3-2*u);
  if(m.ph===0)return shot('markA',.21,.21,.4,2.9-.52*e,.14,.94);
  if(m.ph===1)return shot('markB',.27,.17,1.02,2.04-(calm?0:m.k*.22),.09,.97);
  if(m.ph===2)return shot('markC',.09,.05,-.46,.87+.13*e,.07,.87);
  if(m.ph===3)return shot('markD',.09,.05,-.48,1+.26*e,.07,.86);
  if(m.ph===4)return shot('markTie',.29,.12,.18,1.55-.065*e,.13,portrait?.96:1.04);
  if(m.ph===5)return shot('markReply',.28,.19,.83,1.45-.12*e,.13,portrait?1.26:1.14);
  if(m.ph===6)return shot('markHello',.35,.19,.28,1.62-.14*e,.12,1.02);
  return shot('markRule',.12,.09,.81,1.69-.08*e,.14,portrait?.92:1.01);
}
