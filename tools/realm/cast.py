"""Eclipse party. Blender Z up, -Y forward. One skinned draw per outfit.
Only animation tracks, rest transforms and inverse bind matrices come from motion.json.
"""
import bpy as b, json, base64, struct, math
from mathutils import Vector
from pathlib import Path
from math import sin,cos,pi

b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
out=Path('models/eclipse/cast')
doc=json.loads(Path('tools/realm/motion.json').read_text())
data=bytearray(base64.b64decode(doc.pop('motion')))
palette=['edbd91','d6edf7','243553','122138','248899','33324e','33293b','714133','59414b','eebb5d','f2e4bd','73eaf0','8ba4bc','53415c']
materials=[]
for i,c in enumerate(palette):
    m=b.data.materials.new('Dye %02d'%i)
    m.diffuse_color=tuple((int(c[j:j+2],16)/255)**2.2 for j in (0,2,4))+(1,)
    materials.append(m)
variant=0
def piece(obj,dye,joint):
    obj.data.materials.append(materials[dye])
    obj['joint']=joint
    obj['variant']=variant
    obj['dye']=dye
    obj.name='Suit %d | %s'%(variant,doc['nodes'][doc['skins'][0]['joints'][joint]]['name'])
    for f in obj.data.polygons:f.use_smooth=len(f.vertices)<=4
    return obj
