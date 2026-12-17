"""Ward facades. Executed inside the Blender model recipe."""
# Bronze threshold, nailheads and stone door surround shared by all three.
for s in (-1,1):
    box(s*.727,-2.01,1.07,.115,.23,2.22,stone)
    for z in (.14,2.06):
        box(s*.727,-2.04,z,.215,.31,.17,wall)
        box(s*.727,-2.04,z+.102,.24,.32,.04,gold)
    for z in (.33,1.64):
        for u in (.15,.54):
            box(s*u,-2.161,z,.053,.05,.053,gold,0,pi/4)
    for level in (1.43,3.22):
        for offset in (-.25,.25):
            box(1.77*s,-2.01,level+offset,.55,.054,.031,dark)
    # Crown braces meet the half-timbered gable.
    box(s*1.37,-1.87,4.56,.125,.12,1.12,oak,0,-s*.75)
    box(s*.988,-1.887,5.275,.124,.15,.79,oak)
    box(s*.988,-1.998,4.969,.093,.056,.093,gold,0,pi/4)
    box(s*1.02,-1.94,4.25,.105,.046,.105,gold,0,pi/4)
box(0,-2.01,2.164,1.73,.27,.1,oak)
box(0,-2.02,2.225,1.85,.3,.046,gold)

def roundel(x,y,z,r,depth,color,n=24):
    return piece(mesh.primitive_cylinder_add,(x,y,z),(r,r,depth),color,
                 (pi/2,0,0),vertices=n,depth=1)
if school:
    # A twelve-pane enamel dial with a deep shadow line and inset lights.
    zc=4.964
    for y,r,c in [(-1.947,.755,dark),(-2.007,.704,gold),(-2.056,.645,slate),
                  (-2.103,.558,'96eaff*'),(-2.14,.439,dark),(-2.173,.382,slate)]:
        roundel(0,y,zc,r,.071,c,36)
    for j in range(12):
        a=j*pi/6
        box(.507*sin(a),-2.155,zc+.507*cos(a),.038,.045,.175,dark,0,a)
        box(.612*sin(a),-2.133,zc+.612*cos(a),.075 if j%3==0 else .043,.039,
            .118 if j%3==0 else .064,gold,0,a)
        if j%3==0:
            box(.695*sin(a),-2.092,zc+.695*cos(a),.114,.09,.114,'ffd27a*',0,pi/4)
    roundel(0,-2.31,zc,.069,.065,gold,12)
    for name,length,y,width in [('AetherHour',.326,-2.232,.054),('AetherMinute',.49,-2.273,.031)]:
        before=set(sc.objects)
        box(0,y,zc+length*.42,width,.026,length,gold)
        box(0,y,zc+length*.9,width*1.54,.031,width*1.54,gold,0,pi/4)
        moving[name]=set(sc.objects)-before
    for z,r in [(7.46,1.779),(8.12,1.545),(10.62,.671)]:
        cone(0,0,z,r,.09,gold,.96,8)
    for s in (-1,1):
        # Pair of indigo stoles in the bays flanking the Eclipse sigil.
        x=s*.841
        box(x,-1.986,3.3,.333,.047,1.48,slate)
        box(x,-1.989,2.56,.236,.052,.236,slate,0,pi/4)
        for d in (-1,1):box(x+d*.134,-2.023,3.32,.021,.027,1.39,gold)
        for z in (2.67,3.79):
            box(x,-2.034,z,.13,.035,.13,gold,0,pi/4)
        box(x,-2.041,3.225,.046,.029,.71,'96eaff*')
        for z in (1.27,3.66,6.29,6.72):
            cone(3.56*s,0,z,1.59,.073,gold,1,12)
        for j in range(8):
            a=(j+.5)*pi/4
            box(3.56*s+1.46*sin(a),-1.46*cos(a),5,.135,.14,2.62,wall,a)
        # Star finial and narrow gilt bands on each tower roof.
        for z,r in [(6.87,1.82),(8.19,1.19),(9.65,.485)]:
            cone(3.56*s,0,z,r,.081,gold,.95,12)
        box(3.56*s+.49,-.052,11,.223,.04,.223,gold,0,pi/4)
else:
    # Infirmary has a mint mortar and pestle. The Arlens hang a loom
    # shuttle above the laundry and mend their shutters with cross braces.
    roundel(0,-1.963,5,.61,.17,oak)
    roundel(0,-2.062,5,.53,.07,gold)
    roundel(0,-2.106,5,.477,.06,slate)
    if clinic:
        cone(0,-2.19,4.898,.166,.26,'ffedd4*',1.87,12)
        box(.13,-2.193,5.141,.085,.085,.416,gold,0,.62)
        box(0,-2.225,4.745,.44,.114,.061,gold)
    else:
        for s in (-1,1):
            box(s*.12,-2.181,5,.19,.084,.19,'ffd27a*',0,pi/4)
        box(0,-2.219,5,.72,.061,.041,gold)
    for s in (-1,1):
        for d in (-1,1):
            x=s*1.77+d*.497
            box(x,-1.965,3.22,.277,.085,1.031,slate)
            for z in (2.84,3.6):box(x,-2.025,z,.28,.045,.054,brass)
            box(x,-2.026,3.23,.046,.045,.75,brass,0,d*.29)
        box(s*1.77,-2.102,2.61,.94,.35,.2,oak)
        for i in range(5):
            x=s*1.77+(i-2)*.167
            cone(x,-2.136,2.77,.106,.208,'266067',0,5)
            cone(x,-2.134,2.866,.076,.114,'ffd27a*' if clinic else red,.65,6)
