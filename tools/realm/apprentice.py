"""Lost Forest gear. The first three pickups use contiguous mesh ranges."""
# Surface classes for the shared index buffer. Keep hair, face, gloves,
# spectacles and individual boots consistent through the first birthday.
from math import atan2
ADULT,COMMON,FOREST,BELL,CASE,HILT,HELM=range(7)
layers=[ADULT]*len(points)
shared_parts={'Finger','Thumb','Boot','Boot lace','Lace ferrule','Outsole','Toe seam','Boot welt','Riding glove','Reading frames',
              'Bridge','Temples','Braid ferrule','Ponytail tie','Hood','Hood braid',
              'Face veil','Mask binding','Gauntlet'}
for label,indices in groups.items():
    if label in shared_parts:
        for v in indices:layers[v]=COMMON
    if label in ('Scabbard','Locket','Sword hanger'):
        for v in indices:layers[v]=CASE
for v,tag in enumerate(panel):
    code=tag%32
    if code in (2,3):layers[v]=COMMON
    if code==4:layers[v]=HELM
    if code==5:layers[v]=HILT

# Soft quilted jerkin, riding trousers and hand-bound leather cuffs.
# Share the hidden portions, with individually cut top layers below.
wear=ALL
for side,arm,leg in [(-1,27,49),(1,8,45)]:
    x=side*.091
    # Round the seat of the knee around the .617 pivot. The cuff follows
    # the shin independently so the fabric stays full at maximum flexion.
    first=len(points)
    loft('Forest trousers',[(.541,.005,.006,810,478,482),(.552,.039,.045,817,467,497),
      (.572,.061,.069,823,453,508),(.601,.072,.08,814,453,508),(.65,.082,.088,804,449,514),(.832,.083,.093,732,446,514),
      (1.07,.068,.082,702,441,518)],leg,x,kind=15,n=18)
    knee_uv(first,3*18,x,465,787,201)
    loops.append(tuple(reversed(range(first,first+18))))
    loft('Field boots',[(.078,.05,.059,1117,485,553),(.12,.06,.07,1114,485,553),(.165,.066,.084,1110,482,550),
      (.217,.06,.072,1102,480,548),(.339,.072,.077,1091,488,547),(.502,.078,.084,1080,488,547),
      (.54,.081,.091,1073,488,547),(.552,.077,.084,1078,484,549),
      (.577,.064,.071,1079,484,549),(.617,.054,.06,1086,484,549)],boot_shaft(leg),x,kind=9,n=18)
    for y,w in ((.205,.067),(.477,.081),(.503,.084)):
        loft('Boot cords',[(y,w,w+.01,451,333,395),(y+.014,w,w+.011,459,333,395)],leg+1,x,kind=15,n=16,
            shape=lambda a,h,z,s,c,r:(a,h+.012*s*side,z))
    # Curved leather tongue. Keep eyelets anchored to the shin as the knee bends.
    for k in range(4):
        h=.245+k*.051
        z=.074+k*.002
        for sign in (-1,1):
            sphere('Boot eyelet',(x+.024*sign,h,z),(.005,.005,.004),leg+1,7,6)
            if k<3:
                sweep('Waxed lace',[(x+.024*sign,h,z),(x,h+.026,z+.009),(x-.024*sign,h+.051,z+.002)],.0028,leg+1,15,n=4,steps=2)
    # The linen and leather meet on coincident rings with the same
    # weights. The old rigid pieces crossed when the elbow flexed.
    def elbow(h,x):
        return arm,arm+1,ease((abs(x)-.379)/.145)
    # Sew the crown into the jerkin. The inner ring follows the rib
    # cage, while the upper arm carries the fullness of the outer sleeve.
    def shoulder(h,x):
        if abs(x)<.245:return 4,arm,ease((abs(x)-.102)/.143)
        return elbow(h,x)
    def gathers(x,h,z,s,c,r):
        wrinkle=sin(7*atan2(s,c)+r*.37)
        bulge=.004*wrinkle*ease((abs(x)-.122)/.075)*(1-ease((abs(x)-.228)/.129))
        # Shape the sleeve itself into the armhole. Bias the hollow
        # underside toward the ribs and forward from the arm pivot.
        join=1-ease((abs(x)-.143)/.148)
        return x,h-side*bulge*s-.038*join,z+bulge*c+.047*join
    root=len(points)
    loft('Gathered sleeve',[(.102,.031,.038,628,367,413),(.133,.063,.076,636,358,419),
      (.158,.088,.087,641,346,423),(.187,.092,.094,647,348,424),(.216,.097,.1,653,352,424),
      (.245,.098,.103,666,365,425),(.323,.081,.088,683,369,419),(.376,.08,.089,702,348,440),
      (.404,.085,.091,685,369,414),(.422,.079,.085,671,374,427),
      (.448,.083,.089,670,374,427),(.469,.079,.086,670,374,427)],
      shoulder,arm=side,kind=21,n=18,shape=gathers)
    # Reverse the first ring to share its boundary and normals without
    # a duplicated seam or a zero-radius row of degenerate triangles.
    loops.append(tuple(reversed(range(root,root+18))))
    # The bias binding sits between the two upper arm rings, both
    # fully weighted to the humerus. Follow the existing gathers and
    # offset in their radial direction so the welt stays on the cloth.
    def binding(q,d,t):
        a=t*2*pi
        index=root+5*18+round(t*18)
        p=points[index]
        end=points[index+18]
        x,y,h=[u+(v-u)*q for u,v in zip(p,end)]
        return x,h-side*d*sin(a),-y+d*cos(a),366+42*sin(a),451+12*q
    edge=[(.38,.0004),(.41,.004),(.77,.004),(.8,.0004)]
    grid('Sleeve binding',18,len(edge),lambda r,t:binding(*edge[r],t),arm,15)
    for q in (.45,.69):
        grid('Bound thread',18,2,lambda r,t:binding(q+.04*r,.005,t),arm,7)
    loft('Leather bracer',[(.469,.079,.086,402,305,362),(.475,.084,.091,410,312,373),
      (.49,.082,.089,418,312,373),(.5,.077,.085,425,318,375),
      (.54,.072,.083,436,321,376),(.677,.049,.058,449,335,389),(.754,.052,.056,467,334,402)],
      elbow,arm=side,kind=15,n=18)
    for h,w in ((.523,.076),(.676,.054),(.727,.055)):
        loft('Linen binding',[(h,w,w+.009,222,485,533),(h+.013,w,w+.009,226,485,533)],arm+1,arm=side,kind=21,n=16)
    sweep('Cuff stitching',[(side*.538,1.584,.021),(side*.616,1.58,.009),
          (side*.71,1.58,.001)],.003,arm+1,7,steps=2,n=4)

