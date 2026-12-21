// Limit only the 3D surface on high-density touch displays. The DOM and
// targeting canvas retain their own scale for text and pointer coordinates.
export function worldRatio(width,height,dpr,touch,lean,quality){
  const ceiling=touch?Math.max(1,Math.sqrt(1650000/(width*height))):Infinity;
  return Math.min(dpr||1,lean?1.5:2,ceiling)*quality;
}

// Judge a group of frames. A single shader compile or a background tab
// should not downgrade the scene. A 30 Hz display cap should keep shadows.
export class FrameBudget{
  constructor(){this.reset()}
  reset(){this.elapsed=this.count=this.slow=this.fast=0}
  sample(seconds,level,cap=.25){
    if(seconds<=0||seconds>cap)return;
    this.elapsed+=Math.min(seconds,.1);
    if(++this.count<6||this.elapsed<.5)return;
    const mean=this.elapsed/this.count;
    const slow=mean>(level<2 ? .024 : .036);
    this.slow=slow?this.slow+this.elapsed:Math.max(0,this.slow-this.elapsed);
    this.fast=mean<.019?this.fast+this.elapsed:0;
    this.elapsed=this.count=0;
  }
}
