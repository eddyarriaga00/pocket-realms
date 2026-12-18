"""blender -b -t 4 --python-exit-code 1 -P tools/stations.py -- all
STATION_SOURCE optionally points to a private directory for editable studies.
"""
import sys, os, bpy
from pathlib import Path
from math import pi,tau,sin,cos
from mathutils import Vector as V
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from forest_mesh import faces,point,publish,lathe,twig,radial,blade,up,rand

gold='F4BC60'
bronze='AC6329'
iron='474052'
ivory='FDE2AA'
teal='205770'
red='9B3436'

def batch(name,mat=None,bevel=0):
    obj=publish(name)
    m=bpy.data.materials.new(mat or name)
    m.diffuse_color=(1,1,1,1)
    m.metallic=0
    m.roughness=.82
    obj.data.materials.append(m)
    if bevel:
        for f in obj.data.polygons:f.use_smooth=False
        mod=obj.modifiers.new('Worn arrises','BEVEL')
        mod.width=bevel
        mod.segments=1
        mod.harden_normals=True
        bpy.context.view_layer.objects.active=obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj

def box(x,y,z,w,d,h,c='FFFFFF',a=0):
    u=radial(a)*w*.5
    v=radial(a+pi/2)*d*.5
    o=V((x,y,z))
    rings=[]
    for s in [-1,1]:
        rings.append([point(o+u*i+v*j+s*up*h*.5,c,.81+s*.19) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]])
    l,r=rings
    faces.append(tuple(reversed(l)))
    faces.append(tuple(r))
    for i in range(4):faces.append((l[i-1],l[i],r[i],r[i-1]))

def line(a,b,r,c,n=6):
    twig([V(a),V(b)],[r,r],c,n)

def band(x,y,z,r,h,c,n=12):
    lathe(V((x,y,z)),[(0,r,c),(h,r,c)],n)

def finial(x,y,z):
    lathe(V((x,y,z)),[(0,.118,bronze),(.033,.133,gold),(.062,.071,iron),
        (.102,.065,gold),(.165,.093,bronze),(.31,.004,gold)],8)

def chimes():
    for x in (-.74,.74):
        box(x,0,1,.145,.157,2.41)
        box(x,0,.156,.206,.214,.36)
    batch('BellStand','582e23',.012)
    box(0,0,2.014,1.87,.193,.174)
    box(0,0,2.142,1.99,.239,.095)
    batch('BellRail','925032',.014)
    for x in (-.74,.74):
        finial(x,0,2.185)
        for z in [.12,.34,1.78,1.91,2.06]:box(x,0,z,.193,.212,.046,gold)
        for s in [-1,1]:
            line((x,-.093,1.78),(x+s*.206,-.093,2.034),.027,bronze)
        for k in range(6):
            z=.61+k*.16
            blade(V((x,-.084,z)),V((x,-.084,z+.138)),V((.044,0,0)),V((0,-.02,0)),bronze,gold)
    for i in range(15):
        x=(i-7)*.106
        box(x,-.102,2.016,.062,.018,.063,gold if i%2 else teal,pi/4)
    batch('BellInlay')
    for j,c in enumerate(['FF912B','91EDFF','CD91FF']):
        # Pivot at the iron hook. The skirt, clapper and silk tongue swing together.
        drop=.35+.09*j
        line((0,0,0),(0,0,-drop),.014,gold)
        for z in [-.07,-drop+.03]:band(0,0,z,.039,.042,bronze,8)
        lathe(V((0,0,-drop)),[(-.466,.175,bronze),(-.44,.19,gold),(-.405,.157,bronze),
          (-.357,.136,iron),(-.15,.116,bronze),(-.093,.114,gold),(-.064,.087,bronze),(-.028,.059,iron),(0,.015,gold)],16)
        for z,r in [(-.405,.163),(-.355,.142),(-.155,.124)]:band(0,0,z-drop,r,.017,gold,16)
        for k in range(10):
            u=radial(k*tau/10)
            blade(.142*u-up*(drop+.336),.122*u-up*(drop+.176),up.cross(u)*.039,.019*u,c,ivory)
        line((0,0,-drop-.455),(0,0,-drop-.596),.019,bronze)
        lathe(-up*(drop+.577),[(-.116,.005,c),(-.021,.074,c),(.027,.059,ivory),(.076,.012,c)],8)
        for k in range(j+1):band(0,0,-drop-.717-k*.041,.038,.032,c,8)
        batch('Chime'+str(j)).location=((j-1)*.47,0,1.936)

