"""Articulated knee and lower leg armor for the two heavy outfits."""

def leg_armor(side,leg):
    center=side*.091
    shin=leg+1
    # The bind pivot is at .617. A solid rounded backing rotates with
    # the thigh while a fitted sleeve follows the shin underneath it.
    # Blending these two rigid parts collapses them at full flexion.
    first=len(points)
    loft('Knee lining',[(.519,.005,.006,819,478,482),(.533,.048,.057,840,467,497),
        (.563,.072,.084,864,450,509),(.604,.085,.097,833,448,513),
        (.638,.084,.095,820,448,513),(.68,.064,.072,811,444,511),
        (.713,.019,.021,794,440,509)],leg,center,n=18)
    knee_uv(first,3*18,center,478,809,247)
    loops.append(tuple(reversed(range(first,first+18))))
    loops.append(tuple(range(len(points)-18,len(points))))
    # Outside pivot and retaining pin. Keep the inside knee clear of
    # the other leg when the heels cross.
    def pivot(r,t):
        radius,depth=[(.03,.08),(.031,.091),(.027,.094),(.02,.092),
                      (.014,.095),(.012,.099),(.002,.101)][r]
        a=2*pi*t
        return center+side*depth,.617+radius*cos(a),radius*sin(a),474+11*cos(a),192+11*sin(a)
    grid('Poleyn',12,7,pivot,leg,7)

    # Width, depth and forward keel are interpolated at each strap.
    profile=[(.132,.058,.07,.002,1110),(.19,.059,.071,.005,1073),
             (.313,.07,.08,.013,995),(.393,.076,.084,.016,961),
             (.454,.077,.085,.013,921),(.521,.073,.078,.008,877),(.598,.073,.082,.003,842),
             (.625,.063,.064,0,826)]
    def shell(h,a,gap=0):
        for lo,hi in zip(profile,profile[1:]):
            if h<=hi[0]:break
        t=(h-lo[0])/(hi[0]-lo[0])
        w,d,k,v=[x+(y-x)*t for x,y in zip(lo[1:],hi[1:])]
        s,c=sin(a),cos(a)
        ridge=max(0,1-abs(s)*2.6)*max(c,0)
        return center+(w+gap)*s,h,(d+gap)*c+k*ridge,502+32*s,v
    grid('Greave',24,len(profile),lambda r,t:shell(profile[r][0],2*pi*t),shin)
    for h in (.228,.401):
        def belt(r,t):
            y=h+.022*r+.007*cos(2*pi*t)
            x,_,z,*_=shell(y,2*pi*t,.0035)
            return x,y,z,334+52*t,448+10*r
        grid('Calf strap',24,2,belt,shin,15)
        # Bent rectangular frame and tongue on the outside of each calf.
        def buckle(r,t):
            u,v=[(-1,-1),(1,-1),(1,1),(-1,1)][round(t*4)]
            span,lift=[(1,.003),(.94,.008),(.65,.008),(.61,.003)][r]
            a=side*(1.13+u*.225*span)
            y=h+.011+.007*cos(a)+v*.016*span
            x,_,z,*_=shell(y,a,lift)
            return x,y,z,474+u*8,192+v*8
        grid('Calf strap',4,4,buckle,shin,7)
        def pin(r,t):
            a=side*(1.13+(r-1)*.21)
            y=h+.011+.007*cos(a)+.0025*sin(2*pi*t)
            x,_,z,*_=shell(y,a,.007+.0025*cos(2*pi*t))
            return x,y,z,474,192
        grid('Calf strap',4,3,pin,shin,7)

    # Two sliding lames below a larger diamond-shaped knee cop. End
    # each plate behind the lateral hinge, leaving the knee free to fold.
    for layer,(base,span,w,d,drop) in enumerate([
        (.476,.093,.084,.101,.049),(.526,.101,.087,.108,.052),
        (.582,.126,.088,.119,.048)]):
        joint=leg if layer==2 else shin
        def plate(r,t):
            a=(t-.5)*3.69
            s,c=sin(a),cos(a)
            u,offset=[(.04,-.009),(0,0),(.066,.002),(.38,.001),(.84,-.009),(1,-.019)][r]
            front=max(c,0)
            point=front*(1-abs(s))**.74
            flare=.025 if layer==2 else -.012
            y=base+span*u+point*((1-u)*-drop+u*flare)
            x=center+(w+offset)*s
            z=(d+offset)*c+point*(.006+.009*sin(pi*u))
            if layer==2:
                # Round the bottom of the cop under the patella.
                z-=.007*point*(1-u)**3
            elif layer==1:
                z-=.009*point*ease((u-.25)/.55)
            return x,y,z,483+31*s,915-layer*35-u*54
        grid('Poleyn',17,6,plate,joint,0,False)
        if layer==2:
            # Curl the underside back into the backing. At a sprint
            # this return is visible between the two rigid assemblies.
            def underside(r,t):
                x,y,z,u,v=plate(0,t)
                q=r*.5
                return (center+(x-center)*(1-.14*q),y+.034*q,
                        z*(1-.4*q),u,v+9*q)
            grid('Poleyn',17,3,underside,joint,0,False)
            # A narrow crease runs up the central ridge. Interpolate
            # between the same columns as the facets behind it.
            def spine(r,t):
                p=plate(r+1,.5)
                q=plate(r+1,.5+(2*t-1)/16)
                f=.08 if r in (0,3) else .14
                return p[0]+f*(q[0]-p[0]),p[1]+f*(q[1]-p[1]),p[2]+.001+f*(q[2]-p[2]),474,192
            grid('Knee trim',2,4,spine,joint,7,False)
            def chase(r,t):
                p,q=plate(3,t),plate(4,t)
                a=(t-.5)*3.69
                f=.26+.33*(1-cos(a))+.044*r
                return (p[0]+(q[0]-p[0])*f+.001*sin(a),p[1]+(q[1]-p[1])*f,
                        p[2]+(q[2]-p[2])*f+.001*cos(a),474,192)
            grid('Knee trim',17,2,chase,joint,7,False)
        # Interpolate on the actual plate facets. The two edges of
        # the trim therefore keep the same shape through a stride.
        def trim(r,t):
            a=(t-.5)*3.69
            p=plate(2,t)
            q=plate(3,t)
            f=.014+.11*r
            return (p[0]+(q[0]-p[0])*f+.001*sin(a),p[1]+(q[1]-p[1])*f,
                    p[2]+(q[2]-p[2])*f+.001*cos(a),474,192)
        grid('Knee trim',17,2,trim,joint,7,False)
