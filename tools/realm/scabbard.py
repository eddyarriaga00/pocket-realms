"""Elias's sword at the hip. Match the drawn blade in js/r3d/oath.js."""
# Match the pivot in knight.js. The guard rests across the belt.
# Rolling the blade farther forward clears a lifted knee in motion.
carry=(.04,.0143,.0198)
roll=.371
def blade_plane(x,z):
    return x*cos(roll)-z*sin(roll),x*sin(roll)+z*cos(roll)
def sheath(x,h,z,s,c,r):
    dx,dy,dz=carry
    u,v=blade_plane(x,z)
    return .196+dx+(1.026-h)*.285+.963*u+.061*v,h+dy+.274*u-.212*v,.162+dz+(h-1)*.236+.975*v

# Taper the leather to the blade tip. Roll the mouth inside the
# scabbard so it stays hollow when the grip moves to the hand.
loft('Scabbard',[(.284,.004,.004,953,328,361),(.356,.024,.015,859,327,365),
     (.864,.037,.022,518,321,380),(.96,.041,.023,480,321,380),
     (1.026,.043,.025,435,321,380),(1.031,.035,.017,440,321,380),
     (.982,.033,.015,460,321,380)],1,shape=sheath,kind=15,n=16)
loft('Locket',[(.268,.002,.003,193,463,485),(.289,.014,.011,193,463,485),
     (.352,.026,.017,193,463,485),(.361,.028,.019,193,463,485),
     (.366,.024,.016,193,463,485)],1,shape=sheath,n=12)
for h,w,d in [(.849,.04,.024),(.955,.044,.026),(1.014,.046,.028)]:
    loft('Locket',[(h,w,d,192,463,485),(h+.003,w+.002,d+.002,192,463,485),
         (h+.016,w+.002,d+.002,192,463,485),(h+.02,w-.002,d-.002,192,463,485)],
         1,shape=sheath,n=16)

# The atlas U coordinate tags each finish on panel 5. All parts of the
# sheathed hilt share a rigid frame perpendicular to the scabbard axis.
cord,bronze,gold,ink,glass=85,255,426,597,768
def sword_point(x,y,z,finish):
    a=.085-y
    dx,dy,dz=carry
    x,z=blade_plane(x,z)
    return (.189+dx+.963*x-.264*a+.061*z,1.054+dy+.274*x+.937*a-.212*z,
            .175+dz+.221*a+.975*z,finish,192)
def turned(name,rows):
    def ring(r,t):
        y,radius,metal=rows[r]
        return sword_point(radius*sin(t*2*pi),y,radius*cos(t*2*pi),metal)
    grid(name,10,len(rows),ring,1,5)
turned('Grip',[(.084,.017,cord),(-.082,.016,cord)])
turned('Pommel',[(-.078,.016,gold),(-.104,.029,gold),(-.113,.024,bronze),(-.134,.001,bronze)])
for i in range(5):
    y=-.078+i*.036
    turned('Grip wrap',[(y,.016,bronze),(y+.003,.019,gold),(y+.007,.017,gold)])

for sign in (-1,1):
    def guard(r,t):
        q=(0,.29,.54,.83,1)[r]
        w=.016-.006*q+.008*q**6
        a,b=[(-1,.68),(-.74,1),(.74,1),(1,.68),(1,-.68),(.74,-1),(-.74,-1),(-1,-.68)][round(t*8)]
        return sword_point(sign*.123*q,.085+.027*q*q+a*w,.018*b,gold)
    grid('Quillons',8,5,guard,1,5)
    loops.append(tuple(range(len(points)-8,len(points))))
    # Six dark marks per side, one per birthday at the crossing.
    for i in range(6):
        def mark(r,t):
            q=.298+i*.107+.03*r
            w=.016-.006*q+.008*q**6
            return sword_point(sign*.123*q,.085+.027*q*q+(2*t-1)*w*.74,.0188,ink)
        grid('Quillons',2,2,mark,1,5,False)
    def setting(r,t):
        radius,depth,finish=[(1,.015,bronze),(.94,.022,gold),(.68,.025,gold),
                             (.65,.026,glass),(.04,.037,glass)][r]
        a=t*2*pi
        return sword_point(.031*sin(a)*radius,.085+.037*cos(a)*radius,sign*depth,finish)
    grid('Guard stone',4,5,setting,1,5)
