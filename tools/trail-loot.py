"""blender -b --factory-startup --python-exit-code 1 -P tools/trail-loot.py
One painted mesh per drop. TRAIL_SOURCE may point to a private directory.
"""
import os,sys,bpy
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
sys.dont_write_bytecode=True
from forest_mesh import V,up,radial,lathe,twig,point,faces,blade,publish,tau,sin,cos,verts

bpy.ops.wm.read_factory_settings(use_empty=True)
honey='D99C4C'
light='FFE196'
gold='C27A2B'
ink='27192B'
wood='6D351E'
green='5A882D'
cream='FFE0AF'
wax='A02D34'
steel='435867'
X=V((1,0,0))
Y=V((0,1,0))
O=V((0,0,0))

def finish(key):
    floor=min(p[2] for p in verts)
    verts[:]=[(x,y,z-floor) for x,y,z in verts]
    ob=publish(key)
    ob.data.validate()
    ob.data.update()

def bead(p,size,dye,sides=8):
    x,y,z=size
    rings=[]
    for i in range(5):
        a=(i-2)*.71
        row=[]
        for j in range(sides):
            b=j*tau/sides
            row.append(point(p+V((x*cos(b)*cos(a),y*sin(b)*cos(a),z*sin(a))),dye,.58+.16*i))
        rings.append(row)
    faces.append(tuple(reversed(rings[0])))
    for lo,hi in zip(rings,rings[1:]):
        for i in range(sides):faces.append((lo[i-1],lo[i],hi[i],hi[i-1]))
    faces.append(tuple(rings[-1]))

def beam(p,size,dye):
    w,d,h=[v/2 for v in size]
    b=min(w*.16,d*.16,h*.36,.012)
    corners=[(-w+b,-d),(w-b,-d),(w,-d+b),(w,d-b),(w-b,d),(-w+b,d),(-w,d-b),(-w,-d+b)]
    prev=None
    # Fine fittings occupy only a few pixels. Keep the painted bevel on
    # the main planes and use two rings on narrow straps and stitching.
    if min(w,d,h)<.027:
        corners=[(-w,-d),(w,-d),(w,d),(-w,d)]
        levels=[(-h,1,.59),(h,1,1.12)]
    else:
        levels=[(-h,.92,.55),(-h+b,1,.76),(h-b,1,.92),(h,.92,1.24)]
    for z,f,k in levels:
        row=[point(p+V((x*f,y*f,z)),dye,k) for x,y in corners]
        if prev:
            for i in range(len(row)):faces.append((prev[i-1],prev[i],row[i],row[i-1]))
        else:faces.append(tuple(reversed(row)))
        prev=row
    faces.append(tuple(row))

def seal(p,r):
    lathe(p,[(0,r,wax),(.009,r*.96,'BE3B39'),(.014,r*.67,'792327')],9,.04)
    for i in range(4):
        v=radial(i*tau/4)
        blade(p+.016*up,p+.016*up+v*r*.62,up.cross(v)*r*.21,.004*up,honey,light)

def leaf(p,v):
    blade(p,p+.12*v+.032*up,up.cross(v)*.036,.028*up,green,'AECA59')

# Split firewood, pale cut rings and two rush bindings.
for j,(y,z) in enumerate([(-.09,.09),(.09,.09),(0,.241)]):
    p=y*Y+z*up
    w=.258+.019*j
    twig([p+X*i*w for i in [-1,-.9,.8,1]],[.086,.096,.088,.083],[wood,'844422','592E25'][j],9)
    for s in (-1,1):
        u=s*X
        twig([p+u*(w+i*.002) for i in range(5)],[.081,.076,.052,.041,.018],honey,9)
        for i in range(2):
            twig([p+u*(w+.009)+up*(i*.033) ,p+u*(w+.009)+up*(i*.033+.023)+Y*.012],[.003,.001],wood,3)
    for i in range(3):
        v=up*cos(i*2.1)+Y*sin(i*2.1)
        twig([p+v*.088+X*x for x in [-.2,-.08,.18]],[.004,.008,.001],'AE6435',3)
for s in [-1,1]:
    path=[X*s*.112+Y*y+up*z for y,z in [(-.11,0),(-.18,.065),(-.185,.115),(-.07,.308),(0,.34),(.07,.308),(.185,.115),(.18,.065),(.11,0),(-.11,0)]]
    twig(path,[.013]*len(path),cream)
