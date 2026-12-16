import * as T from 'three';

// Timber beacons with different silhouettes. Two instanced batches per site,
// with the same geometry shared across every stop, including the lit panes.
export function coastLights() {
  const cube = new T.BoxGeometry(1,1,1);
  const stone = new T.MeshLambertMaterial(), glass = new T.MeshBasicMaterial({toneMapped:false});
  const group = new T.Group();
  function rebuild(sites,height) {
    for(const mesh of group.children) mesh.dispose();
    group.clear();
    for(const q of sites) {
      const opaque=[],lit=[], h=3.6+q.id%3*.8;
      const ink='#182441',brass='#eaa565',wood='#753c48',ivory='#ffedcc', tint=q.color;
      const tmp = new T.Object3D();
      function piece(x,y,z,w,d,l,c,rx=0,ry=0,rz=0,glow=false){
        tmp.position.set(x,y,z);tmp.scale.set(w,d,l);tmp.rotation.set(rx,ry,rz);
        tmp.updateMatrix();(glow?lit:opaque).push([tmp.matrix.clone(),new T.Color(c)]);
      }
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
      for(const [pieces,mat] of [[opaque,stone],[lit,glass]]){
        const mesh=new T.InstancedMesh(cube,mat,pieces.length);
        pieces.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
        mesh.position.set(q.tx,height(q.tx,q.ty),q.ty);
        mesh.receiveShadow=mat===stone;
        group.add(mesh);
      }
    }
  }
  return {group,rebuild};
}
