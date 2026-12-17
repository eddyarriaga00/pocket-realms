// Layered paper landscapes. Paint once per location, never on an idle frame.
export function illustrate(canvas,art){
  const c=canvas.getContext('2d');
  const sky={
    war:['#201731','#bf4f51','#ffba62'],home:['#14234a','#567899','#ffa785'],
    beast:['#100d23','#58284c','#da5a58'],forest:['#091c35','#287488','#cde9b1'],
    city:['#161633','#87529c','#ffb578'],academy:['#152455','#6e9ee0','#ffdda8']
  }[art]||['#101532','#555196','#ff9f8a'];
  const descriptions={war:'Fire rises beyond a broken bridge.',home:'A cottage glows among tall firs.',beast:'A horned glassback raises a red lash between the pines.',forest:'Snowy peaks rise above a turquoise forest.',city:'Windows light up across Aozora harbor.',academy:'College spires stand against the sunrise.'};
  canvas.setAttribute('aria-label',descriptions[art]||'A white crescent over the Lost Forest.');
  let seed=381;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function poly(col,...v){
    c.fillStyle=col;c.beginPath();c.moveTo(v[0],v[1]);
    for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);
    c.closePath();c.fill();
  }
  function dot(x,y,size,col){c.beginPath();c.arc(x,y,size,0,Math.PI*2);c.fillStyle=col;c.fill();}
  function glow(x,y,size,col){
    const g=c.createRadialGradient(x,y,0,x,y,size);g.addColorStop(0,col);g.addColorStop(1,'transparent');
    rect(x-size,y-size,size*2,size*2,g);
  }
  const ink='#0c1120',gold='#ffdc98';
  const grad=c.createLinearGradient(0,0,0,605);
  sky.forEach((col,i)=>grad.addColorStop(i/2,col));rect(0,0,800,800,grad);
  for(let i=0;i<115;i++)dot(r()*800,r()*355,r()*1.9,'#fff9de99');
  const moon=art==='cover'||art==='slash',mx=moon?400:520;
  glow(mx,285,225,'#ffdfa887');dot(mx,285,moon?123:86,'#fff2c5');
  if(moon)dot(mx-14,280,120,'#12142c');
  for(let i=0;i<36;i++){
    const x=r()*840,y=255+r()*210,w=45+r()*260;
    poly('#fff5df26',x-w,y,x-w*.38,y-4,x-17,y-6,x+50,y);
  }
  for(let layer=0;layer<3;layer++){
    for(let x=-130;x<980;x+=95){
      const y=345+layer*62+r()*114;
      poly(['#42407466','#38356199','#233054'][layer],x-240,640,x,y,x+190,640);
      poly('#f1deed24',x,y,x+190,640,x+80,580,x+43,y+60,x+20,y+52);
    }
  }
  function fir(x,y,h,col){
    rect(x-h*.015,y-h,h*.03,h,col);
    for(let i=0;i<7;i++){
      const z=y-h+h*i*.103,w=h*(.046+i*.022);
      poly(col,x,z,x-w,z+h*.27,x-w*.21,z+h*.229,x+w*.68,z+h*.26,x+w,z+h*.275);
    }
  }
  if(art==='city'||art==='academy'||art==='war'){
    for(let layer=0;layer<2;layer++){
      for(let x=-16;x<820;){
        const w=20+r()*56,y=460+r()*90-Math.abs(400-x)*.35+layer*38;
        const shade=layer?'#202342':'#363460';
        rect(x,y,w,640-y,shade);
        if(art!=='city')poly(shade,x-4,y,x+w*.5,y-w*1.6,x+w+5,y);
        else rect(x+w*.45,y-36,2,36,shade);
        for(let i=x+6;i<x+w-4;i+=12)for(let j=y+10;j<616;j+=15)
          if(r()<.46)rect(i,j,5,7,r()<.7?gold:'#a8ebef');
        x+=w+3;
      }
    }
    if(art==='academy'){
      for(const [x,y,w] of [[265,405,86],[467,405,86],[339,310,130]]){
        rect(x,y,w,620-y,'#2c2a4b');
        poly(ink,x-9,y,x+w/2,y-148,x+w+9,y);
        rect(x+w/2-2,y-174,4,46,gold);
        for(let i=x+14;i<x+w-14;i+=22)rect(i,y+90,9,88,gold);
      }
      dot(404,355,31,gold);dot(404,355,27,ink);rect(402,334,4,23,gold);rect(402,355,19,3,gold);
    }
    rect(0,600,800,200,'#18223f');
    for(let i=0;i<210;i++)rect(r()*800,603+r()*125,r()*46,2,r()<.5?'#ffc87866':'#a7eaff55');
    if(art==='war'){
      for(let i=0;i<18;i++){
        const x=r()*800;
        glow(x,542,105,'#ff5310');poly('#ffb05d',x,578,x+18,470+r()*70,x+22,527,x+43,573);
      }
      poly(ink,0,537,315,580,221,600,240,720,190,720,175,603,0,572);
      poly(ink,800,531,536,578,551,600,668,581,668,713,718,718,726,583,800,567);
    }
  }else{
    for(let i=0;i<80;i++)fir(r()*800,604,55+r()*112,'#213451');
    for(let i=0;i<34;i++){
      const x=r()*800;
      fir(x,658,117+r()*140+Math.abs(x-400)*.52,'#12263c');
    }
    poly('#101b2d',0,570,330,631,497,600,800,572,800,800,0,800);
    if(art==='home'){
      rect(274,479,231,139,'#422b38');rect(505,479,99,139,'#241b31');
      rect(304,376,36,112,'#302138');
      for(let i=0;i<6;i++)dot(318-i*6,364-i*21,13+i*3,'#e6ddcd40');
      poly('#59333d',262,490,390,363,519,490);
      poly(ink,239,499,390,341,540,498,517,498,390,374,263,499);
      poly('#211d33',390,341,525,360,635,498,540,498);
      for(const x of [306,435,541]){
        rect(x,517,37,48,gold);glow(x+17,540,65,'#ff9e3566');
        rect(x+16,517,4,48,ink);rect(x,538,37,4,ink);
      }
      rect(366,521,43,98,ink);dot(399,568,3,gold);dot(390,445,16,gold);
      poly('#ffb85e45',366,620,410,620,490,796,272,796);
    }
    if(art==='beast'||art==='slash'){
      for(const s of [-1,1]){
        c.save();c.translate(400,0);c.scale(s,1);
        poly('#090c18',-3,343,66,316,197,231,147,360,226,318,137,482,68,535,-3,560);
        poly('#3a2440',0,370,116,325,67,430,125,456,27,493);
        poly('#fff0cf',25,425,111,388,58,432);glow(65,417,53,'#ff5246be');
        poly('#dfcdcd',17,525,53,517,34,572);c.restore();
      }
      poly('#ff5b55',127,286,686,534,240,418);
      if(art==='slash'){
        poly('#030510',65,631,671,161,273,524);
        poly('#fff',44,649,720,135,392,407);
      }
    }
  }
  for(const x of [5,60,745,796])fir(x,735,405+r()*380,ink);
  poly(ink,0,651,189,693,305,654,437,681,643,645,800,632,800,800,0,800);
  // The traveler's scarf stays visible against every backdrop.
  const x=art==='beast'?270:345;
  dot(x,581,17,ink);poly(ink,x-12,595,x+13,595,x+34,655,x+12,653,x+14,691,x+4,691,x,654,x-12,694,x-23,694,x-13,647,x-32,643);
  poly('#ee624c',x+17,594,x-13,590,x-56,604,x-106,592,x-61,617,x-12,601,x+13,601);
  for(let i=0;i<43;i++)dot(r()*800,425+r()*295,r()*2.7,gold);
}
