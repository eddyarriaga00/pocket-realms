// A tile covers four mask texels. Convolving three 7-wide box filters
// gives a 19-tap kernel. Group the taps by source tile for each of the
// four subpixel positions. Each row of weights sums to 7³ = 343.
function expand(out,i,stride,scale,a,b,c,d,e,f,g){
  out[i]=Math.round((a+34*b+118*c+134*d+52*e+4*f)*scale);
  out[i+stride]=Math.round((20*b+97*c+142*d+74*e+10*f)*scale);
  out[i+2*stride]=Math.round((10*b+74*c+142*d+97*e+20*f)*scale);
  out[i+3*stride]=Math.round((4*b+52*c+134*d+118*e+34*f+g)*scale);
}
// Each window has only 128 possible land/water patterns. Use a shared
// lookup for the horizontal pass and a seven-row ring for the vertical.
const horizontal=new Uint16Array(128*4);
for(let n=0;n<128;n++){
  expand(horizontal,n*4,1,1,n>>6,n>>5&1,n>>4&1,n>>3&1,n>>2&1,n>>1&1,n&1);
}

export function shoreMask(tiles,size,water){
  const width=size*4, mask=new Uint8Array(width*width);
  // Two rolling bitsets identify uniform 7x7 tile neighborhoods. Their
  // 4x4 outputs are either zero (already clear) or solid white.
  const land=new Uint8Array(size), sea=new Uint8Array(size);
  const packed=new Uint32Array(mask.buffer);
  const rows=new Uint16Array(7*width);
  const scale=255/(343*343);
  for(let y=0;y<size+6;y++){
    const src=Math.min(size-1,Math.max(0,y-3))*size;
    const slot=y%7*width;
    // All islands have a water border. Replicate outer samples so no
    // horizontal window reads into the next row.
    let n=tiles[src]>water?127:0;
    for(let x=-2;x<size;x++){
      n=((n<<1)&127) | (tiles[src+Math.min(size-1,x+3)]>water?1:0);
      if(x<0)continue;
      land[x]=((land[x]<<1) | (n!==0)) & 127;
      sea[x]=((sea[x]<<1) | (n!==127)) & 127;
      const k=slot+4*x, i=n*4;
      rows[k]=horizontal[i];rows[k+1]=horizontal[i+1];
      rows[k+2]=horizontal[i+2];rows[k+3]=horizontal[i+3];
    }
    if(y<6)continue;
    const a=(y-6)%7*width,b=(y-5)%7*width,c=(y-4)%7*width,d=(y-3)%7*width;
    const e=(y-2)%7*width,f=(y-1)%7*width,base=(y-6)*4*width;
    for(let tile=0;tile<size;tile++){
      if(!land[tile])continue;
      if(!sea[tile]){
        const i=(base>>2)+tile;
        packed[i]=packed[i+size]=packed[i+2*size]=packed[i+3*size]=0xffffffff;
        continue;
      }
      for(let x=4*tile;x<4*tile+4;x++){
        expand(mask,base+x,width,scale,rows[a+x],rows[b+x],rows[c+x],rows[d+x],
          rows[e+x],rows[f+x],rows[slot+x]);
      }
    }
  }
  return mask;
}
