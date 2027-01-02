"""Alternate equipment for the cottage and foster household.
Non-hair vertices have room for a story owner above the six wardrobe bits.
The owner toggles a garment off when shared, on when exclusive.
"""
story_switch={i:1 for i,tag in enumerate(panel) if tag==25}
# Keep Shibu's loose fringe on the hero and Leo, leaving the cap and
# underlayers in place beneath the keeper's swept silver part.
for v in groups['Locks']:
    if panel[v]>>5==heroes(1):story_switch[v]=1
for owner,items in [(2,('Tide pin','Tide enamel')),
                    (6,('Hood','Hood braid','Face veil','Mask binding','Belt pouch','Catch')),
                    (5,('Quiver','Quiver binding','Arrow','Fletching','Sling','Sling rivet',
                        'Laurel','Leaf pin','Collar chain'))]:
    for label in items:
        for i in groups[label]:
            assert panel[i]%32!=3
            story_switch[i]=owner

for label in ('Crystal','Bezel'):
    for v in groups[label]:
        if (panel[v]>>5)==heroes(5):story_switch[v]=5

def exclusive(first,owner):
    for v in range(first,len(points)):
        panel[v]%=32
        story_switch[v]=owner

wear=ALL
first=len(points)
# A flowering sprig on Elena’s right temple picks up the enamel from
# her apron clasps. Keep this entirely on the head joint.
# A brass stem pins a slightly cupped linen flower to the braid.
sweep('Flower pin',[(-.141,2.01,.067),(-.155,2.019,.108),(-.165,2.022,.119)],
      .004,6,7,steps=2,n=5)
for k in range(5):
    a=k*2*pi/5+.21
    def petal(row,t):
        u=row/5
        edge=2*t-1
        w=.017*(.08+sin(pi*u)**.54)*edge
        r=(.043+.004*cos(k*4))*u
        dx=r*cos(a)-w*sin(a)
        dy=r*sin(a)+w*cos(a)
        depth=.012*u*u+.005*edge*edge*sin(pi*u)
        return (-.163+.56*dx-.83*depth,2.022+dy,.116+.83*dx+.56*depth,
                474+edge*9,192-u*11)
    grid('Linen flower',5,6,petal,6,26,False)
sphere('Flower centre',(-.171,2.022,.122),(.013,.014,.013),6,11,9)
# The healer carries clean rolled dressings and two stoppered tinctures.
# A linen bib crosses the chest behind the remedy case.
def bib(r,t):
    q=r/8
    a=t*2-1
    x=a*(.121-.049*q)
    depth=(.149,.136,.137,.142,.155,.167,.17,.169,.16)[r]
    z=depth-(.041-.027*q)*a*a+.003*cos(3*pi*a)*(1-q)**2
    return x,1.092+.417*q-.028*(1-a*a)*q,z,474,192
grid('Healer linen',19,9,bib,torso,26,False)
for side in (-1,1):
    stud=leaf_point(side,4.7,.91,.011)
    sphere('Healer clasp',stud,(.021,.021,.013),4,7,10)
    x,h,z=stud
    sphere('Enamel',(x,h,z+.01),(.013,.013,.007),4,11,8)
    sweep('Linen ties',[bib(8,0 if side<0 else 1)[:3],(side*.084,1.548,.126),
          leaf_point(side,0,.337,.008),leaf_point(side,1.7,.47,.009),
          leaf_point(side,3.3,.72,.009),stud],.014,4,26,.48)
    sweep('Apron border',[bib(i,0 if side<0 else 1)[:3] for i in range(9)],.004,torso,7,steps=1,n=5)
# The white cross from the infirmary sign, embroidered on a teal patch.
box('Infirmary patch',-.027,1.451,.17,.032,.031,.005,torso,11)
for w,h in [(.007,.023),(.023,.007)]:box('Stitched cross',-.027,1.451,.177,w,h,.003,torso,26)
# A single weight pair prevents bottles or buckles sliding out as the
# spine twists. Hang the kit above the hip crease like a bandolier.
def fit_kit(start,x,y,z,scale,dx,dy,dz):
    a,c,w=torso(y+dy,x+dx)
    for i in range(start,len(points)):
        u,v,h=points[i]
        points[i]=(x+dx+(u-x)*scale,-z-dz+(v+z)*scale,y+dy+(h-y)*scale)
        rig[i]=(a*64+c)*128+round(100*w)
