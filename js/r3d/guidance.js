import * as T from 'three';

const MAX_ARROWS = 28, MAX_POINTS = 96;
const WALK = {width:.115, step:1.55, start:1.25, range:32, size:.87};
const DRIVE = {width:.21, step:2.35, start:2.5, range:55, size:1.42};

function beamTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0,0,0,128);
  gradient.addColorStop(0,'rgba(255,255,255,0)');
  gradient.addColorStop(.6,'rgba(255,255,255,.5)');
  gradient.addColorStop(1,'rgba(255,255,255,1)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,4,128);
  return new T.CanvasTexture(canvas);
}

// Keep the road geometry separate from the pulse animation. The route
// planner replaces the path on a reroute and trims its front as we travel.
export function createGuidance(scene, glowTex, gy, TS, liveUpload) {
  // One instanced mesh for all ground arrows. Local -Z is the tip.
  const arrowShape = new T.Shape();
  arrowShape.moveTo(0,0.55);
  for (const [x,y] of [[0.62,-0.06],[0.62,-0.44],[0,-0.05],[-0.62,-0.44],[-0.62,-0.06],[0,0.55]]) arrowShape.lineTo(x,y);
  const upAxis = new T.Vector3(0,1,0);
  const trailM = new T.InstancedMesh(new T.ShapeGeometry(arrowShape).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({color:0x54ffe2, transparent:true, depthWrite:false, fog:false, side:T.DoubleSide, toneMapped:false}), MAX_ARROWS);
  trailM.frustumCulled = false; trailM.count = 0; trailM.renderOrder = 3; scene.add(trailM);

  const beacon = new T.Group(), beamTex = beamTexture();
  const light = {transparent:true, depthWrite:false, fog:false, toneMapped:false};
  const column = {...light, map:beamTex, side:T.DoubleSide};
  const beamMat = new T.MeshBasicMaterial({...column, color:0x9ff7ea});
  const beam = new T.Mesh(new T.CylinderGeometry(.2,.34,18,16,1,true).translate(0,9,0),beamMat);
  const core = new T.Mesh(new T.CylinderGeometry(.05,.08,18,8,1,true).translate(0,9,0),
    new T.MeshBasicMaterial({...column, color:0xffffff}));
  const ringM = new T.Mesh(new T.RingGeometry(.45,.6,40).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({...light, color:0x9ff7ea}));
  const pool = new T.Mesh(new T.PlaneGeometry(1.6,1.6).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({...light, color:0x9ff7ea, map:glowTex}));
  ringM.position.y = pool.position.y = .06;
  beacon.add(beam,core,ringM,pool);
  beacon.visible = false;
  beacon.renderOrder = 3;
  scene.add(beacon);

  // One reusable strip under the chevrons, following the local ground height.
  const stripData = new Float32Array(MAX_POINTS*6), stripGeo = new T.BufferGeometry(), stripIdx=[];
  stripGeo.setAttribute('position',new T.BufferAttribute(stripData,3).setUsage(T.DynamicDrawUsage));
  for(let i=0;i<2*(MAX_POINTS-1);i+=2) stripIdx.push(i,i+1,i+2,i+1,i+3,i+2);
  stripGeo.setIndex(stripIdx);
  const strip = new T.Mesh(stripGeo,new T.MeshBasicMaterial({transparent:true,opacity:.52,depthWrite:false,side:T.DoubleSide,toneMapped:false}));
  strip.frustumCulled=false; strip.renderOrder=2; scene.add(strip);
  const uploadStrip = liveUpload(stripGeo.attributes.position);
  const uploadArrows = liveUpload(trailM.instanceMatrix.setUsage(T.DynamicDrawUsage));
  function paintStrip(pts) {
    let count=0, length=0;
    const {width,range} = mode;
    for(let i=0;i<pts.length && count<MAX_POINTS;i++) {
      const [x,z]=pts[i], a=pts[Math.max(i-1,0)], b=pts[Math.min(i+1,pts.length-1)];
      length+=Math.hypot(x-a[0],z-a[1]);
      if(length>range) break;
      const dx=b[0]-a[0], dz=b[1]-a[1], scale=width/(Math.hypot(dx,dz)||1), y=gy(x*TS,z*TS)+.105;
      const k=count++*6;
      stripData[k]=x-dz*scale; stripData[k+1]=y; stripData[k+2]=z+dx*scale;
      stripData[k+3]=x+dz*scale; stripData[k+4]=y; stripData[k+5]=z-dx*scale;
    }
    stripGeo.setDrawRange(0,Math.max(0,count-1)*6);
    uploadStrip(count * 6);
  }

  const arrows = Array.from({length:MAX_ARROWS}, () => ({
    position: new T.Vector3(), rotation: new T.Quaternion(), along: 0
  }));
  const matrix = new T.Matrix4(), scale = new T.Vector3();
  let lastPath, lastLength, lastTerrain, mode, count = 0;

  function placeArrows(pts) {
    const {step,start,range} = mode;
    count = 0;
    let walked = 0;
    for (let i=1; i<pts.length && count<MAX_ARROWS; i++) {
      const [ax,az] = pts[i-1], [bx,bz] = pts[i];
      const length = Math.hypot(bx-ax, bz-az);
      if (!length) continue;
      const first = walked < start ? start-walked : (step-(walked-start)%step)%step;
      for (let s=first; s<length && count<MAX_ARROWS; s+=step) {
        const along = walked+s;
        if (along > range) return;
        const f = s/length, x = ax+(bx-ax)*f, z = az+(bz-az)*f;
        const arrow = arrows[count++];
        arrow.along = along;
        arrow.position.set(x, gy(x*TS,z*TS)+.16, z);
        arrow.rotation.setFromAxisAngle(upAxis, Math.atan2(ax-bx,az-bz));
      }
      walked += length;
      if (walked > range) break;
    }
  }

  function draw(t, route, player, terrain) {
    beacon.visible = strip.visible = false;
    trailM.count = 0;
    if (!route) {
      lastPath = lastTerrain = null;
      return;
    }
    const {mark,pts} = route;
    const distance = Math.hypot(mark.x-player.x/TS,mark.y-player.y/TS);
    const f=player.stats?.lostForest;
    const story=f?.campaign&&!f.done;
    beam.visible=core.visible=!story;
    const tint = mark.quest ? 0xffc343 : 0x28ffe3;
    beamMat.color.set(tint);
    ringM.material.color.set(tint);
    strip.material.color.set(tint);
    if (distance > 2) {
      beacon.visible = true;
      beacon.position.set(mark.x,gy(mark.x*TS,mark.y*TS),mark.y);
      const pulse = (t*.7)%1;
      ringM.scale.setScalar(.6+pulse*1.6);
      ringM.material.opacity = .9*(1-pulse);
      beamMat.opacity = .55+Math.sin(t*3)*.12;
      beam.rotation.y = t*.4;
    }
    if (!pts || pts.length<2) {
      lastPath = lastTerrain = null;
      return;
    }
    const travel = player.car ? DRIVE : WALK;
    if (lastPath!==pts || lastLength!==pts.length || mode!==travel || lastTerrain!==terrain) {
      mode = travel;
      paintStrip(pts);
      placeArrows(pts);
      lastPath = pts;
      lastLength = pts.length;
      lastTerrain = terrain;
    }
    strip.visible = !story && stripGeo.drawRange.count>0;
    trailM.material.color.set(mark.quest ? 0xffe792 : 0xa3fff8);
    for (let i=0; i<count; i++) {
      const {position,rotation,along} = arrows[i];
      const wave = .5+.5*Math.sin(t*5-along*.9);
      const sc = (.75+wave*.45)*(1-along/mode.range*.5);
      scale.setScalar(sc*mode.size*(story?.68:1));
      trailM.setMatrixAt(i,matrix.compose(position,rotation,scale));
    }
    trailM.count = count;
    uploadArrows(count*16);
    trailM.material.opacity = .75+Math.sin(t*2.4)*.12;
  }
  function debug() {
    return {strip:strip.visible ? stripGeo.drawRange.count : 0, vis:beacon.visible,
      n:trailM.count, pos:beacon.position.toArray()};
  }
  return {draw,debug};
}
