"""Articulated field models for keepers.py. Dimensions in metres, facing -Y."""
import random
rng=random.Random(712)

def loft(rows,col,n=16,long=False,sharp=False):
    # Each station gives centre XYZ and the two radii perpendicular to the spine.
    vs=[]; faces=[]
    for x,y,z,w,d in rows:
        for i in range(n):
            a=i*2*pi/n
            vs.append((x+w*sin(a),y if long else y-d*cos(a),z+d*cos(a) if long else z))
    for j in range(1,len(rows)):
        for i in range(n):
            u=(j-1)*n+i; v=(j-1)*n+(i+1)%n
            faces.append((u,v,v+n,u+n))
    faces.extend([tuple(reversed(range(n))),tuple(range(len(vs)-n,len(vs)))])
    data=b.data.meshes.new('Contour')
    data.from_pydata(vs,[],faces)
    o=b.data.objects.new('Contour',data);sc.collection.objects.link(o)
    if col not in palette:
        mat=b.data.materials.new(col)
        mat.diffuse_color=tuple((int(col[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
        palette[col]=mat
    data.materials.append(palette[col])
    if not sharp:
        for f in data.polygons[:-2]:f.use_smooth=True
    group.append(o)
    return o

def oval(x,y,z,w,d,h,c,tilt=0):
    o=shape(m.primitive_ico_sphere_add,x,y,z,w,d,h,c,(0,tilt,0),subdivisions=2)
    for f in o.data.polygons:f.use_smooth=True
    return o

if kind=='snowhare':
    coat='836957'; pale='cabda6'; soot='312a29'
    part('Hare',(0,0,0))
    # A long arched back, tucked abdomen, and folded hocks.
    loft([(0,-.149,.264,.04,.06),(0,-.11,.212,.082,.122),(0,-.039,.19,.101,.129),
          (0,.063,.175,.11,.136),(0,.17,.162,.126,.151),(0,.251,.145,.095,.11),
          (0,.287,.153,.037,.047)],coat,24,True)
    oval(0,.284,.152,.045,.061,.055,pale)
    oval(0,-.122,.22,.07,.049,.107,pale)
    for s in [-1,1]:
        oval(s*.095,.121,.128,.065,.129,.117,coat)
        oval(s*.11,.078,.025,.036,.139,.024,'a4947a')
        loft([(s*.051,-.11,.018,.022,.022),(s*.05,-.1,.082,.017,.019),
              (s*.058,-.062,.142,.029,.04),(s*.07,-.053,.212,.035,.046),(s*.051,-.044,.258,.015,.022)],'98775d',12)
        oval(s*.052,-.136,.023,.024,.063,.021,pale)
        for i in [-1,0,1]:
            egg(s*.052+i*.012,-.191,.017,.007,.014,.009,'86755f')
    part('HareHead',(0,-.108,.247))
    loft([(0,-.326,.291,.018,.014),(0,-.307,.29,.036,.031),
          (0,-.268,.299,.056,.053),(0,-.222,.321,.073,.072),
          (0,-.173,.332,.083,.083),(0,-.134,.33,.078,.081),
          (0,-.089,.312,.063,.063),(0,-.069,.307,.033,.032)],coat,24,True)
    oval(0,-.26,.262,.044,.061,.02,pale)
    oval(0,-.328,.295,.014,.006,.008,soot)
    for s in [-1,1]:
        oval(.022*s,-.301,.282,.022,.024,.017,'b9a48c')
        oval(.061*s,-.226,.347,.013,.026,.021,'b09671')
        oval(.065*s,-.228,.347,.012,.022,.017,'332b27')
        oval(.07*s,-.232,.346,.009,.014,.013,'a0692e')
        oval(.074*s,-.235,.346,.006,.011,.01,'151419')
        egg(.078*s,-.242,.351,.0026,.0026,.0026,'e5decc')
        oval(.058*s,-.216,.36,.008,.034,.01,'977960',s*.22)
    for s,label in [(-1,'EarL'),(1,'EarR')]:
        part(label,(s*.04,-.133,.387))
        # Dark tips and inset pinnae. One ear angles back to listen.
        sweep=.097 if s>0 else .145
        def ear(t,w,d,offset=0):
            return (s*(.04+t*.053),-.133+sweep*t+offset,.387+t*.232,w,d)
        loft([ear(0,.017,.019),ear(.28,.032,.025),ear(.64,.035,.021),
              ear(.84,.026,.015),ear(.917,.009,.007)],'917861',14)
        loft([ear(.09,.006,.004,-.02),ear(.3,.022,.009,-.02),
              ear(.6,.024,.007,-.018),ear(.82,.009,.004,-.015)],'67453e',12)
        loft([ear(.78,.031,.019),ear(.925,.019,.013),ear(1.02,.002,.002)],soot,14)

elif kind=='quill':
    # Tawny courier owl. The primaries overlap from wrist to wingtip.
    umber='493932'; wheat='b2946d'; shadow='231f21'
    part('Breast',(0,0,0))
    loft([(0,.08,-.31,.047,.059),(0,.053,-.245,.114,.102),
          (0,0,-.115,.156,.127),(0,0,.047,.174,.15),
          (0,.01,.155,.119,.11)],'725742',20)
    for i in range(-3,4):
        loft([(i*.044,.237,-.415+.009*abs(i),.022,.009),
              (i*.036,.192,-.344,.036,.015),(i*.016,.089,-.116,.039,.016)],umber if i%2 else '584339',8)
    # Mottled breast with narrow, tapered dark shafts.
    oval(0,-.053,-.027,.149,.11,.208,'ac906d')
    for j in range(6):
        for i in range(-3,4):
            x=(i+.33*(j%2))*.037
            z=.092-.05*j+rng.uniform(-.012,.012)
            r=1-(x/.149)**2-((z+.027)/.208)**2
            if r<.16:continue
            y=-.053-.11*r**.5
            loft([(x*.94,y,z-.034,.001,.001),(x,y-.004,z,.008,.007),
                  (x,y+.006,z+.022,.003,.006)],rng.choice(['6a4733',umber,'775237']),5)
    for s in [-1,1]:
        for i in [-1,0,1]:
            x=.069*s+i*.022
            oval(x,-.036,-.247,.014,.038,.018,'a48958')
            loft([(x,-.078,-.283,.002,.003),(x,-.072,-.256,.009,.012),(x,-.059,-.243,.009,.01)],shadow,7)
    # A leather message tube and two narrow brass straps.
    taper(0,.139,-.095,.042,.044,.262,'643e2b',1)
    for z in [-.213,.023]:taper(0,.139,z,.046,.047,.027,'b58849',1)
    for s in [-1,1]:
        part('WingL' if s==-1 else 'WingR',(.125*s,0,.097))
        oval(.265*s,0,.103,.192,.119,.064,umber,-s*.16)
        for i in range(12):
            u=i/11
            x=s*(.172+.581*u)
            y=.298-.263*u*u
            z=.012+.169*u
            base=s*(.143+.293*u)
            loft([(base,-.067,.114+.03*u,.047,.026),
                  (.6*x+.4*base,y*.48,z*.5+.067,.061,.017),
                  (x,y,z,.033,.009),(x+s*.013,y+.031,z,.003,.002)],
                  ['3c332e','574337','69513e'][i%3],9,True)
            for j in range(2):
                k=.32+j*.32
                # Flattened coverts need only two tapered faces per side.
                cx=base*(1-k)+x*k
                cy=-.067+(y+.067)*k
                cz=.131+u*.063-j*.024
                loft([(cx,cy-.077,cz,.012,.005),(cx,cy,cz,.052,.014),
                      (cx,cy+.077,cz,.004,.002)],wheat if (i+j)%3 else '88684c',5,True)
    part('OwlHead',(0,0,.148))
    oval(0,-.027,.21,.176,.155,.161,umber)
    for s in [-1,1]:
        oval(.069*s,-.13,.202,.092,.059,.102,'94755b')
        oval(.073*s,-.15,.202,.079,.046,.088,'c6b593')
        oval(.064*s,-.176,.219,.049,.029,.046,'342823')
        for r,y,c in [(.032,-.201,'b77a29'),(.021,-.209,'171415')]:
            oval(.064*s,y,.217,r,.011,r,c)
        egg(.064*s-.007,-.22,.226,.004,.002,.004,'ece2cc')
        oval(.076*s,-.173,.256,.075,.025,.02,'735239',-s*.18)
        for j in range(3):
            loft([(s*(.079+.014*j),-.08,.291,.033,.033),
                  (s*(.121+.011*j),-.054,.318,.026,.024),
                  (s*(.16+.009*j),.014,.354+.011*j,.002,.002)],umber if j!=1 else wheat,8)
    loft([(0,-.234,.135,.002,.003),(0,-.217,.172,.02,.029),(0,-.187,.219,.024,.026)],'302b29',9)

elif kind=='iven':
    # Road warden in a ridged sallet, overlapping plate and faded wool.
    iron='48454a'; steel='797579'; rim='b7aca1'; brass='b59463'
    hide='49342b'; mail='302e32'; red='632a30'; black='17171a'
    part('Guard',(0,0,0))
    for s in [-1,1]:
        x=.125*s
        oval(x,-.046,.064,.077,.158,.064,hide)
        for j in range(3):
            oval(x,-.047-.046*j,.097-.012*j,.078,.066,.034,iron if j%2 else steel)
        loft([(x,0,.084,.059,.077),(x,0,.164,.052,.06),(x,0,.339,.074,.085),
              (x,0,.422,.063,.073),(x,-.012,.473,.072,.072)],steel,10,sharp=True)
        for z in [.15,.364]:
            taper(x,0,z,.076 if z>.2 else .062,.092 if z>.2 else .075,.028,hide,1)
        oval(x,-.04,.482,.085,.081,.103,iron)
        box(x,-.121,.488,.075,.012,.075,steel,pi/4)
        taper(x,0,.68,.081,.096,.35,mail,1.23)
        for j in range(3):
            taper(x,-.013,.549+.088*j,.097,.113,.097,steel,.89)
            taper(x,-.013,.505+.088*j,.097,.115,.011,rim,1)
    loft([(0,0,.666,.247,.179),(0,0,.978,.17,.132),(0,0,1.23,.218,.145),
          (0,0,1.401,.105,.104)],mail)
    for s in [-1,1]:
        for j in range(4):
            x=s*(.149-j*.009);z=.655+j*.069
            box(x,-.146,z,.186,.109,.06,iron if j%2 else steel,s*.166)
            box(x,-.179,z-.046,.187,.009,.01,rim,s*.166)
            for a in [-1,1]:egg(x+a*.071,-.18,z+.012,.008,.007,.008,brass)
    # A split tabard and the two crossing baldric straps.
    for s in [-1,1]:
        box(s*.049,-.199,.674,.094,.034,.432,red,-s*.045)
        box(s*.049,-.218,.501,.089,.007,.014,brass)
    box(0,-.222,.697,.059,.012,.059,brass,pi/4)
    loft([(0,0,.906,.172,.134),(0,0,1.029,.162,.136),(0,-.014,1.192,.234,.181),
          (0,-.006,1.282,.231,.16),(0,0,1.345,.124,.124)],steel,12,sharp=True)
    for j in range(3):
        taper(0,-.006,.942+j*.043,.19,.155+j*.006,.056,iron,.94)
        taper(0,-.006,.917+j*.043,.191,.157+j*.006,.008,rim,1)
    taper(0,0,.893,.202,.168,.078,hide,1)
    box(0,-.177,.891,.095,.021,.067,brass)
    box(0,-.189,.891,.066,.008,.042,hide)
    box(.019,-.194,.891,.051,.009,.008,brass)
    loft([(.029,-.158,1.022,.029,.014),(-.047,-.197,1.133,.031,.015),
          (-.101,-.192,1.217,.031,.015),(-.189,-.11,1.323,.031,.015)],hide,8)
    box(-.07,-.212,1.172,.071,.014,.042,brass,-.59)
    box(.07,-.174,1.201,.058,.014,.058,brass,pi/4)
    # Folded mantle cascades from collar to calves.
    for j in range(11):
        x=(j-5)*.059
        loft([(x,.263+.026*sin(j*4),.253+.07*cos(j*4),.051,.028),
              (x*.89,.218+.021*sin(j*4),.81,.054,.041),
              (x*.71,.158,1.3,.046,.039)],red if j%2 else '49232a',8)
    for i in range(3):
        taper(0,0,1.328+.037*i,.238-.031*i,.193-.023*i,.064,red if i!=1 else '81393a',.88)
    for s in [-1,1]:
        x=.278*s
        part('Shield' if s<0 else 'Lance',(x,0,1.28))
        taper(x,0,1.102,.066,.073,.358,mail,1.19)
        for i in range(4):
            z=1.13+i*.047; w=.091+i*.012
            taper(x,0,z,w,.124+i*.008,.071,iron if i<3 else steel,.89)
            taper(x,0,z-.032,w+.001,.125+i*.008,.009,rim,1)
        oval(x,0,1.303,.128,.149,.073,steel)
        oval(x,-.023,.977,.09,.082,.086,iron)
        loft([(s*.309,-.121,.75,.056,.059),(s*.308,-.101,.829,.064,.071),
              (x,-.043,.962,.082,.081)],steel,10,sharp=True)
        oval(.313*s,-.144,.711,.064,.068,.075,hide)
        for j in range(4):box(.317*s,-.196,.677+j*.021,.082,.032,.019,iron)
    x=.334
    taper(x,-.163,.998,.017,.017,1.948,'5e4430',1)
    for z in [.077,.598,.804,1.826,1.935]:taper(x,-.163,z,.024,.024,.034,brass,1)
    loft([(x,-.163,1.921,.016,.014),(x,-.163,1.989,.056,.023),
          (x,-.163,2.184,.001,.001)],rim,4,sharp=True)
    taper(x,-.163,1.948,.022,.022,.076,iron,1)
    box(x+.091,-.156,1.873,.18,.013,.084,red,-.11)
    part('Buckler',(-.278,0,1.28))
    for y,w,c in [(-.248,.258,rim),(-.26,.239,hide),(-.269,.223,iron)]:
        loft([(-.304,y,.411,.008,.012),(-.304,y,.62,w*.75,.015),
              (-.304,y,.846,w,.021),(-.304,y,1.053,w,.015),
              (-.304,y,1.11,w*.32,.011)],c,12,sharp=True)
    for s in [-1,1]:
        box(-.304+s*.07,-.295,.895,.035,.017,.209,brass,s*.75)
        box(-.304+s*.07,-.295,.745,.035,.017,.209,brass,-s*.75)
        for i in range(4):egg(-.304+s*.199,-.291,.84+i*.061,.01,.01,.01,rim)
    box(-.304,-.302,.817,.014,.011,.33,brass)
    part('Visor',(0,0,1.391))
    loft([(0,0,1.393,.095,.105),(0,0,1.487,.132,.143),(0,0,1.586,.133,.15),
          (0,.017,1.684,.104,.121),(0,.019,1.723,.033,.049)],steel,16)
    taper(0,-.011,1.544,.136,.162,.057,black,1)
    loft([(0,-.022,1.393,.078,.108),(0,-.035,1.469,.118,.152),
          (0,-.022,1.526,.139,.167)],iron,12,sharp=True)
    taper(0,-.007,1.573,.148,.181,.028,rim,.94)
    box(0,-.181,1.541,.014,.018,.08,steel)
    for s in [-1,1]:
        for j in range(4):
            u=.018+j*.021
            v=-.034-.156*(1-(u/.12)**2)**.5
            box(s*u,v,1.484,.009,.024,.043,black,s*.11)
        egg(.134*s,0,1.558,.019,.023,.023,brass)
    for i in range(5):
        oval(0,.024+i*.051,1.734+.044*sin(i*.88)-.024*i,.032,.082,.046,red)
