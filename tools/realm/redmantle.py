"""Shibu. Swept forelock and overlapping field plate, in Eclipse bind space."""
wear=heroes(1)
# Split the fringe away from the right brow. Broad locks define the wave.
# Tapered secondary strands follow the same guide with separated ends.
comb=Random(408)
def wave(path,width,loose=2):
    def section(t):
        return width*(.008+ease(6*t)*(.77+.31*sin(t*pi))*(1-t**2.75))
    # Concentrate smooth cross sections on the visible brow. The rear
    # ribbons lie against a continuous volume, with only one exposed face.
    brow=path[-1][2]>.1
    sweep('Locks',path,section,6,3,.35,3 if brow else 2,5 if brow else 4)
    for j in range(loose):
        spread=comb.uniform(-.009,.009)
        shift=comb.uniform(.003,.009)
        fly=[]
        for k,(x,h,z) in enumerate(path):
            q=k/(len(path)-1)
            # Let the fine ends peel away in the direction of the curl.
            drift=sin(pi*q)*sin(6*q+spread*520+j)
            fan=q*q*(1 if j else -1)*(.35 if abs(x)>.14 else 1)
            fly.append((x+spread*(.5+q)+.01*drift+.012*fan,
                        h+shift*cos(q*pi)+.008*sin(9*q+j)+.012*fan,
                        z+.012*sin(q*pi)+q*spread*.44+.009*drift))
        thin=width*(.075+.053*j)
        sweep('Locks',fly,lambda t:thin*(.008+sin(pi*t)**.65),6,3,.51,2,3)
for s in (-1,1):
    for k in range(7):
        q=k/6
        lift=.011*cos(12*q)+.005*s
        x=-.024+.007*sin(3*k)
        # Crown, rise above the skull, turn over at the temple and kick back.
        wave([(x,2.128,.07-.06*q),(x+s*.028,2.165+lift,.083-.07*q),
              (s*(.087+.064*q),2.143+lift-.024*q,.144-.132*q),
              (s*(.119+.061*q),2.096+lift-.049*q,.163-.166*q),
              (s*(.136+.051*q),2.032+.029*q,.156-.212*q),
              (s*(.174+.032*q),2.002+.041*q+.019*sin(13*q),.113-.231*q),
              (s*(.178+.022*q+.019*sin(k*5)),2.018+.041*q+.029*sin(13*q),.063-.246*q)],.028+.01*cos(5*q))
    for k in range(8):
        q=k/7
        y=1.946+.061*q+.012*sin(19*q)
        wave([(s*.072,2.103,.055-.094*q),(s*.179,2.07,.13-.196*q),
              (s*.203,2.01,.108-.227*q),(s*.199,1.966+.044*q,.042-.211*q),
              (s*(.193+.003*k),y,.024-.204*q),(s*(.187+.023*cos(k*9)),y+.022*sin(19*k),-.062-.152*q)],.025,1)
    # Bend the temple locks back above the ear, then turn a soft
    # sideburn down in front of it. Keep the cheek below the ear clear.
    for k in range(5):
        q=k/4
        wave([(s*.102,2.105,.053),(s*.154,2.059,.132-.061*q),
              (s*.181,2.011,.133-.043*q),(s*.173,1.977,.095-.039*q),
              (s*.165,1.944+.023*q,.079-.039*q),
              (s*(.149+.028*q),1.876+.084*q+.011*cos(k*4+s),.072-.094*q)],.018,1)
    for j in range(7):
        a=1.32+.288*j
        def around(r,h,turn):
            return s*r*sin(a+turn),h,r*cos(a+turn)-.015
        wave([around(.089,2.119,0),around(.166,2.109,.22),around(.209,2.029,.25),
              around(.214,1.955,.35),around(.188,1.906,.53),around(.21,1.876+.023*sin(9*j),.66)],.022,1)
    # Turn the rear layers just behind the ear and taper unevenly
    # against the neck, with the centre ends longest.
    for j in range(7):
        t=j/6
        wave([(s*.11,2.06,-.059),(s*.17,1.993,-.035-.119*t),
              (s*(.182-.036*t),1.931,-.063-.11*t),
              (s*(.158-.046*t),1.878,-.095-.094*t),
              (s*(.127-.049*t),1.835-.013*t,-.083-.084*t),
              (s*(.126-.068*t+.019*cos(j*5)),1.812-.025*t+.014*sin(j*4+s),-.071-.057*t+.017*sin(4*j))],.023,0)
