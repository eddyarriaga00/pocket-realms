"""Footwear for the shared rig. Sections run heel to toe, up is the Y axis."""
def boot_shaft(leg):
    # Let the lower leather follow the ankle, then hand the boot back
    # to the shin above the bend. Closure captures the current leg.
    return lambda h,x:(leg+1,leg+2,1-ease((h-.084)/.112))

def boot(side,leg):
    foot=leg+2
    x0=side*.091
    # Distance along the last, width, vamp height, upturn, texture row.
    last=[
        (-.094,.002,.042,0,1195),(-.092,.012,.061,0,1195),(-.087,.044,.106,0,1178),
        (-.069,.061,.158,0,1152),(-.038,.066,.18,0,1141),
        (0,.067,.189,0,1132),(.051,.065,.17,0,1141),
        (.078,.068,.146,0,1157),(.098,.072,.123,0,1168),
        (.118,.077,.102,0,1178),(.136,.08,.084,0,1186),
        (.15,.081,.071,.001,1193),(.164,.081,.062,.002,1198),
        (.179,.079,.056,.004,1202),(.202,.073,.051,.006,1207),
        (.224,.058,.045,.01,1213),(.236,.037,.039,.014,1215),
        (.244,.003,.034,.018,1219)]
    def sole(z,rise):
        return -.024+rise+.015*ease((z+.036)/.037)*(1-ease((z-.019)/.097))
    # Close the heel and toe without pinching the underside into a point.
    def closed_section(name,n,section):
        first=len(points)
        start=len(loops)
        grid(name,n,len(last),section,foot,9)
        # The last runs along +Z rather than up like a sleeve. Turn
        # the side faces outwards so their normals agree with the caps.
        for k in range(start,len(loops)):loops[k]=loops[k][::-1]
        end=len(points)
        loops.append(tuple(range(first,first+n)))
        loops.append(tuple(reversed(range(end-n,end))))
    def instep(r,t):
        z,w,h,rise,v=last[r]
        a=t*pi*2
        s,c=sin(a),cos(a)
        level=(1+c)*.5
        breadth=w*s*(1.14-.37*level)
        # The forefoot fills out along the big toe, narrows into the heel.
        inward=-side*.009*ease((z-.068)/.158)
        y=.001+rise+(h-.001-rise)*level**1.32
        return x0+breadth+inward,y,z,511+22*s,v+(1-level)*(1224-v)
    closed_section('Boot',18,instep)
    # Paired bevels carry the upper past the arch into a flat leather
    # outsole. Distinct corners keep the normals stable along the edge.
    section=[(.84,1),(1.02,.93),(1.045,.78),(1.032,.18),(.956,0),
             (-.956,0),(-1.032,.18),(-1.045,.78),(-1.02,.93),(-.84,1)]
    def welt(r,t):
        z,w,h,rise,v=last[r]
        sx,q=section[round(t*len(section))]
        floor=sole(z,rise)
        y=floor+q*(.013+rise-floor)
        inward=-side*.009*ease((z-.068)/.158)
        return x0+inward+w*sx,y,z,505+7*sx,1220
    closed_section('Outsole',len(section),welt)
    for hand in [-1,1]:
        def seam(r,t):
            z,w,h,rise,v=last[r]
            return x0-side*.009*ease((z-.068)/.158)+hand*w*1.05,.005+rise+.004*t,z,523,1203
        grid('Boot welt',2,len(last),seam,foot,9,False)
    # Tie the tongue down along the slope of the instep. Each end of a
    # diagonal is anchored to the next surface ring, including at the bend.
    def tongue(i,u):
        x,y,z,_,_=instep(i,u)
        return x,y+.001,z+.001
    for row in range(7,12):
        for hand in [-1,1]:
            def lace(r,t):
                f=r/6
                a=hand*(1-2*f)*.079
                start=Vector(tongue(row,a))
                end=Vector(tongue(row+1,a))
                x,y,z=start.lerp(end,f)
                # Raise the top strand and roll the cord across the bend.
                arch=(.0045 if hand==1 else .0005)*sin(pi*f)
                return x,y+arch+.0024*sin(t*2*pi),z+arch+.0024*cos(t*2*pi),325+9*f,447
            grid('Boot lace',5,7,lace,foot,15)
    # Brass eyelet rims sit on the same surface samples as the cords.
    for row in range(7,13):
        for hand in (-1,1):
            center=Vector(tongue(row,hand*.079))
            tangent=(Vector(tongue(row+1,hand*.079))-Vector(tongue(row-1,hand*.079))).normalized()
            across=(Vector(tongue(row,.08*hand+.01))-Vector(tongue(row,.08*hand-.01))).normalized()
            normal=tangent.cross(across).normalized()
            def eyelet(r,t):
                a=2*pi*t
                radius=(.006,.003)[r]
                p=center+radius*(across*cos(a)+tangent*sin(a))+normal*(.001+r*.001)
                return *p,474,192
            grid('Lace ferrule',7,2,eyelet,foot,7)
    # Raised line crossing the toe box.
    def toe(r,t):
        x,y,z,u,v=instep(13,(t-.5)*.53)
        return x*1.002,y+.0018,z+.0035*r,u,1188
    grid('Toe seam',18,2,toe,foot,15,False)
