// Seeded joinery shared by the studio and walk-in wooden interiors.
// Stagger ends so repeating floor tiles never form a continuous seam.
export function oakBoards(c,w,h){
  const colors=['#c28959','#b9764c','#d39862','#b98058','#c58b60','#d29a6f','#b77a52','#cb8f62'];
  const height=h/8;
  for(let i=0;i<8;i++){
    const y=i*height,end=18+(i*83)%(w-36),knot=(end+w*.46)%w;
    c.fillStyle=colors[i];c.fillRect(0,y,w,height);
    for(let k=0;k<12;k++){
      const v=y+2+k*(height-4)/12;
      c.beginPath();
      for(let u=0;u<=w;u+=4){
        const fold=Math.exp(-((u-knot)**2)/190);
        const b=Math.sin(u*Math.PI*4/w+i)*.95+fold*Math.sin(k*.51)*3;
        c.lineTo(u,v+b);
      }
      c.strokeStyle=k%3?'#49232026':'#fff5c924';c.stroke();
    }
    c.fillStyle='#60321e60';c.beginPath();c.ellipse(knot,y+height*.5,5,1.6,0,0,Math.PI*2);c.fill();
    // Fine growth rings and a burnished lower edge around each knot.
    for(let ring=1;ring<=3;ring++){
      c.beginPath();
      c.ellipse(knot,y+height*.5,5+ring*3,1.6+ring*.92,0,0,Math.PI*2);
      c.strokeStyle=ring===2?'#ffdd9b42':'#4a211b4d';c.stroke();
    }
    const wear=c.createLinearGradient(0,y,0,y+height);
    wear.addColorStop(0,'#341a2355');wear.addColorStop(.22,'#ffe8ac16');
    wear.addColorStop(.76,'#fff1c500');wear.addColorStop(1,'#30111b52');
    c.fillStyle=wear;c.fillRect(0,y,w,height);
    c.fillStyle='#351c2299';c.fillRect(0,y,w,1.6);c.fillRect(end,y,1.7,height);
    c.fillStyle='#ffe8bb6a';c.fillRect(0,y+1.6,w,1);c.fillRect(end+2,y,1,height);
    c.fillStyle='#341b2388';
    for(const dx of [-4,5])for(const dy of [5,height-5])c.fillRect(end+dx,y+dy,1.7,1.7);
  }
}

export function coverlet(c,w,h){
  c.fillStyle='#853654';c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){
    c.fillStyle=(x+y)%64?'#bc6379':'#a64260';c.fillRect(x,y,31,31);
    c.fillStyle='#f2c891';c.beginPath();
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,r=i%2?4:11;
      c.lineTo(x+16+r*Math.cos(a),y+16+r*Math.sin(a));
    }
    c.fill();
  }
  c.strokeStyle='#ffe1ac';c.lineWidth=2;c.strokeRect(5,5,w-10,h-10);
  for(let y=0;y<h;y+=3){c.fillStyle='#39162820';c.fillRect(0,y,w,1)}
}

// A hand-stitched compass hung flat beneath the studio window.
export function compass(c,w,h){
  c.translate(w/2,h/2);
  for(const [r,tint] of [[128,'#391e36'],[124,'#deaa69'],[121,'#792f49'],[103,'#f9d490'],[99,'#17394c'],[86,'#326570'],[82,'#1f4455']]){
    c.fillStyle=tint;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
  }
  for(let i=0;i<32;i++){
    c.rotate(Math.PI/16);
    c.fillStyle='#ffdc91';
    c.beginPath();c.moveTo(-5,-112);c.lineTo(0,-118);c.lineTo(5,-112);c.lineTo(0,-106);c.fill();
    c.fillRect(-1,-97,2,6);
    if(i%4)continue;
    for(const s of [-1,1]){
      c.fillStyle=s===1?'#e3a864':'#ffe2a0';c.beginPath();
      c.moveTo(0,-(i%8?54:81));c.lineTo(s*12,-21);c.lineTo(0,-5);c.fill();
    }
  }
  c.beginPath();c.arc(0,0,18,0,Math.PI*2);c.fillStyle='#953654';c.fill();
  c.fillStyle='#f7d98d';c.rotate(Math.PI/4);c.fillRect(-8,-8,16,16);
}
