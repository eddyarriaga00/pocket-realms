"""A separate facial groom for the road keeper, in the shared bind pose."""
from mathutils.bvhtree import BVHTree

# Sample the lower cheeks after the same adult jaw correction as the shader.
def keeper_face(p):
    x,y,h=p
    f=-y
    front=ease((f-.055)/.073)
    adult=ease((h-1.736)/.038)
    jaw=adult*(1-ease((h-1.75)/.19))
    cheek=exp(-((abs(x)-.079)/.066)**2-((h-1.86)/.047)**2)*front
    return (x*(1-.019*adult*cheek)*(1+.069*adult*jaw),
            y-adult*front*(.006*cheek+.014*jaw),
            h-.016*adult*(1-ease((h-1.76)/.177)))
face_ids=groups['Face']
lookup={v:i for i,v in enumerate(face_ids)}
surface=BVHTree.FromPolygons([keeper_face(points[v]) for v in face_ids],
    [[lookup[v] for v in f] for f in loops if f[0] in lookup])
def depth(x,h):
    hit=surface.ray_cast((x,-.4,h),(0,1,0),.4)[0]
    return -hit.y if hit else .05

# A tapered split beard and two swept moustache wings. The roots enter
# the jaw, while the lower locks fall clear of the mail collar.
wear=heroes(1)
start_beard=len(points)
def keeper_chin(h,x):
    # The lowest ends ride over the rolled wool instead of passing through
    # it when the keeper bows. The roots stay entirely on the jaw.
    return 6,4,.93*ease((1.768-h)/.142)

