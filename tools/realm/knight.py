"""Knights of Eclipse. Individual garment panels share texture atlases and the Eclipse bind pose."""
import bpy as b
import os
from math import sin,cos,pi
from mathutils import Vector
from random import Random
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
out=Path('models/eclipse/knight').resolve()
atlas=b.data.images.load(str(Path('textures/eclipse/shibu.jpg').resolve()))
mat=b.data.materials.new('Black steel and madder')
mat.use_nodes=True
tex=mat.node_tree.nodes.new('ShaderNodeTexImage')
tex.image=atlas
atlas.pack()
mat.node_tree.links.new(tex.outputs[0],mat.node_tree.nodes.get('Principled BSDF').inputs[0])
points=[];uv=[];loops=[];rig=[];panel=[];groups={}
# Geometry sharing is explicit. Individual bits select heroes in party order.
ALL=63
def heroes(*ids):
    return sum(1<<(i-1) for i in ids)
wardrobe={
    'Face':1, 'Cuirass':heroes(1,3,4,5),
    'Cowl':heroes(1,3,6),
    'Mantle':1,'Frayed hem':1,'Shoulder wrap':1,
    'Harness':heroes(1,3,5),'Sun clasp':heroes(1,3,6),'Clasp inlay':heroes(1,3,6),
    'Tassets':heroes(1,3,5),'Skirt piping':heroes(1,3,5),'Skirt stud':heroes(1,3,5),
    'Mail skirt':heroes(1,3,5),'Gambeson':heroes(1,3,5,6),
    'Armet':1,'Visor':1,'Visor hinge':1,
}
# The knight and rogue share heavy plate. Other costumes have their
# own torso, hip, sleeve and lower leg surfaces in tailoring.py.
for item in ('Cuirass','Harness','Tassets',
             'Skirt piping','Skirt stud','Mail skirt','Gambeson','Cowl','Sun clasp','Clasp inlay',
             'Poleyn','Knee trim','Greave','Ankle guard','Shoulder lining','Mail','Vambrace',
             'Cuff edging','Calf strap','Sword belt','Belt rivet','Collar links','Collar rim',
             'Gorget','Gauntlet','Chausses','Knee lining','Sleeve','Sleeve band'):
    wardrobe[item]=wardrobe.get(item,ALL)&heroes(1,6)
wear=ALL
flow_codes={}
def strand_code(delta):
    # Octahedral tangent encoding. glTF maps Blender XYZ to X,Z,-Y.
    x,y,z=delta.x,delta.z,-delta.y
    norm=abs(x)+abs(y)+abs(z)
    if norm<1e-9:return 0
    x/=norm
    y/=norm
    if z<0:
        x,y=(1-abs(y))*(1 if x>=0 else -1),(1-abs(x))*(1 if y>=0 else -1)
    return round((x+1)*63.5)+128*round((y+1)*31.5)

def grid(name,n,m,fn,j,kind=0,closed=True):
    mask=wardrobe.get(name,ALL)&wear
    if not mask:return
    start=len(points)
    for row in range(m):
        for i in range(n):
            x,h,z,u,v=fn(row,i/n if closed else i/(n-1))
            points.append((x,-z,h))
            if kind==3:
                # Strand-space coordinates follow the moving guide curves.
                if name=='Crown':flow=i/n*22
                elif not closed:flow=i/(n-1)*24
                else:flow=sin(2*pi*i/n)*.5+.5+((start*29)%71)/17
                uv.append((flow,1-row/(m-1)))
            else:uv.append((u/1536,1-v/1024) if kind in (2,18,19) else (u/853,1-v/1280))
            # One integer encodes a joint pair and the second influence in percent.
            a,c,w=j(h,x) if callable(j) else (j,0,0)
            rig.append((a*64+c)*128+round(w*100))
            panel.append(mask*32+kind)
            if row and (i or closed):
                q=start+row*n+i;p=q-1 if i else q+n-1
                loops.append((p-n,q-n,q,p))
    if kind==3:
        centers=[]
        for row in range(m):
            k=start+row*n
            centers.append(sum((Vector(p) for p in points[k:k+n]),Vector())/n)
        for row in range(m):
            lo=max(0,row-1)
            hi=min(m-1,row+1)
            along=centers[hi]-centers[lo]
            for i in range(n):
                if name in ('Crown','Lower hair'):
                    along=Vector(points[start+hi*n+i])-Vector(points[start+lo*n+i])
                flow_codes[start+row*n+i]=strand_code(along)
    groups.setdefault(name,[]).extend(range(start,len(points)))