def loom():
    for s in (-1,1):
        box(s*.58,0,.88,.136,.19,2.06)
        box(s*.58,0,.09,.222,.887,.189)
    batch('LoomFrame','733822',.015)
    for z in [.395,1.686]:box(0,0,z,1.434,.171,.149)
    batch('Rollers','582e23',.016)
    for s in [-1,1]:
        finial(s*.58,0,1.89)
        for z in [.395,1.686]:
            line((s*.53,0,z),(s*.74,0,z),.101,bronze,10)
            line((s*.58,-.131,z),(s*.58,-.097,z),.055,gold)
        line((s*.58,-.35,.16),(s*.58,0,.53),.046,bronze)
    for i in range(23):
        x=(i-11)*.043
        line((x,-.074,.4),(x,-.074,1.707),.008,ivory,4)
        line((x,-.088,.37),(x,-.08,.24+.03*cos(i*3)),.012,gold if i%2 else ivory,4)
    box(0,-.089,.703,.989,.033,.622,teal)
    for s in [-1,1]:
        for k in range(2):box(s*(.411+.052*k),-.11,.702,.026,.017,.608,gold if k else red)
    for j in range(13):
        for i in range(15):
            r=abs(i-7)+abs(j-6)
            if r in (0,1,3,5,6,9,10):
                box((i-7)*.049,-.119,.444+.043*j,.049,.021,.042,ivory if r in (0,5,10) else gold if r<6 else red)
    for z in [.455,.97,1.004]:line((-.49,-.125,z),(.49,-.125,z),.012,ivory)
    # Glazed oil light and bail at the end of the beam.
    lamp=V((.732,-.05,1.242))
    lathe(lamp,[(0,.048,bronze),(.052,.113,gold),(.074,.087,bronze),(.114,.078,'FFBD45'),
        (.238,.078,'FFF3A1'),(.262,.113,bronze),(.35,.015,gold)],8)
    line((.732,-.05,1.588),(.732,0,1.7),.013,iron)
    batch('SunCloth')
    twig([V((x,0,0)) for x in [-.206,-.12,.12,.206]],[.005,.044,.044,.005],gold,8)
    for i in range(9):
        x=(i-4)*.019
        line((x-.008,0,0),(x+.009,0,0),.05,red if i%3 else ivory)
    batch('Shuttle').location=(-.25,-.156,1.084)

def still():
    for x in [-.63,.63]:
        for y in [-.25,.25]:box(x,y,.344,.128,.14,.955)
        box(x,0,.31,.091,.58,.116)
    batch('StillBase','582e23',.014)
    for i in range(3):box(0,(i-1)*.256,.8,1.606,.25,.097)
    batch('StillTop','925032',.008)
    for x in [-.63,.63]:
        for y in [-.25,.25]:box(x,y,.599,.145,.156,.053,iron)
    o=V((-.371,.034,.85))
    lathe(o,[(0,.194,iron),(.051,.243,bronze),(.094,.239,iron),(.162,.251,'9E4723'),
        (.32,.253,'DA803E'),(.407,.214,'96401E'),(.429,.23,gold),(.459,.203,bronze),
        (.5,.158,'F49845'),(.557,.071,bronze),(.601,.058,gold)],20)
    for z,r in [(.108,.255),(.327,.256),(.428,.236)]:band(o.x,o.y,o.z+z,r,.023,gold,20)
    for j in range(14):
        p=o+radial(j*tau/14)*.252
        band(p.x,p.y,p.z+.289,.018,.028,gold,6)
    # One continuous copper condenser with an outlet over the receiver.
    coil=[o+up*.59,o+up*.706,V((-.248,.034,1.627)),V((.084,.112,1.627))]
    for j in range(43):
        a=tau*j/12
        coil.append(V((.222-.135*cos(a),.112+.135*sin(a),1.602-.0091*j)))
    coil.extend([V((.42,.105,1.174)),V((.42,.105,1.113))])
    twig(coil,[.025]*len(coil),'F9AA4E',7)
    lathe(V((.42,.105,.851)),[(0,.098,iron),(.131,.12,teal),(.2,.054,'75C2AF'),(.23,.063,gold)],12)
    for j,c in enumerate(['5FDABC','FF9E37','C469AA']):
        o=V((.123+j*.222,-.207,.851))
        lathe(o,[(0,.07,iron),(.035,.091,c),(.16,.089,c),(.208,.041,ivory),(.244,.04,c),(.25,.052,gold),(.282,.034,bronze)],10)
        band(o.x,o.y,o.z+.08,.094,.045,ivory,10)
        for i in range(j+1):box(o.x+.031*(i-j/2),o.y-.094,o.z+.105,.012,.01,.032,red)
    batch('CopperWorm')