finish('wood')
for kind in ['berry','pepper']:
    for i in range(5):
        v=radial(tau*i/5)
        p=v*.136+.11*up
        if kind=='berry':
            bead(p,(.084,.086,.084),['49509D','484D8A','683D94'][i%3],6)
            lathe(p,[(.075,.022,'8296DF'),(.082,.013,ink)],5)
            if i<3:leaf(p+.062*up,v)
        else:
            p=v*.135+.216*up
            twig([p+v*.087-.196*up,p+v*.058-.157*up,p-.078*up,p,p+.028*up],
                [.005,.03,.056,.064,.028],['EF4423','B41E11','D56917'][i%3],7)
            twig([p+.019*up,p+.056*up,p+.079*up+v*.023],[.034,.014,.006],green)
    if kind=='berry':
        bead(.192*up,(.09,.09,.09),'8770BC')
        leaf(.263*up,X)
    finish(kind)

for kind in ['stone','iron','gel','essence','ember','cinder']:
    base,mid,tip={
      'stone':('42414C','808698','C4C9C8'),'iron':('373945','738891','D9F0FF'),
      'gel':('156075','1EC6AB','AFFFE0'),'essence':('452B76','8D60D8','E9BFFF'),
      'ember':('722125','EF5929','FFEE8A'),'cinder':('231C30','6F2D43','F27948')}[kind]
    if kind=='iron':
        for i in range(3):
            p=(i-1)*Y*.145+up*(.104 if i==1 else 0)
            beam(p,(.365,.13,.098),mid)
            for s in [-1,1]:beam(p+X*.12*s,(.019,.132,.103),base)
            for j in range(4):
                v=radial(j*tau/4)
                blade(p+.05*up,p+.05*up+v*.048,up.cross(v)*.014,up*.003,base,tip)
    elif kind=='gel':
        for i in range(4):
            p=radial(i*tau/3)*.137 if i<3 else .119*up
            lathe(p,[(0,.109,base),(.047,.118,mid),(.124,.084,mid),(.155,.029,tip)],8,.13)
            bead(p+V((-.036,-.071,.129)),(.019,.012,.019),tip,5)
    else:
        for j in range(5):
            v=radial(j*tau/4)
            p=v*.139 if j<4 else O
            h=(.116+.048*(j%2)+.124*(j==4))*(1 if kind=='stone' else 1.62)
            # Offset the tips and break the regular crystal fan.
            h*=1+.135*sin(j*3.4+len(kind))
            start=len(verts)
            lathe(p,[(0,.091,base),(.23*h,.11,mid),(.76*h,.086,mid),(.81*h,.084,tip),
                (h,.061 if kind=='stone' else .009,tip)],5,.25)
            for k in range(start,len(verts)):
                x,y,z=verts[k]
                verts[k]=tuple(V((x,y,z))+v*z*(.25+.13*sin(2.6*j)))
        if kind=='essence':
            lathe(O,[(0,.182,ink),(.04,.189,gold),(.056,.19,light)],10)
    finish(kind)

for cooked in [False,True]:
    skin='BD662B' if cooked else '367C88'
    # River trout lying on its side. Split tail, dorsal and pectoral fins.
    bead(O,(.241,.112,.079),skin,12)
    for s in [-1,1]:
        blade(-X*.133,-X*.338+Y*.126*s,-Y*.046,.022*up,skin,honey if cooked else '549499')
        blade(-X*.12+Y*.086*s,X*.047+Y*.143*s,Y*.023,.021*up,steel,skin)
    bead(X*.174+up*.057,(.024,.024,.018),light)
    bead(X*.174+up*.069,(.013,.013,.009),ink,6)
    for i in range(4):
        x=-.123+.051*i
        twig([X*x+Y*.067+up*.039,X*(x+.023)+up*.081,X*x-Y*.059+up*.053],[.002,.008,.003],wood if cooked else '89C3C3',4)
    finish('cfish' if cooked else 'fish')
    twig([-X*.251,X*.251],[.034,.034],cream,7)
    for x in [-.24,.24]:
        for y in [-.03,.03]:bead(X*x+Y*y,(.038,.043,.05),cream,5)
    bead(O,(.188,.137,.126),'BD5725' if cooked else 'B33645',10)
    for i in range(4):
        p=X*(i*.066-.098)
        twig([p-Y*.11+up*.046,p+up*.125+X*.029,p+Y*.104+up*.072],[.003,.014,.003],wood if cooked else 'FFC29B',4)
    finish('cooked' if cooked else 'meat')

for s in [-1,1]:
    twig([s*X*h for h in [0,.19,.249,.251,.253]],[.135,.137,.127,.11,.079],'B66D3E',10)
    path=[X*.256*s+(.099-i*.004)*(Y*cos(i*.65)+up*sin(i*.65)) for i in range(21)]
    twig(path,[.009]*len(path),wood,4)
    twig([X*s*.102,X*s*.139],[.146,.146],ink,10)
    beam(X*s*.12+up*.141,(.056,.066,.021),honey)