case_start=len(points)
# Form a soft rectangular open pouch with a rolled lip. The outer
# bottles must fit inside the corners, including at the widest point.
def pouch(x,h,z,s,c,r):
    return x/max(.001,abs(s))**.56,h,.197+z/max(.001,abs(c))**.56
loft('Remedy case',[(1.003,.001,.001,487,337,421),(1.006,.109,.041,482,337,421),
     (1.023,.127,.052,473,330,433),(1.108,.131,.055,426,330,433),
     (1.12,.133,.057,419,330,433),(1.127,.129,.054,415,330,433),
     (1.125,.122,.049,423,330,433),(1.083,.119,.045,452,330,433),
     (1.082,.001,.001,463,330,433)],1,kind=15,shape=pouch)
for h in (1.027,1.115):
    loft('Case piping',[(h,.133,.058,192,466,482),(h+.004,.133,.058,192,466,482)],
         1,kind=7,shape=pouch)
for side in (-1,1):
    x=side*.078
    sweep('Case strap',[(x,1.135,.127),(x,1.068,.14),(x,1.01,.15),
          (x,1.004,.216),(x,1.025,.248),(x,1.104,.252)],.014,1,27,.38,steps=2)
    sphere('Strap rivet',(x,1.096,.258),(.008,.008,.004),1,7,6)
for k in range(3):
    x=.018+.037*k
    loft('Rolled dressing',[(1.074,.017,.017,192,466,482),(1.172+.009*k,.017,.017,192,466,482),
         (1.172+.009*k,.005,.005,192,466,482)],1,x,.222,kind=26,n=12)
for x in (-.086,-.036):
    loft('Tincture',[(1.08,.021,.021,192,466,482),(1.143,.021,.021,192,466,482),
        (1.157,.012,.012,192,466,482),(1.169,.012,.012,192,466,482)],1,x,.219,kind=11,n=12)
    sphere('Cork',(x,1.17,.219),(.011,.012,.011),1,7,6)
    loft('Tincture label',[(1.129,.022,.022,192,466,482),(1.141,.022,.022,192,466,482)],
         1,x,.219,kind=26,n=12)
# Short leather hangers turn over the lip into the apron.
for side in (-1,1):
    x=side*.078
    sweep('Case hanger',[(x,1.158,.096),(x,1.153,.129),
          (x,1.127,.154),(x,1.08,.157)],.013,1,27,.37,steps=3)
fit_kit(case_start,0,1.066,.197,.86,0,.219,.003)
exclusive(first,5)

first=len(points)
# Daniel has combed the front away from the eyes. Grey appears first
# at the temples. Short waves turn back over the ears towards the nape.
for side in (-1,1):
    for k in range(14):
        q=k/13
        a=.91+2.01*q
        phase=side+4.13*k
        def lock(r,h,turn):
            return side*r*sin(a+turn),h,r*cos(a+turn)-.016
        sweep('Temple wave',[lock(.095,2.104,-.12),lock(.161,2.074,.01),
              lock(.196+.007*cos(phase),2.013+.023*sin(phase),.08),
              lock(.19+.006*sin(phase),1.948+.026*cos(phase),.13+.077*cos(phase)),
              lock(.177,1.912-.051*q+.011*sin(phase),.23+.041*cos(phase)),
              lock(.142+.009*cos(phase),1.849-.045*q+.021*sin(phase),.31+.071*sin(phase))],
              lambda u:.029*(.012+sin(pi*u)**.83),6,28,.41,2,5)
