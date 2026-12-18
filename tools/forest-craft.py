"""Portable workshop details in local landmark coordinates. Build via Eclipse Atelier."""
import bpy,bmesh,sys,os
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent))
from forest_mesh import V,up,twig,faces,point,publish,blade,rand,cos,sin,tau,lathe,radial
bpy.ops.wm.read_factory_settings(use_empty=True)
X,F=V((1,0,0)),V((0,-1,0))
gold,iron,oak,wax,cord='F6C76B','363142','78412C','FFF0B1','DFA568'
blue,red,green='5CDADD','BD382B','649761'

def rail(p,size,color,angle=0):
    # Chamfer cut stock in real units before rotating it.
    bm=bmesh.new()
    bmesh.ops.create_cube(bm,size=1)
    bmesh.ops.scale(bm,vec=V(size),verts=list(bm.verts))
    bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(size)*.17,segments=1,affect='EDGES')
    lookup={}
    for v in bm.verts:
        x,y,z=v.co
        lookup[v]=point(V(p)+V((x*cos(angle)+z*sin(angle),y,z*cos(angle)-x*sin(angle))),color,.83+.32*z/size[2])
    for face in bm.faces:faces.append(tuple(lookup[v] for v in face.verts))
    bm.free()

def line(path,r,c,n=5):
    twig(list(map(V,path)),[r]*len(path),c,n)

def pin(p,r,c):
    a=V(p)
    twig([a,a+F*.016,a+F*.024],[r,r,.55*r],c,8)

def spool(p,c):
    lathe(p,[(0,.063,oak),(.019,.064,gold),(.026,.043,oak),(.034,.055,c),
        (.139,.052,c),(.145,.063,oak),(.161,.063,gold),(.162,.023,oak),(.18,.018,oak)],12)
    line([p+.055*radial(i*.75)+up*(.037+.0025*i) for i in range(40)],.005,cord,4)

def herbs(p,n):
    for j in range(n):
        d=radial(j*2.4)
        h=rand.uniform(.19,.34)
        tip=p+d*.15+h*up
        twig([p,p+.047*d+.62*h*up,tip],[.008,.006,.003],green)
        for k in [-1,1]:
            blade(p+up*h*.31,p+d*.21+up*h*.65+k*.09*d.cross(up),.042*d.cross(up),up*.052,'285A45','B2CE59')
        for k in range(5):
            u=radial(k*tau/5)
            blade(tip,tip+u*.056+.024*up,.021*u.cross(up),-.018*up,'FFAD39',wax)
        lathe(tip,[(0,.021,'AB4221'),(.026,.009,gold)],6)

# Feverfew rooted in a split by the brass foot. The crown lifts on Gather.
herbs(V((-.309,-.262,.135)),8)
publish('Feverfew')
for h,r in [(1.28,.121),(1.05,.081)]:
    p=up*h+F*.167
    pin(p,r*.55,gold)
    for i in range(12):
        d=X*sin(i*tau/12)+up*cos(i*tau/12)
        twig([p+d*r*.36,p+d*r*.64,p+d*r*rand.uniform(.84,1.12)],[.013,.016,.003],wax if i%3==0 else gold,5)
publish('SunTokens')

# Mortar, worn rim, diagonal pestle and a little bundle drying on the bench.
o=V((-.133,-.272,.849))
lathe(o,[(0,.085,iron),(.018,.087,gold),(.04,.067,oak),(.123,.112,'AF6744'),
 (.139,.117,gold),(.15,.096,cord),(.099,.069,iron)],16)
for j in range(8):
    lathe(o+.043*radial(j*2.4)+up*.109,[(0,.018,red),(.024,.012,gold)],5)
publish('Apothecary')
twig([up*-.016,up*.068-X*.043,up*.22-X*.133],[.04,.022,.031],cord,9)
# The handle pivots at the grinding end. Keep the bowl in its own mesh.

publish('Pestle').location=o+up*.11

# A tin collecting cup below the wound in the larch.
o=V((.583,-.04,-.043))
lathe(o,[(0,.094,iron),(.093,.121,oak),(.119,.128,iron),(.236,.142,'B56D38'),
         (.247,.145,gold),(.25,.126,cord),(.204,.111,iron)],14)