def ease(a):
    t=max(0,min(1,a))
    return t*t*(3-2*t)
def torso(h,x):
    q=max(0,min(2.999,(h-1.1)*7))
    return 1+int(q),2+int(q),q-int(q)
def skirt(h,x):
    return 1,45 if x>0 else 49,min(.85,max(0,1.05-h)*2.6)*min(1,abs(x)*12)
# Row coordinates are elevation, half width, depth, atlas scanline and left/right edges.
def loft(name,rows,j,x=0,z=0,arm=0,kind=0,n=24,shape=None):
    def vertex(r,t):
        h,w,d,v,l,u=rows[r]
        s,c=sin(t*2*pi),cos(t*2*pi)
        a,y,f=x+w*s,h,z+d*c
        if arm:a,y,f=arm*h,1.59-arm*w*s,f-.064
        if name=='Cuirass' and v>290:
            u-=min(1,(v-290)/62)*44
        if shape:a,y,f=shape(a,y,f,s,c,r)
        return a,y,f,l+(u-l)*(s+1)/2,v
    if name=='Cowl':kind=6
    if name=='Gorget':kind=8
    if name=='Mail':kind=10
    if name in ['Cuff edging','Locket']:kind=7
    grid(name,n,len(rows),vertex,j,kind)
finger_reach=(.067,.074,.069,.055)
exec(compile(Path('tools/realm/cordwainer.py').read_text(),'cordwainer.py','exec'))
exec(compile(Path('tools/realm/poleyn.py').read_text(),'poleyn.py','exec'))
def knee_uv(start,n,x,u,v,scale,width=853,height=1280):
    # A flat atlas row collapses into a pinched dot at full flexion.
    # Project the rounded end along the thigh, matching the boot below.
    for i in range(start,start+n):
        a,b,_=points[i]
        uv[i]=((u+(a-x)*scale)/width,1-(v+b*scale)/height)

def riding_plate(h,x):
    # The skirt ends above the hip pivot. Give the hanging plates full
    # thigh influence before the forward leg can swing through them.
    return 1,45 if x>0 else 49,.98*ease((1.044-h)/.14)
# Split the gambeson front and back like a riding coat. Both halves
# meet under the belt but can follow opposite legs independently.
for side in (-1,1):
    def split(r,t):
        h,w,d,v,l,u=[(.694,.226,.157,718,269,489),(.714,.227,.158,706,267,487),
            (.822,.221,.154,641,273,483),(.925,.208,.151,564,279,478),
            (1.011,.194,.148,511,286,467),(1.105,.165,.127,451,299,467)][r]
        cut=ease((1.01-h)/.33)
        a=t*pi
        across=side*sin(a)
        return w*across+side*(.002+.016*cut),h+.037*cut*cos(a)**8,d*cos(a),l+(u-l)*(across+1)/2,v
    grid('Gambeson',15,6,split,riding_plate,0,False)