# Fan the longer forelocks from a single side part. Secondary locks
# break the outline without adding another material or draw range.
for k in range(16):
    s=-1 if k<11 else 1
    q=k/10 if s<0 else (k-11)/4
    lift=.01*sin(11*k)+.006*cos(7*k)-.013*q
    z=.105-.144*q
    guide=[(.059,2.106,z*.68),(.035+.035*s,2.135+lift,z),
           (.018+.079*s,2.133+lift,.149-.148*q),
           (s*(.112+.026*q),2.09+.022*q+lift,.169-.162*q),
           (s*(.143+.033*q),2.037+.042*q+lift,.151-.194*q),
           (s*(.167+.018*q),1.988+.047*q+lift,.093-.207*q),
           (s*(.164-.041*q+.017*sin(4*k)),1.982+.03*sin(k*5),.018-.2*q)]
    sweep('Combed wave',guide,lambda u:(.023+.006*sin(k))*(.01+sin(pi*u)**.79),6,28,.45,2,5)
    if k%2==0:
        loose=[(x+.008*s,h+.012*sin(pi*j/6),d+.009) for j,(x,h,d) in enumerate(guide)]
        sweep('Loose wave',loose,lambda u:.004*(.02+sin(pi*u)),6,28,.55,2,3)
# Fill the roots beneath the high side part without pulling the comb
# forward over the expression lines.
for j in range(8):
    t=j/7
    sweep('Combed wave',[(.021,2.114,.035),(.045+.025*t,2.136,.084-.035*t),
          (.078+.027*t,2.111,.124-.051*t),(.109+.041*t,2.062,.142-.063*t),
          (.138+.02*t,2.012,.105-.056*t),(.154,1.981,.069-.032*t)],
          lambda u:.027*(.01+sin(pi*u)**.79),6,28,.5,2,5)
for j in range(7):
    t=j/6
    sweep('Forelock',[(.051,2.109,.093),(.027,2.138,.14),
          (-.021-.028*t,2.105,.193),(-.061-.028*t,2.056+.014*sin(4*j),.192-.017*t),
          (-.107+.048*t,1.992+.024*sin(5*j),.161+.021*t)],
          lambda u:(.007+.006*t)*(.012+sin(pi*u)**.8),6,28,.47,3,4)
# Stagger short curls below the hairline, fanning away from the part.
for j in range(10):
    t=j/9
    x=-.05+.139*t
    s=-1 if t<.66 else 1
    d=.009*sin(5*j)+.008*cos(4*t)
    sweep('Forelock',[(.043,2.118,.103),(.024+x*.55,2.109,.151-.016*t),
          (x-.012*s,2.083+d*.34,.185-.027*t*t),
          (x,2.051+d*.53,.189-.035*t*t),
          (x+.023*s,2.024+d,.181-.025*t*t),
          (x+.048*s,1.999+d,.16-.028*t*t)],
          lambda u:(.017+.004*sin(4*j))*(.01+sin(pi*u)**1.13),6,28,.41,2,5)
# Cross the edge of the part with a shallow wave. Slip the tips under
# the outer curls, leaving the brows clear through the turn.
for j in range(6):
    t=j/5
    sweep('Combed wave',[(.056,2.111,.07),(.039,2.142,.132-.017*t),
          (-.005+.029*t,2.114,.174),(-.024+.047*t,2.075,.195),
          (-.015+.059*t,2.038+.009*sin(j*3),.192-.014*t),
          (.018+.055*t,2.015+.011*cos(4*j),.177-.014*t)],
          lambda u:(.011+.004*cos(j*5))*(.01+sin(pi*u)**.92),6,28,.45,2,4)
# Taper the sideburns in front of the ear. Overlap the hard lower edge
# of the shared cap with a short, brushed layer at the nape.
for side in (-1,1):
    for j in range(13):
        a=1.34+j*.148
        def crop(w,h,tilt):
            return side*w*sin(a+tilt),h,(w+.018)*cos(a+tilt)-.012
        q=j/12
        d=.014*sin(j*2.71)
        sweep('Close cut',[crop(.163,2.023,.08),crop(.198,1.964,0),
              crop(.186,1.921+d,.045),crop(.161,1.885+d-.033*q,.092),
              crop(.131,1.852+d-.042*q,.12),crop(.072,1.823+d-.045*q,.091)],
              lambda u:.023*(.012+sin(pi*u)**.72),6,28,.44,steps=2,n=5)
# A soft linen scarf overlaps the mail, dipping below Daniel's chin.
def cravat(r,t):
    h,w,d=[(1.624,.131,.142),(1.665,.146,.156),(1.681,.139,.148),
           (1.692,.124,.127),(1.704,.132,.139),(1.715,.121,.125),
           (1.72,.103,.11),(1.715,.086,.085),(1.701,.071,.068)][r]
    s,c=sin(2*pi*t),cos(2*pi*t)
    y=h+.009*s+.005*sin(6*pi*t+r*.47)-.021*max(c,0)**5
    return w*s,y,d*c-.004,385+32*s,224-3*r
