"""Bind-pose tailoring for the scholar, duelist, mage and ranger.

Dimensions describe the outer clothing. Pixel landmarks correspond to the
four full-length columns of the generated 1536 x 1024 reference sheet.
"""
# Shoulder, upper ribcage, waist, hip, depth, slope and arm thickness.
builds={
    2:(.191,.159,.129,.186,.124,.029,.9),
    3:(.202,.177,.138,.193,.132,.018,.98),
    4:(.194,.161,.125,.178,.121,.026,.89),
    5:(.214,.185,.154,.207,.143,.015,1.05)
}
# y pixel, horizontal centre, half width at each seam.
bodices={
  2:[(390,207,54),(372,208,51),(352,209,47),(319,210,41),(296,209,43),(266,210,51),(247,210,54),(221,210,48),(202,210,37),(190,210,21)],
  3:[(377,562,54),(355,561,56),(327,560,52),(304,560,56),(278,560,61),(252,560,62),(230,560,56),(211,560,51),(194,559,43),(179,558,23)],
  4:[(363,936,48),(344,936,54),(320,937,51),(291,936,51),(256,936,52),(233,936,55),(208,936,55),(185,936,46),(164,932,31),(141,929,20)],
  5:[(369,1330,65),(340,1331,64),(320,1330,61),(293,1329,55),(270,1331,59),(248,1331,62),(229,1331,61),(210,1331,56),(182,1329,40),(158,1326,23)]
}
# The sleeves follow the straight horizontal upper arms in the rest pose.
sleeves={
  2:[(139,209,20),(138,249,28),(124,293,22),(119,331,17),(108,371,17),(103,401,19),(92,434,20),(91,461,15),(87,490,15)],
  3:[(478,204,12),(471,242,19),(457,282,18),(455,318,20),(444,350,21),(435,385,15),(426,418,11),(425,446,11),(421,469,10)],
  4:[(843,178,11),(836,226,12),(829,261,16),(825,312,14),(819,350,14),(811,380,15),(803,416,19),(799,454,15),(799,486,12)],
  5:[(1238,204,17),(1220,240,23),(1217,279,20),(1214,309,21),(1209,334,19),(1199,368,16),(1192,402,13),(1188,440,13),(1189,475,12)]
}
skirt_pixels={2:(209,389,57,748,127),3:(560,386,73,522,94),4:(934,362,66,827,155),5:(1329,374,75,498,98)}
boots={2:(167,773,16,897,19),3:(483,697,21,864,19),4:(983,755,19,904,17),5:(1250,705,28,869,21)}

def rings(name,profile,pixels,joint,kind,center=0,arm=0,adjust=None,n=32):
    def point(row,t):
        h,w,d=profile[row]
        v,u,span=pixels[row]
        s,c=sin(2*pi*t),cos(2*pi*t)
        x,y,z=center+s*w,h,c*d
        if arm:x,y,z=arm*h,1.59-arm*w*s,z-.064
        if adjust:x,y,z=adjust(x,y,z,s,c,row)
        return x,y,z,u+s*span,v
    grid(name,n,len(profile),point,joint,kind)