loft('Cuirass',[(1.09,.16,.12,449,305,460),(1.16,.174,.139,421,312,461),(1.18,.183,.148,407,315,469),(1.195,.172,.143,400,313,466),(1.25,.168,.132,376,314,465),(1.36,.194,.155,326,308,470),(1.45,.21,.167,283,304,467),(1.51,.211,.16,251,307,461),(1.58,.217,.131,218,310,463),(1.636,.168,.102,196,333,450),(1.655,.08,.08,183,359,431)],torso,n=36,shape=lambda x,y,z,s,c,r:(x,y-.031*max(c,0)**6,z+.021*max(c,0)**12))
# A continuous overlapping mail skirt under the plates.
loft('Mail skirt',[(.913,.198,.155,603,340,409),(1.023,.19,.151,529,348,409),(1.076,.171,.139,512,350,411)],skirt,kind=10)
loft('Sword belt',[(1.023,.19,.15,482,297,460),(1.03,.2,.158,479,297,460),(1.098,.188,.152,438,294,471),(1.109,.178,.142,435,294,471)],1,kind=15,shape=lambda x,y,z,s,c,r:(x,y-.021*s,z))
loft('Gorget',[(1.54,.112,.105,167,411,448),(1.681,.092,.089,155,405,448),(1.702,.092,.094,151,408,449),(1.71,.092,.094,158,412,448),(1.712,.069,.065,156,411,440)],5)
# A single folded cowl carries both pins. The lower edge dips over
# the chest while the return on the back covers the cloak attachment.
winding=[(1.56,.125,.13),(1.584,.172,.177),(1.604,.183,.193),
         (1.619,.18,.189),(1.633,.165,.17),(1.64,.166,.174),
         (1.654,.179,.185),(1.667,.175,.18),(1.674,.159,.164),
         (1.68,.161,.166),(1.691,.163,.169),(1.697,.15,.15),
         (1.7,.134,.138),(1.695,.11,.104),(1.68,.09,.093)]
def cowl(r,t):
    h,w,d=winding[r]
    a=t*pi*2
    s,c=sin(a),cos(a)
    front=max(c,0)
    q=r/(len(winding)-1)
    bias=(.024-.015*q)*s+.004*sin(a*4+3*q)
    # The upper turn gathers under the large brooch, crossing the lower
    # wrap diagonally. Leave the back edge buried over the cloak seam.
    dip=front**3*(.076-.072*q)
    bias+=front**2*(.024*s*(1-1.7*q)+.007*sin(3*a+q*4.2))
    bias+=.009*q*max(0,-c)
    d+=front**2*(.006+.006*sin(4*a-5*q))
    ripple=.003*cos(7*a+q*5)+.002*sin(11*a-7*q)
    width=w-.043*s*s*(1-front**2)+ripple
    return width*s,h+bias-dip+.012*(1-front)*q,(d+ripple)*c-.01*max(-c,0),390+49*s,224-3*r
