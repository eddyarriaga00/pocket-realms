"""Eclipse party. Blender Z up, -Y forward. One skinned draw per outfit.
Only animation tracks, rest transforms and inverse bind matrices come from motion.json.
"""
import bpy as b, json, base64, struct, math
from mathutils import Vector
from pathlib import Path
from math import sin,cos,pi

b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
out=Path('models/eclipse/growth')
doc=json.loads(Path('tools/realm/motion.json').read_text())
doc['asset']['copyright']='Head adapted from Blender Studio Project Heist, Julien Kaspar, CC BY 4.0 https://studio.blender.org/training/realistic-human-research/use-of-base-meshes/'
data=bytearray(base64.b64decode(doc.pop('motion')))
palette=['edbd91','d6edf7','243553','122138','248899','33324e','33293b','714133','59414b','eebb5d','f2e4bd','73eaf0','8ba4bc','c16c59']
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
# Form cloth and plate from cross sections, with a continuous folded hem.
# Rings run counterclockwise from the front. Each has its own centre and profile.
def surface(rows,dye,joint,n=24,folds=0,wave=0,slant=0,cutaway=0,lining=False):
    verts=[]
    faces=[]
    split=lining and joint==1
    for i,(x,y,z,w,d) in enumerate(rows):
        for j in range(n):
            # Open riding skirts part at the front to clear a raised knee.
            gap=(1-i/(len(rows)-1))**.52*.99 if split else 0
            a=gap+(2*pi-2*gap)*j/(n-1) if split else 2*pi*j/n
            k=1+folds*cos(8*a+.25*i)
            u=sin(a)
            h=wave*cos(8*a)+slant*u+cutaway*max(0,cos(a))**4
            verts.append((x+k*w*u,y-k*d*cos(a),z+h*(1-i/(len(rows)-1))))
            if i and not (split and j==n-1):
                t=(i-1)*n+j
                r=(i-1)*n+(j+1)%n
                faces.append((t,r,r+n,t+n))
    if not lining:
        faces.extend([tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))])
    mesh=b.data.meshes.new('Tailored')
    mesh.from_pydata(verts,[],faces)
    o=b.data.objects.new('Tailored',mesh)
    b.context.collection.objects.link(o)
    piece(o,dye,joint)
    if lining:
        inside=b.data.meshes.new('Lining')
        inside.from_pydata([(x*.985,y*.985,z+.001) for x,y,z in verts],[],[f[::-1] for f in faces])
        obj=b.data.objects.new('Lining',inside)
        b.context.collection.objects.link(obj)
        piece(obj,3,joint)

def mantle(z,w,d,dye,slant=0,opening=0,joint=4,top=1.66,fold=.055,trim=9):
    surface([(0,.026,z,w,d),(0,.022,(z+top)/2,w*(.72 if joint==1 else .87),d*(.78 if joint==1 else .95)),(0,.013,top,.116,.116)],dye,joint,32,fold,.012,slant,opening,lining=True)
    # offset the hem at both edges to avoid seams during movement
    for dz,color,thick in ((0,trim,.018),(.033,trim,.006)):
        t=dz/(top-z)
        offset=1-t
        base=(0,.026,z+dz,w*(1-.26*t)+.005,d*(1-.1*t)+.005)
        ring=[]
        for level in (0,thick):
            for j in range(32):
                a=.99+(2*pi-1.98)*j/31 if joint==1 else j*pi/16
                k=1+fold*cos(8*a)
                ring.append((k*base[3]*sin(a),.026-k*base[4]*cos(a),base[2]+level+offset*(.012*cos(8*a)+slant*sin(a)+opening*max(0,cos(a))**4)))
        mesh=b.data.meshes.new('Braid')
        mesh.from_pydata(ring,[],[(j,(j+1)%32,(j+1)%32+32,j+32) for j in range(31 if joint==1 else 32)])
        o=b.data.objects.new('Braid',mesh)
        b.context.collection.objects.link(o)
        piece(o,color,joint)

def jewel(x,y,z,r,joint):
    for k,color in ((1,9),(.76,3),(.58,11)):
        cut(x,y,z,r*k,.016,r*k,color,joint,pi/4)
        y-=.012

def strap(s):
    for facing in (-1,1):
        cut(.012*s,.016+facing*.161,1.389,.057,.024,.537,7,3,.56*s)
        for i in range(4):
            cut(s*(.11-.056*i),.016+facing*.18,1.55-i*.09,.015,.012,.015,9,3,pi/4)