finish('hide')
lathe(O,[(0,.097,ink),(.039,.141,'952341'),(.16,.16,'CE3153'),(.233,.135,'ED5470'),
    (.295,.056,'F2AB8B'),(.35,.054,'763542'),(.36,.078,gold),(.388,.079,light),
    (.398,.058,wood),(.455,.062,'AE6943')],12)
for h,r in [(.081,.158),(.224,.147),(.33,.064)]:
    lathe(up*h,[(0,r,gold),(.012,r+.001,light)],12)
for s in [-1,1]:
    beam(Y*.159*s+up*.151,(.113,.013,.031),cream)
    beam(Y*.16*s+up*.151,(.031,.013,.113),cream)
seal(up*.455,.048)
finish('tonic')
for j,(x,y,count) in enumerate([(-.084,-.074,5),(.117,.097,2),(.148,-.121,1)]):
    for i in range(count):
        p=V((x+.007*sin(i*2),y,.041*i))
        lathe(p,[(0,.105,gold),(.01,.112,honey),(.031,.112,gold),(.038,.105,light),(.04,.081,honey)],10)
    for k in range(8):
        v=radial(k*tau/8)
        blade(p+up*.041,p+up*.041+v*(.079 if k%2 else .056),up.cross(v)*.018,up*.009,gold,light)
finish('coin')

