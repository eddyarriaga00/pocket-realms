"""Run blender -b -t 4 -P tools/hunter.py from the project root."""
import bpy, math, random, os
from math import pi, cos, sin, exp
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(31)
rand=random.uniform
parts={}
def mesh(name,verts,faces):
    v,f=parts.setdefault(name,([],[]))
    n=len(v)
    v.extend((x,-z,y) for x,y,z in verts)
    f.extend(tuple(n+i for i in face) for face in faces)

def surface(name,n,m,fn):
    v=[fn(i*2*pi/n,j/m) for j in range(m+1) for i in range(n)]
    f=[]
    for j in range(m):
        for i in range(n):
            a=j*n+i
            b=j*n+(i+1)%n
            f.append((a,b,b+n,a+n))
    mesh(name,v,f)

def strand(name,path,radii,n=5):
    v=[]
    axis=Vector((0,0,1))
    path=list(map(Vector,path))
    for i,(p,r) in enumerate(zip(path,radii)):
        d=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
        if abs(d.dot(axis))>.98: axis=Vector((1,0,0))
        b=d.cross(axis).normalized()
        axis=b.cross(d).normalized()
        for k in range(n):
            a=k*2*pi/n
            v.append(p+r*(axis*cos(a)+b*sin(a)))
    mesh(name,v,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i)
                 for j in range(len(path)-1) for i in range(n)])

def oval(name,x,y,z,w,h,d):
    def pos(a,t):
        b=(t-.5)*3.14
        return x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b)
    surface(name,16,10,pos)

# Sculpt the mask around the orbits, glabella, nose and high cheekbones.
def mask(a,t):
    y=-.122+.435*t
    x=.244*sin(a)*(.81+.19*sin(t*pi))*max(.01,1-t**4)**.5
    z=.214*cos(a)*max(.01,1-t**4)**.5
    if cos(a)>0:
        def g(cx,cy,w,h):
            return exp(-((abs(x)-cx)/w)**2-((y-cy)/h)**2)
        z+=cos(a)*(.063*g(.112,.158+.25*abs(x),.097,.046)
             -.094*g(.109,.091,.08,.059)+.056*g(.149,.002,.068,.04)
             +.087*g(0,.022,.034,.109)+.044*g(0,-.009,.048,.026)
             -.04*g(.105,-.069,.052,.04)+.018*g(.058,-.028,.023,.02))
        y+=.092*(abs(x)/.2)**2*(1-t)**5
    return x,y,z
surface('Mask',80,52,mask)
oval('Void',0,-.203,.122,.185,.18,.076)
for s in [-1,1]:
    def socket(a,t):
        b=(t-.5)*pi
        x=s*sin(a)*cos(b)
        y=sin(b)
        return (s*(.11+.086*x),.089+.053*y*(1+.25*x)+.012*x+.005*sin(5*x),
                .131+.052*cos(a)*cos(b)-.038*x)
    surface('Void',28,12,socket)
    oval('Void',s*.026,-.029,.277,.009,.006,.012)
    # Soot leaking down the face follows the curvature of the mask.
    for j in range(7):
        path=[]
        for i in range(9):
            t=i/8
            a=.265+j*.11+.026*sin(i*1.3+j)
            x,y,z=mask(s*a,(.208-t*(.12+.056*sin(j*4+s)))/.435)
            path.append((x,y,z+.002))
        strand('Soot',path,[.006*(1-i/9) for i in range(9)],4)
    # Crooked branches and tapering, split tines.
    p=[(s*x,y*(1 if s>0 else .76),z) for x,y,z in
       [(.128,.197,0),(.26,.33,-.06),(.425,.393,-.09),(.54,.59,-.148),
        (.55,.78,-.04),(.68,.955,.025)]]
    strand('Horn',p,[.073,.052,.043,.029,.015,.001],9)
    for j in range(1,5):
        x,y,z=p[j]
        k=s*(-1 if j%2 else 1)
        strand('Horn',[p[j],(x+k*.119,y+.124,z+.023),(x+k*.16,y+.279,z+.11),
                       (x+k*.245,y+rand(.3,.455),z+.106)],[.031,.022,.01,.001],7)
        strand('Horn',[(x+k*.119,y+.124,z+.023),(x+k*.24,y+.178,z+.04),
                       (x+k*.26,y+.27,z+.025)],[.013,.008,.001])
    for j in range(68):
        a=rand(1.01,2.95)
        x=s*.245*sin(a)
        z=.21*cos(a)
        length=rand(.48,1.32)
        path=[(x*.37,.308,z*.44),(x*.89,.237,z),(x*1.09,.116,z+.018)]
        for i in range(1,7):
            t=i/6
            path.append((x*(1.11+t*.4)+s*.042*sin(6*t+a*5),.11-t*length,z-.19*t+.033*sin(t*9+j)))
        strand('Mane',path,[.029,.033,.03,.027,.023,.019,.011,.007,.0004],4)
    for j in range(30):
        x=rand(.18,.51)*s
        y=rand(2.54,2.91)
        strand('Shroud',[(0,2.91,-.08),(x,y,.046),(x*1.56,y-.21,.09),
                         (x*rand(1.3,2.1),y-rand(.33,1.08),.04)],[.1,.1,.066,.001],5)

# The hinge is at y=-.165. Lower teeth travel with it.
oval('Jaw',0,-.041,.139,.165,.043,.114)
oval('Gullet',0,.004,.142,.153,.026,.096)
for lower in [False,True]:
    for i in range(33):
        a=(i/32-.5)*pi
        x=.156*sin(a)
        z=.058+.167*cos(a)
        y=.002 if lower else -.102+.04*sin(a)**2
        length=rand(.041,.103)+(.063 if i in (6,25) else 0)
        d=length*(1 if lower else -1)
        strand('Lower' if lower else 'Fangs',[(x,y,z),(x*.979,y+d*.53,z+.012),
               (x*.88+rand(-.008,.008),y+d,z-.009)],[.011,.0065,.0004],6)

for name,(verts,faces) in parts.items():
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.update()
    for p in data.polygons:p.use_smooth=True
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    # Preview palette. The game assigns its own materials to these named parts.
    mat=bpy.data.materials.new(name)
    tone={'Mask':.64,'Fangs':.84,'Lower':.84,'Jaw':.31,'Horn':.23}.get(name,.006)
    mat.diffuse_color=(tone,tone*.94,tone*.86,1)
    obj.data.materials.append(mat)
    if name in ('Jaw','Lower','Gullet'):obj.location.z=-.165
    if name=='Shroud':obj.location.z=-3.31
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('models/hunter/listener.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('models/hunter/listener.glb'),export_materials='NONE')