def bag(s):
    x=s*.177
    cut(x,-.107,1.031,.148,.102,.158,7,1,-.13*s)
    cut(x,-.161,1.069,.153,.022,.071,8,1,-.13*s)
    cut(x,-.178,1.04,.03,.016,.062,9,1,-.13*s)
    for k in (-1,1):cut(x+.053*k,-.177,1.063,.012,.011,.012,9,1)

def gorget(dye):
    for j in range(3):
        band(.01*(j-1),.004,1.612+j*.042,.192-j*.013,.17-j*.009,.081,dye,4,.94,.13*(-1)**j,20)

def pauldron(s,large=False):
    joint=8 if s==1 else 27
    size=1.17 if large else .94
    for j in range(3):
        x=s*(.228+.043*j)
        r=(.137-.013*j)*size
        band(x,.054,1.613,r,r,.096,12 if j!=1 else 3,joint,.87,s*1.33,10)
        band(x+s*.041,.054,1.621,r*.91,r*.91,.016,9,joint,.97,s*1.33,10)
        oval(x,.05-r,1.613,.014,.013,.014,9,joint,n=8)

# Soft leather underneath the individual overgarments.
surface([(0,0,1.06,.17,.125),(0,0,1.2,.148,.116),(0,0,1.38,.174,.129),(0,0,1.55,.212,.148),(0,.012,1.635,.155,.109)],2,3,20)
band(0,0,1.668,.073,.071,.192,0,5)
band(0,0,1.624,.13,.116,.125,3,4,.94)
band(0,0,1.676,.125,.112,.012,9,4)
band(0,0,1.116,.185,.147,.083,7,1)
for z in (1.079,1.15):band(0,0,z,.187,.149,.009,9,1)
cut(0,-.153,1.112,.092,.016,.067,9,1)
cut(0,-.165,1.112,.068,.012,.045,7,1)
band(0,0,1.019,.2,.144,.133,3,1,.89)
for side,leg,arm in ((1,45,8),(-1,49,27)):
    x=side*.091
    surface([(x,.006,.575,.071,.078),(x,-.004,.658,.078,.086),
             (x,-.011,.755,.085,.101),(x,-.004,.893,.094,.112),
             (x,.017,1.023,.098,.119),(x,.012,1.105,.081,.103)],5,leg,14)
    oval(x,0,.611,.081,.086,.095,5,leg)
    surface([(x,0,.098,.065,.075),(x,.002,.188,.061,.069),
             (x,.012,.321,.07,.081),(x,.014,.421,.079,.088),
             (x,0,.506,.078,.087),(x,0,.589,.071,.078)],6,leg+1,14)
    band(x,0,.545,.088,.097,.086,8,leg+1,.92)
    for i in range(3):
        cut(x,-.084,.339+i*.045,.104,.014,.015,7,leg+1,side*.42*(-1)**i)
    cut(x,-.097,.502,.042,.016,.042,9,leg+1,pi/4)
    for z in (.17,.46,.523):
        band(x,0,z,.082,.095,.02,7 if z!=.523 else 4,leg+1)
    oval(x,-.03,.091,.081,.151,.083,6,leg+2)
    oval(x,-.032,.037,.085,.155,.037,3,leg+2)
    band(x,-.04,.073,.082,.157,.031,8,leg+2,.92)
    oval(side*.23,.054,1.586,.107,.092,.091,2,arm)
    oval(side*.346,.058,1.589,.151,.073,.078,2,arm)
    oval(side*.415,.077,1.579,.083,.059,.063,2,arm)
    oval(side*.477,.064,1.59,.08,.074,.074,3,arm+1)
    band(side*.608,.064,1.59,.074,.067,.269,8,arm+1,.74,side*pi/2)
    for i in range(2):
        band(side*(.528+i*.144),.064,1.59,.077-i*.005,.073-i*.005,.025,9 if i!=1 else 4,arm+1,1,side*pi/2)
    # A continuous palm, then individual curled fingers. The weapon stays
    # attached to the original hand joint so a shorter reach also moves the grip.
    oval(side*.793,.065,1.592,.081,.055,.043,8,arm+2)
    oval(side*.781,.025,1.566,.048,.026,.023,8,arm+2,-.42*side,8)
    oval(side*.817,.013,1.548,.033,.021,.02,8,arm+2,.42*side,8)
    for i,length in enumerate((.046,.052,.047,.037)):
        y=.027+i*.025
        oval(side*.857,y,1.585,length,.0145,.017,8,arm+2,.22*side,8)
        oval(side*(.852+length),y,1.557,.029,.013,.014,8,arm+2,1.33*side,8)
        oval(side*.831,y,1.615,.016,.013,.009,7,arm+2,n=8)
    oval(side*.187,-.018,1.862,.014,.016,.021,9,6,n=8)