def long_coat(i,hip):
    cx,vy,top,by,hem=skirt_pixels[i]
    length,spread,gap=[None,None,(.81,.134,.25),(.385,.074,.04),(.91,.192,.4),(.356,.063,.08)][i]
    def cloth(r,t):
        q=1-r/18
        a=gap*(.13+.87*q)+(2*pi-2*gap*(.13+.87*q))*t
        s,c=sin(a),cos(a)
        fold=(.002+.013*q)*cos(14*a+.58*q)
        x=(hip+spread*q+fold)*s
        h=1.088-length*q+q**3*(.022*sin(5*a)+.056*c)
        z=(.148+.098*q+fold)*c-.034*q
        if i==4:h+=q**2*(.151*s+.028*cos(3*a))
        if i==3:h+=q**2*(.111*s-.037*cos(3*a))
        if i==5:h+=q**3*.044*cos(6*a)
        # Continuous mirrored side seams. Avoid projecting the entire
        # artwork onto a single face at the transition to the back.
        u=s if c>=0 else s*(.66+.34*s*s)
        return x,h,z,cx+u*(top+q*(hem-top)),vy+q*(by-vy)
    def coat_weight(h,x):
        # Let the hip carry the train. The upper skirt follows just the
        # nearest thigh, then releases below the knee to avoid stretching.
        q=ease((1.095-h)/.27)
        return 1,45 if x>0 else 49,.28*q*ease(abs(x)/.13)*(.35+.65*ease((h-.32)/.39))
    grid('Coat '+str(i),57,19,cloth,coat_weight,19,False)
    def piping(r,t):
        x,h,z,u,v=cloth(0,t)
        return x*1.007,h+.005*r,z*1.018,469+12*t,188+4*r
    grid('Woven hem',57,2,piping,coat_weight,20,False)
    for side in [0,1]:
        def seam(r,t):
            x,h,z,u,v=cloth(r,side)
            return x+(.007*t if side else -.007*t),h,z+.003,473+5*t,188+r*.5
        grid('Coat seam',2,19,seam,coat_weight,20,False)

