"""blender -b --factory-startup --python-exit-code 1 -P tools/winter-gifts.py"""
import bpy,os,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
sys.dont_write_bytecode=True
from forest_mesh import V,up,point,faces,blade,publish,twig,rand,cos,sin,tau
bpy.ops.wm.read_factory_settings(use_empty=True)
X=V((1,0,0))
F=V((0,-1,0))
gold='FFE192'
bronze='AB6738'
dark='163844'
thread='EAB871'

def tube(path,r,dye,n=5):
    twig([V(p) for p in path],[r]*len(path),dye,n)

def surface(rows,wrap=True):
    for a,b in zip(rows,rows[1:]):
        for j in range(0 if wrap else 1,len(a)):
            faces.append((a[j-1],a[j],b[j],b[j-1]))

def oval(center,rx,ry,rz,color,n=10,m=6):
    rows=[]
    for i in range(m+1):
        b=tau*(i/m-.5)*.5
        rows.append([point(V(center)+V((rx*cos(a)*cos(b),ry*sin(a)*cos(b),rz*sin(b))),color,.85+.15*sin(b))
                     for a in (tau*j/n for j in range(n))])
    surface(rows)

def wool(cx,cy,profile,n,fold):
    rows=[]
    for h,w,d,dx,dye in profile:
        row=[]
        for j in range(n):
            a=tau*j/n
            q=sin(7*a+3*h)+.44*sin(11*a-2*h)
            k=1+q*fold
            v=(cx+dx+w*cos(a)*k,cy+d*sin(a)*k,h+fold*.085*q)
            row.append(point(v,dye,(.9+.145*q)*rand.uniform(.93,1.07)))
        rows.append(row)
    surface(rows)
    faces.append(tuple(reversed(rows[0])))
    faces.append(tuple(rows[-1]))

def coat():
    c=.385
    # Wool loop folded over the hook, lining and rumpled back of the hood.
    tube([(c,-.12,1.33),(c-.033,-.068,1.468),(c,-.025,1.512),(c+.03,.038,1.482),(c,.037,1.31)],.012,thread)
    wool(c,-.061,[(1.186,.111,.1,0,dark),(1.307,.136,.116,0,'105060'),
        (1.384,.114,.091,0,'33877E'),(1.408,.068,.07,0,'539985'),(1.409,.052,.049,0,dark)],36,.05)
    wool(c,-.078,[(.744,.195,.101,0,dark),(.751,.2,.104,0,thread),(.759,.202,.103,0,'BC7943'),
        (.769,.199,.101,0,'144651'),(.792,.197,.1,0,'245967'),(.797,.196,.101,0,thread),
        (.803,.194,.1,0,'265C66'),(.851,.18,.09,0,'297272'),(.987,.146,.08,.003,'287273'),
        (1.04,.134,.076,0,'185460'),(1.152,.151,.086,0,'358E84'),(1.271,.17,.086,0,'226366'),
        (1.311,.167,.076,0,'34817B'),(1.344,.089,.062,0,dark)],48,.057)
    for s in [-1,1]:
        h=1.092 if s>0 else .888
        # Graduated piping and turned cuffs. Right sleeve is gathered onto a pin.
        wool(c,-.079,[(h,.054,.051,s*.247,dark),(h+.005,.068,.064,s*.246,bronze),
            (h+.013,.072,.067,s*.245,gold),(h+.033,.071,.067,s*.242,thread),
            (h+.041,.072,.065,s*.239,'875034'),(h+.052,.069,.063,s*.235,thread),
            (h+.06,.054,.051,s*.233,'194E51'),(h+.078,.063,.064,s*.229,'317D76'),
            ((h+1.35)/2,.059,.063,s*.217,'1E5D62'),(1.249,.073,.074,s*.189,'277B72'),
            (1.292,.073,.065,s*.171,'378B7F'),(1.321,.049,.048,s*.149,'559E8D'),
            (1.33,.019,.022,s*.126,'397A77')],24,.054)
        # Front binding and sheepskin ruff.
        tube([(c+s*x,-z,h) for x,z,h in [(.033,.191,.749),(.021,.18,.86),(.009,.168,1.02),
            (.009,.176,1.17),(.014,.18,1.25),(.099,.144,1.335)]],.01,dark)
        for i in range(18):
            u=i/17
            oval((c+s*(.006+.149*u),-.175+.059*u*u,1.211+.13*u),.024,.022,.032,
                 rand.choice(['DFAC77','F5CD91','EEC48A']),7,4)
        tube([(c+s*.061,-.17,.944),(c+s*.132,-.15,.978)],.009,dark)
        tube([(c+s*.061,-.178,.95),(c+s*.132,-.159,.984)],.004,thread)
        for j in range(7):
            u=.29+j*.173
            p=V((c+s*.199*sin(u),-.083-.109*cos(u),.778))
            blade(p,p+.015*up,X*.005,F*.002,thread,gold)
    for i in range(4):
        h=1.169-i*.075
        tube([(c-.044,-.168,h),(c,-.19,h-.006),(c+.042,-.17,h)],.005,bronze)
        oval((c+.023,-.185,h),.015,.01,.017,gold)
        oval((c+.023,-.194,h),.007,.003,.009,'A35226',8,4)
    p=V((c+.229,-.159,1.17))
    tube([p+X*(.024*cos(a))+up*(.024*sin(a)) for a in [i*tau/16 for i in range(17)]],.004,gold)
    tube([p-.034*X-.013*up,p+.034*X+.014*up],.004,thread)
    oval(p+F*.006,.014,.008,.014,'CE4937')
    # Willow leaf embroidery, arcing up from the welt of each pocket.
    for s in [-1,1]:
        a=V((c+s*.06,-.175,.93))
        path=[a+V((s*i*.007,.002*i,-.011*i)) for i in range(10)]
        tube(path,.0018,'CFA565')
        for j in range(1,9):
            leaf=path[j]
            blade(leaf,leaf+X*(s*.022*(-1)**j)-up*.009,up*.005,F*.004,'AE7836',gold)
    publish('RainWool')

    # Loose hem below the pin, broken contrasting stitches and two hanging ends.
    for s in [-1,1]:
        a=p+X*(s*.012)-up*.022
        tube([a,a+X*(s*.004)-up*.021,a+X*(s*.01)-up*.052],.003,'102834')
        tube([a+X*(s*.01)-up*.052,a+X*(s*.016)-up*.073+F*.005,
              a+X*(s*.009)-up*.097+F*.002],.0015,thread)
    for i in range(4):
        a=p-up*(.024+i*.008)+F*.003
        tube([a-X*.017-up*.002,a-X*.008+up*.002],.002,gold)
        tube([a+X*.016+up*.003,a+X*.01-up*.003],.002,gold)
    publish('LooseEnds')
    # Blanket stitch follows each edge of a small diamond-shaped darn.
    center=p-up*.046+F*.005
    def cloth(x,z):
        return center+x*X+z*up-F*(x*x*5)
    corners=[(-.042,0),(0,-.029),(.042,0),(0,.029)]
    patches=[point(cloth(x,z),'773935') for x,z in corners]
    middle=point(center+F*.002,'D95D36')
    for i,(x,z) in enumerate(corners):
        faces.append((patches[i-1],patches[i],middle))
        a,b=corners[i-1]
        for j in range(5):
            u=(j+.5)/5
            t=a+(x-a)*u
            h=b+(z-b)*u
            tube([cloth(t*1.11,h*1.11)+F*.002,cloth(t*.82,h*.82)+F*.003],.0016,gold)
    for i in range(8):
        a=tau*i/8
        d=X*cos(a)+up*sin(a)
        blade(center+F*.005,center+F*.005+d*.016,F.cross(d)*.004,F*.003,thread,gold)
    oval(center+F*.008,.006,.002,.006,gold)
    publish('StarDarn')