grid('Cravat',36,9,cravat,5,6)
sweep('Cravat welt',[cravat(4,k/36)[:3] for k in range(37)],.0024,5,7,steps=1,n=4)
# Daniel repairs the window latch and resoles the child's boots. Give
# his shoulder bag an awl, a spool of waxed thread and a rolled leather flap.
roll_start=len(points)
def satchel(name,y,z,w,h,d):
    def section(r,t):
        a=2*pi*t
        u,v=sin(a),cos(a)
        # Flatten the gusset into the turned seam, keeping a soft belly.
        level,size=[(-1,.01),(-1,.83),(-.92,.96),(-.72,1),(.76,1),(.95,.96),(1,.84),(1,.01)][r]
        return (.099+w*size*u/(.04+.96*u*u)**.48,y+h*level,
                z+d*size*v/(.09+.91*v*v)**.46,336+13*u,462-3*r)
    grid(name,20,8,section,1,27)
satchel('Tool roll',1.018,.161,.089,.076,.04)
satchel('Folded leather',1.048,.206,.091,.035,.01)
for x in (.036,.162):
    sweep('Keeper tab',[(x,1.074,.208),(x,1.051,.22),(x,1.016,.219),
          (x,.998,.205),(x,.978,.204),(x,.971,.197)],.012,1,27,.38,steps=2,n=6)
    disc('Roll stud',x,1.045,.223,.007,474,192,1,7)
    sweep('Roll stud',[(x-.014,.995,.202),(x-.014,.995,.211),
          (x+.014,.995,.211),(x+.014,.995,.202)],.0027,1,7,steps=2,n=5)
loft('Awl handle',[(1.075,.012,.012,192,466,482),(1.142,.018,.018,192,466,482),
     (1.169,.012,.012,192,466,482),(1.174,.001,.001,192,466,482)],1,.143,.181,kind=27,n=12)
for h,w,k in [(1.08,.032,7),(1.091,.027,26),(1.137,.032,7)]:
    loft('Spool',[(h,w,w,192,466,482),(h+(.046 if k==26 else .01),w,w,192,466,482)],
         1,.064,.184,kind=k,n=14)
fit_kit(roll_start,.099,1.018,.161,.88,-.044,.3,.014)
sweep('Work strap',[(-.139,1.624,.077),(-.144,1.511,.122),(-.071,1.413,.167),
      (-.017,1.37,.179),(.027,1.348,.164)],.03,torso,27,.39,steps=5)
# Seat each rivet directly on the transported surface of the strap.
for row in (7,9,11,13):
    x,z,y=points[groups['Work strap'][row*6]]
    sphere('Sling button',(x,y,-z),(.005,.005,.005),torso,7,6)
exclusive(first,6)

# Amelia keeps the red practice ribbons tied with the blue stopping knot.
first=len(points)
# The barrette passes through the temple hair behind the bow. Leave
# the shorter tail above the rim on the inside of the glasses.
sweep('Ribbon slide',[(-.163,2.021,.093),(-.149,2.016,.136),(-.142,2.016,.158)],
      .005,6,29,steps=2,n=5)
for side in (-1,1):
    def bow(u):
        # Turn the outside loop around the head rather than into space.
        arc=sin(pi*u)
        width=(.045-.003*side)*arc
        return (-.142+.84*side*width,2.016+(.023+.007*side)*arc+.012*sin(2*pi*u),
                .159+.39*side*width+.015*sin(2*pi*u))
    sweep('Practice ribbon',[bow(k/8) for k in range(9)],
          lambda u:.005+.008*sin(pi*u),6,29,.42,1,5)
    sweep('Ribbon ends',[(-.142,2.016,.156),(-.145+.012*side,1.99,.16),
          (-.147+.019*side,1.965+.012*side,.148+.011*side),
          (-.149+.012*side,1.943+.019*side,.123+.015*side)],
          lambda u:.007+.004*sin(pi*u),6,29,.31,2,5)