def physique(i):
    shoulder,chest,waist,hip,depth,slope,arm_width=builds[i]
    profile=[(1.01,hip,.139),(1.092,hip*.919,.129),(1.151,waist+.008,.114),
             (1.227,waist,depth*.845),(1.308,chest*.933,depth*.958),(1.395,chest,depth*1.087),
             (1.47,chest*1.014,depth*1.047),(1.559,shoulder,.116),(1.629,shoulder*.897,.096),
             (1.672,.068,.072)]
    def fitted(x,h,z,s,c,r):
        slope_d=max(0,(h-1.5)/.16)*slope*s*s
        return x,h-slope_d,z-.012+.013*max(0,c)**3
    rings('Bodice '+str(i),profile,bodices[i],torso,18,adjust=fitted,n=48)
    if i==2:
        # Roll the facing back under the throat and open a shallow
        # notch under the chin. Keep the piping on the neck joint.
        def standing(r,t):
            h,w,d=[(1.597,.096,.094),(1.653,.098,.102),(1.697,.095,.101),
                   (1.712,.092,.097),(1.718,.084,.091),(1.711,.073,.079),
                   (1.685,.069,.072)][r]
            s,c=sin(t*2*pi),cos(t*2*pi)
            h-=(.009*max(c,0)**3+.016*max(c,0)**34)*min(1,r/3)
            return s*w,h,c*d-.004,183+8*s,[250,246,243,239,237,235,233][r]
        grid('Standing collar 2',40,7,standing,5,18)
        def cord(r,t):
            x,h,z,*_=standing(3,t)
            a=2*pi*t
            w=(.0005,.002,.0004)[r]
            return x+w*sin(a),h-.004+.003*r,z+w*cos(a),474,192
        grid('Scholar neck cord',40,3,cord,5,7)
    elif i==3:
        # The red inner fold follows the neck. Its base settles into
        # the shoulder wrap and the upper rim dips under the jaw.
        def lining(r,t):
            h,w,d=[(1.583,.084,.093),(1.652,.107,.113),(1.691,.116,.117),
                   (1.704,.103,.107),(1.708,.106,.106),(1.716,.098,.102),
                   (1.715,.082,.084),(1.691,.071,.075)][r]
            s,c=sin(2*pi*t),cos(2*pi*t)
            return w*s,h-.023*max(0,c)**3+.007*s+.004*sin(6*pi*t),d*c-.004,383+38*s,199-3*r
        grid('Standing collar 3',36,8,lining,5,6)
    elif i==4:
        # Curved, lined collar with a gold lip. The front descends
        # toward the gorget instead of cutting straight across the neck.
        def facing(r,t):
            h,w,d=[(1.602,.103,.106),(1.663,.1,.102),(1.706,.096,.098),
                   (1.72,.093,.096),(1.719,.083,.088),(1.699,.072,.076)][r]
            s,c=sin(2*pi*t),cos(2*pi*t)
            dip=.028*max(c,0)**2+.028*max(c,0)**20
            # Mirror the embroidered side of the collar, clear of the
            # painted chest jewel and the bare throat in the source.
            return w*s,h-dip*min(1,r*.55),d*c-.005,922-11*abs(s),[166,157,148,140,143,152][r]
        grid('Standing collar 4',40,6,facing,5,18)
        def gilding(r,t):
            x,h,z,*_=facing(3,t)
            w=(0,.0028,.001,-.005)[r]
            return x+w*sin(2*pi*t),h-.005+.0027*r,z+w*cos(2*pi*t),474,192
        grid('Gilt collar',40,4,gilding,5,7)
    elif i==5:
        # Turned-down hood, high at the nape. Sample the green wool
        # on the shoulder instead of the bare skin at the atlas centre.
        def cowl(r,t):
            h,w,d=[(1.609,.111,.116),(1.668,.139,.142),(1.684,.151,.147),
                   (1.691,.129,.128),(1.708,.136,.137),(1.721,.123,.125),
                   (1.729,.109,.109),(1.723,.088,.091),(1.702,.072,.074)][r]
            s,c=sin(2*pi*t),cos(2*pi*t)
            fold=.005*sin(10*pi*t+.41*r)+.004*sin(14*pi*t)
            dip=.036*max(0,c)**3+.012*sin(t*4*pi+.25*r)
            return (w+fold)*s,h-dip,(d+fold)*c-.008,1237+9*s,177-3*r
        grid('Standing collar 5',40,9,cowl,5,18)
        def edging(r,t):
            x,h,z,*_=cowl(4,t)
            w=(.0007,.0025,.0007)[r]
            return x+w*sin(2*pi*t),h-.004+.002*r,z+w*cos(2*pi*t),474,192
        grid('Hood stitch',40,3,edging,5,7)
    long_coat(i,hip)
    waistline=bodices[i][1][0]
    center=bodices[i][1][1]
    rings('Waistband '+str(i),[(1.04,hip*1.039,.155),(1.052,hip*1.054,.161),(1.101,hip,.152),(1.112,hip*.967,.142)],
          [(waistline+k,center,skirt_pixels[i][2]-6) for k in (14,11,-9,-12)],1,18,adjust=lambda x,h,z,s,c,r:(x,h-.013*s,z))
    for side,j,leg in [(-1,27,49),(1,8,45)]:
        # Under-arm gusset closes the side seam when the arm swings.
        if i in (2,5):sphere('Gusset',(side*.167,1.548,-.034),(.069*arm_width,.078,.076),4,15,12)
        arm=[(.118,.013),(.188,.1),(.255,.094),(.352,.077),(.45,.068),
             (.49,.068),(.578,.058),(.686,.047),(.758,.046)]
        for start,end,bone in [(0,6,j),(4,9,j+1)]:
            rows=[(x,w*arm_width,w*arm_width*1.068) for x,w in arm[start:end]]
            if start:rows[0]=(.391,.048,.049)
            else:rows[-1]=(.535,.036,.032)
            tex=[(v,u,span) for u,v,span in sleeves[i][start:end]]
            if not start:
                # Keep the shoulder seam anchored under the fitted
                # capelet. Transfer the cloth to the arm below the seam.
                def shoulder(h,x):
                    return 4,j,ease((abs(x)-.108)/.179)
                rows[:2]=[(.104,.026,.033),(.143,.052,.061),(.186,.061,.071),(.219,.07,.078)]
                tex[:2]=[tex[0],tex[0],tex[1],tex[1]]
                bone=shoulder
            def socket(x,h,z,s,c,r):
                join=1-ease((abs(x)-.143)/.16)
                return x,h-.034*join,z+.046*join
            if i in (3,4) and not start:
                rows[:4]=[(.098,.028,.031),(.14,.063,.067),(.178,.079,.08),(.216,.084,.089)]
            rings('Sleeve '+str(i),rows,tex,bone,18,arm=side,n=20,
                  adjust=socket if i in (3,4) and not start else None)
        cuff=.055*arm_width
        loft('Wrist binding',[(.701,cuff,cuff,233,480,544),(.714,cuff+.001,cuff+.001,238,484,555)],j+1,arm=side,kind=7,n=16)
        loft('Riding glove',[(.71,.044,.05,555,536,578),(.758,.049,.058,565,522,580),(.815,.044,.06,595,521,578),(.857,.024,.055,611,522,575)],j+2,arm=side,kind=15,n=16)
        x=side*.091
        # Keep the folded knee inside its pad. The longer boot shaft
        # pivots separately and overlaps the round end of the leggings.
        first=len(points)
        loft('Leggings',[(.546,.005,.006,809,478,482),(.558,.041,.048,814,467,497),
             (.581,.063,.071,835,451,514),(.61,.074,.081,817,437,504),
             (.782,.081,.095,740,433,504),(.932,hip*.502,.107,706,423,498),(1.066,.089,.112,654,427,497)],leg,x,kind=15,n=20)
        knee_uv(first,3*20,x,465,787,201)
        loops.append(tuple(reversed(range(first,first+20))))
        u,high,hw,low,lw=boots[i]
        shaft=[(.075,.05,.058),(.14,.063,.079),(.205,.058,.063),(.343,.072,.078),
               (.434,.078,.086),(.519,.071,.082),(.567,.079,.09),(.59,.078,.083),(.645,.054,.056)]
        pixels=[(low+(high-low)*k/8,u,lw+(hw-lw)*k/8) for k in range(9)]
        rings('Riding boot '+str(i),shaft,pixels,boot_shaft(leg),18,center=x,n=20)
        # Soft shaped knee inset covers the leg joint as it folds.
        if i in (3,5):
            first=len(points)
            rings('Knee '+str(i),[(.531,.005,.006),(.542,.042,.051),(.563,.07,.079),
                  (.595,.08,.093),(.623,.078,.091),(.653,.067,.075),(.668,.033,.039)],
              [(high+delta,u,hw) for delta in (42,38,31,23,12,7,4)],leg,18,center=x,n=20,
              adjust=lambda x,y,z,s,c,r:(x,y,z+.006*max(0,c)**7))
            knee_uv(first,3*20,x,u,high+28,min(220,hw/.085),1536,1024)
            loops.append(tuple(reversed(range(first,first+20))))
            loops.append(tuple(range(len(points)-20,len(points))))
        # Fit the strap to the tapered shaft on each side of the ankle.
        # The top and bottom of the band share the shaft's skin blend.
        loft('Boot strap',[(.171,.064,.076,444,322,391),(.189,.062,.071,458,322,389)],
             boot_shaft(leg),x,kind=15,n=16)
        loft('Boot strap',[(.542,.081,.095,444,322,391),(.561,.083,.096,458,322,389)],
             leg+1,x,kind=15,n=16)

