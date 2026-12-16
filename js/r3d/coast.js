import * as T from 'three';

// Timber beacons with different silhouettes. Two instanced batches per site,
// with the same geometry shared across every stop, including the lit panes.
export function coastLights() {
  const cube = new T.BoxGeometry(1,1,1);
  const stone = new T.MeshLambertMaterial(), glass = new T.MeshBasicMaterial({toneMapped:false});
  const group = new T.Group();
  function rebuild(sites,height,shops) {
    for(const mesh of group.children) mesh.dispose();
    group.clear();
    for(const q of [...sites,...shops]) {
      const opaque=[],lit=[], h=3.6+q.id%3*.8;
      const ink='#182441',brass='#eaa565',wood='#753c48',ivory='#ffedcc', tint=q.tint||q.color;
      const tmp = new T.Object3D();
      function piece(x,y,z,w,d,l,c,rx=0,ry=0,rz=0,glow=false){
        tmp.position.set(x,y,z);tmp.scale.set(w,d,l);tmp.rotation.set(rx,ry,rz);
        tmp.updateMatrix();(glow?lit:opaque).push([tmp.matrix.clone(),new T.Color(c)]);
      }
      if(q.shop){
        const auto=q.shop==='smith', frame=auto?'#374158':'#7f4652';
        // Recessed glass, warm transoms, striped canvas and projecting eaves.
        piece(0,1.44,0,4.96,3,2.98,frame);
        piece(0,3.02,0,5.34,.24,3.42,ink);
        piece(0,3.19,0,5.15,.12,3.3,tint);
        piece(-1.25,3.52,-.5,1.3,.6,.9,'#566076');
        for(let i=0;i<6;i++)piece(-1.75+.2*i,3.52,-.04,.09,.42,.04,ink);
        piece(0,1.07,1.52,1.02,2.14,.1,ink);
        piece(0,1.43,1.58,.76,1.13,.05,tint,0,0,0,true);
        piece(.32,.8,1.61,.08,.33,.07,brass);
        for(const side of [-1,1]){
          piece(side*1.52,1.4,1.51,1.53,1.42,.08,ink);
          for(const v of [-1,1])piece(side*1.52+.36*v,1.43,1.57,.63,1.23,.04,auto?'#9ce3ff':'#ffcd88',0,0,0,true);
          piece(side*1.52,.65,1.61,1.7,.1,.3,ivory);
          piece(side*2.25,.33,1.9,.38,.66,.38,brass);
          piece(side*2.25,.76,1.9,.55,.32,.55,'#52aa89');
        }
        for(let i=-6;i<=6;i++)piece(i*.4,2.36,1.88,.401,.13,1.04,i%2?tint:auto?ink:ivory,.32);
        // Flat service apron and painted bay corners.
        piece(0,.014,4.07,5.4,.09,5.14,'#464a62');
        for(const side of [-1,1]){
          piece(1.65*side,.068,4.6,.085,.025,3.42,tint,0,0,0,true);
          for(const z of [3,6.2])piece(1.4*side,.068,z,.5,.025,.09,tint,0,0,0,true);
        }
        if(auto)for(let i=-1;i<=1;i++)piece(.34*i,2.87,1.54,.16,.46,.1,tint,0,0,-.4,true);
        else piece(0,2.88,1.55,2.4,.1,.12,tint,0,0,0,true);
      }else{
      // Stone steps, the planked deck, an open lattice and its copper collar.
      for(let j=0;j<3;j++) piece(0,.09+j*.18,0,3.2-.33*j,.18,3.2-.33*j,j===2?ink:'#64627e');
      for(let j=-4;j<=4;j++)piece(j*.25,.59,0,.237,.08,2.25,j%2?wood:'#9c5c4a');
      for(const a of [-1,1])for(const b of [-1,1]){
        piece(a*.68,h/2+.25,b*.68,.18,h-.4,.18,wood);
        piece(a*.68,.92,b*.68,.24,.55,.24,brass);
        piece(a*.68,h-.25,b*.68,.26,.16,.26,tint);
        piece(a*.68,h+.69,b*.68,.085,1.32,.085,ink);
      }
      for(const side of [-1,1]){
        const rise=h-1.45,angle=Math.atan2(1.3,rise);
        piece(0,h/2+.36,side*.68,.105,Math.hypot(1.3,rise),.095,ink,0,0,side*angle);
        piece(side*.68,h/2+.36,0,.095,Math.hypot(1.3,rise),.105,ink,side*angle);
        piece(side*1.18,1.28,0,.1,1.45,.1,ink);
        piece(side*1.18,1.68,0,.12,.5,.14,tint,0,0,0,true);
      }
      piece(0,h,0,2.05,.18,2.05,ink);
      piece(0,h+.13,0,1.85,.1,1.85,brass);
      piece(0,h+.7,0,1.22,1.02,1.22,tint,0,0,0,true);
      piece(0,h+.68,0,1.45,.06,1.45,ink);
      for(let j=0;j<5;j++){
        const w=2.4-j*.44;
        piece(0,h+1.34+j*.16,0,w,.17,w,j===0?brass:j%2?ink:wood,0,q.id%2*Math.PI/4);
      }
      piece(0,h+2.42,0,.06,.85,.06,brass);
      piece(0,h+2.92,0,.28,.28,.28,tint,.6,.3,.7,true);
      // The eight trail codes are also etched into the hanging flag.
      piece(-.93,h-.62,0,.44,1.05,.04,tint);
      for(let i=0;i<4;i++)if((q.id+1)&(1<<i))piece(-.93,h-.31-i*.2,0,.28,.075,.055,ivory);
      }
      for(const [pieces,mat] of [[opaque,stone],[lit,glass]]){
        const mesh=new T.InstancedMesh(cube,mat,pieces.length);
        pieces.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
        const x=q.shop?q.x/16:q.tx,z=q.shop?q.y/16:q.ty;
        mesh.position.set(x,height(x,z),z);
        mesh.receiveShadow=mat===stone;
        group.add(mesh);
      }
    }
  }
  return {group,rebuild};
}