grid('Cowl',56,len(winding),cowl,4,6)
for side,j,leg in [(1,8,45),(-1,27,49)]:
    x=side*.091
    # The backing occupies the patella. End the thigh inside it so a
    # bent leg never presents an open cylinder through the knee cop.
    loft('Chausses',[(.584,.042,.052,843,453,514),(.64,.078,.083,804,435,514),(.84,.089,.101,722,421,501),(.924,.087,.101,681,422,500),(.982,.081,.091,645,424,495),(1.08,.076,.079,614,424,492)],riding_plate,x)
    # Keep a separate trim around the lower lames.
    for h,w,d in [(.767,.114,.14),(.887,.116,.148)]:
        loft('Skirt piping',[(h,w,d,226,478,534),(h+.005,w+.001,d+.002,229,473,544),(h+.011,w-.001,d,231,476,547)],riding_plate,side*.125,kind=7,shape=lambda a,h,f,s,c,r:(a,h-.038*c*c,f))
    loft('Tassets',[(.77,.112,.137,661,413,506),(.783,.113,.139,654,410,503),(.884,.101,.138,594,408,501),(.895,.114,.146,581,406,493),(1.013,.084,.134,498,413,475)],riding_plate,side*.125,shape=lambda a,h,f,s,c,r:(a,h-.038*c*c,f))
    leg_armor(side,leg)
    loft('Ankle',[(.068,.049,.061,1137,493,530),(.132,.058,.072,1116,487,538),(.198,.056,.066,1098,487,538)],boot_shaft(leg),x,kind=9)
    boot(side,leg)
    def ankle(h,x):
        return leg+1,leg+2,.83*(1-ease((h-.085)/.106))
    # A rolled edge follows the arch of the instep. Reuse the same
    # skin blend and profile on the raised lip so it bends with the boot.
    def guard(a,h,f,s,c,r):
        return a,h+.021*max(c,0)**2+.009*max(-c,0)**2,f+.019*max(0,c)**3
    loft('Ankle guard',[(.113,.068,.087,1112,481,541),(.11,.077,.099,1107,483,544),
         (.119,.078,.099,1100,483,544),(.144,.076,.094,1081,480,541),
         (.172,.071,.086,1071,482,544),(.187,.069,.078,1067,478,540),
         (.19,.057,.065,1064,478,540)],ankle,x,shape=guard)
    loft('Ankle guard',[(.113,.078,.1,188,464,484),(.117,.079,.1,190,464,484)],
         ankle,x,kind=7,shape=guard)
    # A riveted outer hinge sits clear of the other foot. Weight it
    # with the middle of the plate to avoid shearing the rosette.
    def hinge(r,t):
        radius,offset=[(.012,.072),(.013,.078),(.009,.081),(.007,.079),(.005,.083),(.001,.084)][r]
        a=t*2*pi
        return x+side*offset,.144+radius*cos(a),radius*sin(a),474+9*cos(a),192+9*sin(a)
    grid('Ankle guard',10,6,hinge,lambda h,x:ankle(.144,x),7)
    # The padding follows the chest. Keep it under the articulated
    # shoulder shell and the inner edge of the collar.
    loft('Shoulder lining',[(1.484,.037,.06,326,517,566),(1.552,.083,.107,335,518,566),
         (1.61,.075,.092,344,523,571),(1.648,.057,.069,353,521,570),(1.66,.004,.005,362,524,572)],
         4,side*.18,-.048,kind=15,n=24)
    loft('Mail',[(.147,.029,.037,311,522,553),(.232,.086,.09,317,515,565),(.36,.081,.088,342,523,569),(.496,.073,.075,367,529,573),(.524,.03,.032,369,529,573)],j,arm=side)
    loft('Vambrace',[(.403,.006,.005,381,548,569),(.405,.063,.067,383,530,580),(.459,.091,.096,398,528,591),(.505,.087,.086,429,528,586),(.538,.074,.072,445,533,586),(.653,.055,.054,520,541,578),(.711,.062,.065,546,529,580),(.755,.052,.054,560,531,579)],j+1,arm=side)
    loft('Gauntlet',[(.715,.043,.05,551,534,582),(.755,.051,.064,565,520,582),(.817,.045,.061,594,519,580),(.851,.026,.053,610,518,572)],j+2,arm=side)
    # The small finger starts behind the knuckle line. Curl the tips
    # toward the palm and vary their spread without changing wrist reach.
    for k,reach in enumerate(finger_reach):
        def finger(a,h,f,s,c,r):
            q=r/5
            return a,h-.031*q*q,f+(.039-k*.026)*(1+.06*sin(pi*q))
        loft('Finger',[(.814+i*reach/5,w,w*.8,592+i*10,521+k*13,532+k*13)
             for i,w in enumerate([.018,.017,.015,.014,.012,.003])],
             j+2,arm=side,n=8,shape=finger)
    def thumb(a,h,f,s,c,r):
        return a,h-(.014,.025,.036,.042,.044)[r],f+(.038,.052,.058,.05,.041)[r]
    loft('Thumb',[(.747,.022,.021,565,520,536),(.777,.023,.021,585,520,536),
         (.803,.019,.018,595,520,536),(.825,.015,.014,609,521,536),
         (.831,.004,.003,616,521,536)],j+2,arm=side,n=9,shape=thumb)