# Source: Blender Studio Project Heist, CC BY 4.0. See tools/realm/credits.md.
# Shape the artist's edge loops around the Eclipse rig and the orbit of each eye.
points,quads=json.loads(Path('tools/realm/heist-head.json').read_text())
def sculpt_head(youth):
    verts=[]
    for x,y,z in points:
        a=abs(x)
        def gauss(dx,dz):
            return math.exp(-dx*dx-dz*dz)
        def clamp(v):
            return max(0,min(v,1))
        front=clamp((-y-.054)/.052)
        jaw=clamp((1.67-z)/.098)
        eye=gauss((a-.03)/.025,(z-1.677)/.02)*front
        # Taper the lower third, open up the eyes and shorten the midface.
        sx=2.25*(1+(.205*youth-.205)*jaw**1.45)
        X=x*sx+eye*(x-math.copysign(.03,x))*.47
        Z=1.925-.009*youth+(z-1.677)*(1.49-.295*youth if z<1.677 else 1.935)
        Z+=eye*(z-1.677)*(.12+.2*youth)
        Z+=jaw*.009*youth
        Z-=gauss(x/.033,(z-1.568)/.028)*front*.014
        # Keep the original philtrum and eyelids while softening the nose.
        depth=(-y-.041)*1.78
        depth+=front*(.012*eye+.006*gauss((a-.045)/.026,(z-1.654)/.022))
        depth-=front*gauss(x/.02,(z-1.646)/.02)*(.009+.008*youth)
        depth-=front*jaw*.023
        depth-=.087*clamp((y+.024)/.073)
        # Small stylised nose with a defined bridge, built on the original loops.
        nasal=gauss(a/.022,(z-1.645)/.017)*front
        X*=1-.32*nasal
        depth-=.009*nasal
        depth+=.009*gauss(a/.026,(z-1.611)/.012)*front
        depth-=.011*gauss(a/.037,(z-1.571)/.023)*front
        Z+=.004*gauss(a/.028,(z-1.604)/.011)*front
        depth+=.008*eye
        if a>.076:X=math.copysign(.171+(a-.076)*1.62,x)
        verts.append((X,-depth,Z))
    mesh=b.data.meshes.new('Heist adapted face')
    mesh.from_pydata(verts,[],quads)
    obj=b.data.objects.new('Face',mesh)
    b.context.collection.objects.link(obj)
    piece(obj,0,6)
    for f in mesh.polygons:f.use_smooth=True
    smooth=obj.modifiers.new('Soften transition planes','SMOOTH')
    smooth.factor=.48
    smooth.iterations=4
    b.context.view_layer.objects.active=obj
    b.ops.object.modifier_apply(modifier=smooth.name)
    # Bake ear and jaw detail once, simplify only after fitting.
    reduce=obj.modifiers.new('Game topology','DECIMATE')
    reduce.ratio=.58
    b.ops.object.modifier_apply(modifier=reduce.name)
for variant,age in enumerate((12,15,16,17,18),7):
    sculpt_head((18-age)/6)
variant=0
# Fit the hairline around the temples and behind the fringe.
surface([(0,.034,1.993,.191,.171),(0,.008,2.018,.196,.199),
         (0,.002,2.061,.187,.183),(0,.001,2.106,.163,.152),
         (0,0,2.139,.114,.115),(0,0,2.16,.061,.071),
         (0,0,2.169,.01,.014)],1,6,28)
oval(0,.101,1.924,.175,.105,.133,1,6,n=16)
# Shibu: fluted cuirass, ice-blue half cape and a single plate arm.
variant=1
mantle(.564,.305,.218,2,.125,.358,1,1.115)
pauldron(1,True)
for i in range(3):
    band(0,0,1.258+i*.085,.176+i*.014,.139+i*.012,.142,12,3,1.08,0,10)
    band(0,0,1.202+i*.085,.18+i*.014,.142+i*.012,.017,3,3,1.03,0,10)
