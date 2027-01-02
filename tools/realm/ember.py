"""Vivi. A continuous swept crown, cheek locks and a high tied tail."""
# Orient the cap's pole at the ferrule. The root-to-tip tangent stored in
# each column then follows the same arc as the loose locks over it.
def gathered(a,u,lift=0):
    front=cos(a)
    arc=1.82+.106*front+.034*max(0,-front)**2
    arc+=.067*sin(a*3+.52)+.032*cos(11*a)
    bend=arc*(1-u)+.01*u
    a+=.124*sin(pi*u)*sin(2*a+u*2)+.072*u
    w=sin(bend)
    s,c=sin(a)*w,cos(a)*w
    pole=cos(bend)
    radius=1+.016*sin(12*a+u*6)*w+.009*cos(21*a)*w+lift
    radius*=1-(.12+.19*max(0,-front)**2)*(1-ease(u*6))
    return (.185*s*radius,1.944+.222*(.614*pole+.789*c)*radius,
            .205*(-.789*pole+.614*c)*radius-.013)
def crown(r,t):
    return *gathered(2*pi*t,r/17),0,0
grid('Crown',80,18,crown,6,3)
def lock(path,w,flat=.36,steps=2):
    sweep('Locks',path,lambda t:w*(.013+ease(t*6)*(.88+.2*sin(pi*t))*(1-t**3.6)),6,3,flat,steps,5)

# A broad layer follows the cap. The narrow secondaries share only
# part of the arc, leaving the hair drawn tightly together at the knot.
for j in range(43):
    a=(j+.21*sin(j*4.1))*2*pi/43
    phase=2.6*j
    path=[]
    for k in range(9):
        u=k/8
        offset=.023*sin(phase+u*7)*sin(u*pi)
        lift=.021+.024*sin(pi*u)*(.54+.46*cos(phase+u*4))
        path.append(gathered(a+offset,u,lift))
    lock(path,.025+.007*sin(j*7.14),.26)
    if j%3==0:
        lock([gathered(a+.068+.032*sin(k+phase),.065+.105*k,.054)
              for k in range(8)],.005,.56)

# A broken diagonal part and a lifted fringe. Turn the last sections
# sideways rather than ending every strand at the eyebrows.
for side in (-1,1):
    for j in range(11):
        t=j/10
        drift=.008*cos(j*4+side)
        if side==1:
            path=[(-.086,2.093,.067),(-.06+.035*t,2.13,.126-.045*t),
                  (-.025+.086*t,2.117+drift,.166-.049*t),
                  (.024+.09*t,2.076+.024*t,.18-.051*t),
                  (.075+.069*t,2.038+.028*t+drift,.158-.051*t),
                  (.103+.053*t,1.987+.033*t+drift,.133-.061*t)]
        else:
            path=[(-.049,2.103,.063),(-.079-.023*t,2.122+drift,.119-.065*t),
                  (-.109-.029*t,2.076+drift,.145-.06*t),
                  (-.126-.036*t,2.015+.039*t,.136-.072*t),
                  (-.142-.033*t,1.966+.028*t+drift,.1-.089*t)]
        lock(path,.023+.004*sin(t*7),.4,3)
    # Loose copper ringlets frame the cheek without crossing the eye.
    # Stagger the two sides and keep the lowest turns above the scarf.
    for j in range(4):
        t=j/3
        a=.014*t+.009*side
        lock([(side*.084,2.087,.082),(side*.129,2.058,.143),
              (side*(.151+.011*t),2.012+a,.12-.023*t),
              (side*(.133+.016*t),1.956,.131-.018*t),
              (side*(.159+.02*t),1.886+a,.12-.017*t),
              (side*(.174+.009*t),1.846+a,.081-.014*t),
              (side*(.134+.021*t),1.785+.025*t+a,.092+.025*t),
              (side*.157,1.758+.054*t+a,.119-.044*t)],
             .006+.005*sin(t*pi),.57,3)
    # Short curved temple pieces turn up into the knot behind the ear.
    for j in range(8):
        t=j/7
        drift=.012*sin(3.4*j+side)
        lock([(side*.085,2.08,.081),(side*.142,2.041,.113-.078*t),
              (side*(.161+.024*t),1.979,.103-.106*t),
              (side*(.168+.014*t),1.919+.06*t,.056-.137*t),
              (side*.146,1.895+.06*t+drift,-.071-.076*t),
              (side*.109,1.949+.04*t,-.167),
              (side*.047,2.037,-.181)],.019+.006*sin(j*7),.43)
    # Only a few wisps escape the swept side. Vary the curl and tip
    # height to avoid a second straight fringe down each cheek.
    for j in range(6):
        t=j/5
        drift=.009*cos(j*4.1)
        fall=.056*t+.032*sin(2*j+side)
        lock([(side*.077,2.102,.099),(side*.124,2.064,.143-.064*t),
              (side*(.144+.016*t),2.005+drift,.133-.068*t),
              (side*(.135+.029*t),1.938+.033*t,.129-.071*t),
              (side*(.145+.013*t+drift),1.881+fall*.65,.113-.068*t),
              (side*(.118+.035*t),1.828+fall,.083-.071*t)],
             .006+.006*t,.51,3)
