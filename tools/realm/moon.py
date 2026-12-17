"""Vita, Lily and Sen. Long, layered waves under an off-centre part."""
def lock(path,width,flat=.38,steps=2):
    # Keep volume toward the ends. Taper only after the lower bend.
    def section(q):
        return width*(.014+ease(q*6)*(.86+.21*sin(pi*q))*(1-q**3.15))
    sweep('Locks',path,section,6,3,flat,steps,5)

# A continuous inner curtain folds away from the shoulder fans.
# Trace the same surface for the outer lengths and the fine flyaways.
def curtain(t,q):
    a=1.24+t*(2*pi-2.48)
    back=sin(pi*t)
    wave=sin(8*q+2*a+.55*sin(a*4))
    # Adjacent guides share the same wave, offset across the part. Curve
    # around the shoulder instead of hanging in parallel vertical strips.
    bend=sin(10*q-3*t+.7)
    turn=a+(.115*wave+.093*bend)*q
    s,c=sin(turn),cos(turn)
    width=.182+.011*sin(a*7+q*4)+.012*q-.092*max(0,1-q*4)**2
    length=.488+.221*back+.021*sin(7*a)
    return (width*s+(.023*wave+.016*bend)*q*q,2.121-length*q,
            (.197-.112*max(0,1-q*4)**2)*c-.014-(.15+.034*s*s)*q*q+.019*wave*q-.014*q*q*(1+.6*bend))
def lining(r,t):
    q=1-r/14
    # Stagger the lower edge and roll it into the outer layers. A
    # straight edge under the nape is visible from below during a run.
    tuck=ease((q-.63)/.37)
    end=.605+.041*sin(21*t)+.037*cos(89*t)
    x,h,z=curtain(t,(.605+(end-.605)*tuck)*q)
    return x*(1-.19*tuck),h+.016*tuck,z-.013*tuck,0,0
grid('Lower hair',57,15,lining,6,3,False)
for j in range(25):
    t=(j+.5)/25
    phase=j*2.39
    # Separate long underlocks from the shorter, swept upper layer.
    tier=(.081+.028*sin(11*t)) if j%3==1 else 0
    guide=[]
    for k in range(9):
        q=k/8
        x,h,z=curtain(t+.01*q*sin(8*q+phase),q)
        lift=sin(q*pi)*(.029+.025*cos(phase))+q*(.018+.73*tier)
        tip=q**3
        hook=.026*sin(phase+8*q)*tip
        guide.append((x*(1+lift)+.011*sin(10*q+phase)*q*q+hook,
                      h+(tier+.034*sin(phase)+.014*cos(3*j))*tip,
                      z*(1+lift)-.021*q+.016*sin(phase+q*8)*q*q-.011*tip))
    lock(guide,.036+.009*sin(phase),.36)
    if j%3==1:
        lock([(x*1.035+.009*sin(k+phase),h-.042*(k/8)**3,z*1.055)
              for k,(x,h,z) in enumerate(guide)],.0045,.49)

for side in (-1,1):
    # Comb across the dome from the part, changing direction toward
    # the nape. A sloping hairline leaves the diadem's centre exposed.
    for j in range(15):
        q=j/14
        a=.62+q*2.53
        s,c=side*sin(a),cos(a)
        rise=.004*cos(4*j+side)
        lock([(-.012,2.126,.066-.133*q),(.071*s,2.145+rise,.102*c),
              (.132*s,2.101+rise,.154*c-.012),
              (.176*s,2.026+.011*sin(7*q),.192*c-.019),
              (.184*s,1.931+.056*c,.195*c-.028),
              (.176*s+.017*sin(5*j),1.819+.037*c+.026*sin(j*2.1+side),.174*c-.062)],
             .027+.006*cos(j),.39)
    # The forelocks arc around the eyes and bend in front of the
    # shoulders. Different depths keep the overlapping tips legible.
    for j in range(8):
        q=j/7
        phase=j*2.48+side
        drift=.013*cos(phase)
        x=.132+.039*q
        guide=[(-.012,2.114,.076),(side*.071,2.138+drift,.118-.033*q),
               (side*(.114+.025*q),2.072+.022*q,.138-.076*q),
               (side*(.137+.036*q),2.008+drift,.114-.085*q),
               (side*(x+.008),1.922,.109-.04*q),
               (side*(x+.01+drift),1.835+.017*q,.118-.019*q),
               (side*(x-.036+drift),1.749+.012*side,.148-.011*q),
               (side*(x-.028+drift),1.664,.188-.009*q),
               (side*(x-.002-drift),1.598+.019*q,.212-.024*q),
               (side*(x-.041+.03*sin(phase)),1.517+.062*q+.023*cos(j*4+side),.206-.017*q)]
        lock(guide,.019+.006*cos(phase),.42)
        if j%4==0:lock([(x*1.04,h+.006,z+.01) for x,h,z in guide],.004,.52)
    for j in range(8):
        q=j/7
        drift=.007*sin(j*4)
        lock([(-.009,2.116,.052),(-.012+side*.038,2.135+drift,.107-.034*q),
              (-.009+side*(.064+.047*q),2.101+.018*q,.157-.055*q),
              (side*(.102+.044*q),2.058+drift,.153-.06*q),
              (side*(.135+.032*q),2.014+drift,.121-.061*q),
              (side*(.151+.036*q),1.952+.029*q,.076-.054*q)],.024,.4,2)
    # A separate shallow wave crosses the broader cascade, then
    # comes forward over the edge of the fitted bodice.
    for j in range(3):
        q=j/2
        lock([(side*.123,2.041,.091),(side*.173,1.989,.101),
              (side*.158,1.916,.127),(side*(.134+.021*q),1.853,.129),
              (side*.159,1.766,.142),(side*(.172-.014*q),1.69,.171),
              (side*(.15-.014*q),1.614,.195),(side*.112,1.54+.017*q,.204),
              (side*(.133+.013*q),1.483+.027*q,.198)],.007+.004*q,.43)
    # Turn the lower hairline into nested curves instead of allowing
    # the edge of the cap to show between the two upper layers.
    for j in range(6):
        q=j/5
        lock([(-.014,2.121,.061),(-.013+side*.028,2.119,.126),
              (-.013+side*(.034+.038*q),2.075,.162-.013*q),
              (-.014+side*(.073+.031*q),2.029+.01*sin(j*4),.156-.021*q),
              (side*(.107+.032*q),1.993+.016*cos(3*j),.132-.038*q)],.015+.003*q,.43,3)
    for j in range(3):
        drift=.008*cos(j*3)
        lock([(-.017,2.118,.072),(-.018+side*.018,2.111,.138),
              (-.023+side*.031,2.067,.171),(-.014+side*.05,2.03+drift,.172),
              (side*(.075+.012*j),1.996+.012*j,.153-.008*j)],.005,.51)

# Cross the part with a few arcs which begin underneath the free edge.
for j in range(6):
    q=j/5
    lock([(-.026,2.119,.048),(-.009,2.14,.109-.036*q),
          (.017+.044*q,2.114,.145-.032*q),
          (.047+.068*q,2.064,.168-.039*q),
          (.091+.053*q,2.019+.01*cos(3*j),.131-.038*q)],.009,.48,3)

# Fine arcs meet the hairline beneath the moonstone.
for side in (-1,1):
    for k in range(3):
        lock([(-.014,2.121,.077),(-.015+.012*side,2.109,.141),
              (-.014+.028*side,2.07+.004*k,.162),
              (-.012+.055*side,2.036+.009*k,.162),
              (side*(.064+.013*k),2.004+.01*k,.147)],.005,.55)
