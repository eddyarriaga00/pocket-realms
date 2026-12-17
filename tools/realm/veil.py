"""The rogue's hood, wrapped face guard and swept fringe. Bind-space metres."""
# Keep the forehead overhang, pull the cheek edges in close, and run
# the hem to the scarf instead of leaving two suspended corners.
def hood(q,t):
    a=(t-.5)*4.99
    s,c=sin(a),cos(a)
    bend=max(0,(q-.41)/.59)*pi/2
    tuck=ease((abs(a)-1.17)/1.325)
    front=1-ease(q/.43)
    seam=.004*exp(-(a/.077)**2)
    # Keep the dome quiet. Bias folds gather toward the two corners
    # of the opening, then roll horizontally over the back of the neck.
    gather=ease((abs(a)-.42)/1.2)
    fall=sin(q*pi)**2
    fold=(.004*sin(7*a+3*q)+gather*(.008*sin(11*a+4*q)+.004*cos(17*a-6*q)))*fall
    pleat=(.012*sin(31*q+1.8*c)+.005*cos(53*q+a))*ease((q-.5)/.36)*ease((1-q)/.11)
    w=(.217+.017*sin(pi*q)+fold)*(1-.21*tuck)
    w-=.039*front*ease((abs(a)-.7)/1.28)
    h=1.944+.261*c+seam+fold-.119*tuck
    x=w*s*(.78+.22*cos(bend))*(1-.24*sin(bend)**5)
    z=.193-.196*min(1,q/.41)-.086*(a/2.495)**2
    z+=front*(.013*cos(a*3)+.029*tuck)
    z-=(.28-.117*tuck+.025*c+fold+seam)*sin(bend)
    z-=pleat*(1-.8*tuck)
    h=1.601+(h-1.601)*cos(bend)+.48*pleat
    z+=.124*sin(bend)**10+.073*tuck*sin(bend)**2
    return x,h,z,341+87*t,187+29*q

grid('Hood',53,21,lambda r,t:hood(r/20,t),6,11,False)
# Fold the opening back into the hood for a thick, shadowed edge.
def facing(r,t):
    x,h,z,u,v=hood(0,t)
    d=(0,.003,.008,.015,.025)[r]
    return x*(1-d*5),h-d*cos((t-.5)*4.99),z+(0,.004,.002,-.007,-.026)[r],u,232+r
grid('Hood',53,5,facing,6,11,False)
for q,radius in ((0,.0038),(.058,.002)):
    sweep('Hood braid',[hood(q,k/52)[:3] for k in range(53)],radius,6,7,steps=1,n=5)

# Bias folds fan out below the bridge of the nose. Each topstitch is
# sampled on the surface, so the binding stays attached through turns.
def veil(r,t):
    a=(t-.5)*3.99
    c,s=cos(a),sin(a)
    h,w,d=[(1.589,.11,.135),(1.664,.115,.134),(1.722,.122,.143),
           (1.753,.14,.169),(1.772,.135,.154),(1.797,.146,.174),
           (1.819,.148,.167),(1.842,.153,.178),(1.86,.153,.181),
           (1.865,.148,.175)][r]
    ridge=max(0,c)**16
    rise=.021*s*s+.011*s*sin(.73*r)+.007*ridge+.004*sin(5*a+r*.43)*s*s
    bridge=ease((r-4)/4)
    crease=.006*sin(6*a+.84*r)*s*s*sin(pi*r/9)
    return (w+crease)*s,h+rise,(d+crease)*c+(.009+.017*bridge)*ridge,364+s*38,219-3*r
grid('Face veil',37,10,veil,6,15,False)
sweep('Mask binding',[veil(9,k/36)[:3] for k in range(37)],.0025,6,7,steps=1,n=5)
for side in (-1,1):
    # Two shallow ribs on the cheek turn into the edge of the veil.
    for row in (4,6):
        path=[]
        for k in range(13):
            x,h,z,*_=veil(row,.5+side*(.026+.031*k))
            path.append((x*1.024,h+.01*k/12,z*1.049))
        sweep('Mask binding',path,lambda u:.0018*(.23+sin(u*pi)),6,7,steps=1,n=4)

# Fasten the overlapping edge at the left temple. Keep the clasp on
# the surface as the opening curves back toward the shoulder.
def pin(r,t):
    w,d=[(1,0),(.88,.005),(.61,.006),(.51,.004),(.31,.007),(.01,.008)][r]
    u=.03+w*.026*cos(2*pi*t)
    x,h,z,*_=hood(u,.816+w*.023*sin(2*pi*t))
    return x+d,h-.001,z+.57*d,474,192
grid('Hood braid',8,4,pin,6,7)
grid('Hood braid',8,3,lambda r,t:pin(r+3,t),6,13)

# Soft lining closes the gap under the mask. Tuck it into the base
# of the scarf and the low corners of the hood.
def lining(r,t):
    h,w,d=[(1.583,.106,.116),(1.643,.143,.161),(1.678,.144,.16),
           (1.69,.132,.148),(1.711,.137,.155),(1.734,.135,.147),
           (1.729,.114,.132),(1.711,.098,.112)][r]
    a=2*pi*t
    s,c=sin(a),cos(a)
    return w*s,h+.013*s-.016*max(0,c)**3+.005*sin(3*a+r*.5),d*c,369+28*s,224-3*r
grid('Hood',36,8,lining,5,6)

# Break the part off-centre, with broad overlapping groups instead of
# individual wires across the eyebrows.
for side,count in ((-1,9),(1,13)):
    for k in range(count):
        t=k/(count-1)
        turn=.011*sin(k*4.3+side)
        low=.013*sin(k*2.6)+.023*t+.006
        x=side*(.009+.121*t)+.016*(1-t)
        guide=[(-.046,2.106,.056-.077*t),(-.044+side*.022,2.139+turn,.082-.035*t),
               (x*.51-.035,2.095+.029*t+turn,.153-.037*t),
               (x*.83-.021,2.054+.017*t,.173-.053*t*t),
               (x,2.011+turn,.178-.048*t*t),
               (x+.026*side+turn,1.989+low,.172-.064*t*t),
               (x+.019*side+.013*cos(k*4),1.956+low,.163-.068*t*t)]
        sweep('Locks',guide,lambda u:(.023+.006*sin(pi*t))*(.011+(1-u**2.3)*(.62+.48*sin(u*pi))*ease(u*5)),
              6,3,.47,2,5)
    for k in range(7):
        t=k/6
        curl([(side*.062,2.11,.07),(side*.126,2.068,.134-.076*t),
              (side*.156,2.003,.104-.049*t),(side*.159,1.941,.071-.049*t),
              (side*(.139+.024*t),1.863+.024*sin(k),.099-.065*t)],.017)