sphere('Blue knot',(-.142,2.016,.16),(.014,.013,.011),6,11,8)
# A half-up knot holds Amelia's hair clear of the ward dressings.
# Pull the side twists up to a common anchor under the coiled ribbon.
sphere('Ward knot',(0,2.121,-.14),(.086,.078,.081),6,28,12)
for j in range(9):
    def coil(t):
        a=2*pi*j/9+1.42*t
        r=(.089+.004*cos(5*j))*sin(pi*t)
        return r*cos(a),2.121+r*sin(a)*.9,-.14-.086*cos(pi*t)
    sweep('Ward twist',[coil(k/8) for k in range(9)],
          lambda u:.003+.023*sin(pi*u),6,28,.44,1,5)
for side in (-1,1):
    for j in range(3):
        sweep('Pinned wave',[(side*.129,2.027+.021*j,.087),
              (side*.177,2.018+.022*j,.015),(side*.174,2.001+.014*j,-.069),
              (side*.142,2.013+.015*j,-.145),(side*.078,2.061+.016*j,-.189),
              (side*.013,2.106+.004*j,-.188)],
              lambda u:.022*(.04+sin(pi*u)),6,28,.39,2,5)
    sweep('Knot ribbon',[(side*.086,2.094,-.126),(side*.074,2.08,-.177),
          (side*.041,2.077,-.215),(0,2.079,-.22)],.008,6,29,.64,2,5)
    sweep('Knot tails',[(0,2.079,-.22),(side*.022,2.028,-.229),
          (side*.013,1.991,-.233),(side*.028,1.94+.024*side,-.224)],
          lambda u:.009+.004*sin(pi*u),6,29,.36,3,5)
sphere('Blue knot',(0,2.079,-.222),(.012,.012,.012),6,11,8)
# Two stitched crosses mark this folded stack for the fever ward.
for k in range(3):
    box('Folded linen',.128,.982+.035*k,.171,.085,.021,.037,1,26)
for x in (.092,.17):
    for w,h in [(.014,.004),(.004,.014)]:
        box('Blue stitches',x,1.053,.209,w,h,.002,1,11)
box('Binding tape',.13,1.024,.211,.012,.06,.004,1,15)
exclusive(first,2)

# Sen wears the college stole rather than the priestess's ceremonial wings.
for label in ('Diadem','Brow filigree','Moonstone','Moonstone setting','Feather',
              'Wing stud','Wing stone','Gorget chain'):
    for v in groups[label]:story_switch[v]=4
for label in ('Crystal','Bezel'):
    for v in groups[label]:
        if panel[v]>>5==heroes(4) and points[v][2]>2:story_switch[v]=4
first=len(points)
# Low coiled chignon secured with a slanted brass pin. The hair
# foundation sweeps into this knot only on the examiner's rig.
sphere('Chignon',(0,1.899,-.23),(.129,.106,.084),6,28,18)
# Wind the raised strands around an elliptical core and tuck the
# beginning of each strand underneath the next turn at the centre.
for k in range(8):
    phase=k*pi/4+.057*sin(7*k)
    def strand(u):
        a=phase+2.38*u+.23*sin(pi*u)
        b=-.16+2.48*u
        r=sin(b)*(1+.063*cos(3*phase+5*u))
        return .136*r*cos(a),1.899+.113*r*sin(a),-.228-.099*cos(b)-.005*sin(2*a)
    sweep('Twist',[strand(i/10) for i in range(11)],
          lambda u:(.034+.004*cos(phase))*(.048+sin(pi*u)**.91),6,28,.49,1,6)
sweep('Hairpin',[(-.163,1.835,-.238),(0,1.897,-.239),(.171,1.963,-.24)],
      lambda u:.004+.004*u,6,7,n=6)
sphere('Pin finial',(.173,1.964,-.24),(.018,.018,.018),6,7,8)
sphere('Pin glass',(.184,1.969,-.24),(.013,.013,.013),6,13,8)
# A pair of curling temple locks breaks the hairline at the ears.
for side in (-1,1):
    for k in range(3):
        x=.14+.008*k
        sweep('Temple tendril',[(side*.116,2.073,.112),(side*x,2.016,.123),
              (side*(x+.01),1.964,.112-.011*k),(side*(x+.002),1.914,.104-.009*k),
              (side*(x+.009),1.858+.018*k+.012*side,.086-.012*k)],
              lambda u:.009*(.018+sin(pi*u)**.76),6,28,.46,3,5)
    sphere('Ear stud',(side*.163,1.896,.044),(.01,.01,.008),6,7,6)
