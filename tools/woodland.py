"""Blender -b -t 4 --python-exit-code 1 -P tools/woodland.py
Set WOODLAND_SOURCE to keep the editable botanical study outside the game.
Each species has a single indexed surface. Z is height in the source.
"""
from math import pi, cos, sin, tau
from mathutils import Vector as V
from pathlib import Path
from random import Random
import bpy, os

bpy.ops.wm.read_factory_settings(use_empty=True)
rand=Random(9212)
verts,faces,colors=[],[],[]

def point(p,dye,k=1):
    verts.append(tuple(p))
    colors.append(tuple(min(1,(v/255)**2.2*k) for v in bytes.fromhex(dye))+(1,))
    return len(verts)-1

def publish(name):
    m=bpy.data.meshes.new(name)
    m.from_pydata(verts,[],faces)
    m.update()
    attr=m.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='POINT')
    for i,c in enumerate(colors):attr.data[i].color=c
    for f in m.polygons:f.use_smooth=True
    ob=bpy.data.objects.new(name,m)
    bpy.context.collection.objects.link(ob)
    print(name,len(verts),'vertices',sum(len(f)-2 for f in faces),'triangles')
    verts.clear()
    colors.clear()
    faces.clear()

up=V((0,0,1))
def radial(a):
    return V((cos(a),sin(a),0))

def lathe(origin,rings,n,rough=0):
    previous=None
    for h,r,dye in rings:
        row=[]
        for j in range(n):
            v=radial(tau*j/n)
            row.append(point(origin+h*up+v*r*(1+rough*rand.uniform(-1,1)),dye,rand.uniform(.86,1.11)))
        if previous:
            for j in range(n):faces.append((previous[j-1],previous[j],row[j],row[j-1]))
        previous=row
    faces.append(tuple(row))

def twig(coords,radii,dye,sides=5):
    previous=None
    for i,(p,r) in enumerate(zip(coords,radii)):
        tangent=(coords[min(i+1,len(coords)-1)]-coords[max(0,i-1)]).normalized()
        u=tangent.cross(V((1,0,0)) if abs(tangent.x)<.85 else up).normalized()
        v=tangent.cross(u)
        ring=[point(p+r*(cos(a*tau/sides)*u+sin(a*tau/sides)*v),dye,.64+.46*i/(len(coords)-1)) for a in range(sides)]
        if previous:
            for j in range(sides):faces.append((previous[j-1],previous[j],ring[j],ring[j-1]))
        previous=ring
    faces.append(tuple(ring))

def blade(base,end,span,bend,dark,light):
    mid=(base+end)*.5
    a=point(base,dark,.62)
    b=point(mid-span+bend*.4,dark)
    c=point(mid+bend,light,.92)
    d=point(mid+span+bend*.4,dark,1.16)
    e=point(end,light)
    faces.extend([(a,b,c),(a,c,d),(b,e,c),(c,e,d)])

# Curved rachises. The youngest blades stand nearly upright near the centre.
for i in range(7):
    a=2.4*i
    u=radial(a)
    v=radial(a+pi/2)
    reach=.43-i*.032
    def stem(t):
        return reach*t*u+.035*t*t*v+up*(-.023+t*(.73-(.62-i*.065)*t))
    twig([stem(j/5) for j in range(6)],[.008,.006,.005,.004,.003,.001],'B1B655',3)
    for j in range(7):
        t=.19+.109*j
        spread=(.035+.071*sin(pi*t))*(1-.044*i)
        for side in (-1,1):
            p=stem(t+side*.014)
            q=p+spread*(v*side+.61*u+up*(.29-.36*t))
            blade(p,q,u*.021,up*.023,'256557' if j<4 else '438152','86AC51' if i%2 else 'AED265')
    blade(stem(.88),stem(1.08),v*.024,up*.013,'47874A','BAD780')
publish('Shield fern')

# Root buttress with bands of dark bark, pockets of lichens and shelves of fungus.
for i in range(5):
    a=.52*i-.37
    u=radial(a)
    p=V((-.28,0,-.001))
    v=radial(a+pi/2)
    path=[p,p+u*.15+up*.021,p+u*.28+v*.034,p+u*.39-v*.033-up*.004,p+u*.52-up*.036]
    twig(path,[.063,.055,.041,.028,.008],'60442F',6)
    twig([q+up*h for q,h in zip(path,[.061,.052,.039,.025,.007])],[.013,.011,.009,.006,.002],'887141',3)
for i in range(9):
    p=V((rand.uniform(-.4,.1),rand.uniform(-.16,.19),.021))
    r=rand.uniform(.08,.16)
    lathe(p,[(-.087,r*.74,'252B24'),(.021,r,'41453C'),(.058,r*.87,'47613C'),(.09,r*.48,'839052')],7,.22)
for i in range(4):
    p=V((-.195+i*.085,-.135-.037*sin(i*5),.077))
    h=[.099,.17,.135,.066][i]
    r=h*.39
    lathe(p,[(0,.015,'8C6240'),(h*.76,.009,'E6CB94'),(h*.77,r,'FFEBC3'),(h*.9,r*.92,'D47A2E'),(h*1.13,r*.45,'A64218')],8,.07)