# Broad, curved underside of the forelock. Slide the ends toward the
# far temple and leave the near brow exposed except for fine flyaways.
for j in range(10):
    t=j/9
    lift=.018*cos(10*t)
    lock([(-.069,2.105,.082),(-.055+.022*t,2.11,.147),
          (-.042+.051*t,2.078+.012*t,.175),
          (-.011+.076*t,2.048+.015*t,.189-.018*t),
          (.043+.059*t,2.018+.016*t+lift*.32,.178-.037*t),
          (.068+.057*t,1.984+.041*t+lift,.157-.053*t)],
         .016+.005*sin(pi*t),.39,3)
for j in range(6):
    t=j/5
    lock([(-.055,2.105,.099),(-.074+.014*t,2.093,.148),
          (-.079+.031*t,2.063,.17),
          (-.098+.043*t,2.024+.017*t,.159+.022*t),
          (-.123+.043*t,1.991+.023*cos(7*t),.126+.033*t)],
         .012+.004*t,.46,3)
for j in range(4):
    t=j/3
    lock([(-.067,2.099,.104),(-.053,2.105,.158),
          (-.042+.015*t,2.062,.183),(-.03+.018*t,2.018+.021*t,.187),
          (-.045+.041*t,1.984+.02*t,.174)],.005+.002*t,.5,3)

# Wind the tail around a shallow S. Preserve the width until the lower
# bend so the heavy clumps can separate into different length tips.
tail_start=len(points)
for j in range(17):
    s,c=sin(j*2*pi/17),cos(j*2*pi/17)
    phase=sin(j*2.39)
    flare=1+.15*phase
    guide=[(.024*s,2.091,-.163),(.029*s,2.106+.019*c,-.207),
           (.053*s,2.144+.03*c,-.27),(.077*s,2.085+.041*c,-.332+.034*c),
           (.08*s-.017,1.981,-.366+.057*c),
           (.083*s*flare-.026,1.853,-.355+.054*c+.013*phase),
           (.076*s*flare+.019,1.714,-.395+.054*c-.021*phase),
           (.068*s+.054+.021*phase,1.604+.035*c+.031*sin(j*4),-.391+.051*c),
           (.051*s+.056+.036*sin(j*7),1.529+.04*c+.037*sin(j*4),-.372+.043*c+.013*phase)]
    lock(guide,.039+.008*phase,.64,3)
    if j%3==1:
        # Pin the roots under the sleeve. The fine flyaways only
        # separate once they emerge over the back rim.
        lock([(x+.025*s*ease(k/3),h+.018*sin(k*2+j),z-.027*ease(k/4))
              for k,(x,h,z) in enumerate(guide)],.006,.57)

# Gather the outer strands under the lip before the tail fans out.
# Work in the sleeve's inclined frame. Smooth the transition beyond
# the rim so the first free segment keeps its curved silhouette.
for v in range(tail_start,len(points)):
    x,y,h=points[v]
    along=((y-.159)+.34*(h-2.091))/1.1156
    up=((h-2.091)-.34*(y-.159))/1.0488
    radius=(x*x+up*up)**.5
    limit=.052+.037*ease((along-.076)/.056)
    if radius>limit and along<.132 and h>1.995 and y<.324:
        amount=1-ease((along-.095)/.037)
        scale=1-amount*(1-limit/radius)
        points[v]=(x*scale,y-.32*up*(scale-1),h+.94*up*(scale-1))

# Fitted, open-ended sleeve following the root of the tail. Roll the
# metal lips around the edges of the oxblood leather and seat a pair
# of enamel rosettes on the two visible sides.
def tie(rows,kind):
    def point(r,t):
        at,w=rows[r]
        a=-t*2*pi
        return (w*cos(a),2.091+.34*at+.94*w*sin(a),
                -.159-at+.32*w*sin(a),337+21*cos(a),450+215*at)
    grid('Ponytail tie',20,len(rows),point,6,kind)
tie([(0,.056),(.012,.062),(.035,.059),(.06,.062),(.082,.067)],15)
for at,w in [(.008,.064),(.071,.067)]:
    tie([(at-.006,w-.007),(at-.006,w),(at,w+.002),(at+.006,w),(at+.006,w-.007)],7)
for side in (-1,1):
    def rosette(rows,kind):
        def point(r,t):
            x,w=rows[r]
            a=2*pi*t
            d=w*(1+.11*cos(6*a))
            return side*x,2.105+d*cos(a),-.2+side*d*sin(a),474,192
        grid('Ponytail tie',12,len(rows),point,6,kind)
    rosette([(.053,.021),(.064,.024),(.069,.019),(.069,.011)],7)
    rosette([(.065,.014),(.073,.011),(.076,.001)],13)