for i in builds:
    wear=heroes(i)
    physique(i)

# Closures and shoulders use the upper spine joint, independent of the neck.
wear=heroes(2)
def shawl(r,t):
    q=1-r/9
    a=2*pi*t
    s,c=sin(a),cos(a)
    return (.089+.222*q)*s,1.689-.205*q+.134*q*max(c,0)**5,(.095+.124*q)*c-.009,209+(28+92*q)*s,192+q*(101-75*max(0,c)**5)
def scholar_wrap(r,t):
    x,h,z,u,v=shawl(r,t)
    # Let the cloth rise over both deltoids before falling to the
    # silver edge. Leave the brooch and front fastening in place.
    q=1-r/9
    side=sin(2*pi*t)**2
    rise=side*(.098*sin(pi*q**1.48)+.057*q)
    # Lift the silver rim at each arm opening.
    rise+=.062*side**3*q**4
    back=max(0,-cos(2*pi*t))
    # Unfold the wave over the shoulder instead of pinching a frontal
    # projection at the deltoid. Use the blue panel to the right of
    # the painted collar, clear of the chin, brooch and inner shirt.
    arc=1-abs(1-4*min(t,1-t))
    u=241+arc*(19+31*q+32*q**4)
    # The shoulder rolls up before turning down to the hem. Keep
    # that roll on plain wool and unfold the crest below the turn.
    v=208+12*arc+q*6+(q**4)*(18+95*arc-51*arc*arc)
    return x,h+rise,z-.039*back*sin(q*pi),u,v

