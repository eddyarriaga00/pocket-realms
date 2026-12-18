"""Blender -b -t 4 --python-exit-code 1 -P tools/resin.py
Save an optional private study with RESIN_SOURCE. Local east faces the trail.
"""
import os, sys, bpy
from math import sin, cos, tau, pi
from mathutils import Vector as V
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from forest_mesh import point, faces, lathe, twig, blade, publish, radial, up, rand

bpy.ops.wm.read_factory_settings(use_empty=True)

# A split larch. Cut through the same asymmetric boundary at each level
# so the growth rings meet the bark along the whole edge of the wedge.
N=32
def contour(i,r,z):
    a=(i%N)*tau/N-.99
    u=radial(a)
    shape=1+.056*sin(5*a)+.037*cos(7*a)+.031*sin(11*a)
    return u*(r*shape)+up*(z+r*(.09*cos(3*a)-.12*sin(a)))

def strip(first,second):
    for a,b,c,d in zip(first,first[1:],second,second[1:]):
        faces.append((a,b,d,c))

def timber(name,material):
    ob=publish(name)
    mat=bpy.data.materials.new(material)
    mat.diffuse_color=(1,1,1,1)
    mat.metallic=0
    mat.roughness=.89
    ob.data.materials.append(mat)
    return ob

base=[]
for h,r in [(-.21,.62),(.11,.579),(.39,.47),(.83,.431),(1.01,.407)]:
    row=[point(contour(i,r,h),'EDD3A6',.65+.29*sin(i*2.47)+.27*h) for i in range(N+1)]
    if base:strip(base,row)
    base=row
# Back the axe scar with pale sapwood. Deep grooves run from the cut into
# the roots, leaving a gap in front for the amber.
for i in range(N):
    if 0<=i<=3:continue
    a=tau*i/N-.99
    u=radial(a)
    height=rand.uniform(.73,.99)
    twig([contour(i,r,z)+.002*u for r,z in [(.58,.075),(.467,.37),(.444,.58),(.411,height)]],
        [.041,.019,.023,.011],'D7B290' if i%3 else 'A88969',4)
timber('Larch','925032')
for j in range(8):
    a=j*tau/8+.064*sin(j*4)
    u,v=radial(a),radial(a+pi/2)
    span=rand.uniform(.74,1.06)
    shape=[u*.362+up*.65,u*.49+up*.265,u*.665+v*.06+up*.094,u*span-up*.061]
    twig(shape,[.075,.137,.104,.035],'E1D6AB',7)
    twig([p+up*h for p,h in zip(shape,[.018,.089,.08,.02])],[.019,.029,.018,.005],'FFF8C4',4)
timber('Buttress','733822')

# Twelve dwarf rings and a tapered radial check. Off-centre pith.
previous=[]
for j in range(13):
    for r,c in [(.405-.031*j,'955132'),(.392-.031*j,'E2AE65')]:
        row=[]
        for i in range(N+1):
            p=contour(i,r,1.017)+V((.057,.033,0))*(1-r/.405)
            row.append(point(p,c,rand.uniform(.87,1.04)))
        if previous:strip(previous,row)
        previous=row
faces.append(tuple(previous[:-1]))
for i in [0,13,25]:
    p=contour(i,.403,1.023)
    q=contour(i,.115,1.023)+V((.034,.027,0))
    v=radial(i*tau/N-.99+pi/2)
    faces.append(tuple(point(a,'351F23') for a in (p-v*.022,p+v*.022,q)))
for j in range(7):
    a=j*.43+.54
    p=contour((a+.99)*N/tau,.389,.972)
    twig([p,p+up*rand.uniform(.069,.23)-radial(a)*.018],[.039,.002],'B37843',4)
for i in range(5):
    path=[contour(i*.74,.439,.93),contour(i*.74,.462,.79),contour(i*.74,.482,.59),contour(i*.74,.51,.36)]
    twig(path,[.012,.048,.052,.009],'B86731' if i%2 else 'DC9950',4)
# Fine, hardened runs around the edge of the exposed heartwood.
for i in range(8):
    u=radial(-.99+i*.085)
    h=.84+.046*sin(i*4)
    twig([u*.454+up*h,u*.494+up*(h-.21),u*.541+up*(.29+.15*cos(i*7))],
         [.004,.014,.003],'FCA232' if i%2 else 'A34E1A',4)
# Shelf fungi and loose scales of bark around the foot.
for i in range(6):
    a=-1.94+.27*sin(i*4) if i<4 else .29+.23*sin(i*4)
    h=.26+i*.106
    p=radial(a)*(.57-h*.094)+up*h
    r=.18-i*.017
    lathe(p,[(-.041,.047,'AC875A'),(-.004,r,'FFE0A8'),(.019,r*.97,'DA7630'),(.048,r*.66,'93412A'),(.056,.035,'71311D')],10,.09)
for i in range(25):
    a=rand.random()*tau
    u=radial(a)
    p=u*rand.uniform(.56,.77)-up*.055
    lathe(p,[(0,.105,'31261C'),(.107,.086,'566129'),(.146,.051,'859239')],5,.23)
    if i%3==0:
        for j in range(4):
            v=radial(a+j*1.73)
            blade(p+up*.13,p+up*rand.uniform(.19,.31)+v*.125,v.cross(up)*.052,up*.041,'416335','C4BE63')
timber('Heartwood','Larch cut')
for j in range(5):
    a=-.99+.74*j*tau/N
    h=[.72,.52,.61,.34,.78][j]
    p=radial(a)*(.568-.105*h)+up*h
    r=.05 if j%2 else .068
    lathe(p,[(-.077,.009,'AC4610'),(-.024,r,'E77513'),(.019,r*.95,'FFBD30'),(.063,r*.57,'FFFAB0'),(.114,.008,'D97B15')],7)
timber('PitchDrops','Amber')
if os.getenv('RESIN_SOURCE'):
    bpy.ops.wm.save_as_mainfile(filepath=os.environ['RESIN_SOURCE'])
bpy.ops.export_scene.gltf(filepath=str(Path.cwd()/'models/eclipse/resin.glb'),export_materials='EXPORT',
    export_texcoords=False,export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_active_vertex_color_when_no_material=True)