# Trace the front quadrant of the fitted bodice. Follow its changing
# radius and shoulder slope, then pass over the thicker waistband.
def stole(r,t):
    # Centreline, height, depth, depth change across the band.
    stations=[(.094,1.639,.069,.017),(.105,1.605,.087,.019),
              (.114,1.558,.091,.022),(.117,1.515,.097,.025),
              (.114,1.47,.099,.027),(.109,1.431,.107,.026),
              (.105,1.395,.108,.024),(.101,1.35,.101,.023),
              (.098,1.308,.092,.022),(.095,1.26,.086,.021),
              (.092,1.227,.083,.021),(.088,1.187,.091,.019),
              (.086,1.145,.106,.017),(.085,1.118,.135,.014),
              (.084,1.094,.157,.012),(.084,1.051,.165,.011)]
    i=min(14,int(r))
    x,h,z,tilt=[a+(b-a)*(r-i) for a,b in zip(stations[i],stations[i+1])]
    across=2*t-1
    return (side*(x+.027*across),h+.016*abs(across)*(r/15)**12,
            z-tilt*across+.005*sin(pi*t),474,192)
for side in (-1,1):
    grid('Academic stole',9,16,stole,torso,11,False)
    for edge in (.04,.96):
        sweep('Stole cord',[stole(r,edge)[:3] for r in range(16)],.003,torso,7,steps=1,n=4)
    for k in range(3):
        def stitch(t):
            x,h,z,*_=stole(11.8-.49*k-.54*t,t)
            return x,h,z+.003
        sweep('Faculty braid',[stitch(t/6) for t in range(7)],.003,torso,7,n=4,steps=1)
    pin=stole(3,.5)[:3]
    sphere('Faculty stud',pin,(.012,.012,.008),torso,7,8)
    sweep('Seal chain',[pin,(side*.101,1.489,.126),(side*.075,1.456,.136),(side*.033,1.439,.145),(0,1.423,.144)],.004,torso,7)
disc('College seal',0,1.424,.134,.043,474,192,torso,7)
disc('Seal enamel',0,1.424,.148,.031,474,192,torso,11)
sweep('Gate crest',[(-.017,1.409,.166),(-.017,1.435,.166),(0,1.448,.166),
      (.017,1.435,.166),(.017,1.409,.166)],.004,torso,7,n=5)
exclusive(first,4)

# Leo's baker's button is sewn to the rolled brim of a hand-me-down cap.
first=len(points)
loft('Knitted cap',[(2.005,.188,.204,192,466,482),(2.01,.224,.238,192,466,482),
     (2.074,.222,.236,192,466,482),(2.08,.209,.228,192,466,482),
     (2.133,.207,.221,192,466,482),(2.178,.173,.185,192,466,482),
     (2.204,.105,.121,192,466,482),(2.218,.049,.063,192,466,482),
     (2.221,.002,.002,192,466,482)],6,kind=30,n=48,
     shape=lambda x,h,z,s,c,r:(x+.029*(r/8)**2,h+.014*s*(1-r/8),z-.018))
# A covered button closes the gathered crown seam.
sphere('Cap knot',(.029,2.22,-.018),(.014,.008,.014),6,30,10)
for k in range(2):
    sweep('Brim stitching',[(.225*sin(t*pi/18),2.026+.014*sin(t*pi/18)+.033*k,
         .239*cos(t*pi/18)-.018) for t in range(37)],.0026,6,26,steps=1,n=4)
disc('Baker button',.112,2.05,.193,.021,474,192,6,7)
exclusive(first,7)