# Pleats narrow into the shoulders. The hem is driven on GPU in the game.
def cloak(r,t):
    q=1-r/18
    a=2*t-1
    # Arcs widen around the legs. Stagger the low points and let the
    # outer folds turn forward, keeping them clear of the scabbard.
    phase=23*a+1.3*q+.72*sin(a*8-q)
    f=sin(phase)+.29*sin(phase*2.1)+.18*sin(phase*3.51+.6)
    torn=.016*sin(133*a)+.023*sin(74*a)**7+.033*max(0,sin(37*a))**12
    drop=1.63-q*1.488+q**6*(.038*a*a-.067*a+.018*f+.039*sin(13*a+.7)+torn)
    # The shoulder yoke must clear the plate when the chest twists.
    roll=ease((abs(a)-.24)/.6)*(1-ease(q/.48))
    drop-=.052*a*a*(1-ease(q/.25))
    z=-.209-.128*q+(.013+.035*q)*f+q*.208*a**4-.041*roll
    fringe=ease((abs(a)-.79)/.21)*q
    billow=.03*sin(pi*q)+.011*sin(9*q+1.7*a)+.007*sin(19*q)*q
    x=a*(.239+.319*q**.91+billow-.082*(1-ease(q/.23)))+.029*q+.011*q*f+.007*fringe*sin(83*q)
    z+=fringe*(.051*sin(8*q+.3*a)+.009*sin(47*q))
    return x,drop,z,613+29*a+8*sin(phase),531+441*q
def drape(h,x):
    return 1,4,max(0,min(1,(h-.44)/1.08))
grid('Mantle',81,19,cloak,drape,1,False)
# Strands are anchored to identical hem coordinates so they follow its rig.
for k in range(1,79,2):
    def fray(r,t):
        a=1-r/2
        x,h,z,u,v=cloak(0,(k+t)/80)
        return x+.01*a*sin(k),h-a*(.01+.035*sin(k*19)**2)*(1-.65*t),z-.003*a,u,v
    grid('Frayed hem',2,3,fray,drape,1,False)
# Individual front-facing texture landmarks. Centre, iris height, nose,
# mouth, chin, half-width at the temple. The rear of the skull is under hair.
landmarks=[(264,202,293,345,423,135),(772,214,301,348,422,138),
           (1286,214,301,342,421,135),(266,723,814,862,937,139),
           (774,724,809,862,941,143),(1293,707,803,856,942,133)]
exec(compile(Path('tools/realm/anatomy.py').read_text(),'anatomy.py','exec'))
face_surface('Face',1,1,0,0,0)

def cap(r,t):
    a=t*2*pi;c=cos(a);s=sin(a)
    edge=(.034*sin(17*a)+.021*sin(33*a+.2))*max(0,c)**2
    b=(1-r/11)*(.5*pi+.38-.975*c+.044*sin(a*4)*max(0,c)+edge*(1-r/11)**5)
    if wear==heroes(1):
        # End the inner cap above the ears. Leave room for the tapered
        # outer waves at the nape and turn the edge inside the skull.
        # Close the small windows between the lifted roots of the part.
        b+=.115*max(0,c)**6*(1-r/11)**3
        b-=1.09*ease((b-1.35)/1.65)
        tuck=1-.24*ease((b-1.34)/.43)
        return .185*sin(b)*s*tuck,1.944+.222*cos(b),.205*sin(b)*c*tuck-.013,0,0
    return .185*sin(b)*s,1.944+.222*cos(b),.205*sin(b)*c-.013,404+30*s,26+13*abs(c)
