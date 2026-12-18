"""blender -b --factory-startup --python-exit-code 1 -P tools/blanket-bell.py
Optional BELL_SOURCE points to a private .blend path.
"""
import os,sys,bpy
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
sys.dont_write_bytecode=True
from forest_mesh import V,up,point,faces,blade,publish,twig,lathe,rand,cos,sin,tau
bpy.ops.wm.read_factory_settings(use_empty=True)
X=V((1,0,0))
Z=up
F=V((0,-1,0))
O=V((0,0,0))
gold='FFE293'
brass='D68D3F'
bronze='854422'
ink='462534'
wine='862538'
rust='BD3333'
def radial(a):return X*sin(a)+F*cos(a)
def turn(center,profile,n=48):
    # Closed revolving profiles. Keep the dark inner throat separate
    # from the brightly burnished wire rolled over the lower rim.
    first=None
    for r,y,dye in profile:
        row=[point(center+Z*y+radial(j*tau/n)*r,dye,rand.uniform(.87,1.11)) for j in range(n)]
        if first is None:first=row
        else:
            for j in range(n):faces.append((last[j-1],last[j],row[j],row[j-1]))
        last=row
    for j in range(n):faces.append((last[j-1],last[j],first[j],first[j-1]))

def ring(r,y,w,dye,n=40):
    turn(O,[(r-w,y,dye),(r,y-w,dye),(r+w,y,dye),(r,y+w,dye)],n)

def tether():
    # Thread twisted around a darker core and tied under a brass sleeve.
    twig([O,-.156*Z],[.004,.004],wine,7)
    for s in [-1,1]:
        path=[-.146*Z*i/44+s*.0037*radial(i*.84) for i in range(45)]
        twig(path,[.0017]*45,rust if s>0 else '532035',4)
    lathe(O,[(-.158,.009,bronze),(-.153,.01,gold),(-.136,.008,brass),(-.131,.011,gold)],12)
    for i in range(3):ring(.009,-.137-i*.006,.0015,bronze,12)
    path=[-.174*Z+.018*(X*cos(tau*i/28)+Z*sin(tau*i/28)) for i in range(29)]
    twig(path,[.004]*29,gold,7)
    # A flattened cloth strip with a brighter selvedge and a notched tail.
    for s in [-1,1]:
        path=[V((s*x,-f,h)) for x,h,f in [(0,-.143,.018),(.024,-.131,.014),(.047,-.126,.009),
          (.058,-.131,.004),(.057,-.149,.004),(.046,-.156,.007),(.019,-.152,.01),
          (.004,-.144,.011),(.032,-.171,.008),(.069,-.197,.003),(.081,-.216,-.008),
          (.092,-.254,-.014),(.085,-.281,-.022),(.093,-.308,-.026)]]
        for _ in range(2):
            path=[path[0]]+[a.lerp(b,f) for a,b in zip(path,path[1:]) for f in (.25,.75)]+[path[-1]]
        for i,p in enumerate(path):
            d=path[min(len(path)-1,i+1)]-path[max(i-1,0)]
            span=d.cross(F).normalized()*(.007+.006*i/len(path))
            row=[]
            for j in range(7):
                u=j/3-1
                v=p+span*u+F*(.003*sin(i*.21+u*2))
                if i==len(path)-1:v+=Z*(.012*(1-abs(u)))
                row.append(point(v,[gold,wine,'A82E3F','C33F4A','972334',wine,'EDAE60'][j],.87+.21*sin(i)))
            if i:
                for k in range(6):faces.append((last[k],last[k+1],row[k+1],row[k]))
            last=row
    lathe(F*.018,[(-.155,.009,wine),(-.148,.013,rust),(-.142,.013,'DF5A45'),(-.135,.01,wine)],10)
    publish('WovenTie')

