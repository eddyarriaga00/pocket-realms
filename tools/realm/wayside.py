"""Wayside props shared by the childhood clearing and the Arlen practice yard."""
slate,stone='283754','645c70'
def bead(x,y,z,w,d,h,c):
    return piece(mesh.primitive_ico_sphere_add,(x,y,z),(w,d,h),c,subdivisions=1)
def band(z,w,h,c,n=8):
    return cone(0,0,z,w,h,c,1,n)
def lozenge(x,y,z,r,h,c):
    box(x,y,z,r,.012,h,c,r=pi/4)
def foot():
    for z,w,h,c,ratio in [(.035,.474,.17,stone,.9),(.138,.422,.046,slate,1),
           (.22,.4,.128,stone,.77),(.302,.313,.052,brass,1),(.341,.272,.034,gold,1)]:
        cone(0,0,z,w,h,c,ratio,8)
    for i in range(8):
        a=(i+.5)*pi/4
        bead(.335*cos(a),.335*sin(a),.22,.042,.042,.041,gold)

foot()
if kind=='beacon':
    cone(0,0,.99,.166,1.35,oak,.86,8)
    for z,w,h,c in [(.41,.199,.105,slate),(.477,.192,.025,gold),(.64,.167,.051,brass),
          (1.493,.176,.074,brass),(1.558,.2,.048,gold),(1.62,.213,.092,slate),
          (1.756,.316,.07,brass),(1.81,.326,.038,gold),(2.391,.337,.065,slate),
          (2.44,.373,.039,gold),(2.688,.12,.042,gold)]:
        band(z,w,h,c)
    cone(0,0,1.696,.185,.12,slate,1.65,8)
    # Tarnished lamp cage with a brass diamond in each pointed arch.
    band(2.12,.174,.486,'ffad33*')
    for i in range(8):
        a=i*pi/4
        box(.267*cos(a),.267*sin(a),2.096,.03,.034,.562,oak,a)
        bead(.267*cos(a),.267*sin(a),1.898,.036,.036,.043,gold)
        b0=a+pi/8
        for s in [-1,1]:
            box(.246*cos(b0)-.052*s*sin(b0),.246*sin(b0)+.052*s*cos(b0),2.31,
                .018,.026,.163,gold,b0+pi/2,-s*.68)
        box(.258*cos(b0),.258*sin(b0),2.262,.062,.018,.062,gold,b0+pi/2,pi/4)
    cone(0,0,2.516,.407,.132,slate,.56,8)
    cone(0,0,2.622,.236,.11,slate,.39,8)
    cone(0,0,2.789,.089,.177,gold,0,6)
    box(0,-.144,1.12,.185,.045,.575,brass)
    for z in [.87,1.368]:box(0,-.176,z,.21,.024,.021,gold)
    # A peg for the winter coat stands on the path side of the lamp.
    box(.253,0,1.458,.346,.079,.074,oak)
    bead(.405,0,1.462,.044,.053,.066,gold)
    before=set(sc.objects)
    box(0,-.284,2.192,.018,.018,.239,brass)
    cone(0,-.284,2.038,.074,.097,gold,.53,10)
    cone(0,-.284,1.978,.097,.043,gold,.77,10)
    bead(0,-.284,1.936,.03,.03,.036,brass)
    moving['BlanketBell']=set(sc.objects)-before
    before=set(sc.objects)
    # A wool coat, with the right sleeve pinned above the elbow.
    coat='156764'
    box(.385,-.058,1.397,.027,.029,.172,brass)
    box(.385,-.07,1.058,.346,.113,.533,coat)
    for s in (-1,1):
        box(.385+s*.09,-.072,.846,.184,.14,.185,coat,r=-s*.13)
        box(.385+s*.058,-.148,1.288,.083,.036,.195,'d8b17f',r=s*.64)
        h=.366 if s<0 else .213
        box(.385+s*.205,-.065,1.32-h/2,.124,.136,h,coat,r=-s*.26)
        box(.385+s*(.205+.11*h),-.071,1.345-h,.133,.149,.047,'d8b17f',r=-s*.26)
    for s in (-1,1):
        box(.385+s*.018,-.135,1.006,.013,.009,.403,'0b4347')
        box(.385+s*.091,-.147,.811,.181,.011,.017,'d8b17f',r=-s*.13)
        box(.385+s*.108,-.135,.966,.075,.008,.014,'d8b17f',r=-s*.28)
    for i in range(3):bead(.385,-.143,1.133-i*.082,.018,.014,.018,gold)
    bead(.59,-.142,1.172,.023,.017,.023,gold)
    moving['PinnedCoat']=set(sc.objects)-before
    before=set(sc.objects)
    box(0,-.271,.354,.311,.17,.018,'d8b17f')
    for x in (-.074,.074):
        bead(x,-.264,.397,.081,.102,.063,'c47736')
        for k in (-1,1):box(x,-.264+k*.027,.449,.082,.01,.012,'f6ca83',.34)
    moving['WarmRolls']=set(sc.objects)-before
else:
    band(.98,.134,1.35,oak)
    box(0,0,1.295,1.42,.152,.137,oak)
    for z in (.405,.635,1.503,1.866):
        band(z,.186 if z<.5 else .274,.056,gold)
    for i in range(12):
        cone(0,0,.68+i*.069,.262,.071,brass,.96,10)
    # Padded mask with narrow visor and a flared steel cap.
    cone(0,0,1.708,.237,.373,slate,.89,10)
    for s in (-1,1):
        box(.084*s,-.21,1.742,.118,.033,.024,gold,r=-s*.175)
        box(.145*s,-.19,1.63,.053,.059,.166,brass,r=-s*.28)
    cone(0,0,1.94,.356,.151,slate,.6,10)
    cone(0,0,2.071,.224,.142,slate,.2,10)
    band(1.875,.362,.03,gold,10)
    bead(0,0,2.172,.062,.062,.099,gold)
    for s in (-1,1):
        x=s*.553
        box(x,0,1.063,.215,.204,.61,red)
        for z in (.797,1.318):
            box(x,0,z,.226,.218,.034,gold)
        for side in (-1,1):
            y=side*.108
            lozenge(x,y,1.066,.126,.126,gold)
            lozenge(x,y+side*.009,1.066,.092,.092,slate)
            lozenge(x,y+side*.018,1.066,.041,.041,gold)
            for k in (-1,1):box(x+k*.088,y,1.058,.011,.012,.485,brass)
    for s in (-1,1):
        lozenge(0,.27*s,1.278,.24,.24,slate)
        lozenge(0,.282*s,1.278,.184,.184,gold)
        lozenge(0,.299*s,1.278,.135,.135,'a9fcfe*')
    for j in range(3):
        before=set(sc.objects)
        z=.732+j*.118
        # Shear two open decagons to follow the timber barrel around
        # its entire circumference, without tabs floating at the corners.
        for radius,h,tint in [(.265,.042,'1a1424'),(.268,.011,'fff6ea')]:
            ring=piece(mesh.primitive_cone_add,(0,0,z),(1,1,1),tint,
                radius1=radius,radius2=radius,depth=h,vertices=10,end_fill_type='NOTHING')
            for v in ring.data.vertices:v.co.z+=.115*v.co.x
        moving['PracticeCut'+str(j+1)]=set(sc.objects)-before