# Lily's green hair bows and the spoons from the sixth place at supper.
first=len(points)
for side in (-1,1):
    for s in (-1,1):
        sweep('Lily bow',[(side*.144,1.982,.145),(side*.144+.03*s,1.998,.151),
              (side*.144+.031*s,1.974,.157),(side*.144,1.982,.145)],
              lambda u:.006+.009*sin(pi*u),6,11,.47,n=5)
    sphere('Lily tie',(side*.144,1.982,.155),(.011,.012,.012),6,7,8)
    x=-.145+.022*side
    sweep('Spoon handle',[(x,1.035,.155),(x,1.12,.162),(x+.012*side,1.149,.164)],.005,1,7)
    sphere('Spoon bowl',(x+.012*side,1.163,.165),(.013,.022,.005),1,7,8)
exclusive(first,8)

# The road keeper wears the midnight wool from the height-chart scene.
# Toggle the knight's plate and its hardware together for this role only.
for label in ('Fluted pauldron','Etched rim','Acorn chasing','Silver seam','Flush stud',
              'Arm links','Mail binding','Mail','Vambrace','Cuff edging','Cuirass',
              'Cuirass engraving','Harness','Tassets','Skirt piping','Skirt stud','Gambeson'):
    for i in groups[label]:
        if panel[i]>>5&1:
            assert i not in story_switch
            story_switch[i]=1
first=len(points)
wear=ALL

# Unwrap each border along U with distance to the stitched edge on V.
# A duplicate seam column keeps the repeat continuous around the arm.
def keeper_wool(label,rows,joint,side,edge):
    def cut(r,t):
        h,w,d=rows[r]
        a=t*pi*2
        gather=(.037*sin(9*a+6*h)+.025*sin(13*a-8*h))*sin(pi*r/(len(rows)-1))
        w*=1+gather
        d*=1+gather
        if side:
            # Gather the overlaid shoulder and bell cuff in soft folds.
            ripple=.007*sin(a*5+.7)+.004*cos(a*7)
            roll=ease((.105-abs(h-edge))/.08)
            return side*(h+roll*ripple),1.59-side*w*sin(a),d*cos(a)-.064,853*t,1280*abs(h-edge)
        return w*sin(a),h,d*cos(a)+.013*max(0,cos(a))**4,853*h*.95,1280*abs(w*sin(a))*1.45
    grid(label,33 if side else 49,len(rows),cut,joint,31,False)

keeper_wool('Keeper doublet',[(1.062,.164,.121),(1.115,.176,.135),(1.143,.192,.143),
    (1.177,.179,.139),(1.257,.179,.14),(1.346,.19,.154),(1.432,.211,.166),
    (1.523,.225,.159),(1.606,.209,.128),(1.642,.165,.101),(1.665,.067,.074)],torso,0,0)
for side,arm in [(-1,27),(1,8)]:
    def elbow(h,x):
        return arm,arm+1,ease((abs(x)-.373)/.117)
    keeper_wool('Keeper sleeve',[(.103,.036,.042),(.147,.096,.096),(.203,.121,.128),
        (.288,.105,.11),(.341,.102,.101),(.376,.115,.12),(.408,.099,.109),
        (.451,.103,.105),(.485,.111,.114),(.531,.101,.104),(.603,.109,.103),
        (.66,.124,.121),(.688,.132,.125),(.694,.129,.12),(.69,.112,.108),
        (.647,.062,.068),(.685,.051,.048),(.749,.049,.054)],elbow,side,.694)
    # The short second layer rolls back over the upper arm.
    keeper_wool('Keeper shoulder',[(.107,.042,.046),(.15,.112,.108),(.203,.134,.139),
        (.255,.132,.133),(.304,.133,.132),(.331,.144,.143),(.338,.145,.144),
        (.341,.138,.137),(.329,.121,.119),(.3,.087,.089)],arm,side,.341)
    # Each half of the riding coat follows its own thigh below the belt.
    def coat(r,t):
        h,w,d=[(.626,.237,.163),(.634,.241,.168),(.667,.235,.165),(.718,.228,.161),
               (.804,.224,.158),(.923,.213,.161),(1.02,.199,.153),(1.098,.163,.127)][r]
        a=pi*t
        fold=ease((1.01-h)/.35)
        hem=.043*fold*cos(a)**8
        return (side*(w*sin(a)+.002+.018*fold),h+hem,
                (d+.01*fold*sin(9*a))*cos(a),853*t,1280*(h-.626))
    grid('Keeper skirts',25,8,coat,riding_plate,31,False)
exclusive(first,1)