def hamper():
    o=V((0,-.323,.34))
    for level in range(6):
        path=[]
        for j in range(81):
            a=tau*j/80
            k=.93+level*.016+.021*cos(16*a+level*tau/2)
            path.append(o+V((.206*k*cos(a),.144*k*sin(a),level*.012)))
        tube(path,.008,'E5A859' if level%2 else 'A25D37')
    for j in range(32):
        a=tau*j/32
        p=X*.205*cos(a)-F*.144*sin(a)
        tube([o+p*.927,o+p*1.011+.061*up],.005,'FFCF84')
    # Woven check linen curves over the lip, hanging lower in the middle.
    rows=[]
    hem=[]
    for j in range(23):
        row=[]
        for i in range(29):
            u=i/14-1
            v=j/11-1
            p=o+V((u*.178,v*.147,.077+.005*sin(14*u)+.007*sin(9*v)))
            if j<5:
                p+=F*(.054*sin(j*.56)+.014) - up*(.102*(1-j/5)**2*(1-.35*u*u))
            if j==0:hem.append(p)
            row.append(point(p,('FBE7B5','D6795E','9E3735')[(i%6<2)+(j%4<2)]))
        rows.append(row)
    surface(rows,False)
    tube(hem,.0035,'913637')
    for a,b in zip(hem,hem[1:]):
        tube([a+F*.004+up*.004,a.lerp(b,.57)+F*.004+up*.004],.0014,'FFF1C6',4)
    # Pin the folded napkin to the lip of the basket.
    p=o+F*.188+up*.038+X*.067
    tube([p+X*(.018*cos(a))+up*(.018*sin(a)) for a in [i*tau/16 for i in range(17)]],.003,'DC8F50')
    tube([p-.026*X-.009*up,p+.026*X+.009*up],.0025,gold)
    oval(p+F*.003,.009,.005,.009,'B83020')
    publish('Willow')
    for s in [-1,1]:
        center=o+X*(.085*s)+up*.105
        rows=[]
        for i in range(15):
            b=(i/14-.5)*tau/2
            row=[]
            for j in range(32):
                a=tau*j/32
                x,y=.083*cos(a)*cos(b),.109*sin(a)*cos(b)
                z=.067*sin(b)
                crust=['732D17','97341A','CE642E','EC9744','BD602B'][min(4,i//3)]
                row.append(point(center+V((x,y,z)),crust,rand.uniform(.82,1.16)))
            rows.append(row)
        surface(rows)
        for k in [-1,0,1]:
            path=[]
            for j in range(15):
                u=j/7-1
                x=.051*u
                y=k*.041+.014*u
                z=.067*(1-(x/.083)**2-(y/.109)**2)**.5
                path.append(center+V((x,y,z)))
            twig(path,[.001+.008*sin(j*tau/28) for j in range(15)],'FFE6A4',6)
        for j in range(28):
            a=rand.uniform(0,tau)
            r=rand.uniform(.2,.9)
            oval(center+V((.083*r*cos(a),.109*r*sin(a),.067*(1-r*r)**.5)),.002,.005,.002,'FFF4C9',5,3)
        publish('LoafLeft' if s<0 else 'LoafRight')
coat()
hamper()
if os.getenv('GIFTS_SOURCE'):bpy.ops.wm.save_as_mainfile(filepath=os.environ['GIFTS_SOURCE'])
bpy.ops.export_scene.gltf(filepath=str(Path(os.getenv('REALM_PROP_STAGE','models/eclipse'))/'winter-gifts.glb'),export_materials='NONE',
    export_texcoords=False,export_vertex_color='ACTIVE')