for i in range(1,7):
    wear=heroes(i)
    size=(0,1.02,.97,.99,.965,1.035,1)[i]
    bottom=(0,.804,.703,.815,.675,.77,.746)[i]
    # Two overlapping tails lie over the thighs with a shallow front split.
    def tunic(r,t):
        q=1-r/9
        a=.21*q*q+(2*pi-.42*q*q)*t
        s,c=sin(a),cos(a)
        fold=q*(.009*cos(11*a+.55*q)+.003*cos(22*a))
        return ((.164+.084*q+fold)*size*s,1.096-(1.096-bottom)*q+.034*q*q*cos(a*3+i),
                (.133+.065*q+fold)*c,382+58*s,623+q*91)
    def tail_weight(h,x):
        # Leave the lower panels free to swing aside on a high step.
        return 1,45 if x>0 else 49,.23*ease((1.09-h)/.235)*ease(abs(x)/.105)
    grid('Split tunic',33,10,tunic,tail_weight,21,False)
    def welt(r,t):
        x,h,z,u,v=tunic(0,t)
        return x*1.01,h+r*.011,z*1.01,455,370
    grid('Tunic welt',33,2,welt,tail_weight,6,False)
    # A band of stitching above the piped hem. Follow the folds.
    def seam(r,t):
        x,h,z,u,v=tunic(0,t)
        return x*1.008,h+.024+r*.0035,z*1.008,455,370
    grid('Tunic seam',33,2,seam,tail_weight,7,False)
    loft('Fitted jerkin',[(1.047,.181*size,.145,699,302,466),(1.146,.162*size,.136,684,336,442),
      (1.244,.156*size,.129,679,364,442),(1.407,.187*size,.146,636,362,450),
      (1.515,.189*size,.125,606,362,450),(1.562,.173*size,.112,609,363,449),
      (1.6,.146*size,.098,612,365,449),
      (1.654,.077,.081,623,363,447)],torso,kind=21,n=30)
    loft('Stand collar',[(1.568,.131,.103,606,362,450),(1.658,.102,.099,612,365,449),
      (1.678,.082,.079,612,365,449),(1.68,.063,.062,612,365,449)],4,kind=21,n=24)
    # Distinct drape and clasp side for each child. Tails sit clear of the feet.
    reach=(0,.912,.643,.732,1.01,.77,.838)[i]
    cape('Travel cloak',reach,.159,.082*(-1)**i,.075)

