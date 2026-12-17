"""Corin's circuit post, salvaged from the practice yard. Brass scale and ring."""
oak,cut,edge='6b382b','a46138','d2935b'
iron,brass,gilt='323040','b76e32','ffc36a'
part('Circuit',(0,0,0))
for z,w,h,c in [(.07,.51,.14,iron),(.16,.422,.07,brass),(.23,.378,.08,oak),
                 (.315,.344,.09,iron),(.37,.34,.026,gilt),(1.053,.296,1.36,oak),
                 (1.731,.324,.051,brass),(1.79,.363,.071,iron),(1.84,.38,.03,gilt)]:
    box(0,0,z,w,w,h,c)
# Vertical grain, corner splines, paired nail heads and the keeper's brass rule.
for i in range(7):
    box(-.12+.04*i,-.15,1.04,.039,.009,1.316,[cut,oak,'8b472f'][i%3])
for s in (-1,1):
    box(.14*s,-.15,1.05,.023,.042,1.32,edge)
    for z in (.411,.775,1.69):
        egg(s*.119,-.172,z,.013,.012,.013,gilt)
box(.095,-.164,1.214,.038,.01,.92,brass)
for i in range(20):
    z=.815+.027*i
    box(.083,-.172,z,.062 if i%5==4 else .031,.01,.007,gilt)
    box(-.035,-.159,z,.094+.012*((i*7)%5),.014,.009,iron,.02*((i*3)%5-2))
box(0,-.169,1.364,.265,.024,.022,'af202d')
# Corin struck the loose ring to guide the runners home.
box(0,-.168,.702,.111,.035,.126,iron,pi/4)
egg(0,-.217,.7,.035,.051,.035,gilt)
shape(m.primitive_torus_add,0,-.224,.619,1,1,1,brass,(pi/2,0,0),
      major_radius=.084,minor_radius=.013,major_segments=20,minor_segments=6)
for z,r,h,c,ratio in [(1.9,.224,.11,'154c54',.5),(1.97,.12,.038,brass,1),(2.041,.115,.12,gilt,.01)]:
    taper(0,0,z,r,r,h,c,ratio,8)
# Two frayed ties beneath the cap. One for the road, one for those behind.
for s in (-1,1):
    box(s*.153,0,1.69,.045,.32,.076,'ad233e')
    box(s*.186,.032,1.48,.036,.124,.435,'852039',-.1*s)
    box(s*.21,.032,1.31,.038,.126,.022,gilt,-.1*s)
part('EclipseNotch',(0,0,0))
box(0,-.176,1.526,.326,.009,.039,'110f21',-.1)
box(0,-.183,1.529,.338,.009,.011,'fffbeb',-.1)
box(-.053,-.189,1.522,.044,.008,.044,'fffbe7',pi/4)
