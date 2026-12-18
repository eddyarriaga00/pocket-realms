"""Elias's cottage. Blender Z up, -Y towards the open wall. Units are tiles."""
from pathlib import Path
import sys,os,bpy
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent))
from forest_mesh import point,faces,lathe,twig,publish,blade,V,up,radial,tau,cos,sin,rand
bpy.ops.wm.read_factory_settings(use_empty=True)
X,F=V((1,0,0)),V((0,-1,0))
iron,soot,copper,brass,ivory='37313A','201923','AF5E30','F1B45C','FFE7AD'
hide,welt,ink='673325','A05B31','321924'

def tube(path,r,c,n=6):
    twig(path,[r]*len(path),c,n)

def ring(p,r,t,c,n=20):
    tube([p+radial(j*tau/n)*r for j in range(n+1)],t,c,5)

def stud(p,r,c):
    twig([p,p+F*r*.44,p+F*r*.68],[r,r*.91,r*.33],c,8)

# Spun copper lip over a smoke-blackened belly. Spout tip meets the steam emitter.
p=V((7.49,-1.819,0))
lathe(p,[(.445,.122,soot),(.456,.15,iron),(.51,.203,'28202B'),(.604,.236,'48404B'),
 (.678,.223,iron),(.731,.194,soot),(.742,.187,copper),(.762,.194,brass),(.772,.171,iron),
 (.783,.202,copper),(.79,.199,brass),(.804,.15,iron),(.83,.075,'62514B'),(.836,.038,soot),
 (.863,.026,copper),(.878,.047,brass),(.895,.041,brass),(.9,.02,copper)],28,.009)
for h,r in [(.529,.216),(.697,.216)]:ring(p+up*h,r,.006,copper,26)
for i in range(-5,6):
    a=i*.211
    d=X*sin(a)+F*cos(a)
    stud(p+.231*d+.615*up,.011,copper)
    blade(p+.554*up+.226*d,p+.595*up+.241*d,.013*(X*cos(a)-F*sin(a)),d*.01,copper,brass)
for s in (-1,1):
    twig([p+X*s*r+.681*up for r in (.195,.237,.251)],[.059,.053,.032],copper,10)
tube([p+.239*cos(i*tau/36)*X+(.683+.394*sin(i*tau/36))*up for i in range(19)],.017,iron,8)
for j in range(4):
    o=p+up*(1.091+.078*j)
    d=X if j%2 else F
    tube([o+.031*d*cos(i*tau/12)+.062*up*sin(i*tau/12) for i in range(13)],.009,copper,5)
spout=[p-r*X+up*h+F*z for r,h,z in [(.152,.58,0),(.238,.613,.018),(.286,.672,.053),
        (.296,.759,.086),(.32,.817,.093),(.333,.831,.096)]]
twig(spout,[.093,.082,.056,.038,.047,.05],iron,12)
twig([spout[-2],spout[-1],spout[-1]+up*.003],[.05,.052,.035],brass,12)
twig([spout[-1],spout[-1]+up*.005],[.036,.034],soot,12)
# Charred split logs, glowing checks and cut growth rings.
for i in range(3):
    a=V((6.28,-1.884-i*.046,.245+.079*i))
    b=a+V((1.39,.012,.048*(-1)**i))
    twig([a,a.lerp(b,.34),a.lerp(b,.78),b],[.06,.074,.068,.058],['49212A','612C22','351D21'][i],8)
    for j in range(7):
        q=a.lerp(b,.04+.136*j)+F*.069
        twig([q,q+.07*X+up*.014,q+.14*X],[.002,.009,.002],'FF8636',4)
publish('CopperKettle')

# Build each shoe around a tapered last. One curled toe, collapsed insteps,
# double stitched welts, lacing, pull loops and an open cuff.
def boot(x,z,s,scale):
    o=V((x,-z,0))
    def local(a,b,h):return o+scale*(X*(a+s*.12*b)+F*b+up*h)
    prev=None
    for h,w,front,back,col in [
        (.009,.102,.232,-.111,ink),(.037,.107,.239,-.113,soot),(.046,.108,.239,-.113,welt),
        (.057,.103,.234,-.107,brass),(.066,.102,.232,-.105,hide),(.098,.101,.217,-.104,welt),
        (.131,.096,.16,-.1,hide),(.174,.09,.093,-.099,hide),(.194,.087,.079,-.089,ink),
        (.22,.096,.086,-.094,welt),(.237,.091,.084,-.091,hide),(.317,.101,.088,-.095,hide),
        (.323,.113,.098,-.105,welt),(.36,.11,.097,-.102,welt),(.365,.09,.08,-.083,ivory),
        (.353,.083,.073,-.077,ink),(.238,.07,.061,-.062,soot)]:
        row=[]
        for i in range(16):
            a=tau*i/16
            b=(front+back+(front-back)*sin(a))*.5
            lift=.025*max(0,(b-.17)/.07)**2 if h<.12 else .007*s*cos(a)
            row.append(point(local(w*cos(a),b,h+lift),col,rand.uniform(.72,1.08)))
        if prev:
            for i in range(16):faces.append((prev[i],prev[i-1],row[i-1],row[i]))
        prev=row
    faces.append(tuple(reversed(prev)))
    for i in range(4):
        h=.161+i*.036
        for sign in (-1,1):
            a=local(.041*sign,.086,h)
            stud(a,.012*scale,brass)
            tube([a,local(0,.111,h+.013),local(-.041*sign,.088,h+.034)],.005*scale,ivory,4)
    tube([local(-.024,-.095,.329),local(0,-.11,.403),local(.024,-.092,.335)],.012*scale,welt)
    if s==1:
        stud(local(.024,.231,.083),.026*scale,soot)
        for k in [-1,0,1]:
            tube([local(k*.019,.238,.063),local(k*.019+.01,.235,.098)],.003*scale,ivory,4)