# Wind the wool in one continuous section. The lower fold falls diagonally
# across the chest and the upper roll closes against the stand collar.
# Mirror the cut for opposite clasp sides, sharing geometry across dyes.
for side,wear in [(-1,heroes(1,3,5)),(1,heroes(2,4,6))]:
    section=[(1.528,.127,.131),(1.55,.163,.162),(1.578,.182,.179),
             (1.592,.181,.18),(1.603,.169,.168),(1.612,.181,.178),
             (1.632,.172,.171),(1.644,.155,.157),(1.65,.161,.161),
             (1.671,.145,.149),(1.69,.116,.13),(1.697,.104,.115),
             (1.695,.096,.104),(1.705,.096,.103),(1.714,.085,.094),
             (1.714,.073,.081),(1.705,.061,.065)]
    def wool(r,t):
        h,w,d=section[r]
        a=2*pi*t
        s,c=sin(a),cos(a)
        u=min(r/12,1)
        front=max(0,c)
        dip=front**2*(.09-.083*u)
        tilt=side*s*(.047-.04*u)
        # The rolled binding curves around the throat. Let it follow the
        # neck on a run while keeping the brooch on the chest joint.
        rim=ease((r-10)/5)
        ripple=(.004*sin(a*6+u*4)+.002*cos(a*11-u*6))*(1-.6*rim)
        dip+=.006*rim*front
        return (w+ripple)*s,h-dip+tilt+ripple,(d+ripple)*c,394+52*s,220-3*r
    def scarf_joint(h,x):
        return 4,5,.56*ease((h-1.677)/.034)
    grid('Hearth scarf',36,len(section),wool,scarf_joint,6)
    def piping(r,t):
        x,y,z,u,v=wool(2,t)
        return x*1.009,y+r*.004,z*1.009,474,192
    grid('Hearth selvedge',36,2,piping,4,7)
    # Six points echo the marks on Elias's sword guard.
    cx,cy,cz=side*.100,1.605,.14234
    # The clasp sits on a tilted fold, so rotate the backing and the
    # enamel together about the same local axis.
    def setting(x,y,z):
        return cx+.866*x+.5*side*z,cy+y,cz+.866*z-.5*side*x,474,192
    def brass(r,t):
        radius,z=[(.019,-.026),(.029,-.003),(.031,.004),(.028,.009),
                  (.024,.009),(.022,.006),(.001,.006)][r]
        return setting(radius*sin(2*pi*t),radius*cos(2*pi*t),z)
    grid('Forest clasp',24,7,brass,4,7)
    def star(r,t):
        a=2*pi*t
        radius=(.022 if round(t*12)%2==0 else .01) if r==0 else .001
        return setting(sin(a)*radius,cos(a)*radius,.007+.003*r)
    grid('Forest enamel',12,2,star,4,13)
    # A hand-bound double cord passes beneath the pin and folds over the
    # scarf. The two tails hang at different lengths against the jerkin.
    for tail in (-1,1):
        x=cx+side*tail*.014
        low=1.422+.029*tail
        cord=[(cx,1.6,.137),(x,1.575,.159),
              (x+side*.006,1.534,.159-.009*tail),
              (x+side*(.004+.011*tail),1.49,.139-.008*tail),
              (x+side*.017*tail,low,.119-.009*tail)]
        sweep('Keeper knot',cord,.0055,4,15,.91,3,5)
        # Bind the worn ends in brass with a bead of the hero's enamel.
        ex,h,z=cord[-1]
        sphere('Cord binding',(ex,h+.004,z),(.008,.012,.008),4,7,7)
        sphere('Cord bead',(ex,h-.009,z),(.006,.008,.006),4,13,6)

wear=ALL
loft('Trail belt',[(1.03,.201,.168,471,308,446),(1.045,.203,.166,465,326,461),
    (1.103,.19,.155,441,320,473),(1.11,.18,.145,438,319,440)],1,kind=15)
