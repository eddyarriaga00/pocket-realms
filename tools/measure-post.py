"""Blender source for the keeper's height tally, knot and practice wrappings.
Build with the 'measure-post' recipe in tools/realm/studio.py.
"""
import os,sys,bpy
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
sys.dont_write_bytecode=True
from forest_mesh import V,up,twig,faces,point,publish,blade,rand,cos,sin,tau
bpy.ops.wm.read_factory_settings(use_empty=True)
X=V((1,0,0))
F=V((0,-1,0))
O=V((0,0,0))
ink='431C26'
walnut='622B24'
red='A82A26'
old='AC5730'
brass='DF9B49'
gold='FFE599'
ivory='FFF4C9'

def line(path,r,col,n=5):
    twig(path,[r]*len(path),col,n)

def strip(a,b):
    for i in range(len(a)):
        faces.append((a[i-1],a[i],b[i],b[i-1]))

def carving(rows):
    # Octagonal cross-section, wide figured front and two narrow chamfers.
    previous=None
    for z,w,d,c in rows:
        row=[]
        for u,v in [(-.84,1),(.84,1),(1,.76),(1,-.76),(.84,-1),(-.84,-1),(-1,-.76),(-1,.76)]:
            row.append(point(X*(w*u)+F*(v*d)+up*z,c,1 if v==1 else .71))
        if previous:strip(previous,row)
        else:faces.append(tuple(reversed(row)))
        previous=row
    faces.append(tuple(previous))

def boss(p,rad,profile,n=12):
    last=None
    for h,k,c in profile:
        row=[point(p+F*h+rad*k*(X*cos(j*tau/n)+up*sin(j*tau/n)),c) for j in range(n)]
        if last:strip(last,row)
        last=row
    faces.append(tuple(last))

def nail(p,r):
    boss(p,r,[(0,1,ink),(.002,1,old),(.004,.85,gold),(.007,.52,brass)],8)

def board():
    carving([(.08,.077,.049,ink),(.205,.093,.058,walnut),(.24,.101,.066,ink),(.251,.113,.075,old),
          (.259,.116,.077,gold),(.275,.116,.077,brass),(.294,.11,.074,old),(.3,.104,.067,gold),
          (.313,.1,.063,ink),(.344,.1,.063,red),(1.37,.1,.063,red),(1.385,.1,.063,walnut),
          (1.393,.111,.07,brass),(1.407,.112,.07,gold),(1.416,.103,.068,old),
          (1.46,.106,.068,walnut),(1.472,.129,.08,old),(1.48,.131,.082,gold),
          (1.489,.121,.079,brass),(1.535,.094,.07,red),(1.589,.065,.054,walnut),
          (1.69,.009,.033,ink)])
    for s in [-1,1]:
        # Iron stays pin the board to the practice post.
        for h in [.324,1.24]:
            if s==1:line([up*h,up*h+X*.125-F*.062,up*h+X*.185-F*.32],.039,walnut,8)
        for x,r,c in [(.086,.006,brass),(.075,.003,old)]:
            line([X*x*s+F*.064+up*z for z in (.306,1.383)],r,c)
        for i in range(9):
            nail(X*(.085*s)+up*(.338+i*.125)+F*.069,.005)
    # Narrow irregular fibres under the lacquer.
    for i in range(35):
        x=rand.uniform(-.071,.071)
        z=rand.uniform(.34,1.22)
        end=min(1.375,z+rand.uniform(.045,.38))
        path=[X*(x+.0025*sin(i+j*.57))+up*(z+(end-z)*j/8)+F*.0633 for j in range(9)]
        twig(path,[.0015*sin(tau*j/16) for j in range(9)],rand.choice(['762225','CF5136','92272A']),3)
    # Hollow cuts. The bottom of each notch catches a warm reflected line.
    for i in range(12):
        z=.382+.083*i+.031*sin(i*.34)
        w=.144 if i==11 else .111 if i%3==2 else .072
        p=up*z-X*.073+F*.066
        axis=X+up*(.055*sin(i*8))
        for off,r,tint in [(0,.011,ink),(.006,.004,ivory if i==11 else 'F39855')]:
            a=p+up*off+F*(.008 if off else 0)
            twig([a,a+axis*.011,a+axis*(w-.011),a+axis*w],[.001,r,r,.001],tint,6)
        for j in range(i%3+1):
            x=.05-.012*j
            line([X*x+up*(z-.031)+F*.065,X*(x+.004)+up*(z-.017)+F*.066],.0026,brass)
    # The keyhole at the crown is carved like the sun over the kitchen door.
    p=up*1.522+F*.08
    boss(p,.064,[(0,1,ink),(.004,1,brass),(.008,.95,gold),(.011,.84,old),(.013,.75,'412434')],20)
    for j in range(12):
        a=tau*j/12
        v=X*cos(a)+up*sin(a)
        blade(p+F*.016,p+v*(.045 if j%2 else .059)+F*.016,F.cross(v)*.008,F*.008,old,gold)
    nail(p+F*.025,.016)
    peg=X*.078+up*1.28
    boss(peg,.031,[(.055,1.16,old),(.072,1.12,gold),(.079,.51,walnut),(.153,.52,brass),
                       (.157,.78,gold),(.165,.82,old),(.174,.47,gold)])
    for i in range(3):
        path=[peg+(X*cos(j*.25)+up*sin(j*.25))*.022+F*(.099+i*.017+j*.00017) for j in range(27)]
        line(path,.009,'ED3731' if i%2 else '981826',7)
    publish('TwelveWinters')

