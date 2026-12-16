// One shared canopy tile for every cherry tree. All detail lives in the
// existing foliage pass, including cutouts for the shadow map.
import * as T from 'three';

let tile;
export function cherryFlowers() {
  if (tile) return tile;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.translate(128,128);

  function blossom(x,y,r,angle,shade) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(r,r);
    const tint=ctx.createRadialGradient(0,0,.04,0,0,1);
    tint.addColorStop(0,'#bc3a66');
    tint.addColorStop(.3,'#ff93b8');
    tint.addColorStop(.63,'#ffe3ef');
    tint.addColorStop(.87,shade);
    tint.addColorStop(1,'#fff9fc');
    for(let i=0;i<5;i++) {
      ctx.rotate(2*Math.PI/5);
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.bezierCurveTo(-.75,-.44,-.43,-1.19,-.095,-.96);
      ctx.lineTo(0,-.82);
      ctx.lineTo(.095,-.96);
      ctx.bezierCurveTo(.43,-1.19,.75,-.44,0,0);
      ctx.fillStyle=tint;
      ctx.fill();
      ctx.lineWidth=.027;
      ctx.strokeStyle='#df88a9';
      ctx.stroke();
      // Fine folds fan out from the throat, baked once into the shared map.
      ctx.beginPath();
      ctx.moveTo(0,-.22);
      ctx.quadraticCurveTo(-.04,-.49,0,-.75);
      for (const side of [-1,1]) {
        ctx.moveTo(0,-.3);
        ctx.quadraticCurveTo(side*.14,-.42,side*.21,-.73);
      }
      ctx.lineWidth=.021;
      ctx.strokeStyle='rgba(201,66,115,.38)';
      ctx.stroke();
    }
    for(let i=0;i<8;i++) {
      ctx.rotate(Math.PI/4);
      ctx.fillStyle='#fff1ab';
      const reach=i%2 ? .31 : .22;
      ctx.fillRect(-.013,0,.026,reach);
      ctx.beginPath();
      ctx.arc(0,reach,.048,0,2*Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }

  // Small rear blooms keep the outer sprays connected as the alpha mask
  // shrinks to four texels across in distant views.
  blossom(50,-72,15,.2,'#ffdee9');
  blossom(-91,43,15,.7,'#ffd8e7');
  blossom(-36,101,17,-.3,'#ffdae7');

  // Offset sprays break up the silhouette even on distant, smaller trees.
  for(const [x,y,r] of [[-55,-49,39],[14,-72,37],[66,-20,44],[-76,14,32],[-46,64,36],[27,59,43],[77,47,20]]) {
    ctx.strokeStyle='#944257';
    ctx.lineWidth=4;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.quadraticCurveTo(x*.25,y*.75,x,y);
    ctx.stroke();
    // Closed buds with a pointed calyx and a pale seam along the fold.
    ctx.save();
    ctx.translate(x*.83-y*.43,y*.83+x*.43);
    ctx.rotate(Math.atan2(y,x)+Math.PI/2);
    ctx.scale(r,r);
    ctx.fillStyle='#db6289';
    ctx.beginPath();
    ctx.ellipse(0,0,.26,.42,0,0,2*Math.PI);
    ctx.fill();
    ctx.fillStyle='#ffcedf';
    ctx.beginPath();
    ctx.ellipse(-.07,-.13,.1,.23,.19,0,2*Math.PI);
    ctx.fill();
    ctx.fillStyle='#983859';
    ctx.beginPath();
    ctx.moveTo(-.24,.12);
    ctx.lineTo(-.04,.23);
    ctx.lineTo(.2,.04);
    ctx.lineTo(0,.47);
    ctx.fill();
    ctx.restore();
    blossom(x,y,r,x*.1,y>0?'#ffccd9':'#fff2fa');
  }
  blossom(-9,0,49,.55,'#fffaff');
  blossom(42,17,28,-.25,'#fff0f8');
  tile=new T.CanvasTexture(canvas);
  tile.colorSpace=T.SRGBColorSpace;
  tile.flipY=false;
  tile.anisotropy=4;
  tile.name='Sakura sprays';
  return tile;
}