# Stagger the tips across the centre seam rather than ending both
# sides in parallel behind the ears.
for j in range(7):
    x=(j-3)*.022
    curl([(x,1.986,-.185),(x-.012,1.918,-.217),
          (x+.006,1.854,-.218+.013*cos(j)),
          (x+.009*cos(j*5),1.819,-.183),(x+.021*sin(j*2),1.792+.017*sin(5*j),-.137+.023*sin(j*4))],.022)
# Off-centre part. A heavy S wave falls over one brow, the shorter
# half rolls over the temple. The curls share a root, then split low.
for side,count in [(-1,6),(1,5)]:
    for j in range(count):
        t=j/(count-1)
        w=.013+.005*cos(4*j)
        x=-.027+.012*t
        rise=.009*sin(j*4)+.009*side
        end=1.991+.026*t+.021*sin(13*t)+.01*side
        wave([(x,2.128,.054-.023*t),
              (x+.015*side,2.163+rise,.115-.049*t),
              (x+side*(.039+.052*t),2.145+rise,.179-.052*t),
              (x+side*(.064+.058*t),2.102+rise,.199-.058*t),
              (side*(.058+.088*t),2.055+.012*t,.209-.085*t),
              (side*(.032+.119*t)+.012*sin(j*8),end+.042,.188-.081*t),
              (side*(.036+.14*t)+.014*sin(j*8),end,.179-.115*t),
              (side*(.054+.127*t)+.011*sin(j*7),end-.026+.025*t,.162-.164*t)],w,1)
# Brush fine hairs along the receding hairline at the base of the part.
for j in range(4):
    t=j/3
    curl([(-.046,2.133,.084),(-.035,2.145,.136),
          (.002+.018*t,2.12,.176),(.017+.021*t,2.077,.19),
          (-.006+.042*t,2.04,.204),(-.025+.064*t,1.986+.042*t,.19)],.004+.002*t)
# Wind-swept arcs cross the part at different depths. Let the widest
# section round over the skull before thinning to a raised, curling end.
for j in range(12):
    t=j/11
    s=-1 if j%3==0 else 1
    root=-.023+.012*sin(9*j)
    height=2.173+.012*cos(17*t)+.006*s
    back=.128-.225*t
    lift=.017*sin(4*j)
    guide=[(root,2.126,back*.52),
           (root+.015*s,height-.029,back*.78),
           (root+.057*s,height,back),
           (root+.107*s,height-.014,back+.012),
           (root+.152*s,height-.061,back-.012),
           (root+.185*s,height-.098+lift,back-.057),
           (root+(.204+.012*sin(5*j))*s,height-.097+lift*1.6,back-.101)]
    sweep('Locks',guide,lambda u:(.014+.006*sin(8*j))*(.01+sin(pi*u)**.84),6,3,.49,3,4)
    if j%2:
        fine=[(x+.006,h+.014*sin(pi*k/6),z-.009) for k,(x,h,z) in enumerate(guide)]
        sweep('Locks',fine,lambda u:.003*(.01+sin(pi*u)**.7),6,3,.65,2,3)

# A crossing wave just above the brow. Stagger the release points
# rather than finishing all the ends on the same vertical plane.
for j in range(3):
    q=j/2
    wave([(-.022,2.137,.093),(-.041,2.152,.151),
          (-.089+.018*q,2.11,.195),(-.083+.046*q,2.059,.22),
          (-.058+.05*q,2.018+.018*q,.208),(-.064+.056*q,1.99+.018*q,.194),
          (-.109+.067*q,1.963+.026*q,.163+.021*q)],.008+.004*q,1)
# Root layer curls across the visible edge of the hair cap.
for j in range(7):
    a=(j-3)/3
    sweep('Locks',[(-.031,2.127,.096),(-.026+.018*a,2.129,.158),
          (-.011+.041*a,2.084,.182),(.011+.057*a,2.057+.01*cos(5*j),.19),
          (.023+.058*a,2.01+.022*sin(4*j+2),.188)],
          lambda t:(.009+.003*cos(4*j))*(.01+sin(t*pi)**.86),6,3,.35,2,4)