def export(key):
    if os.getenv('TRAIL_SOURCE'):
        for i,o in enumerate(bpy.context.scene.objects):o.location=(i%4,i//4,0)
        bpy.ops.wm.save_as_mainfile(filepath=str(Path(os.environ['TRAIL_SOURCE'])/(key+'.blend')))
        for o in bpy.context.scene.objects:o.location=O
    bpy.ops.export_scene.gltf(filepath=str(Path(os.getenv('REALM_PROP_STAGE','models/eclipse'))/(key+'.glb')),
        export_materials='NONE',export_texcoords=False,export_vertex_color='ACTIVE')

export('trail-loot')
bpy.ops.wm.read_factory_settings(use_empty=True)
# Old-world bindings and receipts on city finds.
def arch(p,w,h,dye):
    twig([p+X*w*cos(tau*i/18)+up*h*sin(tau*i/18) for i in range(10)],[.016]*10,dye,5)

beam(up*.188,(.55,.43,.376),'C38851')
for axis in [0,1]:
    beam(up*.19,[(.036,.44,.38),(.56,.036,.38)][axis],cream)
beam(V((.134,-.098,.382)),(.178,.104,.011),'FADFAD')
for i in range(3):
    beam(V((.133,-.123+.024*i,.39)),(.105-.021*i,.007,.005),wood)
seal(up*.385,.057)
finish('parcel')

for tool in [True,False]:
    shell='AC2930' if tool else '237E76'
    beam(up*.11,(.543,.354,.213),steel if tool else cream)
    beam(up*.216,(.566,.377,.023),ink)
    beam(up*.265,(.563,.373,.084),shell)
    for s in [-1,1]:
        beam(X*s*.144-Y*.19+up*.209,(.059,.026,.092),honey)
        beam(X*s*.144-Y*.207+up*.201,(.032,.015,.051),gold)
        beam(X*s*.144+up*.308,(.069,.052,.027),steel)
    twig([V((x,0,z)) for x,z in [(-.14,.31),(-.123,.384),(-.087,.403),(.087,.403),(.123,.384),(.14,.31)]],
         [.02,.02,.024,.024,.02,.02],ink,7)
    if tool:
        for i in range(4):beam(X*(i-1.5)*.078-Y*.185+up*.102,(.018,.016,.14),'26313E')
    else:
        for s in [-1,1]:
            beam(Y*.098*s+up*.31,(.48,.013,.008),honey)
        beam(-Y*.181+up*.114,(.164,.016,.076),shell)
    finish('toolbox' if tool else 'lunch')

for bag in [False,True]:
    beam(up*.173,(.437,.276,.326),'CE9B56' if bag else '743E24')
    for s in [-1,1]:
        arch(Y*.099*s+up*.329,.123,.126,wood)
        beam(X*.211*s+up*.166,(.024,.281,.318),honey if bag else '4E291D')
    if bag:
        beam(-Y*.145+up*.164,(.195,.018,.133),'497055')
        blade(-Y*.159+up*.132,-Y*.16+up*.21,X*.035,-Y*.009,honey,cream)
        bead(X*.1+up*.371,(.089,.087,.081),'BB2028')
        leaf(X*.1+up*.442,-X)
        twig([X*-.07+up*.31,X*-.116+up*.49,X*-.148+up*.597],[.059,.065,.044],'E1943D',8)
        for i in range(3):
            twig([V((-.16,-.042,.451+i*.047)),V((-.106,-.06,.427+i*.047))],[.009,.005],cream)
    else:
        # Continue the straps across the lid and the back, where the
        # traveller first sees the pack from the other bank.
        beam(Y*.142+up*.103,(.436,.019,.116),'99532B')
        beam(Y*.153+up*.159,(.43,.01,.012),honey)
        for s in [-1,1]:
            u=X*s*.116
            beam(u+up*.336,(.042,.345,.017),'A96636')
            beam(u+Y*.156+up*.194,(.042,.021,.295),'AA693C')
            beam(u+Y*.17+up*.225,(.057,.009,.048),honey)
            beam(u+Y*.175+up*.225,(.032,.005,.023),wood)
            beam(u+Y*.17+up*.085,(.013,.01,.014),light)
            for j in range(4):
                beam(X*s*(.024+.04*j)+Y*.154+up*.064,(.018,.006,.006),cream)
        beam(-Y*.15+up*.242,(.414,.033,.193),'AC6437')
        for s in [-1,1]:
            beam(X*s*.116-Y*.17+up*.189,(.044,.022,.272),wood)
            beam(X*s*.116-Y*.188+up*.145,(.057,.016,.051),honey)
            for j in range(5):
                beam(X*s*(.033+.037*j)-Y*.171+up*.164,(.012,.006,.005),cream)
    finish('grocery' if bag else 'satchel')

for i,dye in enumerate(['B83929','276163','CB862E']):
    p=radial(i*tau/3)*.124
    lathe(p,[(0,.083,steel),(.013,.097,'B4BEC3'),(.031,.089,dye),(.104,.089,dye),
        (.121,.089,cream),(.165,.089,cream),(.179,.089,dye),(.219,.088,dye),
        (.243,.079,steel),(.26,.084,'E1E1D7'),(.263,.069,'738394')],9)
    bead(p+up*.265-Y*.028,(.026,.031,.007),ink,6)
    bead(p+up*.271+Y*.016,(.017,.026,.006),'CECED1',5)
finish('cans')
for i,dye in enumerate(['235051','7E2633','34314D']):
    p=X*(.029 if i==1 else -.018)+up*(.053+.107*i)
    beam(p,(.437,.329,.078),cream)
    for s in [-1,1]:
        beam(p+up*.045*s,(.475,.359,.018),dye)
    beam(p-X*.227,(.029,.356,.104),dye)
    for j in [-1,1]:
        beam(p-X*.23+Y*.104*j,(.032,.017,.108),honey)
    beam(p-Y*.19+X*.092,(.046,.089,.008),wax)
for j in [-1,1]:
    beam(p+up*.055+Y*.138*j,(.356,.009,.004),gold)
    beam(p+up*.055+X*.178*j,(.009,.278,.004),gold)
for j in range(8):
    v=radial(j*tau/8)
    blade(p+up*.058,p+up*.058+v*.106,up.cross(v)*.023,up*.007,gold,light)
finish('books')

beam(up*.012,(.555,.382,.024),wood)
for s in [-1,1]:
    for i in range(3):
        beam(Y*.187*s+up*(.047+i*.056),(.56,.024,.045),[gold,'A95D29',honey][i])
        beam(X*.275*s+up*(.047+i*.056),(.024,.379,.045),'AB6838')
    for t in [-1,1]:
        beam(Y*.163*s+X*.25*t+up*.102,(.035,.035,.2),wood)
for i in range(6):
    p=X*(i%3-1)*.163+Y*(.082 if i<3 else -.082)+up*.172
    bead(p,(.082,.082,.089),wax if i%2 else 'F18A25',6)
    leaf(p+up*.078,radial(i*1.6))
finish('basket')

beam(up*.035,(1.42,.757,.07),ink)
for i in range(7):
    beam(X*(i-3)*.189+up*.071,(.17,.721,.017),steel)
for s in [-1,1]:
    beam(X*.686*s+up*.097,(.049,.756,.116),steel)
    beam(Y*.364*s+up*.088,(1.33,.031,.036),honey)
    for t in [-1,1]:beam(X*.685*s+Y*.293*t+up*.15,(.056,.069,.018),honey)
finish('cargoTray')
export('street-loot')
