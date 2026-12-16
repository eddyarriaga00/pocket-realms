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
    tint.addColorStop(.38,'#ffa9c4');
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
      ctx.strokeStyle='#da7895';
      ctx.stroke();
    }
    for(let i=0;i<8;i++) {
      ctx.rotate(Math.PI/4);
      ctx.fillStyle='#fff1ab';
      ctx.fillRect(-.013,0,.026,.28);
      ctx.beginPath();
      ctx.arc(0,.28,.055,0,2*Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }

  // Offset sprays break up the silhouette even on distant, smaller trees.
  for(const [x,y,r] of [[-55,-49,39],[14,-72,37],[66,-20,44],[-76,14,32],[-46,64,36],[27,59,43],[77,47,23]]) {
    ctx.strokeStyle='#944257';
    ctx.lineWidth=4;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.quadraticCurveTo(x*.25,y*.75,x,y);
    ctx.stroke();
    ctx.fillStyle='#e67496';
    ctx.beginPath();
    ctx.ellipse(x*.83-y*.43,y*.83+x*.43,r*.26,r*.42,Math.atan2(y,x),0,2*Math.PI);
    ctx.fill();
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
