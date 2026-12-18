"""Blender -b -t 4 --python-exit-code 1 -P tools/woodland.py
Set WOODLAND_SOURCE to keep the editable botanical study outside the game.
Each species has a single indexed surface. Z is height in the source.
"""
from math import pi, cos, sin, tau
from mathutils import Vector as V
from pathlib import Path
import bpy, os, sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from forest_mesh import point, radial, lathe, twig, blade, publish, up, rand

bpy.ops.wm.read_factory_settings(use_empty=True)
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

# Exposed heartwood. The thick end meets the bank, then the taproot
# surfaces twice before splitting and disappearing under the trail.
for branch in range(4):
    start=[0,.28,.46,.65][branch]
    span=[1.12,.56,.43,.39][branch]
    path=[]
    for j in range(11):
        t=j/10
        x=start+span*t
        y=.068*sin(10*x)+[0,.34,-.29,.16][branch]*t+.027*sin(18*t)*t
        z=(.036+.043*sin(11*x))*(1-.6*t)-.065*t**6
        path.append(V((x,y,z)))
    r=[.112,.068,.047,.037][branch]
    twig(path,[r*(1-.92*j/10) for j in range(11)],'694231',7)
    for k in ([-1,0,1] if not branch else [0]):
        ridge=[p+V((0,k*.65,.92-.24*abs(k)))*r*(1-.92*j/10) for j,p in enumerate(path)]
        twig(ridge[::2],[r*.13*(1-.91*j/10) for j in range(0,11,2)],['9B7042','B68856','513B24'][k+1],3)
for i in range(15):
    v=V((rand.uniform(-.13,.31),rand.uniform(-.14,.17),.012))
    r=rand.uniform(.048,.134)
    lathe(v,[(-.06,r,'312B21'),(.04,r,'485226'),(.106,r*.46,'91A648')],5,.22)
publish('Beech spur')

# Bent sedges with bronze seed heads and low, broad wood sorrel.
for i in range(22):
    a=2.4*i
    u=radial(a)
    p=u*rand.uniform(.03,.17)-up*.027
    end=p+u*rand.uniform(.05,.18)+up*rand.uniform(.13,.38)
    blade(p,end,radial(a+pi/2)*rand.uniform(.009,.022),up*.073,'355631','ACBB55' if i%4 else 'D3AC52')
    if i%7==0:
        twig([end,end+up*.082+u*.042],[.012,.003],'E7B460',4)
for i in range(5):
    p=radial(i*2.4)*.146+up*.068
    for k in range(3):
        a=k*tau/3+i
        blade(p,p+radial(a)*.086+up*.022,radial(a+pi/2)*.039,up*.014,'3D8544','97BE56')
publish('Wood sedge')

# A windfall trapped along the bank. Forked twigs, a split bark curl,
# copper beech leaves and the husks of last autumn's nuts.
twig([V((-.39,-.04,-.042)),V((-.2,.021,.036)),V((.036,.083,.041)),V((.27,.018,.006)),V((.39,0,-.046))],
     [.036,.034,.027,.015,.008],'975635',5)
twig([V((-.18,.023,.037)),V((-.067,-.105,.073)),V((.046,-.219,.02))],[.016,.013,.003],'BB884F',4)
twig([V((-.067,-.105,.073)),V((.011,-.091,.12))],[.009,.003],'E5B266',4)
for i in range(9):
    a=i*2.4
    v=radial(a)
    origin=v*rand.uniform(.086,.22)+up*.024
    blade(origin,origin+v*.126,radial(a+pi/2)*.046,up*.028,['91452B','A46927','83482C'][i%3],'EFAC46')
for i in range(2):
    p=V((i*.123,-.032,.019))
    lathe(p,[(-.022,.021,'49251B'),(.041,.043,'A85520'),(.062,.041,'693619'),(.077,.012,'BC803F')],6,.13)
publish('Windfall')

if os.getenv('WOODLAND_SOURCE'):
    for i,o in enumerate(bpy.context.scene.objects):o.location.x=i*1.25
    bpy.ops.wm.save_as_mainfile(filepath=os.environ['WOODLAND_SOURCE'])
    for o in bpy.context.scene.objects:o.location.x=0
bpy.ops.export_scene.gltf(filepath=str(Path.cwd()/'models/eclipse/woodland.glb'),
    export_materials='NONE',export_texcoords=False,export_vertex_color='ACTIVE')
