import {loft} from '../eclipse/sunwheel.js';

// Join the room's existing timber and instance batches. Only the lamp cores
// and the view through the high window need a separate light response.
export function buildGallery(work,put,glows){
  const {top,foot,height:h,steps,mid,half}=loft;
  const oak='#995937',lip='#d29755',wood='#653820',dark='#412521',gold='#e3b266';
  const linen='#efddae',wine='#742d39',ink='#263e54';
  const run=(foot-top)/steps,rise=h/steps;
  for(let i=0;i<steps;i++){
    const y=(i+1)*rise,z=foot-(i+.5)*run;
    put(mid,y/2,z,half*2,y,run,i%2?wood:dark);
    work.board(i%3?oak:'#ae693c',half*2+.02,.044,run+.036,mid,y-.022,z);
    put(mid,y-.013,z+run/2+.02,half*2,.025,.015,lip);
    put(mid,y+.004,z,1.02,.012,run+.03,wine);
    for(const s of [-1,1])put(mid+s*.43,y+.011,z,.028,.006,run+.03,gold);
  }
  for(let i=0;i<12;i++)put(mid,h-.067,top*(i+.5)/12,14,.134,top/12-.006,i%3?oak:'#865135');
  for(const s of [-1,1]){
    const edge=mid+s*half,center=mid+s*(mid+half)/2,width=mid-half;
    const rail=Math.hypot(foot-top,h);
    for(const dy of [.1,.66])work.board(dy>.5?lip:wood,.09,.08,rail,edge,h/2+dy,(foot+top)/2,{rx:Math.atan2(h,foot-top)});
    for(let i=0;i<=steps;i+=2){
      const y=i*rise,z=foot-i*run;
      put(edge,y+.33,z,.072,.68,.072,dark);
      if(i%8===0)put(edge,y+.72,z,.102,.092,.102,gold);
    }
    put(center,(h-.14)/2,top-.1,width,h-.14,.15,dark);
    for(let j=0;j<6;j++){
      const x=edge+s*width*(j+.5)/6;
      put(x,.88,top,.934,1.55,.08,j%2?oak:wood);
      put(x,.88,top+.046,.6,.82,.026,wood);
      put(x,.89,top+.072,.094,.052,.036,gold);
    }
    for(const y of [.1,1.67,h+.07,h+.51])put(center,y,top+.045,width,.071,.11,y>h?lip:dark);
    for(let i=1;i<=16;i++)put(edge+s*width*i/17,h+.26,top,.044,.52,.044,wood);
    const post=mid+s*1.9;
    put(post,h+1.23,.68,.08,2.46,1.34,'#d8af7a');
    for(const z of [.04,.49,.91,1.34])put(post,h+1.23,z,.113,2.46,.055,dark);
    for(const y of [.07,.51,1.61,2.36])put(post,h+y,.68,.108,.06,1.36,wood);
    // Paper lanterns and the matching lattice frame the sunrise.
    const x=mid+s*1.47;
    put(x,h+1.69,.32,.025,1.14,.025,dark);
    put(x,h+1.13,.32,.31,.51,.31,'#ffca6a');
    for(const dy of [-.25,0,.25])put(x,h+1.13+dy,.32,.34,.041,.34,wood);
    glows.push([x,h+1.05,.62,'#ffae59']);
    put(mid+s*1.15,h+1.17,.035,.12,1.64,.15,dark);
  }
  for(let i=-2;i<=2;i++)put(mid+i*.38,h+1.17,.04,.031,1.4,.048,wood);
  for(const y of [.45,1.31,1.89])put(mid,h+y,.05,2.4,y===1.31?.049:.108,.16,wood);
  // Guest bedding, a folded indigo runner, and an open register with
  // individual brush strokes at the desk across the landing.
  work.board(wood,1.38,.24,2.18,1.75,h+.12,1.52);
  work.cushion(linen,1.32,.149,2.1,1.75,h+.303,1.52);
  work.cushion(wine,1.34,.156,1.54,1.75,h+.386,1.77);
  work.cushion(linen,.91,.18,.39,1.75,h+.428,.754);
  put(1.75,h+.464,2.06,1.32,.034,.395,ink);
  for(const z of [1.91,2.21])put(1.75,h+.486,z,1.32,.014,.027,gold);
  for(const x of [10.59,12.65])for(const z of [.49,1.18])put(x,h+.305,z,.103,.61,.113,dark);
  work.board(oak,2.48,.11,.96,11.62,h+.66,.84);
  for(const x of [11.41,11.83]){
    put(x,h+.748,.9,.41,.066,.58,linen);
    for(let i=0;i<5;i++)put(x+.035*(i%2),h+.785,.73+i*.073,.26-.07*(i%2),.01,.015,ink);
  }
  work.turned(ink,[[.084,0],[.136,.048],[.137,.148],[.075,.2],[.068,.23]],12.39,h+.716,.78);
}