wear=ALL^heroes(1,3)
grid('Crown',64,12,cap,6,3)
wear=heroes(1)
grid('Crown',40,12,cap,6,3)
wear=ALL
# Sweep tapered sections through cubic guide curves. Secondary strands break
# the outline at the temples, parting and nape.
rng=Random(412)
# Preserve the independent random sequence of the other five orders.
for _ in range(800):rng.random()  # Previous hair stream, 400 samples per side.
# The shoulder clasps and guard are embossed discs with a rolled rim.
def disc(name,x,y,z,r,u,v,j,kind=0,angle=0):
    def mount(dx,dy,d):
        return x+dx*cos(angle)+d*sin(angle),y+dy,z-dx*sin(angle)+d*cos(angle)
    def emboss(row,t):
        f,d=[(1,0),(1,.009),(.85,.013),(.8,.009),(.01,.018)][row]
        a=f*cos(2*pi*t);b=f*sin(2*pi*t)
        return *mount(a*r,b*r,d),u+a*13,v-b*13
    grid(name,10 if r<.01 else 24,5,emboss,j,kind)
    if name=='Sun clasp':
        for k in range(8):
            a=k*pi/4
            def inlay(row,t):
                s,d=[(.11,.001),(.37,.004),(.75,.0005)][row]
                return *mount(r*s*cos(a)+d*sin(a)*sin(t*2*pi),r*s*sin(a)-d*cos(a)*sin(t*2*pi),.018+d*cos(t*2*pi)),473+7*s,185+9*s
            grid('Clasp inlay',6,3,inlay,j,7)
for side,arm in [(1,8),(-1,27)]:
    x,h,z,*_=cowl(6,side*.102)
    disc('Sun clasp',x,h,z-.005,.032 if side>0 else .024,474,192,4,angle=side*.52)
    # Leather harness crossing from shoulder to opposite waist.
    def harness(row,t):
        q=row/16
        h=1.147+.441*q
        x=side*(.136+.035*q+.035*(t-.5))
        z=.081+.049*sin(q*pi)-.036*q
        return x,h,z-.026*(t-.5),319+15*t,407-151*q
    if side<0:grid('Harness',4,17,harness,torso,0,False)
    # Raised band around the cuff.
    for k in range(2):
        h=.526+.173*k
        w=.081-.019*k
        loft('Cuff edging',[(h,w,.078-.01*k,444,533,581),(h+.005,w+.003,.081-.01*k,447,533,581),(h+.012,w,.078-.01*k,452,533,581)],j=arm+1,arm=side,n=16)
exec(compile(Path('tools/realm/scabbard.py').read_text(),'scabbard.py','exec'))
# Fold the mantle around the collar rather than ending in a flat edge.
def mantle(r,t):
    a=t*2-1
    q=r/9
    x,h,z,u,v=cloak(18,t)
    # Start at the exact cloak seam. Roll the outer corners inward
    # behind the plates and bury the last row under the wool.
    turn=ease(q)
    lift=sin(q*pi)
    return (x*(1-turn)+.089*a*turn,h*(1-turn)+1.661*turn+.019*lift,
            z*(1-q)-.062*q-.028*a*a*lift,u,v+87*q)
grid('Shoulder wrap',81,10,mantle,4,1,False)
for side,leg,arm in [(1,45,8),(-1,49,27)]:
    # Metal studs and piping along the tassets, belt, gloves and cuffs.
    # Two low-profile fasteners at the top of the underbelt.
    for a in (.38,.71):
        def fastener(r,t):
            radius,depth=[(.005,.0),(.005,.003),(.001,.005)][r]
            angle=side*a+radius*cos(t*2*pi)/.19
            return ((.19+depth)*sin(angle),1.087-.021*sin(angle)+radius*sin(t*2*pi),
                    (.153+depth)*cos(angle),474,192)
        grid('Belt rivet',7,3,fastener,1,7)
    for k in range(3):
        disc('Skirt stud',side*.115,.794+k*.047,.131,.0047,475,192,riding_plate)