# Arm local axis is X. Using the same profile for the plate and edge
# keeps them joined through shoulder rotation. The three lower lames
# nest under the domed top. Each rim rolls back into its own plate.
for s,j in [(-1,27),(1,8)]:
    for k,(at,w,span) in enumerate([(.095,.139,.195),(.171,.122,.156),(.222,.111,.139),(.272,.105,.123)]):
        def shell(r,t):
            a=t*2*pi
            sn,cs=sin(a),cos(a)
            u,radius=[(0,.29 if k==0 else .76),(.14,.63 if k==0 else .84),
                      (.37,.89 if k==0 else .93),(.69,.985),(.927,1.),(.97,1.008),
                      (1,1.005),(1,.972),(.94,.905)][r]
            # Dip the inside border over the mail and lift the outside
            # lip above a full-width articulated roll.
            h=at+u*span+(.034*s*sn+.011*cs**2-.013*cs)*u
            return s*h,1.59-s*w*sn*radius,-.052+w*cs*radius,525+40*s*sn+5*cs,191+40*u+25*k
        root=len(points)
        grid('Fluted pauldron',32 if k==0 else 24,9,shell,j,23)
        if k==0:
            # The inner edge clears the cowl on the lowered arm. Close
            # the dome so the dark interior never faces the camera.
            loops.append(tuple(reversed(range(root,root+32))))
        # A fine band follows the same arc as the downturned edge.
        def border(r,t):
            a=t*2*pi
            x,h,z,u,v=shell(4,t)
            return x+s*(-.008+r*.0018),h-.0012*s*sin(a),z+.0012*cos(a),u,v
        grid('Etched rim',32 if k==0 else 24,2,border,j,22)

        if k==0:
            # Follow the real triangular shell for a spray of leaves at
            # the outer shoulder. The rolled edge stays clear of the tips.
            def trace(a,r):
                col=(a*32)%32
                i=int(col)
                def sample(row):
                    p=Vector(shell(row,i/32)[:3])
                    q=Vector(shell(row,((i+1)%32)/32)[:3])
                    return p.lerp(q,col-i)
                at_row=sample(int(r)).lerp(sample(int(r)+1),r-int(r))
                return at_row+Vector((s*.001,-s*.0026*sin(2*pi*a),.0026*cos(2*pi*a)))
            def scroll(path,width=.0017):
                sweep('Acorn chasing',[trace(s*a,r) for a,r in path],width,j,22,n=4,steps=3)
            scroll([(-.184,3.67),(-.113,3.18),(-.06,2.52),(.011,2.37),(.044,2.74),(.018,3.15),(-.013,3.02),(-.006,2.76)])
            scroll([(-.05,2.54),(-.081,2.27),(-.104,1.82),(-.117,2.36),(-.085,2.73),(-.05,2.54)])
            scroll([(-.108,3.15),(-.069,3.11),(-.056,3.42),(-.099,3.36),(-.108,3.15)])
            scroll([(.083,3.74),(.099,3.04),(.086,2.48),(.061,2.22),(.075,2.79),(.099,3.04)])
        def roll(r,t):
            x,h,z,u,v=shell(5,t)
            f=(r-1)*.0023
            return x+s*f,h-.0018*s*sin(t*2*pi),z+.0018*cos(t*2*pi),530,230
        grid('Silver seam',32 if k==0 else 24,3,roll,j,22)
        for t in [.019,.14,.365,.52,.73,.89]:
            at_pin=t
            x,h,z,u,v=shell(4,t)
            def pin(r,t):
                a=2*pi*t
                w=(.0038,.0044,.0002)[r]
                bump=(r+1)*.0018
                return x+w*s*sin(a),h-.002*s*sin(2*pi*at_pin)*r+w*cos(a)*cos(2*pi*at_pin),z+bump*cos(2*pi*at_pin)+w*cos(a)*sin(2*pi*at_pin),462,201
            grid('Flush stud',6,3,pin,j,22)
    # Overlapping metacarpal lames extend past the vambrace.
    for k in range(3):
        start=.729+.028*k
        radius=.056-.003*k
        loft('Hand lame',[(start,radius-.009,.052,546,529,580),
             (start+.008,radius,.064,555,523,581),
             (start+.029,radius-.002,.065,577,529,580),
             (start+.033,radius-.01,.057,585,529,580)],j+2,arm=s,n=16)
    for k,reach in enumerate(finger_reach):
        for segment in range(2):
            def knuckle(x,h,f,sn,cs,row):
                q=(abs(x)-.814)/reach
                return x,h-.031*q*q+.005,f+(.039-k*.026)*(1+.06*sin(pi*q))
            base=.814+segment*reach*.41
            loft('Finger plate',[(base,.016,.013,574,530,553),
                 (base+.005,.021,.014,581,540,559),
                 (base+reach*.42,.017,.013,596,542,563),
                 (base+reach*.45,.012,.01,606,542,563)],j+2,arm=s,n=8,shape=knuckle)