for s in [-1,1]:boot(11.98+.145*s,3.842+s*.035,s,1)
publish('MendedBoots')
for s in [-1,1]:boot(7+.112*s,2.085,s,.76)
publish('BridgeBoots')

def flask(o,h,r,glass,j,stopper=True):
    profile=[(0,.81,ink),(.064,1,copper),(.105,.96,glass),
          (.22,1,glass),(.25,1.018,ivory),(.47,1.017,'F6C984'),(.49,1,glass),
          (.59+.036*(j%3),.97,glass),(.727,.47,glass),(.833,.43,glass),
          (.843,.55,copper),(.893,.55,brass),(.896,.38,ink),(.99,.405,welt),(1,.374,'D48D47')]
    # The writing kit includes the bottle collars and corks.
    lathe(o,[(h*z,r*w,col) for z,w,col in (profile if stopper else profile[:9]+[(.92,.43,glass),(.94,.34,welt),(.99,.34,welt)])],14)
    for k in range(j%3+1):
        p=o+F*r*1.021+X*r*.32*(k-(j%3)*.5)
        tube([p+up*h*.292,p+up*h*.42],r*.064,ink,4)
    ring(o+.79*h*up,.46*r,.008,brass,14)
for j,col in enumerate(['397F75','7A475D','B95A28','385574','568747','825745']):
    flask(V((9.71+j*.284,-4.822,.82)),.28+(j%3)*.103,.11,col,j,False)
publish('Bitters')
# Citrus spiral. A pale pith edge shows where it was peeled. The same
# quest visibility as the hand-held rind keeps the worktop empty after pickup.
o=V((10.98,-5.21,.841))
for z,r,c in [(0,.018,'EE660F'),(.012,.009,'FFE092')]:
    path=[]
    for i in range(43):
        a=i*.28
        path.append(o+radial(a)*(.057+.0023*i)+up*(z+.004*(1+sin(3*a))+.0016*(42-i)))
    tube(path,r,c,6)
publish('CitrusRibbon')

o=V((9.51,-7.85,.82))
lathe(o,[(0,.14,hide),(.012,.157,copper),(.035,.157,brass),(.047,.12,hide),
         (.05,.121,'6A1927'),(.242,.117,'AB1226'),(.252,.148,hide),(.273,.157,brass),
         (.293,.144,welt),(.298,.079,hide),(.307,.05,brass),(.309,.03,ink)],20)
for i in range(12):
    ring(o+up*(.056+.016*i),.12,.009,['DA182C','9E1624','EF3244'][i%3],16)
for i in range(3):
    tube([o+radial(.9+j*.136)*.131+up*(.052+j*.0052+i*.027) for j in range(24)],.005,'F34146',4)
tube([o+V((.121,0,.081)),o+V((.151,-.024,.014)),o+V((.238,-.087,.012)),
      o+V((.302,-.103,.011)),o+V((.354,-.151,.012))],.011,'DA1725')
publish('ScarletSpool')
flask(V((0,0,-.123)),.225,.075,'327C74',2)
publish('RootSample')
# Individually chipped headers. Three concentric rings form a recessed
# joint, a worn bevel and a face catching the fire from below.
def stone(x,z,w,h,y,col):
    last=None
    corners=[(-1,-.76),(-.84,-1),(.82,-1),(1,-.72),(1,.77),(.83,1),(-.85,1),(-1,.68)]
    corners=[(a*rand.uniform(.92,1),b*rand.uniform(.92,1)) for a,b in corners]
    for scale,depth,shade in [(1,0,.44),(.98,.039,.73),(.86,.069,1)]:
        row=[point((x+a*w*scale/2,-y-depth+rand.uniform(-.005,.005),z+b*h*scale/2),
                   col,shade*(1-.16*b)*rand.uniform(.87,1.06)) for a,b in corners]
        if last:
            for j in range(len(row)):faces.append((last[j-1],last[j],row[j],row[j-1]))
        last=row
    center=point((x,-y-.076,z),col,.99)
    for j in range(len(last)):faces.append((last[j-1],last[j],center))

for side in [-1,1]:
    for i in range(5):
        stone(7+side*1.322,.154+i*.301,.397,.29,1.653,rand.choice(['786163','84706A','675666']))
    for i in range(4):
        stone(7+side*(.2+.402*i),.093,.4,.175,1.912,'705851')
    for i in range(3):
        stone(7+side*(.49+.33*i),1.908,.323,.302,1.367,'645059')
        stone(7+side*(.458+.357*i),2.241,.351,.336,1.367,'614D51')
    for i in range(7):
        u=7+side*(.214+i*.203)
        stud(V((u,-1.764,1.637)),.027,brass)
    # A bronze oak branch to either side of the family crest.
    branch=[]
    for j in range(9):
        p=V((7+side*(.397+j*.1),-1.474,2.102+.04*sin(j*.67)))
        branch.append(p)
        for k in [-1,1]:
            blade(p,p+X*side*.086+up*k*(.08+.032*sin(j)),X*.039,F*.027,copper,brass)
    tube(branch,.014,brass)
publish('HearthMasonry')

for ob in bpy.context.scene.objects:
    if ob.data.validate(clean_customdata=False):raise ValueError(ob.name)
if os.getenv('HEIRLOOMS_SOURCE'):bpy.ops.wm.save_as_mainfile(filepath=os.environ['HEIRLOOMS_SOURCE'])
bpy.ops.export_scene.gltf(filepath=str(Path(os.environ.get('REALM_PROP_STAGE','models/eclipse'))/'keeper-heirlooms.glb'),
    export_materials='NONE',export_texcoords=False,export_vertex_color='ACTIVE')