exec(compile(Path('tools/realm/orders.py').read_text(),'orders.py','exec'))
exec(compile(Path('tools/realm/hair.py').read_text(),'hair.py','exec'))
exec(compile(Path('tools/realm/tailoring.py').read_text(),'tailoring.py','exec'))
exec(compile(Path('tools/realm/redmantle.py').read_text(),'redmantle.py','exec'))
exec(compile(Path('tools/realm/elias.py').read_text(),'elias.py','exec'))
exec(compile(Path('tools/realm/arlens.py').read_text(),'arlens.py','exec'))
exec(compile(Path('tools/realm/apprentice.py').read_text(),'apprentice.py','exec'))
exec(compile(Path('tools/realm/shibu.py').read_text(),'shibu.py','exec'))
mesh=b.data.meshes.new('Eclipse orders')
mesh.from_pydata(points,[],loops)
obj=b.data.objects.new('Eclipse orders',mesh)
b.context.collection.objects.link(obj)
mesh.materials.append(mat)
for source in ('faces','tailoring'):
    material=mat.copy()
    material.name=source
    image=b.data.images.load(str(Path('textures/eclipse/'+source+'.webp').resolve()))
    image.pack()
    next(n for n in material.node_tree.nodes if n.type=='TEX_IMAGE').image=image
    mesh.materials.append(material)
for f in mesh.polygons:
    code=panel[f.vertices[0]]%32
    f.material_index=1 if code==2 else 2 if code in (18,19) else 0
layer=mesh.uv_layers.new()
for loop in mesh.loops:layer.data[loop.index].uv=uv[loop.vertex_index]
for poly in mesh.polygons:poly.use_smooth=True
groom_normals(mesh)
# Keep the upper 13 bits outside the editable scene's membership flags.
# Triangle compression can rotate the first corner. Runtime garment
# selection must therefore be invariant across every corner of a face.
membership=[(tag,layers[v],story_switch.get(v)) for v,tag in enumerate(panel)]
# Panels 25 and up belong to story actors. A shared leather prop must
# use the player leather panel, even if it resembles a story accessory.
for v,tag in enumerate(panel):
    if tag%32>=25 and (tag>>5 or v not in story_switch):
        raise ValueError(f'Story-only panel {tag%32} on player or unowned vertex {v}')
for face in loops:
    first=membership[face[0]]
    if any(membership[v]!=first for v in face[1:]):
        raise ValueError('Mixed wardrobe triangle at '+str(face))
del membership
packed_panels=panel.copy()
for vertex,owner in story_switch.items():
    if panel[vertex]%32==3:
        assert owner==1 and vertex in flow_codes
    else:packed_panels[vertex]|=owner<<11
for vertex,direction in flow_codes.items():
    packed_panels[vertex]|=direction<<11
# Reuse the six spare tangent bits on sword parts. 0 is static,
# 1 is reserved for the bell, 2..63 run from fixed buckle to blade.
for v,layer in enumerate(layers):
    if layer in (CASE,HILT):
        assert packed_panels[v]<1<<11
        packed_panels[v]|=(2+round(61*hanger_weight.get(v,1)))<<18
packed_rig=[code|(layer<<19) for code,layer in zip(rig,layers,strict=True)]
# Hair uses the whole tangent field. An exact quarter above the integer
# rig code keeps equipment layers intact even for a cached older loader.
for v in story_switch:
    if panel[v]%32==3:
        assert packed_rig[v]<1<<21
        packed_rig[v]+=.25
for name,values in [('_rig',packed_rig),('_panel',packed_panels)]:
    attr=mesh.attributes.new(name,'FLOAT','POINT')
    attr.data.foreach_set('value',values)
for name,indices in groups.items():obj.vertex_groups.new(name=name).add(indices,1,'REPLACE')
b.ops.export_scene.gltf(filepath=os.environ.get('REALM_KNIGHT_STAGE',str(out.with_suffix('.glb'))),export_materials='NONE',export_attributes=True,export_texcoords=True)
exec(compile(Path('tools/realm/atelier.py').read_text(),'atelier.py','exec'))