line([o+F*(.14*cos(i*tau/24))+up*(.19+.163*sin(i*tau/24)) for i in range(13)],.009,iron)
publish('PitchPail')
lathe(o+up*.207,[(0,.117,'DB5D0B'),(.012,.116,'FFBB29'),(.013,.076,gold)],16)
publish('PooledAmber')

# A row of loose bobbins on the loom's foot with a thread through the guide.
for j,c in enumerate([red,blue,wax]):spool(V((.58,-.146-.135*j,.185)),c)
line([(.58,-.416,.297),(.55,-.257,.327),(.535,-.112,.433),(.46,-.092,.503)],.006,wax)
publish('Bobbins')
# A wooden legend, readable by count as well as colour.
for j,c in enumerate([gold,blue,'DA90FF']):
    x=(j-1)*.472
    rail((x,-.128,2.134),(.353,.049,.143),oak)
    for k in range(j+1):pin((x+.086*(k-j*.5),-.153,2.134),.035,c)
publish('NoteKeys')

# Song trapped in the ice. Fractures radiate from the first note.
# A thin, irregular shelf of ice around the still-flowing spout.
o=V((0,-.153,.386))
for j in range(26):
    a=j*tau/26
    u=radial(a)
    v=radial(a+tau/26)
    r=rand.uniform(.47,.568)
    faces.append((point(o-up*.009,'77ABCC'),point(o+u*r-up*.01,'C2F9FA'),point(o+v*r-up*.01,'85D4E5')))
for i,c in enumerate(['DA90FF',blue,'DA90FF',gold]):
    p=o+X*(i-1.5)*.225
    lathe(p,[(-.008,.078,'5989A1'),(.003,.075,iron),(.01,.063,c)],8)
    line([p,p+up*.014+F*.085+X*.04,p+up*.012+F*.17-X*.018,p+up*.01+F*.277+X*.072],.006,'CEF7FF')
publish('IceSong')

# A hone hung from the west banner, with a twisted leather thong.
for i in [-1,1]:
    line([(-1.3,-.046,1.314),(-1.3+i*.076,-.095,1.208),(-1.3+i*.051,-.103,1.128)],.009,cord)
rail((-1.3,-.094,.963),(.145,.073,.362),'564250')
for h in [.81,1.118]:rail((-1.3,-.094,h),(.157,.081,.034),gold)
pin((-1.3,-.133,1.039),.025,gold)
publish('Hone')

# A tightly bound spare straw bundle at the practice post.
for i in range(27):
    d=radial(i*2.4)*(.095*(i/27)**.5)
    p=V((-.34,.08,-.07))+d
    twig([p,p+.343*up+.056*X,p+up*rand.uniform(.52,.663)+.117*X+d*.4],[.026,.021,.011],rand.choice([cord,gold,'A06027']),5)
for h in [.138,.374]:
    lathe(V((-.34+.18*h,.08,h)),[(0,.119,oak),(.011,.122,red),(.041,.122,red),(.052,.119,cord)],14)
publish('Sheaf')

# Cedar flower boxes and iron corners beneath the cottage windows.
for x in [-1.63,1.63]:
    rail((x,-2.078,.894),(1.096,.184,.189),oak)
    for h in [.817,.967]:rail((x,-2.171,h),(1.118,.036,.033),cord)
    for s in [-1,1]:
        rail((x+s*.438,-2.184,.897),(.074,.037,.212),iron)
        for h in [.845,.954]:pin((x+s*.438,-2.201,h),.016,gold)
        herbs(V((x+s*.337,-2.113,.979)),4)
publish('WindowHerbs')
for ob in bpy.context.scene.objects:
    if ob.data.validate(clean_customdata=False):raise ValueError(ob.name)
if os.getenv('CRAFT_SOURCE'):bpy.ops.wm.save_as_mainfile(filepath=os.environ['CRAFT_SOURCE'])
bpy.ops.export_scene.gltf(filepath=str(Path(os.environ.get('REALM_PROP_STAGE','models/eclipse'))/'forest-craft.glb'),
    export_materials='NONE',export_texcoords=False,export_vertex_color='ACTIVE')