for side in (-1,1):
    # Fan from the sideburns under the jaw. This layer closes the
    # silhouette behind the longer chin hair when seen in profile.
    for j in range(12):
        t=j/11
        x=side*(.114+.031*t+.004*sin(4*j+side))
        z=.104-.086*t
        h=1.85+.085*t+.008*sin(13*t)
        sweep('Elias sideburn',[(x,h,z-.011),(x*1.04,h-.029,z+.006),
              (x,1.829+.009*t,z+.01+.006*cos(j)),(x*(.85+.04*sin(j)),1.771+.018*t,z+.013),
              (x*.5,1.712+.027*t+.008*cos(j),z+.062)],
              lambda u:.015*(.05+sin(pi*u)**.76),6,25,.78,2,5)
    for j in range(19):
        t=(j+.22)/19
        x=side*.131*t
        h=1.795-.025*max(0,1-(t/.49)**2)**2+.078*t**1.65+.008*sin(j*2.3+side)
        d=depth(x,h)
        # Silver waves reach over the rolled collar. Vary length and curl
        # within each tuft to keep the two sides from meeting in a point.
        wave=sin(8*t+side*.57)
        low=1.563+.119*t**1.32+.012*wave+.017*sin(4*j+side)
        reach=.258-.093*t*t
        sweep('Elias beard',[(x,h+.005,d-.009),(x,h-.017,d+.012),
             (.95*x,h-.052,max(d+.019,.197-.079*t*t)),
             (.91*x+.014*wave,1.696+.056*t,.221-.064*t*t),
             (.71*x+.019*wave,(1.684+low)*.5,reach+.014*sin(j)),
             (.56*x+.006*side+.019*sin(6*t+side),low,reach-.032+.016*sin(3*j))],
             lambda u:.013*(.018+sin(pi*u)**.89),keeper_chin,25,.69,2,5)
    # Curl a second layer across the gap between the cheek and the chin.
    for j in range(13):
        t=j/12
        x=side*(.095+.045*t)
        z=.131-.096*t
        h=1.853+.058*t+.009*sin(8*j+side)
        sweep('Elias jaw',[(x*.88,h,z-.018),(x,h-.037,z),
              (x*(1.01+.038*cos(j*4)),1.794,z+.009),(x*(.81+.06*sin(j*3.6)),1.751,z+.03+.011*cos(j)),
              (x*.62,1.651+.065*t+.018*sin(3*j),z+.099)],
              lambda u:.012*(.04+sin(pi*u)**.8),keeper_chin,25,.81,2,5)
    # Fine flyaways break the scalloped upper boundary of the heavy locks.
    for j in range(17):
        t=(j+.3)/17
        x=side*(.042+.084*t)
        h=1.81+.069*t+.01*sin(7*j+side)
        z=depth(x,h)
        sweep('Elias down',[(x,h,z-.003),(x+.003*side,h-.016,z+.007),
              (x*.96,h-.035,z+.018),(x*.78,h-.065,z+.025)],
              lambda u:.004*(.03+sin(pi*u)**.95),6,25,.68,2,3)
    # Finer wisps curl back over the lower mass.
    for j in range(10):
        t=(j+.5)/10
        wave=sin(8*t+side*.57)
        x=side*.104*t
        sweep('Elias curls',[(x,1.774+.048*t,.174-.027*t),
              (x+.008*sin(j),1.733+.035*t,.211-.041*t),
              (x*.72,1.685+.027*t,.24-.048*t),
              (x*.81+.012*sin(7*t),1.636+.06*t,.269-.064*t),
              (x*.49+.033*cos(6*t),1.55+.11*t+.021*sin(j*2),.254-.048*t+.017*wave)],
              lambda u:.0045*(.03+sin(pi*u)**.8),keeper_chin,25,.67,2,3)
    # Longer hair in the height-chart illustration falls over the nape.
    # Transfer weight to the neck below the ear so it clears the mantle.
    def nape(h,x):
        return 6,5,.87*ease((1.86-h)/.24)
    for j in range(28):
        fine=j>=16
        a=((j-16+.4)/12 if fine else (j+.4)/16)*1.85
        s,c=side*sin(a),cos(a)
        wave=sin(4*j+side)
        drift=sin(8*a+side)
        layer=.028 if fine else 0
        sweep('Elias nape',[(.124*s,2.069,-.131*c),
              ((.187+layer)*s,1.97,-(.182+layer)*c-.012),
              ((.184+layer+.017*wave)*s,1.848+.023*wave,-(.201+layer)*c-.027+.02*drift),
              ((.161+layer+.026*drift)*s+.023*wave,1.737,-(.193+layer)*c-.032-.014*wave),
              ((.188+layer)*s-.018*wave,1.645+.033*wave+.076*sin(a)**4,-(.218+layer)*c-.074+.023*drift),
              ((.201+.02*drift)*s,1.551+.153*sin(a)**4+.033*wave,-.256*c-.085+.022*wave),
              (.177*s+.036*wave,1.464+.216*sin(a)**4+.039*cos(j*3+side),-.267*c-.144+.048*wave)],
              lambda u:(.008 if fine else .026)*(.016+sin(pi*u)**.91),nape,25,.58,2,3 if fine else 5)
    # Diagonal outer locks continue the crown around the occiput.
    for j in range(9):
        t=j/8
        a=.19+1.28*t
        w=sin(j*4.3+side)
        def arc(b,h,r):
            return side*r*sin(b),h,-r*cos(b)-.018
        sweep('Elias cascade',[arc(a+.33,2.096,.11),arc(a+.24,2.027+.016*w,.193),
              arc(a+.08,1.952,.224),arc(a-.15,1.883+.023*w,.232),
              arc(a-.18,1.799,.211+.016*w),arc(a+.07,1.703+.056*w,.247),
              arc(a-.03,1.584+.054*w+.111*t,.289-.071*t**4)],
              lambda u:(.013+.006*w)*(.02+sin(pi*u)**.8),nape,25,.49,2,4)
    # High off-centre part. The near locks turn away from the brow,
    # the long outer layers fold back into the cascade behind the ear.
    for j in range(15):
        t=j/14
        v=sin(4.7*j+side)
        lift=.011*v+.011*side
        part=-.022+.014*t
        guide=[(part,2.122,.082-.16*t),
               (part+.045*side,2.183+lift,.124-.205*t),
               (side*(.099+.012*t),2.155+lift,.179-.291*t),
               (side*(.157+.019*t),2.085+lift+.024*t,.165-.324*t),
               (side*(.191+.014*v),2.022+.027*t,.109-.278*t),
               (side*(.205+.013*v),1.982+.049*t+.019*v,.018-.21*t),
               (side*(.173+.04*t),1.929+.024*v,-.086-.154*t)]
        sweep('Elias silver part',guide,lambda u:(.026+.006*v)*(.012+sin(pi*u)**.87),
              6,25,.54,2,5)
        if not j%2:
            fine=[(x+.012*side*sin(pi*k/6),h+.016*sin(k*.78+t),z+.012*cos(t*4+k*.4))
                  for k,(x,h,z) in enumerate(guide)]
            sweep('Elias silver wisps',fine,lambda u:.004*(.02+sin(pi*u)**.76),6,25,.6,2,3)
    # Bridge the part to the roots. Grow diagonal wisps from the
    # hairline so the smooth inner cap never ends in a straight band.
    for j in range(14):
        t=j/13
        v=sin(3.65*j+side)
        x=side*(.003+.126*t)-.009
        z=.166-.048*t*t
        h=2.029-.032*t*t+.006*v-.009*cos(8*t)
        sweep('Elias silver roots',[(x,h,z-.058),
              (x+.002*side,h+.019,z+.018),
              (x+.029*side,2.111-.051*t+.009*v,z+.016),
              (x+.064*side,2.136-.094*t+.012*v,z-.034),
              (side*(.14+.05*t),2.132-.087*t,.08-.074*t),
              (side*(.18+.02*t),2.066-.045*t,-.033-.031*t)],
              lambda u:(.016+.005*v)*(.02+sin(pi*u)**.72),6,25,.47,2,5)
    # Overlap the upper edge with small locks from behind the part.
    # These narrower ends break up the regular contour over each temple.
    for j in range(11):
        t=j/10
        v=sin(5.2*j+side)
        x=side*(.016+.128*t)-.013
        z=.183-.044*t*t
        h=2.033-.043*t*t+.016*v
        sweep('Elias silver fringe',[(-.012+side*.049*t,2.119,.081),
              (x*.59,2.139-.022*t,z-.012),
              (x+.017*side,2.099-.019*t,z+.016),
              (x+.024*side,2.066-.032*t+.006*v,z+.009),
              (x+.012*side,h,z-.002+.012*v),
              (x+.021*side,h-.018,z-.031)],
              lambda u:(.006+.004*v)*(.016+sin(pi*u)**.9),6,25,.52,2,4)
    # Loosen a couple of locks just above the brow, keeping eyes clear.
    for j in range(5):
        t=j/4
        sweep('Elias brow',[(-.028,2.128,.101),(.009*side-.022,2.122,.157),
              (side*(.057+.054*t),2.093+.012*side,.201-.026*t),
              (side*(.104+.037*t),2.047+.019*t,.187-.023*t),
              (side*(.128+.037*t),1.992+.011*sin(j*4),.154-.017*t),
              (side*(.145+.026*t),1.907+.086*t+.016*side,.105-.074*t)],
              lambda u:(.005+.01*t)*(.025+sin(pi*u)**.85),6,25,.47,3,5)
    if side==1:
        # A couple of uneven curls ride over the part instead of sitting
        # in the same row as the main sweep.
        for j in range(4):
            t=j/3
            sweep('Elias silver wisp',[(-.04,2.111,.103),(-.018,2.152,.158),
              (.033+.029*t,2.115+.013*t,.207),(.061+.027*t,2.064,.209-.018*t),
              (.093+.025*t,2.019+.024*t,.173),(.075+.068*t,1.977+.047*t,.163-.026*t)],
              lambda u:(.007+.004*cos(j*5))*(.01+sin(pi*u)**.92),6,25,.5,2,4)
    # Connect the swept temple hair to the nape with overlapping waves.
    for j in range(8):
        t=j/7
        v=sin(j*3.7+side)
        sweep('Elias temple',[(side*(.065+.057*t),2.092,.111-.107*t),
              (side*(.151+.032*t),2.035+.021*v,.107-.159*t),
              (side*(.181+.03*t),1.954+.023*v,.074-.183*t),
              (side*(.173+.026*v),1.862+.037*t,.068-.184*t),
              (side*(.19+.024*v),1.786+.038*v,.015-.16*t),
              (side*(.151+.036*v),1.703+.059*t+.027*v,.042-.16*t)],
              lambda u:(.008+.006*cos(5*j))*(.02+sin(pi*u)**.8),nape,25,.57,2,4)
    # Short, curled hairs blend the moustache into the cheek.
    for j in range(9):
        t=j/8
        x=side*(.053+.057*t)
        z=.146-.043*t
        sweep('Elias stubble',[(x,1.838+.027*t,z-.023),
              (x,1.828+.025*t,z+.003),(.92*x,1.804+.022*t,z+.014),
              (.89*x,1.78+.018*t+.009*sin(j),z+.031)],
              lambda u:.008*(.01+sin(pi*u)**.63),6,25,.56,2,4)
    for j in range(9):
        t=j/8
        h=1.853-.014*t+.0025*sin(5*j+side)
        path=[]
        for k in range(8):
            u=k/7
            x=side*(-.003+u*(.098-.036*t)+.005*u*sin(j*4+side))
            z=h+.006*sin(pi*u)-(.049+.01*t+.009*sin(4*j+side))*u**1.6+.004*sin(u*6+3*j)*u
            path.append((x,z,max(depth(x,z)+.004,.15-.025*u)+.011*sin(u*pi)+.006*t+.004*cos(3*j+side)+.004*u*sin(6*u+j)))
        sweep('Elias whiskers',path,lambda u:(.0058+.0015*sin(4*j))*(.04+sin(pi*u)**.76),6,25,.61,2,5)
# Mask zero keeps these faces out of both player wardrobes, including
# on clients with a cached version of the original six-character loader.
for i in range(start_beard,len(points)):
    panel[i]=25
    x,y,h=points[i]
    if y<-.096 and h<1.739:
        # Ease the lower locks over the outer fold of the cowl.
        roll=ease((1.739-h)/.081)
        points[i]=(x,y-roll*(.007+.83*max(0,.238+y-.39*abs(x))),h)
wear=ALL