def ties():
    for s in [-1,1]:
        # Separate pivot at the peg. Two lengths, plied yarn and worn tassels.
        def center(t):
            return X*(t*(.038+s*.033)+.009*sin(6*t)) -up*(t*(.229+s*.041))+F*(.012+.012*sin(t*5))
        for j in range(3):
            path=[center(i/36)+.004*(X*cos(i*.80+j*tau/3)+F*sin(i*.80+j*tau/3)) for i in range(37)]
            line(path,.0048,['9C1522','FF5134','E52629'][j],5)
        p=center(1)
        line([p+up*.007,p-up*.013],.012,brass,8)
        for j in range(6):
            u=X*cos(j*tau/6)+F*sin(j*tau/6)
            twig([p,p-up*.024+u*.008,p-up*rand.uniform(.045,.06)+u*.018],[.003,.006,.001],red if j%2 else 'F75B38')
    publish('KnotFringe')

def practice():
    # Follow the decagonal straw core. The lower three bands are kept
    # clear so a successful stroke can open a visible seam.
    for i,h in enumerate([.651,1.044,1.071,1.098,1.392,1.419,1.445]):
        path=[(X*sin(j*tau/10)+F*cos(j*tau/10))*.265+up*h for j in range(11)]
        line(path,.014,walnut if i%2 else '9E5637',7)
        for j in range(10):
            a,b=path[j:j+2]
            for k in range(6):
                p=a.lerp(b,(k+.5)/6)
                u=(b-a).normalized()
                v=up.cross(u)
                line([p-u*.008+up*.012-v*.003,p-v*.015,p+u*.008-up*.012-v*.003],.0035,'FFC277',4)
    for s in [-1,1]:
        # Thread the two hanging targets to the crossbar.
        for x in [.487,.523,.559,.595]:
            line([X*s*x+F*.115+up*1.276,X*s*x+F*.116+up*1.381,
                  X*s*x-F*.116+up*1.381,X*s*x-F*.116+up*1.276],.009,'AE5F37')
        for x in [.465,.641]:
            for h in [.84,.95,1.16,1.266]:
                nail(X*s*x+up*h+F*.119,.012)
    publish('PracticeBindings')

board()
ties()
practice()
if os.getenv('RULE_SOURCE'):
    bpy.data.objects['TwelveWinters'].location=(-.313,-.261,0)
    bpy.data.objects['KnotFringe'].location=(-.235,-.401,1.28)
    bpy.ops.wm.save_as_mainfile(filepath=os.environ['RULE_SOURCE'])
    for ob in bpy.context.scene.objects:ob.location=O
bpy.ops.export_scene.gltf(filepath=str(Path(os.getenv('REALM_PROP_STAGE','models/eclipse'))/'measure-post.glb'),
    export_materials='NONE',export_texcoords=False,export_vertex_color='ACTIVE')