mantle(1.36,.358,.217,4,.17,.125)
gorget(3)
jewel(-.13,-.184,1.534,.077,4)
for s in (-1,1):
    for i in range(3):
        band(s*(.165+i*.022),-.077,2.112-i*.024,.027,.026,.162-i*.018,12,6,0,s*(.51+i*.22),6)
    for j in range(3):
        cut(s*(.04+j*.026),-.169+j*.009,1.37,.009,.012,.235,9 if j==2 else 3,3,s*(.23+j*.13))
    leg=46 if s==1 else 50
    band(s*.091,0,.356,.071,.087,.321,12,leg,1.13,0,9)
    cut(s*.091,-.088,.38,.016,.018,.292,9,leg)
# Shino: ink-blue travelling scholar with book, full robe and drooping brim.
variant=2
mantle(.262,.374,.299,2,.021,.29,1,1.121,.044,4)
mantle(.68,.345,.284,4,-.088,.123,1,1.1)
mantle(1.335,.341,.217,2,.04,.064)
mantle(1.474,.312,.213,4,.018,.038)
jewel(0,-.212,1.489,.075,4)
for j in range(4):
    cut(0,-.157,1.214+j*.042,.028,.016,.028,9,3,pi/4)
for s in (-1,1):
    band(.37*s,.058,1.588,.112,.12,.185,2,8 if s==1 else 27,.85,s*pi/2)
    band(.455*s,.058,1.588,.099,.109,.024,9,8 if s==1 else 27,1,s*pi/2)
surface([(0,0,2.106,.404,.361),(0,0,2.135,.396,.356),(0,0,2.186,.236,.226)],2,6,32,.009,.01,-.06)
surface([(0,0,2.095,.411,.37),(0,0,2.121,.392,.356)],9,6,32,.008,.008,-.06)
surface([(0,0,2.155,.25,.23),(-.013,.01,2.258,.207,.176),(-.066,.016,2.369,.139,.118),(-.167,.024,2.46,.082,.069),(-.325,.02,2.419,.005,.006)],2,6,20,.034)
band(0,0,2.214,.247,.217,.074,7,6,.89,-.05)
jewel(.093,-.208,2.208,.065,6)
for j in range(5):oval(.342,-.151,2.06-j*.036,.012,.012,.021,9,6,n=8)
jewel(.342,-.151,1.879,.046,6)
for x,c in ((.177,7),(.193,10),(.21,7)):cut(x,-.097,1.01,.018,.195,.24,c,1,-.18)
# Vivi: leather harness, short asymmetric surcoat and fireproof vambraces.
variant=3
mantle(.749,.26,.19,4,-.089,.181,1,1.111,.04)
strap(-1)
bag(1)
pauldron(-1)
gorget(4)
for s in (-1,1):
    joint=9 if s==1 else 28
    for j in range(3):
        band(s*(.55+.048*j),.063,1.59,.091-j*.004,.09-j*.004,.051,12 if j!=1 else 9,joint,.91,s*pi/2,9)
    for j in range(3):
        band(s*(.157+j*.031),.035,2.127-j*.035,.048,.036,.19,9 if j==1 else 3,6,0,s*(.35+.31*j),6)
jewel(-.093,-.18,1.56,.06,4)
# Vita: asymmetric twilight dress, layered translucent-looking silver petals.
variant=4
mantle(.359,.382,.295,3,-.136,.412,1,1.107,.074,12)
mantle(.562,.347,.272,2,.168,.329,1,1.12,.069,12)
mantle(.842,.252,.183,4,-.066,.097,1,1.111,.038)
for s in (-1,1):
    for j in range(3):
        cut(s*(.044+j*.021),-.143,1.363,.014,.024,.313,9 if j!=1 else 4,3,s*.325)
        band(s*(.192+.038*j),.041,1.658-j*.025,.059,.061,.242-j*.03,12 if j==0 else 4,4,0,s*(.73+.36*j),6)
    for j in range(4):
        cut(s*(.026+.042*j),-.204+.018*j,2.038+.013*j,.035,.015,.035,9,6,pi/4)
    jewel(s*.199,-.115,1.834,.043,6)
jewel(0,-.222,2.031,.051,6)
jewel(0,-.164,1.517,.076,4)
for s in (-1,1):
    joint=9 if s==1 else 28
    band(s*.675,.064,1.59,.094,.102,.154,4,joint,1.36,s*pi/2)
    band(s*.748,.064,1.59,.13,.139,.016,12,joint,1,s*pi/2)