def rolled_trim(name,surface):
    def edge(r,t):
        x,h,z,*_=surface(0,t)
        a=r*pi/3
        d=.005*cos(a)
        return x+d*sin(2*pi*t),h-.005*sin(a),z+d*cos(2*pi*t),477+8*cos(a),192+8*sin(a)
    grid(name,56,7,edge,4,7)
grid('Wave capelet',56,10,scholar_wrap,4,18)
rolled_trim('Silver shore',scholar_wrap)

# Shino's silver blossom above the temple, with two enamel drops. The
# pin runs through the bob and sits well outside the hinge of the glasses.
sweep('Tide pin',[(-.121,2.011,.061),(-.147,2.012,.092),(-.18,2.018,.114)],
      .005,6,7,steps=2,n=6)
for k in range(5):
    def blossom(row,t):
        u=row/5
        a=2*pi*k/5+.22
        d=2*t-1
        w=.012*d*(.08+sin(pi*u**1.45)**.74)
        r=.036*u-.004*ease((u-.8)/.2)*(1-d*d)
        x=r*sin(a)+w*cos(a)
        z=.009*u*u+.005*abs(d)*sin(pi*u)
        return -.179+.76*x-.65*z,2.018+r*cos(a)-w*sin(a),.114+.65*x+.76*z,474+7*d,192-8*u
    grid('Tide pin',5,6,blossom,6,7,False)
sphere('Tide enamel',(-.184,2.027,.121),(.01,.01,.01),6,13,8)
for x,low in [(-.192,1.89),(-.204,1.926)]:
    sweep('Tide pin',[(-.182,2.016,.113),(x,1.984,.105),
          (x-.002,low+.024,.094),(x,low,.094)],.0024,6,7,steps=2,n=4)
    sphere('Tide enamel',(x,low,.094),(.006,.014,.006),6,13,6)
jewel(0,1.612,.213,.022,4)
wear=heroes(3)
# Wind a single bias-cut strip around the neck. Keep a deep front
# fold below the pin and taper the inner roll against the collar.
folds=[(1.558,.118,.123),(1.58,.157,.156),(1.599,.174,.172),
       (1.614,.163,.166),(1.619,.152,.154),(1.625,.168,.17),
       (1.644,.174,.171),(1.659,.158,.157),(1.665,.152,.15),
       (1.679,.152,.15),(1.696,.136,.138),(1.705,.103,.108),
       (1.705,.083,.087),(1.692,.079,.081)]
def ember_fold(r,t):
    h,w,d=folds[r]
    a=t*2*pi
    s,c=sin(a),cos(a)
    q=r/(len(folds)-1)
    dip=max(c,0)**3*(.093-.085*q)
    bias=s*(.038-.065*q)+.004*sin(a*5+q*7)
    return w*s,h-dip+bias,d*c,383+46*s,218-3*r
grid('Duelist scarf',40,len(folds),ember_fold,4,6)
def scarf_edge(r,t):
    x,h,z,*_=ember_fold(2,t)
    return x*1.007,h+.004*r,z*1.007,474,192
grid('Scarf thread',40,2,scarf_edge,4,7)
x,h,z,*_=ember_fold(6,.107)
sphere('Ember clasp',(x,h,z),(.026,.026,.015),4,7,10)
sphere('Ember glass',(x,h,z+.013),(.014,.015,.006),4,13,8)
wear=heroes(4)
jewel(0,1.56,.119,.019,4)
wear=heroes(5)
def leaf_mantle(r,t):
    x,h,z,u,v=scholar_wrap(r,t)
    c,s=cos(t*2*pi),sin(t*2*pi)
    # Unwrap each shoulder from front to back. Leave the long fern
    # motif on the lower outer edge, clear of the modeled leaf pins.
    q=1-r/9
    arc=1-4*min(t,1-t)
    u=1237+(11+21*q)*arc-10*q
    v=164+q*(62-22*arc)
    return x,h-.018*max(c,0)**2-.014*q**3*sin(4*pi*t)**2,z,u,v