def oval(x,y,z,w,d,h,dye,joint,r=0,n=12):
    b.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(5,n//2),location=(x,y,z),rotation=(0,r,0))
    o=piece(b.context.object,dye,joint)
    o.scale=(w,d,h)
def band(x,y,z,w,d,h,dye,joint,top=1,r=0,n=12):
    b.ops.mesh.primitive_cone_add(vertices=n,radius1=1,radius2=top,depth=1,location=(x,y,z),rotation=(0,r,0))
    o=piece(b.context.object,dye,joint)
    o.scale=(w,d,h)
def cut(x,y,z,w,d,h,dye,joint,r=0):
    b.ops.mesh.primitive_cube_add(location=(x,y,z),rotation=(0,r,0))
    o=piece(b.context.object,dye,joint);o.scale=(w/2,d/2,h/2)
    for f in o.data.polygons:f.use_smooth=False
# Fitted tunic, standing collar and a belt of separate brass plates.
band(0,0,1.235,.142,.105,.31,2,2,1.12)
oval(0,0,1.457,.187,.131,.193,2,3)
band(0,.016,1.543,.185,.134,.159,2,4,1.12)
band(0,0,1.666,.076,.07,.188,0,5)
band(0,0,1.625,.134,.117,.094,4,4,.93)
band(0,0,1.672,.127,.113,.014,9,4)
for j in range(3):
    band(0,0,1.071+j*.041,.165,.125,.044,7 if j==1 else 9,1)
cut(0,-.126,1.112,.08,.018,.078,9,1,pi/4)
cut(0,-.14,1.112,.045,.012,.045,11,1,pi/4)
band(0,0,1.019,.193,.14,.133,3,1,.89)
for j in range(4):
    cut(0,-.133,1.305+j*.071,.022,.012,.022,9,3,pi/4)
for side,leg,arm in ((1,45,8),(-1,49,27)):
    x=side*.091
    oval(x,0,.859,.09,.104,.292,5,leg)
    oval(x,0,.611,.081,.086,.095,5,leg)
    band(x,0,.372,.065,.076,.483,6,leg+1,1.22)
    oval(x,-.073,.587,.069,.041,.079,12,leg+1)
    for z in (.194,.487,.523):
        band(x,0,z,.082,.095,.02,9 if z!=.487 else 4,leg+1)
    oval(x,-.03,.091,.081,.151,.083,6,leg+2)
    oval(x,-.032,.037,.085,.155,.037,3,leg+2)
    oval(x,-.137,.092,.076,.067,.047,12,leg+2)
    oval(side*.325,.063,1.59,.192,.075,.079,2,arm)
    oval(side*.477,.064,1.59,.08,.074,.074,3,arm+1)
    band(side*.608,.064,1.59,.074,.067,.269,8,arm+1,.74,side*pi/2)
    for i in range(3):
        band(side*(.528+i*.075),.064,1.59,.077-i*.005,.073-i*.005,.025,9 if i!=1 else 4,arm+1,1,side*pi/2)
    oval(side*.8,.066,1.59,.092,.054,.047,8,arm+2)
    oval(side*.784,.018,1.565,.06,.026,.024,8,arm+2,-.38*side,8)
    for i in range(4):oval(side*.889,.031+i*.024,1.587,.055-.004*i,.015,.02,8,arm+2,0,8)
    oval(side*.225,.053,1.605,.115,.12,.104,12,arm)
    band(side*.267,.055,1.594,.101,.104,.037,9,arm,1,side*1.28)
    cut(side*.091,-.122,1.533,.043,.03,.255,4,4,side*.72)
    cut(side*.098,-.14,1.557,.011,.01,.191,9,4,side*.72)
    oval(side*.183,0,1.916,.03,.03,.051,0,6)
    oval(side*.187,-.018,1.862,.016,.017,.025,9,6,n=8)
# Shape the chin and crown separately to keep the eyes and talking mouth on the surface.
oval(0,0,1.952,.194,.177,.207,0,6,n=24)
head=b.context.object
for v in head.data.vertices:
    z=v.co.z
    if z<0:
        v.co.x*=1+.17*z
        v.co.y-=.25*z*z
oval(0,.048,2.008,.213,.205,.194,1,6,n=20)
oval(0,.122,1.924,.184,.119,.143,1,6,n=16)
# Each order has a different headpiece and shoulder silhouette.
for variant in range(1,7):
    for s in (-1,1):
        if variant==1:
            for i in range(3):
                band(s*(.162+i*.025),-.081,2.122-i*.028,.033,.038,.184-i*.018,12 if i==1 else 9,6,0,s*(.4+i*.24),6)
            oval(s*.215,.048,1.646,.145,.141,.09,4,8 if s==1 else 27)
        if variant==2:
            oval(s*.186,.105,1.897,.064,.074,.18,4,6,s*.21)
            for i in range(3):oval(s*.19,-.027,1.899-.043*i,.016,.017,.028,11,6,n=8)
        if variant==3:
            band(s*.138,.044,2.182,.071,.062,.196,4,6,0,s*.32,7)
            band(s*.152,.044,2.222,.032,.029,.033,9,6,.85,s*.32)
        if variant==4:
            for i in range(3):
                cut(s*(.035+.052*i),-.18+i*.021,2.064+.017*i,.056,.027,.056,9,6,pi/4)
            cut(s*.093,-.135,1.451,.031,.025,.183,9,3,-s*.45)
        if variant==5:
            for i in range(4):
                oval(s*(.168+.018*i),-.091+i*.039,2.077+i*.013,.028,.022,.078,10,6,s*(.57+i*.16))
            cut(s*.192,-.036,1.811,.032,.02,.066,11,6,pi/4)
        if variant==6:
            for j in range(3):
                band(s*(.256+j*.032),.054,1.617-j*.013,.121-j*.011,.12-j*.011,.049,3 if j!=1 else 9,8 if s==1 else 27,.97,s*1.24)
            oval(s*.172,-.072,2.044,.051,.046,.047,9,6)
    if variant==2:
        band(0,.013,2.148,.326,.302,.034,9,6)
        band(0,.013,2.172,.336,.313,.038,2,6)
        band(0,.01,2.276,.194,.189,.206,2,6,.55,-.17)
        band(-.024,.013,2.4,.11,.112,.171,4,6,0,-.8)
    if variant==6:
        band(0,0,1.66,.173,.152,.154,4,4,1.01)
        band(0,0,1.727,.18,.158,.025,9,4)
    cut(0,-.153,1.535,.09,.031,.09,9,4,pi/4)
    cut(0,-.175,1.535,.058,.024,.058,11,4,pi/4)
b.ops.wm.save_as_mainfile(filepath=str(out.with_suffix('.blend')),compress=True)
# Pack all outfits as one indexed surface with region and outfit attributes.
pos=[];norm=[];tags=[];joints=[];weights=[];indices=[]
for o in b.context.scene.objects:
    mesh=o.data
    mesh.calc_loop_triangles()
    world=o.matrix_world
    rot=world.to_3x3().inverted().transposed()
    seen={}
    for face in mesh.loop_triangles:
        for i in face.vertices:
            v=mesh.vertices[i]
            key=(i, -1 if mesh.polygons[face.polygon_index].use_smooth else face.polygon_index)
            if key not in seen:
                seen[key]=len(pos)
                x,y,z=world@v.co
                a,c,h=(rot@(v.normal if key[1]<0 else face.normal)).normalized()
                pos.append((x,z,-y));norm.append((a,h,-c))
                tags.append((o['dye']*16,o['variant']*32,0))
                j=o['joint']
                # Blend across the tunic seams as the spine twists.
                if j in (2,3):
                    q=min(1,max(0,(z-1.1)/.145))*2
                    j=min(2,1+int(q));k=round(255*(q-(j-1)))
                else:k=0
                joints.append((j,j+1 if k else 0,0,0));weights.append((255-k,k,0,0))
            indices.append((seen[key],))
def append(rows,typ,fmt,normalized=False):
    offset=len(data)
    data.extend(b''.join(struct.pack('<'+str(len(v))+fmt,*v) for v in rows))
    view=dict(buffer=0,byteOffset=offset,byteLength=len(data)-offset)
    data.extend(bytes(-len(data)%4))
    acc=dict(bufferView=len(doc['bufferViews']),componentType={'f':5126,'B':5121,'H':5123}[fmt],type=typ,count=len(rows))
    if rows is pos:
        acc.update(min=list(map(min,zip(*rows))),max=list(map(max,zip(*rows))))
    if normalized:acc['normalized']=True
    doc['bufferViews'].append(view);doc['accessors'].append(acc)
    return len(doc['accessors'])-1
attrs=dict(POSITION=append(pos,'VEC3','f'),NORMAL=append(norm,'VEC3','f'),COLOR_0=append([(*v,255) for v in tags],'VEC4','B',True),JOINTS_0=append(joints,'VEC4','B'),WEIGHTS_0=append(weights,'VEC4','B',True))
doc['meshes']=[dict(name='Eclipse',primitives=[dict(attributes=attrs,indices=append(indices,'SCALAR','H'))])]
doc['buffers']=[dict(byteLength=len(data))]
header=json.dumps(doc,separators=(',',':')).encode()
header+=b' '*(-len(header)%4)
out.with_suffix('.glb').write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(header)+len(data),len(header),0x4e4f534a)+header+struct.pack('<II',len(data),0x004e4942)+data)
