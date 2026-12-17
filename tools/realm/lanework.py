"""Aetheris kerb kit. -Y faces the street. Match the original seat height."""
oak,cedar,edge='57332f','975236','c7804f'
iron,steel,brass,gilt='222535','3e4352','ad6c32','eebc6b'
enamel,patina,stone='0f484e','358080','786e75'
# Sun-bright glass has its own vertex colour, isolated from gilt by the shader.
part('WatchLantern',(0,0,0))
for z,r,h,c,ratio in [
    (.082,.185,.164,stone,.9),(.188,.159,.054,iron,1),(.34,.13,.26,enamel,.65),
    (.488,.105,.046,brass,1),(1.302,.071,1.628,iron,.76),
    (2.139,.086,.069,brass,1),(2.244,.087,.15,patina,2.2),
    (2.329,.235,.052,iron,1),(2.372,.208,.038,gilt,1),
    (2.611,.181,.45,'ffe6a4',1.34),(2.853,.273,.053,brass,1),
    (2.892,.31,.042,iron,1),(3.031,.295,.249,enamel,.222),
    (3.19,.061,.097,gilt,1),(3.315,.074,.178,iron,.013)]:
    taper(0,0,z,r,r,h,c,ratio,6)
for i in range(6):
    a=i*pi/3
    o=box(.214*cos(a),.214*sin(a),2.61,.029,.029,.472,iron,.135)
    o.rotation_euler.z=a
    o=box(.19*cos(a),.19*sin(a),2.565,.02,.087,.087,brass)
    o.rotation_euler.x=pi/4
    o.rotation_euler.z=a
for z in (.617,1.841):taper(0,0,z,.077,.077,.031,gilt,1,6)
# Pennant with a split tail, repeated on both sides of the cloth.
box(.186,0,2.016,.562,.043,.043,brass)
box(.283,0,1.745,.263,.025,.495,'83233d')
for x in (.175,.39):
    box(x,0,1.742,.016,.031,.501,gilt)
    box(x,0,2.02,.031,.066,.086,oak)
for s in (-1,1):
    box(.283,s*.016,1.778,.132,.012,.132,gilt,pi/4)
    box(.283,s*.024,1.778,.084,.011,.084,enamel,pi/4)
    box(.283+s*.074,0,1.498,.133,.018,.133,'83233d',pi/4)

part('CedarSeat',(0,0,0))
for s in (-1,1):
    x=.51*s
    for y in (-.133,.133):
        box(x,y,.157,.066,.066,.305,iron)
        box(x,y,.048,.091,.091,.067,brass)
    box(x,0,.278,.081,.366,.056,enamel)
    box(x,.169,.464,.064,.06,.402,iron)
    box(x,-.111,.394,.036,.044,.157,brass)
    box(x,.015,.484,.073,.31,.04,oak)
    box(x,.169,.662,.083,.076,.058,gilt)
for j in range(3):
    box(0,-.112+.109*j,.31,1.221,.099,.037,cedar if j!=1 else edge)
for j in range(2):
    box(0,.12,.459+.115*j,1.215,.038,.095,cedar)
    for x in (-.506,.506):box(x,.097,.459+.115*j,.032,.021,.032,gilt,pi/4)
box(0,.119,.635,1.25,.059,.027,edge)
box(0,.098,.521,.164,.032,.164,enamel,pi/4)
box(0,.076,.521,.118,.016,.118,brass,pi/4)
box(0,.062,.521,.076,.013,.076,patina,pi/4)

part('StaveBin',(0,0,0))
for j in range(10):
    a=j*pi/5
    box(.134*cos(a),.134*sin(a),.239,.031,.082,.421,oak if j%2 else cedar).rotation_euler.z=a
for z,c in [(.071,iron),(.353,iron),(.445,brass)]:taper(0,0,z,.159,.159,.042,c,1,10)
taper(0,0,.469,.119,.119,.01,'141929',1,10)

part('Moorings',(0,0,0))
for x in (-.7,0,.7):
    for z,r,h,c,ratio in [(.065,.105,.122,stone,.81),(.247,.081,.273,enamel,.85),
                          (.375,.088,.045,brass,1),(.438,.08,.088,iron,.23)]:
        taper(x,0,z,r,r,h,c,ratio,8)

part('WaterValve',(0,0,0))
for z,r,h,c,ratio in [(.048,.12,.088,iron,.77),(.19,.088,.239,'943035',.89),
                       (.317,.098,.037,gilt,1),(.377,.087,.091,brass,.32)]:
    taper(0,0,z,r,r,h,c,ratio,8)
for s in (-1,1):
    for x,r,h,c in [(.094,.044,.093,iron),(.146,.057,.046,brass),(.179,.028,.031,steel)]:
        taper(x*s,0,.213,r,r,h,c,1,8,pi/2)
box(0,-.082,.214,.078,.038,.078,gilt,pi/4)