# Small oval-ended buckle and two belt keepers. Sit the frame just
# inside the curve so the tongue never hangs in front of the leather.
def frame(r,t):
    x,y=[(-1,-.72),(-.77,-1),(.77,-1),(1,-.72),(1,.72),(.77,1),(-.77,1),(-1,.72)][round(t*8)]
    q,d=[(1,.158),(1,.17),(.91,.176),(.72,.176),(.7,.163)][r]
    return x*.041*q,1.068+y*.031*q,d-.004*x*x,474+8*x,192+8*y
grid('Forest buckle',8,5,frame,1,7)
sweep('Buckle pin',[(-.04,1.068,.166),(-.018,1.068,.176),(.012,1.068,.168)],.0033,1,7,n=5)
for side in (-1,1):
    def keeper(r,t):
        a=side*(.279+t*.076)
        h,w,d=[(1.031,.197,.155),(1.04,.212,.177),(1.105,.202,.165),(1.111,.178,.14)][r]
        return w*sin(a),h,d*cos(a),334+16*t,466-7*r
    grid('Trail keeper',3,4,keeper,1,15,False)
# Rounded gussets. Wrap the flap over the mouth, narrowing it to
# the stud. The pouch sits on the opposite hip from the scabbard.
def satchel(r,t):
    h,w,d=[(.934,.04,.016),(.945,.059,.029),(.969,.064,.035),
           (1.046,.061,.034),(1.079,.056,.026),(1.086,.046,.018)][r]
    a=t*2*pi
    x=w*sin(a)
    return -.144+x,h,.139+d*cos(a)+.31*x,339+21*sin(a),474-7*r
grid('Snare pouch',16,6,satchel,1,15)
def flap(r,t):
    h,d,w=[(1.061,-.024,.055),(1.093,-.015,.059),(1.096,.021,.062),
           (1.071,.039,.062),(1.027,.04,.056),(1.013,.039,.041)][r]
    u=t*2-1
    x=u*w
    return -.144+x,h+.012*u*u*(r/5)**4,.139+d+.31*x-.011*u*u,339+21*u,431+7*r
grid('Foldover flap',9,6,flap,1,15,False)
def flap_edge(r,t):
    x,h,z,*_=flap(5,t)
    return x,h+.005+.002*r,z+.001,474,192
grid('Pouch seam',9,2,flap_edge,1,7,False)
disc('Button',-.144,1.041,.175,.009,475,192,1,7,angle=-.3)
for side in (-1,1):
    sweep('Placket',[(side*.021,1.12,.146),(side*.022,1.263,.139),
          (side*.018,1.4,.15),(side*.023,1.544,.142)],.005,torso,15,steps=4)
    for k in range(5):
        h=1.168+k*.061
        z=.148+.009*sin(k*1.9)
        sweep('Lacing',[(side*.024,h,z),(-side*.024,h+.043,z+.003)],.0035,torso,7,steps=2,n=4)
layers.extend([FOREST]*(len(points)-len(layers)))

# The bell first appears in the wayside lamp, then hangs on the child's belt.
# Suspend the bell below the buckle. Leave room for the guard when
# the blade returns to its scabbard after the crossing.
sweep('Bell loop',[(.059,1.077,.146),(.058,1.044,.175),
     (.041,1.003,.19),(.036,.977,.188)],.006,1,15)
loft('Brass bell',[(.931,.011,.011,186,461,491),(.929,.03,.03,182,461,491),
     (.901,.042,.042,184,460,489),(.899,.047,.047,180,460,489),(.908,.049,.049,196,464,486),
     (.92,.038,.038,187,461,492),(.951,.03,.03,188,461,490),
     (.968,.022,.022,195,462,492),(.977,.006,.006,190,463,491)],1,.036,.188,kind=7,n=16)
loft('Bell cap',[(.97,.016,.016,190,463,491),(.982,.013,.013,190,463,491),
     (.989,.008,.008,190,463,491)],1,.036,.188,kind=7,n=10)
loft('Bell stem',[(.898,.005,.005,191,463,491),(.935,.005,.005,191,463,491)],1,.036,.188,kind=7,n=8)
sphere('Clapper',(.036,.896,.188),(.013,.014,.013),1,7,8)
layers.extend([BELL]*(len(points)-len(layers)))