// Indigo and vermilion travel prints, pinned by their top edges to dry.
export function prints(work,put,loftRoom){
  const paper='#ffe5ae',red='#b63529',blue='#234055',wood='#4c2c21',gold='#dc9846';
  const art=(x,y,z,s,i)=>{
    put(x,y,z,.68*s,1.04*s,.017,paper);
    put(x,y+.425*s,z+.013,.58*s,.086*s,.012,i%2?red:blue);
    work.board(red,.154*s,.154*s,.016,x+(i%2?-.09:.14)*s,y+.16*s,z+.016,{rz:Math.PI/4});
    for(let j=-1;j<=1;j++){
      const w=s*(j?.176:.257);
      work.board(j?blue:'#45696d',w,w,.012,x+j*.166*s,y-(j?.139:.07)*s,z+.028+j*.009,{rz:Math.PI/4});
    }
    for(let j=0;j<3;j++)put(x+j*.018*s,y-(.284+j*.046)*s,z+.017,(.55-j*.118)*s,.016*s,.012,blue);
    put(x+.212*s,y-.424*s,z+.015,.063*s,.063*s,.012,red);
  };
  if(loftRoom){
    for(const x of [1.15,4,10,12.85])put(x,loft.height+1.21,.045,.108,2.42,.098,wood);
    for(const x of [2.52,11.48]){
      const y=loft.height+1.38;
      put(x,y,.124,1.11,1.57,.082,wood);
      art(x,y,.18,1.4,x<7?1:2);
      for(const dy of [-.773,.773])put(x,y+dy,.157,1.26,.066,.081,gold);
    }
    return;
  }
  put(9.6,2.18,.24,7.4,.035,.04,wood);
  for(let i=0;i<8;i++){
    const x=6.49+i*.88,y=1.642-.045*(i%3);
    art(x,y,.24,1,i);
    put(x,2.145,.274,.085,.176,.052,wood);
  }
  // Press frame, platen, spindle, handle, ink cakes and split blocks.
  for(const x of [8.74,10.06])work.board(wood,.113,1.15,.265,x,1.328,6);
  for(const y of [.825,1.84])work.board(wood,1.65,.131,.42,9.4,y,6);
  work.board('#925a32',1.19,.116,.53,9.4,1.156,6);
  put(9.4,1.7,6,.105,.989,.105,wood);
  for(let i=0;i<9;i++)put(9.4,1.26+i*.104,6,.138,.035,.138,gold);
  work.board(wood,1.46,.057,.066,9.4,2.1,6,{ry:.39});
  put(9.4,.91,6,1,.039,.53,paper);
  for(const [x,z,y] of [[12.32,6,.765],[11.53,1.8,.725],[10.67,1.8,.725]]){
    for(let j=0;j<5;j++)work.board(j%2?paper:blue,.51,.034,.47,x,y+.017+j*.034,z,{ry:.076*(j%3)});
    put(x,y+.177,z,.047,.016,.482,red);
  }
  for(let j=0;j<3;j++)for(let k=0;k<3-j;k++)
    work.board(j%2?'#9b5837':'#c58142',.21,.113,.56,9.28+k*.223+j*.111,.785+j*.12,1.8);
  // Display one copy of the crossing order above the tied stack. Low
  // easel, inked beams, two damaged boards and the Vale's vermilion seal.
  const nx=12.38,nz=6.1;
  for(const dx of [-.27,.27])work.board(wood,.05,.72,.06,nx+dx,1.15,nz-.14,{rx:-.28});
  put(nx,1.33,nz,.862,.68,.055,wood);
  put(nx,1.33,nz+.033,.773,.604,.015,paper);
  put(nx,1.556,nz+.046,.635,.038,.014,red);
  for(const dx of [-.19,.19])put(nx+dx,1.357,nz+.049,.039,.18,.016,blue);
  put(nx,1.405,nz+.061,.59,.032,.014,blue);
  for(const dx of [-.16,.16])put(nx+dx,1.344,nz+.064,.27,.025,.015,blue);
  work.board(red,.028,.114,.015,nx+.02,1.306,nz+.075,{rz:-.53});
  for(let i=0;i<3;i++)put(nx-.062,1.215-.05*i,nz+.05,.49-i*.055,.017,.012,blue);
  put(nx+.238,1.154,nz+.051,.108,.108,.016,red);
  put(nx,1.684,nz,.952,.058,.115,gold);
  work.turned(blue,[[.112,0],[.119,.16],[.073,.222],[.084,.27]],12.88,.766,5.94);
}