# Victoria: gathered forest hood, leaf mantle, satchel and a quiver.
variant=5
mantle(.672,.279,.203,2,-.107,.213,1,1.113)
strap(1)
bag(-1)
mantle(1.258,.342,.213,2,.078,.124,4,1.67,.078)
mantle(1.429,.326,.226,4,.058,.058)
oval(0,.158,1.522,.237,.151,.213,2,4)
gorget(2)
jewel(.102,-.192,1.514,.052,4)
band(.09,.234,1.384,.09,.091,.69,7,3,1.16,.47)
for dz in (-.314,-.226,.233,.312):
    band(.09+.453*dz,.234,1.384+.891*dz,.108,.109,.023,9 if abs(dz)>.3 else 8,3,1,.47)
jewel(-.084,.217,1.478,.063,4)
for j in range(3):
    x=.242+j*.039
    band(x,.237,1.793,.008,.008,.34,10,3,1,.34+j*.09,6)
    oval(x+.047,.237,1.895,.02,.023,.083,4,3,.34+j*.09,8)
for i in range(4):
    oval(-.186-.019*i,-.105+.033*i,2.074+.034*i,.025,.02,.094,10,6,-.57-.1*i)
for s in (-1,1):
    for i in range(3):
        oval(s*(.116+.049*i),-.188+i*.027,1.426+.027*i,.026,.021,.072,4,4,s*.56,n=8)
# Fumiriya: dark scalloped coat, raised crimson cowl, two utility belts.
variant=6
mantle(.456,.356,.297,3,.21,.415,1,1.127,.051,4)
pauldron(1)
strap(-1)
bag(1)
mantle(1.364,.326,.214,3,-.177,.114,4,1.68,.042,4)
gorget(4)
for j in range(2):
    band(0,0,1.102+j*.052,.206,.165,.041,8,1,1,(-1)**j*.22)
    jewel(-.093+j*.146,-.163,1.12+j*.052,.037,1)
# Open hood. The lip follows the brow and runs down to the cowl.
def hood():
    verts=[]
    faces=[]
    count=25
    for row,(y,width,height) in enumerate([(-.2,.237,.276),(-.118,.275,.307),(.06,.286,.32),(.218,.22,.248),(.321,.088,.136)]):
        for i in range(count):
            a=(i/(count-1)-.5)*4.36
            u=sin(a)
            z=1.93+height*cos(a)-.089*abs(u)**4
            verts.append((width*u,y+.066*abs(u),z))
            if row and i:
                j=row*count+i
                faces.append((j-count-1,j-count,j,j-1))
    # Close the rear seam down to the scarf, leaving only the face opening.
    last=len(verts)-count
    verts.append((0,.265,1.62))
    for j in range(last,last+count-1):
        faces.append((j+1,j,len(verts)-1))
    for i in range(1,5):
        for edge in (0,count-1):
            a=i*count+edge
            f=(a-count,a,len(verts)-1)
            faces.append(f if edge==0 else f[::-1])
    for name,color,loops in [('Hood',3,faces),('Velvet',4,[f[::-1] for f in faces]),('Embroidery',9,faces[:count-1])]:
        mesh=b.data.meshes.new(name)
        points=verts
        if name=='Embroidery':
            points=[(x*1.021,y,1.93+(z-1.93)*1.023) for x,y,z in verts]
            for j in range(count):
                points[count+j]=tuple(.84*p+.16*q for p,q in zip(points[j],points[count+j]))
        mesh.from_pydata(points,[],loops)
        obj=b.data.objects.new(name,mesh)
        b.context.collection.objects.link(obj)
        piece(obj,color,6)
hood()
oval(0,.175,1.909,.222,.163,.256,3,6,n=20)
for j in range(3):
    cut(0,.341-j*.005,1.947-j*.042,.025,.013,.025,4,6,pi/4)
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
                tags.append((o['dye']*16,o['variant']*16,0))
                j=o['joint']
                # Blend across the tunic seams as the spine twists.
                if j in (2,3):
                    q=min(1,max(0,(z-1.1)/.145))*2
                    j=min(2,1+int(q));k=round(255*(q-(j-1)))
                else:k=0
                other=j+1 if k else 0
                # Blend the sides of each skirt toward its adjacent thigh.
                if j==1 and o['variant'] and z<1 and abs(x)>.015:
                    other=45 if x>0 else 49
                    k=round(255*min(.7,(1-z)*1.65)*min(1,abs(x)*6))
                joints.append((j,other,0,0));weights.append((255-k,k,0,0))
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
