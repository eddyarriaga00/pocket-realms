"""blender -b --factory-startup --python-exit-code 1 -P tools/waymark.py
WAYMARK_SOURCE optionally preserves the editable private study.
"""
import os,sys,bpy
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
sys.dont_write_bytecode=True
from forest_mesh import V,up,radial,lathe,twig,point,faces,blade,publish,rand,tau,cos,sin
bpy.ops.wm.read_factory_settings(use_empty=True)
x=V((1,0,0))
front=V((0,-1,0))
origin=V((0,0,0))
brass='D09446'
edge='FFDC83'
dark='53301E'
# A weather-beaten hazel peg split at the crown.
lathe(origin,[(-.27,.056,'402118'),(-.15,.064,'63311F'),(.12,.049,'884422'),
    (.23,.053,'A05C34'),(.245,.047,'FFBB61'),(.246,.029,'CC8E46'),(.247,.012,'EAB462')],11,.075)
for i in range(32):
    v=radial(tau*i/32)
    a=rand.uniform(-.18,.05)
    twig([h*up+v*r for h,r in [(a,.061),(a+.09,.056),(.221,.051)]],
         [.0015,.002,.0006],['A97042','613728','C88642'][i%3],3)
for i in range(3):
    z=.206-.022*i
    lathe(origin,[(z,.054,'49221A'),(z+.006,.055,'E7A05D')],12)
# A frayed ribbon, hem and individual loose threads.
for side in [-1,1]:
    pos=front*.016+up*.118
    a=[]
    for j in range(10):
        t=j/9
        p=pos+side*x*(.043+.088*t+.011*sin(t*6))+up*(-.211*t+.052*sin(4*t))+front*(.015*sin(t*8)+.024)
        a.append(p)
    for i,p in enumerate(a):
        row=[]
        for k in range(5):
            u=k/4
            row.append(point(p+(u-.5)*x*.065+front*.008*sin(u*7+i*.6)+
                (up*.026*(1-abs(u*2-1)) if i==9 else origin),['ED9758','80212A','C03139','981F2C','E98F4B'][k]))
        if i:
            for j in range(4):faces.append((prev[j],prev[j+1],row[j+1],row[j]))
        prev=row
    for j in [-1,1]:
        p=a[-1]+j*x*.027
        twig([p,p-up*.019+side*x*.006,p-up*.033], [.003,.002,.001],'AA3943',3)
# Braided hanging cord. All dimensions local to the tilted stake.
for side in [-1,1]:
    path=[front*(.042+.058*i/9)+x*side*(.044-.035*i/9)+up*(.145-.049*i/9+.009*sin(i*.64)) for i in range(10)]
    twig(path,[.005]*len(path),'855529')
    # Two twisted flax plies, sampled along the hanging loop.
    for phase in [0,tau*.5]:
        silk=[]
        for j in range(37):
            i=j/4
            c=path[min(8,int(i))].lerp(path[min(9,int(i)+1)],i-int(i) if j<36 else 1)
            silk.append(c+.0045*(up*cos(phase+j*1.1)+front*sin(phase+j*1.1)))
        twig(silk,[.0021]*len(silk),'ECC883',4)
publish('Hazel')
# Pendant pivots through the hanger. Twelve stamped teeth along the edge.
p=-up*.09
def band(r,y,dye,w=.003,n=24):
    path=[p+front*y+r*(x*cos(i*tau/n)+up*sin(i*tau/n)) for i in range(n+1)]
    twig(path,[w]*len(path),dye,5)
for side in [-1,1]:
    n=24
    rings=[]
    for r,y,dye in [(.079,0,dark),(.078,.006,brass),(.074,.009,edge),(.067,.009,'B16A33'),(.064,.007,'713523'),(.06,.007,'925026')]:
        row=[]
        for j in range(n):
            v=x*cos(tau*j/n)+up*sin(tau*j/n)
            row.append(point(p+r*v+y*side*front,dye,rand.uniform(.73,1.22)))
        if rings:
            for j in range(n):faces.append((rings[-1][j-1],rings[-1][j],row[j],row[j-1]))
        rings.append(row)
    faces.append(tuple(row))
    band(.056,side*.008,'D9984B',.0014)
    band(.051,side*.008,'57301B',.001)
    # Stamp the marks into the metal between the hour teeth.
    for j in range(12):
        a=(j+.5)*tau/12
        v=x*cos(a)+up*sin(a)
        perp=x*sin(a)-up*cos(a)
        c=p+v*.066+front*.009*side
        twig([c-perp*.007-v*.002,c+v*.003,c+perp*.007-v*.002],[.001,.0018,.001],'5B311E',4)
    for j in range(12):
        v=x*cos(tau*j/12)+up*sin(tau*j/12)
        twig([p+side*front*.009+v*r for r in [.062,.071]],[.0026,.0018],edge,4)
# One star pointing toward the latch on the front.
for i in range(8):
    a=i*tau/8
    v=x*cos(a)+up*sin(a)
    span=x*sin(a)-up*cos(a)
    c=p+front*.01
    blade(c,c+v*(.048 if i%2==0 else .031),span*.011,front*.005,brass,edge)
    a+=tau/16
    v=x*cos(a)+up*sin(a)
    twig([c+.034*v,c+.04*v,c+.046*v],[.0007,.0016,.0007],'F5B74A',4)
# The child scratched a second, crooked star next to Elias's on the back.
for side in [-1,1]:
    c=p+side*x*.023+side*up*.009-front*.011
    path=[]
    for i in range(9):
        a=i*tau/8
        r=(.025 if i%2==0 else .008)*(rand.uniform(.58,1.23) if side<0 else 1)
        path.append(c+r*(x*cos(a)+up*sin(a)))
    twig([v-up*.001 for v in path],[.0029]*len(path),dark,5)
    twig([v-front*.001 for v in path],[.00165]*len(path),edge,5)
twig([p+up*.074,up*.001],[.011,.007],brass,8)
publish('HearthToken')
if os.getenv('WAYMARK_SOURCE'):
    bpy.data.objects['HearthToken'].location=(0,-.1,.096)
    bpy.ops.wm.save_as_mainfile(filepath=os.environ['WAYMARK_SOURCE'])
    bpy.data.objects['HearthToken'].location=origin
bpy.ops.export_scene.gltf(filepath=str(Path(os.getenv('REALM_PROP_STAGE','models/eclipse'))/'waymark.glb'),export_materials='NONE',
    export_texcoords=False,export_vertex_color='ACTIVE')
