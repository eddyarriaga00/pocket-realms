// Bake a seamless trail surface offline so mobile startup needs no pixel loop.
const {chromium}=require('playwright'),fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch();
  try{
    const page=await browser.newPage();
    const image=await page.evaluate(()=>{
      const c=document.createElement('canvas'),n=512;
      c.width=c.height=n;
      const g=c.getContext('2d'),pixels=g.createImageData(n,n);
      let seed=243;
      const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const field=new Float32Array(n*n);
      for(let size=4;size<=512;size*=2){
        const grid=Float32Array.from({length:size*size},()=>random()-.5);
        const at=(x,y)=>grid[(y%size)*size+x%size];
        for(let i=0;i<n*n;i++){
          const x=i%n*size/n,y=Math.floor(i/n)*size/n,u=Math.floor(x),v=Math.floor(y);
          field[i]+=((at(u,v)*(1-x+u)+at(u+1,v)*(x-u))*(1-y+v)+
            (at(u,v+1)*(1-x+u)+at(u+1,v+1)*(x-u))*(y-v))*(size>=128?49:27);
        }
      }
      for(let i=0;i<n*n;i++){
        const v=202+field[i]+.58*(field[i]-field[(i+n)%(n*n)]);
        pixels.data.set([v,v-3,v-9,255],4*i);
      }
      g.putImageData(pixels,0,0);
      for(let i=0;i<2700;i++){
        const x=random()*n,y=random()*n,r=.6+random()**4*4;
        g.save();g.translate(x,y);g.rotate(random()*6.28);
        g.fillStyle='#23150768';g.fillRect(-r,0,r*2,r*.86);
        g.fillStyle=i%5?'#ffefd780':'#fff3d59d';g.fillRect(-r,-.54*r,r*1.74,.62*r);
        g.restore();
      }
      return c.toDataURL('image/webp',.89).split(',')[1];
    });
    fs.writeFileSync('textures/eclipse/loam.webp',Buffer.from(image,'base64'));
  }finally{await browser.close()}
})();