publish('Mossy roots')

def starflowers(origin,h,count):
    for i in range(count):
        a=i*2.4
        u=radial(a)
        p=origin+.039*u
        q=p+u*rand.uniform(.084,.205)+up*h*rand.uniform(.51,1)
        mid=(p+q)*.5-u*.038
        twig([p,mid,q],[.009,.006,.004],'83934A',4)
        for k in range(3):
            angle=a+2.17*k
            v=radial(angle)
            blade(p,p+.17*v+up*(.094+.038*k),radial(angle+pi/2)*.039,up*.044,'184C43','72A855')
        for j in range(5):
            b=a+tau*j/5
            blade(q,q+radial(b)*.07+up*(.02+.036*cos(b-a)),radial(b+pi/2)*.025,up*.009,'CBB2C0','FFF3CD')
        lathe(q,[(.001,.021,'B95123'),(.027,.012,'FFD65A')],6)
starflowers(V((0,0,-.033)),.36,4)
publish('Winter stars')

# Thrown clay foot, glazed shoulder and two drawn handles, with a triple
# ochre slip band. These nest in the corners between firewood and steps.
lathe(V((0,0,0)),[(-.04,.16,'442221'),(.05,.171,'914731'),(.068,.162,'CF874F'),
    (.12,.168,'6B3126'),(.255,.236,'AE5036'),(.291,.239,'E7AC60'),(.302,.237,'67302A'),
    (.319,.234,'DE9E58'),(.337,.23,'224448'),(.389,.192,'396560'),(.42,.157,'284A46'),
    (.451,.165,'AB7840'),(.47,.18,'E8B668'),(.481,.177,'FFD192'),(.481,.146,'784731'),
    (.438,.143,'372128')],18)
for s in [-1,1]:
    twig([V((s*x,0,z)) for x,z in [(.166,.428),(.234,.47),(.287,.429),(.283,.35),(.224,.287)]],
         [.03,.025,.026,.026,.03],'B46643',7)
starflowers(V((0,0,.425)),.346,5)
for i in range(7):
    a=i*2.4
    u=radial(a)
    v=radial(a+pi/2)
    p=V((0,0,.436))+u*.087
    q=p+u*rand.uniform(.055,.147)+up*rand.uniform(.26,.51)
    twig([p,q],[.007,.004],'828354',4)
    for k in range(6):
        t=.71+.055*k
        blade(p.lerp(q,t),p.lerp(q,t+.078)+(-1)**k*.029*v,u*.023,up*.005,'82538E','DDADF4')
publish('Glazed posy')
# Hand lamp. Its pivot is the top of the bail so it can swing in world
# space without inheriting twist from a skinned wrist. One indexed mesh.
def hand_lamp():
    brass,bronze,iron='F1AD52','A15B2E','462D2F'
    o=V((0,0,0))
    lathe(o,[(-.484,.005,iron),(-.461,.039,brass),(-.439,.039,bronze),
             (-.415,.098,iron),(-.405,.112,brass),(-.394,.107,bronze),
             (-.378,.092,iron),(-.367,.091,brass)],8)
    lathe(o,[(-.373,.084,'FF942D'),(-.31,.093,'FFDF6C'),(-.274,.097,'FFFFD3'),
             (-.229,.1,'FFDA61'),(-.201,.102,'F0761D')],8)
    lathe(o,[(-.217,.115,bronze),(-.21,.138,brass),(-.202,.136,iron),
             (-.189,.121,bronze),(-.139,.049,iron),(-.125,.041,brass),
             (-.114,.054,bronze),(-.105,.038,brass),(-.102,.006,iron)],8)
    for i in range(8):
        a=i*pi/4
        u,v=radial(a),radial(a+pi/2)
        foot=u*.094-up*.38
        rim=u*.11-up*.21
        twig([foot,rim],[.008,.009],bronze)
        twig([rim,u*.046-up*.128],[.008,.004],brass)
        # Small leaf-shaped pierced copper panels frame the flame.
        blade(foot,foot+up*.068+u*.008,v*.031,u*.014,iron,brass)
        blade(rim,rim-up*.053,v*.022,u*.007,iron,bronze)
    loop=[V((.073*cos(j*pi/10),0,-.119+.119*sin(j*pi/10))) for j in range(11)]
    twig([V((.074,0,-.164)),*loop,V((-.074,0,-.164))],[.008]*13,brass)
    twig([V((-.05,0,-.005)),V((.05,0,-.005))],[.014,.014],iron,8)
    publish('Pilgrim lamp')
hand_lamp()

if os.getenv('WOODLAND_SOURCE'):
    for i,o in enumerate(bpy.context.scene.objects):o.location.x=i*1.25
    bpy.ops.wm.save_as_mainfile(filepath=os.environ['WOODLAND_SOURCE'])
    for o in bpy.context.scene.objects:o.location.x=0
bpy.ops.export_scene.gltf(filepath=str(Path.cwd()/'models/eclipse/woodland.glb'),
    export_materials='NONE',export_texcoords=False,export_vertex_color='ACTIVE')
