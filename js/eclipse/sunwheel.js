import {press,windowSeat} from './touches.js';

// The north half of the lodge sits above closed storage bays. One continuous
// walkable surface lets movement, the map and both cameras use one position.
export const loft={top:3.4,foot:7.6,height:1.92,steps:16,mid:7,half:1.14};
export function lodgeRise(x,z){
  const {mid,half,top,foot,height}=loft;
  if(z<=top)return height;
  if(z>=foot||Math.abs(x-mid)>half)return 0;
  return (foot-z)/(foot-top)*height;
}

export function lodgeRooms(room){
  const {top,mid,half,foot}=loft;
  const pieces=[];
  const fixture=(kind,x,z,w,d,act)=>pieces.push([kind,x,z,w,d,{act,bare:true}]);
  for(const side of [-1,1]){
    const edge=mid+side*half;
    // The banisters continue around the gallery. No walking off the lip
    // or stepping sideways onto the middle of the staircase.
    fixture('balustrade',mid+side*(mid+half)/2,top,mid-half,.14);
    fixture('stringer',edge,(top+foot)/2,.14,foot-top);
    fixture('screen',mid+side*1.9,.68,.12,1.36);
  }
  fixture('guestBed',1.75,1.52,1.38,2.18,{k:'Rest',sub:'Bed · 6 mon',do:'legacy:Rest'});
  fixture('windowSeat',windowSeat.x,windowSeat.z,windowSeat.w,windowSeat.d,{k:'Sit',sub:'Window seat',do:'window'});
  fixture('ledger',11.62,.84,2.48,.96,{k:'Read',sub:'Guest book',do:'writLedger',line:'Someone drew a little sun beside the names of travelers who arrived after dark.'});
  for(const p of room.pieces){
    const [kind,x]=p;
    if(kind==='counter'){p[2]=5.02;if(x<mid)p[5].act={k:'Rest',sub:'Bed · 6 mon',do:'legacy:Rest'}}
    if(kind==='stool'){if(x===11.2)continue;p[2]=6.12}
    if(kind==='table'||kind==='chair')p[2]=7.55;
    if(kind==='plant'&&x===6.2)continue;
    if(kind==='rug'){p[2]=8.76;p[3]=2.45;p[4]=2.22}
    pieces.push(p);
  }
  if(room.people.length)room.people[0][2]=4.09;
  return {...room,loft:true,wall:'#9f7858',sub:'Supper downstairs. Take the stairs to the guest room.',pieces};
}

// The day's free bundle outside is independent of the printer's paid stock.
export function copperleafRoom(room){
  room={...room,pieces:[...room.pieces]};
  for(const [type,x,,,,opts] of room.pieces){
    if(type==='counter'){
      opts.bare=true;
      opts.act={k:'Buy',sub:'3 wood · 9 mon',do:'kindling'};
    }
    if(type==='table'){
      opts.bare=true;
      delete opts.lamp;
      opts.act=x<11?{k:'Inspect',sub:'Printing block',do:'line:The river winds through the wood in reverse. On paper it bends the right way.'}:
        {k:'Read',sub:'Bridge notice',do:'writ',line:'Keep to the middle of the bridge. The last flood loosened the nails along the edge.'};
    }
  }
  const chest=press.chest;
  room.pieces.push(['proofChest',chest.x,chest.z,chest.w,chest.d,{bare:true,act:{k:'Ask for proof',sub:'Shallow drawer',do:'proof'}}]);
  return {...room,press:true,wall:'#b48c63',sub:'Read the notice on the right. Ask for a print at the drawer or buy wood at the counter.'};
}