def shell():
    turn(O,[(.001,-.025,bronze),(.028,-.026,'77341A'),(.044,-.044,'A25B2E'),
        (.053,-.089,'965225'),(.074,-.148,'A05821'),(.083,-.166,'B77735'),
        (.094,-.168,gold),(.099,-.164,gold),(.098,-.158,brass),(.092,-.151,'B36932'),
        (.077,-.128,'E6B052'),(.064,-.095,'CB8234'),(.055,-.057,'B97630'),
        (.052,-.032,'F3B955'),(.042,-.013,'D79643'),(.025,-.003,gold),(.001,0,bronze)])
    for r,y,w,c in [(.097,-.162,.0032,gold),(.091,-.15,.0016,ink),(.087,-.143,.002,gold),
        (.081,-.135,.0013,bronze),(.078,-.128,.0016,gold),(.054,-.043,.002,gold),
        (.053,-.037,.0015,bronze),(.052,-.032,.0023,gold),(.029,-.005,.0025,gold)]:
        ring(r,y,w,c,48)
    for i in range(32):
        a=tau*i/32
        d=radial(a)
        # Two alternating engraved chevrons on the skirt.
        twig([radial(a-.082)*.081-.131*Z,d*.085-.138*Z,radial(a+.082)*.081-.131*Z],
            [.0009,.0016,.0009],bronze if i%2 else gold,4)
    # Follow the taper of the casting. Angular coordinates keep the eight
    # sunbursts attached as the viewer turns the bell.
    def skin(a,h,lift=0):
        y=-.086+h
        r=.064-(y+.095)*.237 if y>-.095 else .064-(y+.095)*.394
        return radial(a)*(r+.0015+lift)+Z*y
    for i in range(8):
        a=tau*i/8
        for j in range(8):
            angle=j*tau/8
            size=.017 if j%2 else .022
            u=sin(angle)*size
            v=cos(angle)*size*1.44
            start=skin(a+u*3,v*.19)
            end=skin(a+u*15,v)
            mid=skin(a+u*8,v*.58)
            span=(radial(a+tau/4)*cos(angle)-Z*sin(angle))*.0046
            blade(start,end,span,mid-(start+end)*.5+radial(a)*.002,bronze,gold)
        for j in range(4):
            phi=j*tau/4
            def vertex(t):return skin(a+.115*sin(t),.010*cos(t),.001)
            faces.append((point(vertex(phi),wine),point(vertex(phi+tau/4),wine),
                point(skin(a,0,.006),['FF9940','D44431','7A1825','FFCB6E'][j])))
        # Paired scrollwork on the shoulders.
        for s in [-1,1]:
            twig([skin(a+s*(.09+.068*k),.038-.00094*k*k) for k in range(5)],
                [.001,.0013,.0015,.0016,.001],gold,4)
    publish('BlanketCup')
    twig([O,-.115*Z,-.139*Z],[.004,.003,.005],bronze,8)
    lathe(O,[(-.173,.003,bronze),(-.168,.013,brass),(-.156,.019,bronze),
             (-.148,.019,'A45D31'),(-.139,.012,gold),(-.136,.004,brass)],14)
    publish('Tongue')

def cage():
    # Paired lancets flank the wick. Their scrolls end outside the sweep
    # of the suspended bell. Keep the side bars visible from the road.
    for side in [-1,1]:
        for k in range(3):
            base=side*X*.193+F*.216
            h=[1.893,2.217,2.354][k]
            lathe(base,[(h-.021,.022,bronze),(h-.012,.029,brass),(h-.008,.031,gold),
                (h+.007,.026,bronze),(h+.013,.029,gold),(h+.022,.019,brass)],10)
        twig([base+h*Z for h in [1.814,2.198,2.325,2.365]], [.013,.012,.015,.017],ink,8)
        for j in range(2):
            chain=[]
            for i in range(18):
                a=i*.32
                r=.052-.0023*i
                chain.append(X*side*(.145+r*cos(a))+Z*(1.989+.151*j+r*sin(a))+F*.208)
            twig(chain,[.009-i*.00029 for i in range(18)],brass,5)
        for k in range(2):
            p=F*.208+X*side*.18+Z*(2.005+.158*k)
            blade(p,p+X*side*.039+Z*.056,X*.019,F*.009,bronze,gold)
            blade(p,p-X*side*.052+Z*.069,X*.016,F*.007,bronze,gold)
        path=[X*side*(.183*(1-i/18))+F*(.213+.051*sin(i/18*1.57))+Z*(2.231+.134*(1-(1-i/18)**3)) for i in range(19)]
        twig(path,[.014]*19,'4C2D28',6)
        twig([v+F*.011+Z*.002 for v in path],[.005]*19,gold,5)
    for j in range(17):
        a=(j-8)*.142
        u=radial(a)
        tip=u*.316+Z*1.819
        blade(tip,tip+.082*Z-u*.042,u.cross(up)*.021,u*.007,bronze,gold)
    for y,r,w,dye in [(1.775,.314,.006,gold),(1.827,.321,.005,bronze),(2.372,.336,.006,brass)]:
        ring(r,y,w,dye,32)
    publish('KeeperCage')

tether()
shell()
cage()
if os.getenv('BELL_SOURCE'):
    bpy.data.objects['WovenTie'].location=(0,-.331,2.31)
    bpy.data.objects['BlanketCup'].location=(0,-.331,2.12)
    bpy.data.objects['Tongue'].location=(0,-.331,2.095)
    bpy.ops.wm.save_as_mainfile(filepath=os.environ['BELL_SOURCE'])
    for ob in bpy.context.scene.objects:ob.location=O
bpy.ops.export_scene.gltf(filepath=str(Path(os.getenv('REALM_PROP_STAGE','models/eclipse'))/'blanket-bell.glb'),export_materials='NONE',
    export_texcoords=False,export_vertex_color='ACTIVE')
