"""Wardrobe additions built in the knight recipe's bind space."""


def sphere(name,center,radii,joint,panel_id,n=12):
    def point(r,t):
        a=t*2*pi
        b=(r/8-.5)*pi
        s,c=sin(a)*cos(b),cos(a)*cos(b)
        x,y,z=center
        rx,ry,rz=radii
        return x+rx*s,y+ry*sin(b),z+rz*c,474+12*s,192-12*sin(b)
    grid(name,n,9,point,joint,panel_id)

# Guide curves are interpolated through control points. Parallel transport
# keeps flattened strands and metal wire stable around sharp bends.
def sweep(name,guide,radius,joint,kind=7,flat=1,steps=3,n=6):
    data=[Vector(p) for p in guide]
    path=[]
    for i in range(len(data)-1):
        p,a,c,q=[data[max(0,min(len(data)-1,k))] for k in (i-1,i,i+1,i+2)]
        for k in range(steps):
            u=k/steps
            path.append(a+.5*u*((c-p)+u*((2*p-5*a+4*c-q)+u*(3*(a-c)+q-p))))
    path.append(data[-1])
    if (kind==3 and name=='Locks') or kind in (25,28):
        # Fair sharp bends before computing the transported frame. Leave
        # both ends pinned so the hair tie and swept fringe stay fitted.
        for _ in range(2):
            path=[path[0]]+[a*.2+b*.6+c*.2 for a,b,c in zip(path,path[1:],path[2:])]+[path[-1]]
    frames=[]
    # Flatten each lock along the underlying head instead of projecting
    # every cross-section along the same forward axis.
    normal=Vector((0,0,1))
    if (kind==3 and name=='Locks') or kind==28 or name.startswith('Elias silver'):
        x,h,z=path[len(path)//2]
        normal=Vector((x,max(0,h-1.945),z+.015)).normalized()
    for i,o in enumerate(path):
        tangent=(path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
        axis=tangent.cross(normal)
        if axis.length<.01:axis=tangent.cross(Vector((0,1,0)))
        axis.normalize()
        normal=axis.cross(tangent).normalized()
        frames.append((axis,normal))
    def vertex(i,t):
        u=i/(len(path)-1)
        w=radius(u) if callable(radius) else radius
        s,c=sin(t*2*pi),cos(t*2*pi)
        a,b=frames[i]
        point=path[i]+w*(s*a+flat*c*b)
        if kind==3:return *point,400+23*s,28+13*u
        return *point,470+8*s,188+12*u
    grid(name,n,len(path),vertex,joint,kind)

def curl(guide,width):
    sweep('Locks',guide,lambda u:width*(.011+(1-u**2.3)*(.62+.48*sin(u*pi))*ease(u*5)),6,3,.47,3 if len(guide)>6 else 2,5)

# New face profiles use independent cheek, chin, nose, eyelid and lower jaw landmarks.
profiles=[(.947,.858,-.465,.004,.018),(.996,.85,-.27,-.004,.025),
          (.925,.87,-.29,.005,.012),(1.005,.92,-.23,.002,.011),(.956,.945,.12,-.006,-.007)]
for i,profile in enumerate(profiles,2):
    wear=heroes(i)
    face_surface('Profile '+str(i),*profile)
# Preserve the random sequence of the earlier fringe recipes.
for _ in range(88):rng.random()
wear=heroes(5)
for side in (-1,1):
    # A figure eight alternates over and under at each crossing.
    # Ease all three strands into a tapered, crimped brass cuff.
    for j in range(3):
        def braid(k):
            u=k/32
            a=u*4.5*pi+2*pi*j/3
            gather=1-.59*ease((u-.83)/.17)
            x=.171+.022*cos(a)*gather-.021*sin(pi*u)
            z=.058+.131*ease(u)+.034*ease((u-.44)/.46)+.011*sin(2*a)*gather
            return side*x,1.99-.438*u,z
        sweep('Braids',[braid(k) for k in range(33)],lambda u:.017-.003*u,6,3,.92,1,6)
    # A short inner rope fills the daylight between crossings.
    sweep('Braids',[(side*(.171-.021*sin(pi*u)),1.99-.438*u,
          .058+.131*ease(u)+.034*ease((u-.44)/.46)) for u in (k/16 for k in range(17))],
          .011,6,3,steps=1,n=5)
    loft('Braid ferrule',[(1.532,.019,.019,192,466,482),(1.536,.026,.024,192,466,482),
         (1.542,.023,.022,192,466,482),(1.561,.024,.022,192,466,482),
         (1.566,.028,.026,192,466,482),(1.57,.023,.023,192,466,482)],
         6,x=side*.171,z=.223,kind=7,n=14)
    # A small central cabochon lies flush with the cuff.
    sphere('Braid stud',(side*.171,1.552,.245),(.008,.009,.004),6,7,6)
    for k in (-1,0,1):
        curl([(side*.171,1.551,.223),(side*(.171+.008*k),1.517,.225),
              (side*(.164+.015*k),1.485,.235+.007*k),
              (side*(.181+.022*k),1.434+.017*k,.222)],.015)

# Fabric panels use a split at the front for clearance during long strides.
def robe(name,bottom,flare,opening,tilt,kind=11):
    def cloth(r,t):
        u=1-r/14
        a=opening*(.23+.77*u)+(2*pi-2*opening*(.23+.77*u))*t
        s,c=sin(a),cos(a)
        fold=sin(13*a+.71*u)*(.004+.009*u)
        h=1.12-(1.12-bottom)*u+u**4*(.055*c+.016*cos(5*a)+tilt*s)
        return s*(.175+flare*u+fold),h,c*(.14+.073*u+fold)-.057*u,355+65*s,648+68*u
    grid(name,53,15,cloth,skirt,kind,False)
    for row in (0,1):
        def border(r,t):
            x,h,z,u,v=cloth(row,t)
            return x*1.028,h+.009*r,z*1.047,u,v
        grid('Brocade',53,2,border,skirt,7,False)
    for side in (0,1):
        def binding(r,t):
            x,h,z,u,v=cloth(r,side)
            return x*(.98+.05*t),h,z+.004,u,v
        grid('Binding',2,15,binding,skirt,7,False)

def cape(name,length,width,slope,notch):
    def cut(r,t):
        a=t*2-1
        q=1-r/17
        # Keep the hem below the previous row even on the short corner
        # of the duelist's asymmetric cut. Limit the rate of rise.
        rise=slope*a+notch*abs(a)+.016*sin(a*25)
        exponent=min(6,.76*length/max(.001,rise))
        h=1.62-q*length+q**exponent*rise
        # Gather the child's cloak under the scarf, inside the shoulder
        # pivots. Release the pleats behind the elbows as it falls.
        gather=.086*(1-ease(q/.31)) if name=='Travel cloak' else 0
        z=-.204-.135*q+(.133+.032*a*a)*max(0,1-q*6)**2+(.015+.018*q)*cos(23*a+q)
        if name in ('Tide capelet','Ranger cloak','Forked mantle'):
            # Release pleats below the silver hem, clear of the upper wrap.
            # Place the fold by distance below the collar on both lengths.
            drop=q*length/.625
            gather=.117*(1-ease((drop-.19)/.32))
            z+=.062*ease(drop/.094)*(1-ease((drop-.19)/.23))-.014*cos(23*a+q)*(1-ease((drop-.21)/.15))
        if name=='Asymmetric fire mantle':
            gather=.111*(1-ease((q-.065)/.36))
            z+=.031*ease(q/.09)*(1-ease((q-.08)/.2))-.016*cos(23*a+q)*(1-ease(q/.24))
            h+=.035*(1-ease(q/.19))
        if name=='Forked mantle':
            # The examiner has no shoulder wrap to conceal the top edge.
            # Seat it under the standing collar and clear the embroidered back.
            crown=1-ease(q/.24)
            h+=crown*(.021-.029*a*a)
            z+=crown*(-.048-.011*a*a+.008*cos(a*7))+.042*max(0,1-17*q)
        # Small diagonal tension folds start below the shoulder seam.
        # Looser ripples break up the mechanically parallel pleats at rest.
        free=ease((q-.18)/.48)
        phase=23*a+q
        twist=.84*sin(a*7+q*2.4)+.43*sin(4*q-3*a)
        z+=free*((.015+.018*q)*(cos(phase+twist)-cos(phase))
                 +.007*cos(2*phase+twist)+.005*sin(3*phase-q*6))
        x=a*(.209+width*q-gather)+free*(.017*sin(6*q+4*a)+.008*cos(13*a-5*q))
        return x,h,z,619+12*a,620+300*q
    # Reject folded rows before a malformed cut reaches the shared GLB.
    for i in range(49):
        column=[cut(r,i/48)[1] for r in range(18)]
        if any(upper<=lower for lower,upper in zip(column,column[1:])):
            raise ValueError(f'Inverted pleat on {name} at column {i}')
    grid(name,49,18,cut,drape,1,False)
    # Turn the two raw sides under a raised binding. Derive all three
    # rows from the same edge column so they ride on the cloth joints.
    for side in (0,1):
        def binding(r,t):
            x,h,z,*_=cut(round(t*17),side)
            inset,d=( (0,.001),(.003,.006),(.008,.003) )[r]
            return x+(1-2*side)*inset,h,z-d,474,192
        grid('Folded mantle cord',18,3,binding,drape,12,False)
    if name=='Forked mantle':
        def band(r,t):
            x,h,z,u,v=cut(16,t)
            return x,h+.008*r,z-.004,474,192
        grid('Mantle braid',49,2,band,drape,12,False)
    for j in (0,1):
        def edge(r,t):
            x,h,z,u,v=cut(j,t)
            # Follow the adjacent pleat, especially at steep corners.
            nx,nh,nz,*_=cut(j+1,t)
            d=min(.47,.009/(nh-h))*r
            return x+(nx-x)*d,h+(nh-h)*d,z+(nz-z)*d-.002,u,v
        grid('Mantle hem',49,2,edge,drape,12,False)

def doublet():
    loft('Quilted doublet',[(1.03,.184,.144,706,285,478),(1.16,.167,.14,695,287,462),
         (1.25,.162,.137,681,287,456),(1.42,.2,.166,656,284,451),(1.52,.215,.15,635,299,460),
         (1.6,.198,.122,628,318,460),(1.66,.094,.094,609,339,419)],torso,kind=11,n=36)
    for k in range(6):
        sphere('Toggles',(0,1.19+.061*k,.14+.022*sin(k*.5)),(.029,.008,.011),torso,7,8)
    for side in (-1,1):
        sweep('Lapels',[(side*.082,1.649,.084),(side*.122,1.54,.125),
              (side*.074,1.405,.165),(side*.011,1.239,.139)],.016,torso,7,.37)

def jewel(x,h,z,r,j):
    # Shallow, front-facing settings. The stone's long axis is vertical,
    # with a recessed base behind the rolled inner edge of the bezel.
    def mount(name,rows,kind,n):
        def section(k,t):
            radius,depth=rows[k]
            return (x+r*radius*sin(2*pi*t),h+r*radius*1.19*cos(2*pi*t),
                    z+r*depth,474,192)
        grid(name,n,len(rows),section,j,kind)
    mount('Bezel',[(.01,-.41),(.86,-.35),(1.,-.09),(.97,.15),(.79,.24),(.69,.05)],7,14)
    mount('Crystal',[(.76,.04),(.74,.21),(.44,.39),(.01,.43)],13,10)

def sleeve(side,j,wide,kind):
    def seam(h,x):
        return 4,j,ease((abs(x)-.098)/.127)
    def set_in(x,h,z,s,c,r):
        join=1-ease((abs(x)-.135)/.115)
        return x,h-.023*join,z+.039*join
    loft('Sleeve',[(.098,.033,.034,659,353,405),(.132,.07,.081,660,350,407),
          (.176,.094,.098,662,330,414),(.209,.108,.114,664,304,428),
          (.236,.111,.115,667,304,428),(.26,wide,wide+.005,673,302,425),
          (.326,wide*.97,wide*.97,684,311,441),(.387,.086,.092,694,305,438),
          (.43,.08,.085,703,303,445)],seam,arm=side,kind=kind,shape=set_in)
    for k in range(2):
        h=.371+k*.023
        w=.1-.009*k
        loft('Sleeve band',[(h,w,w,217,480,544),(h+.011,w-.003,w-.003,222,482,549)],j,arm=side,kind=7)

wear=heroes(6)
doublet()
wear=heroes(2)

cape('Tide capelet',.625,.13,.125,-.06)
for s,j in [(-1,27),(1,8)]:

    # Flatten the lower rim and wrap both temples toward the ears.
    # Keep the inner edge above the high point of the nose.
    def rim(angle):
        c,sn=cos(angle),sin(angle)
        return (s*(.064+.049*c),1.928+.038*sn+.003*c+.002*sn*sn,
                .164-.013*c-.004*sn*sn+.003*sn)
    ring=[rim(k*pi/12) for k in range(25)]
    sweep('Reading frames',ring,lambda u:.00255+.00092*sin(2*pi*u),6,7,steps=1)
    sweep('Temples',[ring[0],(s*.125,1.932,.146),(s*.147,1.933,.084),
                     (s*.155,1.921,.001),(s*.151,1.898,-.022)],.0027,6)
    sweep('Temples',[(s*.12,1.924,.149),(s*.12,1.938,.149)],.0046,6,7,steps=1)
    sphere('Temples',(s*.121,1.931,.152),(.0038,.0038,.0028),6,7,6)
    # Pad seat measured on the actual nose at 1.917 in bind space.
    sweep('Bridge',[ring[12],(s*.017,1.92,.168),(s*.016,1.917,.155)],.0024,6,7,steps=2)
    sphere('Bridge',(s*.016,1.917,.156),(.0042,.007,.0045),6,7,6)
sweep('Bridge',[(-.016,1.934,.177),(-.009,1.941,.18),(0,1.943,.181),
                (.009,1.941,.18),(.016,1.934,.177)],.0027,6)

# Bound notebook with clasps, sewn spine and pale page block at the belt.
def box(name,x,y,z,w,h,d,j,kind):
    def point(r,t):
        a,b=[(-1,1),(1,1),(1,-1),(-1,-1)][int(t*4)]
        f=[.001,.98,1,1,.98,.001][r]
        return x+w*a*f,y+h*[-1,-1,-.92,.92,1,1][r],z+d*b*f,336+a*13,462-4*r
    grid(name,4,6,point,j,kind)
box('Page block',-.16,.94,.153,.092,.118,.023,1,14)
for z in (.124,.181):box('Binder',-.16,.94,z,.099,.127,.007,1,15)
box('Spine',-.256,.94,.153,.009,.129,.034,1,7)
box('Notebook strap',-.16,.94,.191,.016,.153,.005,1,15)
jewel(-.16,.95,.201,.02,1)

wear=heroes(3)
cape('Asymmetric fire mantle',.867,.181,.244,.105)

# The outer pauldron carries the smaller lames. Leave the underside
# clear so the arm can swing past the ribs. All angles and the bronze
# edging use the same parameterization in the material.
for k in range(4):
    start=.126 if not k else .211+.052*(k-1)
    span=.135 if not k else .099
    radius=.13-.011*k
    section=[(0,.30 if not k else .81),(.33,.89 if not k else .97),
             (.58,1),(.88,.988),(.96,1.008),(1,.98),(.985,.912)]
    def scale(r,t):
        u,w=section[r]
        a=(t-.5)*(pi+1.39-.17*k)+pi/2
        c,s=cos(a),sin(a)
        ridge=max(0,s)**12
        x=start+span*u+u*u*(.036*ridge-.037*(2*t-1)**6)
        d=radius*w+.009*ridge*u
        return -x,1.59+d*s,-.042+d*c,853*t,1280*u
    grid('Flame scales',25,len(section),scale,27,16,False)
    for t in (.125,.875):
        x,h,z,*_=scale(2,t)
        sphere('Scale rivet',(x,h,z),(.008,.008,.008),27,7,6)
# A curved, belt-mounted carrier. Carry the three bottles around the hip
# instead of resting a row of rectangular boxes across the sword hand.
for k in range(3):
    angle=-.704+.298*k
    s,c=sin(angle),cos(angle)
    x,z=.226*s,.192*c
    def bottle(label,rows,kind):
        loft(label,[(h,w,d,v,340,410) for h,w,d,v in rows],1,x,z,kind=kind,n=12,
             shape=lambda a,h,f,sa,ca,r:(x+c*(a-x)+s*(f-z),h,z-s*(a-x)+c*(f-z)))
    bottle('Vial pouch',[(.959,.001,.001,470),(.965,.025,.023,467),
           (.976,.03,.029,459),(1.047,.031,.03,422),(1.05,.026,.026,420)],15)
    bottle('Fireglass',[(1.04,.024,.023,192),(1.075,.023,.022,192),
           (1.084,.013,.013,192),(1.099,.013,.013,192)],13)
    bottle('Stopper',[(1.094,.016,.016,462),(1.106,.016,.016,452),(1.108,.001,.001,447)],15)
    for h,w in ((.978,.031),(1.04,.032),(1.089,.015)):
        bottle('Vial rim',[(h,w,w,192),(h+.006,w,w,192)],7)
    sweep('Pouch loop',[(x-.05*s,1.087,z-.053*c),(x-.03*s,1.082,z-.03*c),
          (x-.019*s,1.018,z-.019*c)],.017,1,15,.42,steps=2)
    sphere('Pouch stud',(x+.03*s,1.016,z+.03*c),(.006,.006,.006),1,7,6)

wear=heroes(4)

cape('Forked mantle',1.041,.17,-.083,-.227)
# Mount the stones on the same arc used for the band. The final span
# disappears below the side locks instead of stopping outside the temple.
def diadem(s,t):
    # At the centre the band sits low against the forehead. It bridges
    # the thicker locks on the temples, then turns inward under the hair.
    angle=t*1.89
    radius=.169+.029*ease(t/.32)-.007*ease((t-.38)/.27)-.031*ease((t-.79)/.21)
    return (s*radius*sin(angle),2.025+.036*sin(angle*1.77)-.012*t,
            radius*cos(angle))
for s in (-1,1):
    sweep('Diadem',[diadem(s,k/12) for k in range(13)],
          lambda u:.0037+.0019*cos(pi*u)**2,6,steps=2)
    # Each arched wire shares its end points with the fitted band.
    for start,span,rise in [(0,.3,.022),(.3,.3,.016),(.6,.2,.009)]:
        path=[]
        for k in range(7):
            x,h,z=diadem(s,start+span*k/6)
            path.append((x,h+rise*sin(k*pi/6),z))
        sweep('Brow filigree',path,.0022,6,steps=1,n=5)
    # Flared leaves cradle the central stone. Keep the lower point
    # clear of the eyelids even as the character looks down.
    sweep('Brow filigree',[(0,2.001,.17),(.018*s,2.018,.175),
          (.017*s,2.038,.176),(0,2.055,.171)],
          lambda t:.002+.002*sin(t*pi),6,7,.59,3,5)
    sweep('Ear chain',[(s*.15,1.914,.04),(s*.173,1.881,.044),
          (s*.174,1.841,.042)],.0028,6,n=5)
    jewel(s*.174,1.824,.042,.019,6)
jewel(0,2.026,.171,.019,6)

wear=heroes(5)
cape('Ranger cloak',1.226,.227,-.043,.248)
# Keep shafts, mouth and strap anchors on one slanted centreline.
def quiver_axis(h):
    return -.087-.28*(h-1.35),-.327+.066*(h-1.35)
def case_shape(x,h,z,s,c,r):
    cx,cz=quiver_axis(h)
    return x+cx,h,z+cz
loft('Quiver',[(1.037,.002,.002,488,339,411),(1.045,.061,.052,488,339,411),
      (1.552,.097,.071,437,313,444),(1.604,.103,.077,428,337,456),
      (1.604,.094,.068,431,338,456),(1.537,.089,.061,442,333,449),
      (1.535,.002,.002,441,335,449)],4,kind=15,shape=case_shape)
for h,w,d in [(1.047,.064,.055),(1.119,.07,.058),(1.511,.098,.074),(1.59,.106,.08)]:
    loft('Quiver binding',[(h,w,d,192,466,482),(h+.01,w+.001,d+.001,192,466,482)],
         4,kind=7,n=20,shape=case_shape)
# Fan the arrows out above the rim. Each vane grows directly from the
# shaft with a swept trailing corner, clipped back and silk whipping.
for k in range(5):
    def shaft(h):
        x,z=quiver_axis(h)
        return x+(k-2)*(.027+.051*(h-1.55)),h,z+.029*sin(4*k)
    tip=1.834+.033*sin(k*4)
    sweep('Arrow',[shaft(h) for h in (1.53,1.61,tip-.02,tip)],.0055,4,15,steps=1)
    for end in (tip-.147,tip-.026):
        sweep('Arrow',[shaft(end),shaft(end+.009)],.0065,4,7,steps=1)
    for tine in (-1,1):
        x,h,z=shaft(tip)
        sweep('Arrow',[shaft(tip-.016),(x+.004*tine,h,z)],
              lambda u:.005-.002*u,4,15,steps=1,n=5)
    for vane in range(3):
        def feather(r,t):
            u=r/7
            a=2*pi*vane/3+.69*k+.29*u
            w=(.005,.009,.014,.018,.021,.021,.023,.004)[r]
            reach=.003+w*(.5+.5*cos(t*2*pi))
            bend=.002*sin(t*2*pi)
            x,h,z=shaft(tip-.138+.104*u+.48*reach)
            return x+reach*cos(a)-bend*sin(a),h,z+reach*sin(a)+bend*cos(a),474,192
        grid('Fletching',4,8,feather,4,17)
# Wrap a load-bearing sling around the mouth and bring it over the
# near shoulder. A second keeper straps the lower case against the waist.
for h,anchor in [(1.526,(-.153,1.611,-.068)),(1.136,(.144,1.115,-.092))]:
    x,z=quiver_axis(h)
    for side in (-1,1):
        spread=.091 if h>1.4 else .067
        first=len(points)
        sweep('Sling',[(x+side*spread,h,z),(x+side*spread,h+.015,z+.066),
              (x+side*.053,h+.038,-.193),anchor],.023,4,15,.54,steps=3)
        if h<1.3:
            # The belt rocks independently of the chest during the stride.
            # Transfer weight from the rigid tube to the pelvis at the buckle.
            for v in range(first,len(points)):
                progress=ease((.27-points[v][1])/.16)
                rig[v]=(4*64+1)*128+round(100*progress)
        sphere('Sling rivet',(x+side*spread,h,z-.019),(.008,.008,.008),4,7,6)

# Shared two-point sword suspension. Pack the hanger with the scabbard
# so it appears only after the child has actually recovered Elias's blade.
wear=ALL
hanger_weight={}
for h,tab,outer in [(.965,(.109,1.073,.114),False),(.859,(.169,1.061,-.029),True)]:
    # Land on the rotated locket, not the centre of its old silhouette.
    end=sheath(.018 if outer else -.02,h,.023,0,0,0)
    x,height,z=end
    u,y,w=tab
    if outer:
        guide=[tab,(.206,y+.011,-.029),(.223,1.043,-.019),
               (.249,1.001,.044),(x-.012,height+.047,z-.058),end]
    else:
        guide=[tab,(u+.003,y+.015,.153),(u+.014,1.054,.165),
               (.169,1.03,.179),(x-.035,height+.012,z-.018),end]
    first=len(points)
    sweep('Sword hanger',guide,.017,1,15,.36,steps=3,n=6)
    # Two fixed rows sit inside the buckle. The last ring rotates
    # with the steel, including its rivet. Warp only the free leather.
    for i in range(first,len(points)):
        row=(i-first)//6
        hanger_weight[i]=ease((row-6)/9)
    first=len(points)
    # Clasp follows the same guide, including the turn over the belt.
    sweep('Sword hanger',guide[1:3],.0195,1,7,.43,steps=2,n=6)
    for i in range(first,len(points)):hanger_weight[i]=0
    sphere('Sword hanger',end,(.007,.007,.006),1,7,6)

wear=heroes(6)
cape('Shadow cloak',1.39,.178,.064,.144)
for s,j in [(-1,27),(1,8)]:
    sleeve(s,j,.103,15)
    for k in range(3):
        box('Belt pouch',s*(.071+k*.049),1.057,.15-k*.013,.024,.052,.024,1,15)
        sphere('Catch',(s*(.071+k*.049),1.073,.173-k*.013),(.008,.006,.008),1,7,8)
exec(compile(Path('tools/realm/veil.py').read_text(),'veil.py','exec'),globals().copy())
# Retain the irregular temple locks of the ranger.
for _ in range(13+5+4*8*2):rng.random()
wear=heroes(5)
for side in (-1,1):
    for j in range(8):
        h=rng.uniform(1.763,1.896)
        curl([(side*.107,2.091,.123),(side*.159,2.012,.103),
              (side*.177,1.956,.067+j*.008),
              (side*(.144+.005*j),h,.119-j*.006)],rng.uniform(.004,.011))
for _ in range(41):rng.random()
# Curved mail collar and its two worn rims. Keep the neck behind it flexible.
wear=ALL
loft('Collar links',[(1.59,.111,.108,324,525,563),(1.656,.104,.108,340,525,563),
    (1.699,.099,.103,355,525,563)],5,kind=10,n=32)
for h,w in [(1.665,.106),(1.697,.104)]:
    loft('Collar rim',[(h,w,.109,221,492,538),(h+.006,w+.001,.111,225,492,538),
         (h+.011,w-.005,.102,229,492,538)],5,kind=7,n=32)
