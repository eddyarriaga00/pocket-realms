// The district meshes a ribbon between whole-tile samples over dry terrain.
export const ford={x:440.5,z:224,span:14,banks:[-1.9,-1.53,-1.16,.94,1.61,2.1]};
export const bend=j=>Math.sin(j*.46)*.55;
// The district stays nearby, and while its firs or crossing can show through the mist.
export function districtInSight(x,z,far){
  if(Math.abs(x-440)<68&&Math.abs(z-208)<72)return true;
  return Math.hypot(Math.max(415-x,0,x-464),Math.max(180-z,0,z-232))<far;
}
export function inStream(x,z,broken){
  const dx=x-ford.x;
  if(z<221||z>227||Math.abs(dx)>ford.span)return false;
  if(Math.abs(dx)<=1.15&&(!broken||Math.abs(z-ford.z)>1.06))return false;
  const j=Math.floor(dx),offset=z-ford.z-bend(j)*(1-(dx-j))-bend(j+1)*(dx-j);
  return offset>=ford.banks[0]&&offset<=ford.banks.at(-1);
}

// The player reaches the south ridge before the Arlens clear the ford.
// Keep the cutaway on the real deck, even when loading mid-conversation
// from an older checkpoint farther down the road. Only the lens travels.
export function crossingShot(page,choice,seconds,still,wide){
  const ease=(a,b)=>{
    const u=Math.min(1,Math.max(0,(seconds-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const cut=page===4;
  const drop=cut&&choice==='bridge';
  const fall=cut?ease(drop?.28:.48,drop?1.07:1.36):0;
  // The edge reaches the straps before the first frame of separation.
  const release=cut?ease(.165,drop?.82:1.08):0;
  const advance=still?1:ease(0,1.65);
  const walk=page===0?.52+advance*.79:page===1?1.31+advance*.43:page===2?1.74+advance*.34:2.08;
  const sway=still?0:Math.sin((walk-2.08)*9);
  const lean=still?0:advance;
  const follow=still?0:fall;
  const aim=(dx,dz,yaw,dist,pitch,y)=>({at:{x:ford.x+dx,y:ford.z+dz},yaw,dist,pitch,y});
  const lens=page===0?aim(.02,.39+walk*.38,.36-.08*lean,wide?4.6:5.64,.33,.55):
    page===1?aim(-.12,walk,-.18+.07*lean,wide?1.74:2.32,.09,1.29):
    page===2?aim(.13,walk,.3-.06*lean,wide?1.78:2.37,.08,1.22):
    page===3?aim(.1,1.15,.61,wide?5.01:6.04,.52,.18):
    drop?aim(.05,.56,.59-.11*follow,wide?5.04:6.1,.46+.16*follow,1.04-.32*follow):
      aim(.65+.27*follow,1.16,.38-.24*follow,wide?4.83:5.85,.51+.1*follow,.56-.15*follow);
  return {...lens,action:'crossing',page,drop,fall,release,walk,sway,elapsed:seconds,cut,
    edge:cut?ease(.04,.29):0,spray:cut?ease(drop?.68:1,drop?1.76:2.17):0};
}

// The old foot crossing lies under the cart bridge. Share this profile
// between the exposed stones, feet and camera. Hooves still use inStream.
export function stoneTop(dz){
  const u=Math.min(1,Math.abs(dz)/1.09);
  return .165+.26*u*u*(3-2*u);
}
export function deckLift(dx,dz,broken){
  dx=Math.abs(dx);dz=Math.abs(dz);
  if(dx>=1.32||dz>=3.12)return 0;
  const ramp=Math.min(1,(3.12-dz)/.95);
  const edge=Math.min(1,(1.32-dx)/.24);
  let k=ramp*ramp*(3-2*ramp)*edge*edge*(3-2*edge);
  if(broken&&dz<1.09){
    const path=Math.max(0,Math.min(1,(1.12-dx)/.31));
    const u=dz/1.09;
    const bank=.086+.339*u*u*(3-2*u);
    k*=(bank+(stoneTop(dz)-bank)*path*path*(3-2*path))/.425;
  }
  return k;
}

export function crossingHint(f,x,z,riding){
  if(!f?.dawn||f.step!==8||f.seen?.rest||z<ford.z-1.1||z>ford.z+10||Math.abs(x-ford.x)>4)return;
  if(f.rescue==='bridge')return riding?'Dismount before the gap. Take the stones north on foot.':
    'Take the pale stones north. Elena will help Daniel across.';
  if(f.rescue==='straps')return 'Cross the bridge and follow the red banners north to the lamp.';
}

// Elevation of the running water relative to the bed under the bridge.
// Samples are at the same whole spans as the bend. Two ledges feed the
// pool from the west. The last rapid drops below sea level to the east.
const falls=[2.16,1.92,1.87,1.24,1.11,.97,.49,.27,.17,.1];
const delta=[.1,.08,.045,-.05,-.14,-.29,-.58,-.76];
export function riverLevel(dx){
  const d=Math.max(-ford.span,Math.min(ford.span,dx)), j=Math.floor(d);
  const at=n=>n<-5 ? falls[n+14] : n>7 ? delta[n-7] : .1;
  return j===d ? at(j) : at(j)+(at(j+1)-at(j))*(d-j);
}

// Fit only the channel and the immediate banks to the water. Keep the
// bridge plateau, trap, and the solid ground under both ramps intact.
export function riverGround(x,z,ground,bed){
  const dx=x-ford.x;
  if(Math.abs(dx)<4 || Math.abs(dx)>ford.span+.5)return ground;
  const bank=Math.abs(z-ford.z-bend(dx));
  // Ease the face of the lamp crag all the way back to its crest.
  // A narrow cut here would leave a two-metre step in a single tile.
  if(dx>4&&z<ford.z&&ground>bed){
    const relief=Math.max(0,bank-1.18);
    return Math.min(ground,bed+riverLevel(dx)-.09+relief*(.68+.047*relief));
  }
  if(bank>=3.2)return ground;
  const level=bed+riverLevel(dx);
  const edge=Math.min(1,Math.max(0,(bank-1.25)/1.95));
  const shelf=level-(dx<-5?.24:.14)*(1-edge);
  const blend=edge*edge*(3-2*edge);
  return shelf+(ground-shelf)*blend;
}