def spring():
    for i in range(17):
        a=i*tau/17
        p=radial(a)*.816
        box(p.x,p.y,.152,.257,.285,.5+.055*sin(i*4),'F8F3EB' if i%2 else 'B6C5CD',a)
    batch('SpringCurb','84849c',.024)
    # Recessed fountain with a fan of tapered voussoirs. Axes of the
    # stone arch lie in XZ. Preserve separate chamfers along the joints.
    box(0,.644,.631,1.04,.213,.63,'414B56')
    for x in [-.487,.487]:
        for j in range(3):box(x,.574,.414+j*.183,.207,.286,.177,'E8D9B9')
        for z in [.408,.935]:box(x,.545,z,.265,.334,.068,'CCBDA4')
    for j in range(11):
        rings=[]
        for y in [.415,.716]:
            rings.append([point((r*cos(a),y,.941+r*sin(a)),'FFF5DC' if j%2 else 'CDCDC7') for r,a in
                [(.383,(j+.014)*pi/11),(.58,(j+.014)*pi/11),(.58,(j+.986)*pi/11),(.383,(j+.986)*pi/11)]])
        l,r=rings
        faces.extend([tuple(l),tuple(reversed(r))])
        for k in range(4):faces.append((l[k-1],r[k-1],r[k],l[k]))
    batch('SpringArch','646d89',.012)
    line((0,.512,.938),(0,.69,.938),.397,'374956',28)
    line((0,.498,.952),(0,.534,.952),.245,bronze,20)
    line((0,.477,.952),(0,.511,.952),.192,teal,20)
    for i in range(16):
        a=tau*i/16
        u=V((cos(a),0,sin(a)))
        v=V((-sin(a),0,cos(a)))
        o=V((0,.458,.952))
        blade(o+u*.163,o+u*(.328 if i%2 else .377),v*.041,V((0,-.031,0)),bronze,gold)
    for x in [-.487,.487]:
        for z in [.588,.775]:
            line((x,.397,z),(x,.437,z),.042,gold,4)
    for i in range(24):
        u=radial(i*2.4)
        o=u*.878+up*(.36+.034*sin(i*3))
        lathe(o,[(-.067,.082,'263A30'),(.052,.085,'598648'),(.074,.046,'94A937')],6,.2)
        for j in range(3):
            d=radial(j*2.4+i)
            blade(o,o+d*.135+up*(.089+.038*j),d.cross(up)*.04,up*.038,'185248','8AB948')
    line((0,.6,.827),(0,.29,.827),.067,bronze,10)
    line((0,.32,.827),(0,.265,.827),.085,gold,10)
    batch('MossCrown')
    lathe(V((0,0,0)),[(.236,.726,'20586C'),(.352,.726,'479699'),(.353,.49,'2C828B'),(.354,.21,'20587E')],32)
    twig([V((0,.26-.25*i/8,.826-.48*(i/8)**2)) for i in range(9)],
         [.05-.024*i/8 for i in range(9)],'AAFFF9',7)
    for i in range(13):
        a=tau*i/13
        u=radial(a)
        p=u*.103+up*.354
        blade(p-u*.036,p+u*.075,u.cross(up)*.022,up*.018,'56BACA','ECFDFF')
    batch('SpringWater')

builders={f.__name__:f for f in (chimes,loom,still,spring)}
for key in builders if sys.argv[-1]=='all' else [sys.argv[-1]]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rand.seed(3209)
    builders[key]()
    if os.getenv('STATION_SOURCE'):
        bpy.ops.wm.save_as_mainfile(filepath=str(Path(os.environ['STATION_SOURCE'])/(key+'.blend')))
    bpy.ops.export_scene.gltf(filepath=str(Path.cwd()/'models/eclipse'/(key+'.glb')),
        export_materials='EXPORT',export_vertex_color='ACTIVE',export_texcoords=False)