# Slung belt wrapping the waist over a quilted fauld.
def band(r,t):
    a=t*2*pi
    x=sin(a)
    h=1.012-.061*x+.068*r/4
    return .207*x,h,.17*cos(a),367+41*x,478-26*r/4
def leather(r,t):
    # Turn both edges of the diagonal belt into the underbelt.
    row,depth=[(0,.89),(0,.99),(.22,1),(3.78,1),(4,.99),(4,.89)][r]
    x,h,z,u,v=band(row,t)
    return x*depth,h,z*depth,u,v
grid('Cross belt',40,6,leather,1,15)
for edge in (.24,3.56):
    def welt(r,t):
        x,h,z,u,v=band(edge+r*.18,t)
        return x*1.005,h,z*1.006,u,v
    grid('Belt seam',40,2,welt,1,22)
# Fit the buckle to the curved front instead of projecting a flat
# rectangle through the leather. Bevel the inside of the frame too.
def buckle(r,t):
    q,lift=[(1,0),(1,.006),(.94,.01),(.78,.01),(.74,.004),(.74,0)][r]
    u,v=[(-1,-.8),(-.86,-1),(.86,-1),(1,-.8),(1,.8),(.86,1),(-.86,1),(-1,.8)][round(8*t)]
    x,h,z,*_=band(2+v*q*1.95,u*q*.037)
    return x,h,z+lift,474+u*9,192+v*11
grid('Brass buckle',8,6,buckle,1,22)
sweep('Buckle tongue',[(-.046,1.06,.171),(-.028,1.054,.182),
     (.006,1.044,.177),(.021,1.041,.17)],.0034,1,22,n=5)
for side in (-1,1):
    def loop(r,t):
        row,scale=[(-.06,.94),(-.06,1.04),(.28,1.055),(3.72,1.055),(4.06,1.04),(4.06,.94)][r]
        x,h,z,*_=band(row,side*(.281+.071*t)/(2*pi))
        return x*scale,h,z*scale,475,192
    grid('Buckle keeper',3,6,loop,1,22,False)

exec(compile(Path('tools/realm/armet.py').read_text(),'armet.py','exec'),globals().copy())

# Two strap ends, over the mail skirt and behind the cross belt.
for x,h,d in [(-.078,.669,.04),(.044,.882,-.017)]:
    def tab(r,t):
        q=r/12
        a=x+d*q+.016*(2*t-1)
        return a,h+(1.049-h)*q,.164-.009*(1-q)+.004*sin(q*7),377+18*t,594-112*q
    grid('Baldric tail',6,13,tab,riding_plate,15,False)
    for row in [1,2]:
        def tab_end(r,t):
            a,h,z,u,v=tab(row,t)
            return a,h+r*.005,z+.003,u,v
        grid('Keeper',6,2,tab_end,riding_plate,22,False)