grid('Ranger wrap',56,10,leaf_mantle,4,18)

rolled_trim('Bronze hem',leaf_mantle)
# Three swept leaves fan from each clasp. Follow the cloth surface
# across the shoulder rather than pointing out into the braid.
def leaf_point(side,row,angle,lift):
    x,h,z,*_=leaf_mantle(row,side*angle/(2*pi))
    return x+side*lift*sin(angle),h+lift*.52,z+lift*cos(angle)
for side in (-1,1):
    pin=leaf_point(side,.85,.61,.009)
    for k in range(3):
        blade=[leaf_point(side,.85+(3.4-1.44*k)*u,.61+(.31+.18*k)*u,.007+.004*sin(pi*u))
               for u in (0,.25,.5,.75,1)]
        sweep('Laurel',blade,lambda u:.015*(.04+sin(pi*u)**.8),4,17,.46,steps=2)
        sweep('Laurel',[(x,h+.005,z+.004) for x,h,z in blade],.0017,4,7,steps=2,n=4)
    sphere('Leaf pin',pin,(.018,.018,.011),4,7,8)
    for sag in (.0,.018):
        sweep('Collar chain',[pin,(side*.109,1.539-sag,.188),
              (side*.059,1.51-sag,.193),(0,1.491,.187)],.0032,4,n=5)
jewel(0,1.49,.185,.033,4)


wear=heroes(4)
for side in (-1,1):
    # The shader follows the sweep UVs for the quill and engraved ribs.
    # One chased fan, pinned to the doublet. The leaves curve back
    # over the arm rather than projecting straight out of the chest.
    root=(side*.116,1.557,.092)
    for k in range(5):
        def quill(u):
            x=.116+(.089+.031*k)*u+.022*sin(pi*u)
            h=1.557+(.158-.029*k)*u+.027*sin(pi*u)
            z=.092+(.016+.006*k)*sin(pi*u)-(.107-.008*k)*u**3
            return side*x,h,z
        guide=[quill(i/6) for i in range(7)]
        sweep('Feather',guide,lambda u:.026*(.045+sin(pi*u)**.74),4,16,.32,2,8)
    sphere('Wing stud',root,(.025,.026,.015),4,7,10)
    sphere('Wing stone',(side*.116,1.557,.105),(.014,.016,.007),4,13,8)
    for drop in (0,.017):
        sweep('Gorget chain',[root,(side*.086,1.536-drop,.111),
              (side*.049,1.533-drop,.12),(0,1.555,.123)],.0029,4,n=5)
wear=ALL
# Thin metal ornaments catch glancing light across the fabric folds.
wear=heroes(2)
for side in (-1,1):
    for j in range(3):
        # Sample each crest on the wrap so the ends never hang in air.
        guide=[]
        for k in range(6):
            u=k/5
            a=side*(.123+.219*j+.208*u)
            x,h,z,*_=scholar_wrap(.45+1.32*u+.4*sin(u*pi*2),a/(2*pi))
            guide.append((x+.002*sin(a),h+.002,z+.002*cos(a)))
        sweep('Tide silverwork',guide,lambda u:.0037*(.23+sin(pi*u)),4,7,steps=2)
    # Curl the end of the silver braid into a breaking wave over each
    # shoulder. Use the very same surface as the painted embroidery.
    guide=[]
    for k in range(19):
        f=k/18
        a=7.65*f
        angle=side*(.973-(.35-.29*f)*cos(a))
        r=1.43+(.93-.77*f)*sin(a)
        x,h,z,*_=scholar_wrap(r,angle/(2*pi))
        guide.append((x+.003*sin(angle),h+.003,z+.003*cos(angle)))
    sweep('Wave curl',guide,lambda u:.0036*(.29+sin(pi*u)**.71),4,7,steps=1,n=5)
wear=heroes(4)
for side in (-1,1):
    for k in range(4):
        x,h,z=diadem(side,(k+1)/10)
        sphere('Moonstone setting',(x,h,z),(.008,.008,.008),6,7,8)
        sphere('Moonstone',(x,h,z+.006),(.0047,.005,.005),6,13,6)
wear=ALL
