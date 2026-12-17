"""Shibu's inspection helmet. Coordinates are local to the removable prop."""
# Flatten the front of the inner shell under the moving faceplate.
def skull(x,h,z,s,c,row):
    front=max(0,c)*(1-ease((h-.026)/.061))
    cheek=front*s*s*ease((.03-h)/.048)
    return x*(1-.26*cheek),h,z-.026*max(0,c)*front
loft('Armet',[(-.123,.008,.01,458,248,268),(-.11,.067,.082,445,230,284),
    (-.084,.092,.106,433,220,301),(-.026,.105,.119,394,208,305),
    (.031,.106,.116,361,211,307),(.059,.102,.11,345,215,304),
    (.081,.091,.099,328,218,298),(.1,.076,.083,319,225,291),
    (.115,.056,.065,311,235,281),(.126,.031,.038,304,246,270),
    (.132,.001,.002,301,258,263)],0,kind=4,n=32,shape=skull)

# Use the same pointed section for every lip, vent and recess. A single
# angular grid keeps the cut edges aligned even at grazing angles.
def armet_section(a,h,d):
    s,c=sin(a),cos(a)
    w=.119+.266*min(0,h+.004)+d
    return w*s,h+.026*abs(s),w*c+.038*c**6
def helm_band(name,rows,left=-1.44,right=1.44,n=49):
    def at(r,t):
        h,d,u,v=rows[r]
        a=left+(right-left)*t
        return (*armet_section(a,h,d),u if u>400 else u+51*sin(a),v)
    grid(name,n,len(rows),at,0,4,False)

# Dark lining visible behind the sight and the ten breaths.
helm_band('Eye slit',[(-.1,-.0065,802,381),(.032,-.0065,802,381)],-1.08,1.08,37)
helm_band('Visor',[(-.107,-.008,261,451),(-.107,0,261,446),
    (-.104,.002,261,441),(-.1,0,261,439),(-.084,0,261,432)])
helm_band('Visor',[(-.015,0,261,398),(-.004,0,261,391),
    (-.002,.001,261,386),(.001,0,261,382),(.001,-.013,261,382)])
helm_band('Brow',[(.018,-.013,261,380),(.018,.002,261,370),
    (.022,.004,261,364),(.026,.002,261,355),(.045,-.001,261,341),
    (.052,-.006,261,334),(.052,-.026,261,328)])
# Leave every third segment open between the two continuous rails.
for i,end in [(0,1),(2,4),(5,7),(8,10),(11,13),(14,24)]:
    for side in (-1,1):
        a,b=sorted((side*i*.06,side*end*.06))
        helm_band('Visor',[(-.084,0,261,432),(-.015,0,261,398)],a,b,end-i+1)
for side in (-1,1):
    for start in range(1,14,3):
        a,b=sorted((side*start*.06,side*(start+1)*.06))
        def bevel(r,t):
            u,v=[(0,0),(1,0),(1,1),(0,1)][round(t*4)%4]
            f=(0,.12,.12)[r]
            x,h,z=armet_section(a+(b-a)*(f+u*(1-2*f)),
                -.084+.069*v+.0014*(1-2*v)*r,(0,-.001,-.011)[r])
            return x,h,z,265+42*sin(a),[386,370,381][r]
        grid('Vent',4,3,bevel,0,4)
    # Seat each round hinge on the temple with its axis across the skull.
    def hinge(r,t):
        d,w=[(.105,.017),(.119,.017),(.123,.014),(.123,.009),(.126,.007),(.127,.001)][r]
        return side*d,.036+w*cos(t*2*pi),.026+w*sin(t*2*pi),474,192
    grid('Visor hinge',14,6,hinge,0,4)
    a,b=sorted((side*1.02,side*1.44))
    helm_band('Visor',[(.001,0,261,382),(.018,.002,261,370)],a,b,8)

# Raised comb climbs the brow and tapers down the back of the dome.
def comb_ridge(r,t):
    y,z=[(.042,.117),(.061,.107),(.081,.099),(.1,.083),(.115,.065),
         (.126,.038),(.132,0),(.126,-.038),(.115,-.065),(.1,-.083),
         (.081,-.099),(.059,-.11),(.031,-.116)][r]
    q=t*2-1
    relief=.006*(1-abs(q))-.001
    return q*.006,y+relief*sin(pi*r/12),z+relief*cos(pi*r/12),474+q*5,192
grid('Armet',5,13,comb_ridge,0,4,False)

# Chase one narrow brass vine into each side of the peaked brow.
# Follow the slope between the two existing brow rows.
for side in (-1,1):
    def vine(r,t):
        a=.06+1.08*t
        h=.035+.005*sin(6*pi*t)+(r-.5)*.0018
        d=.002-.003*(h-.026)/.019+.0008
        return (*armet_section(side*a,h,d),625,192)
    grid('Brow',37,2,vine,0,4,False)
    for k in range(5):
        def stud(r,t):
            radius=[.003,.0023,.0004][r]
            a=side*(.09+.21*k)+radius*8*cos(t*2*pi)
            h=-.093+radius*sin(t*2*pi)
            return (*armet_section(a,h,.0014*r),625,192)
        grid('Visor',6,3,stud,0,4)