# The cowl and the rolled top of the mantle now meet inside the
# collar. Leave the shoulder plates free to slide over the wool.
# Small engraved leaves on a curved stem. Evaluate positions on the
# breastplate in its own parametric space so they follow each rib joint.
def chasing(t,row):
    columns=36
    u=t*columns/(2*pi)
    i=int(u//1)
    frac=u-i
    r=int(row)
    def vertex(k):
        a=Vector(points[groups['Cuirass'][k*columns+i%columns]])
        b=Vector(points[groups['Cuirass'][k*columns+(i+1)%columns]])
        return a.lerp(b,frac)
    x,y,h=vertex(r).lerp(vertex(r+1),row-r)
    return x+.0019*sin(t),h,-y+.0021*cos(t)
for side in (-1,1):
    def line(guide,width=.0019):
        sweep('Cuirass engraving',[chasing(t*side,r) for t,r in guide],width,torso,22,steps=2,n=4)
    line([(.024,3.21),(.118,4.43),(.311,5.16),(.436,5.65),(.405,6.17),(.278,6.2),(.234,5.889),(.292,5.78)])
    line([(.024,3.21),(.059,4.56),(.148,5.05),(.176,5.51),(.092,5.96),(.044,5.49),(.112,5.33)])
    for k in range(3):
        a=.182+.13*k
        r=4.57+.36*k
        line([(a,r),(a+.111,r+.064),(a+.239,r-.124),(a+.148,r-.159),(a,r)],.0012)
for side in (-1,1):
    for i in range(7):
        f=i/6
        swing=.024*sin(i*11)
        fringe=[(side*.077,2.115,.098-.12*f),(side*.172,2.107,.175-.213*f),
                (side*.209,2.049+.019*sin(i),.139-.239*f),
                (side*.198,1.99+.036*f,.118-.229*f),
                (side*(.208+swing),1.951+.043*f,.075-.228*f),
                (side*(.228+swing),1.966+.035*sin(8*i),.05-.255*f)]
        sweep('Locks',fringe,lambda t:(.004+.005*f)*(.008+sin(t*pi)**.77),6,3,.42,2,3)
# Raised leather tabs and piercing hardware around the sword belt.
for side in (-1,1):
    for i in range(3):
        angle=side*(.417+.122*i)
        x,h,z,u,v=band(2,angle/(2*pi))
        def stud(r,t):
            radius,lift=[(.005,.0),(.005,.002),(.001,.004)][r]
            dx=radius*cos(2*pi*t)
            return (x+dx*cos(angle)+lift*sin(angle),h+radius*sin(2*pi*t),
                    z-dx*sin(angle)+lift*cos(angle),474,192)
        grid('Belt peen',7,3,stud,1,22)
    for i in range(2):
        def buckle_loop(r,t):
            x,h,z,u,v=band(r,side*(.72+i*.51+.086*t)/(2*pi))
            return x*1.023,h,z*1.024,308+14*t,440+5*r
        grid('Keeper strap',4,5,buckle_loop,1,15,False)
# A chain shirt sits clear of the shoulder lining and meets the
# inner elbow. Map small overlapping rows along the arm instead of the torso.
for s,j in [(-1,27),(1,8)]:
    loft('Arm links',[(.281,.074,.088,345,523,565),(.331,.09,.095,351,519,556),
         (.382,.087,.093,359,518,552),(.426,.081,.084,367,518,559),
         (.45,.074,.077,374,518,559)],j,arm=s,kind=24,n=20)
    for y in [.414,.425]:
        loft('Mail binding',[(y,.084,.088,444,321,377),(y+.006,.084,.088,451,321,377)],j,arm=s,kind=15,n=20)
# Cut the short storm flap from the same pleats as the mantle. Root
# and return share every column, bind weight and wind displacement with
# the cloth below. The last two rows turn under to form a rolled edge.
def yoke(r,t):
    # Work down from the wrap, following the actual tessellated cloth.
    row,stand,fall=[(18,0,0),(17,.026,0),(16,.033,0),(15,.024,0),
                    (15,.014,.008),(15,0,0)][r]
    x,h,z,u,v=cloak(row,t)
    ease_side=1-.73*ease((abs(2*t-1)-.78)/.22)
    return x,h-fall*ease_side,z-stand*ease_side,u,601+17*r
grid('Storm flap',81,6,yoke,drape,1,False)
# Return the two free sides into the mantle. Match each intermediate
# cloak sample so the lining cannot open up when the wearer leans.
for edge in (0,80):
    outer=groups['Storm flap'][edge::81]
    inner=groups['Mantle'][edge::81][::-1]
    sides=[(outer[0],outer[1],inner[1]),
           (outer[1],outer[2],inner[2],inner[1]),
           (outer[2],outer[3],inner[3],inner[2]),
           (outer[3],outer[4],outer[5])]
    loops.extend(face[::-1] if edge else face for face in sides)
# Move loose ends off the hair cap with a low sweep across the temple.
for j in range(8):
    q=j/7
    x=.087+.074*q
    curl([(-.018,2.131,.105),(.018+.014*q,2.146,.166),(.074+.041*q,2.113,.19-.012*q),
          (x+.015,2.065,.174-.023*q),(x-.004,2.034,.189-.041*q),
          (x+.009*sin(7*j),1.966+.066*q,.158-.036*q)],.006+.007*cos(13*q)**2)
wear=ALL
