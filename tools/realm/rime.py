"""Rime wolf. Shared pivot convention with the bound shade, slimmer limbs and a long winter coat."""
from mathutils import Vector
ink,slate,steel,ash,snow='172132','30405a','556986','91aac6','dce6eb'

def tuft(a,d,r,c,end=0,n=7):
    start,finish=Vector(a),Vector(d)
    axis=finish-start
    o=taper(*((start+finish)*.5),r,r,axis.length,c,end/r,n)
    o.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
    for f in o.data.polygons:f.use_smooth=len(f.vertices)==4

part('Withers',(0,0,.97))
egg(0,.05,1.04,.312,.88,.343,slate)
egg(0,.58,1.02,.316,.41,.333,steel)
egg(0,-.366,1.039,.367,.507,.45,steel)
egg(0,-.596,1.181,.36,.438,.433,ash)
egg(0,-.606,.98,.312,.293,.328,snow)
# Broken guard hairs over the shoulder and a layered pale bib.
for s in (-1,1):
    for j in range(5):
        y=-.7+.176*j
        tuft((s*.086,y,1.43-j*.041),(s*.15,y+.372,1.65-j*.069),.129,steel if j%2 else slate)
    for j in range(4):
        z=1.34-j*.127
        tuft((s*.236,-.552,z),(s*(.474-j*.033),-.205,z-.21),.131,ash if j%2 else steel)
        tuft((s*.157,-.728,z),(s*(.27-j*.028),-.632,z-.335),.119,snow if j>0 else ash)
part('Mask',(0,-.72,1.32))
egg(0,-.92,1.357,.316,.35,.32,steel)
egg(0,-1.067,1.244,.267,.268,.217,snow)
egg(0,-1.287,1.135,.129,.193,.075,ink)
egg(0,-1.285,1.107,.117,.168,.061,ash)
egg(0,-1.269,1.259,.136,.241,.103,steel)
egg(0,-1.49,1.25,.102,.075,.077,ink)
for s in (-1,1):
    # Tapered ears with a darker outer edge and russet concha.
    tuft((s*.17,-.872,1.486),(s*.329,-.799,1.959),.15,ink,.012)
    tuft((s*.183,-.954,1.529),(s*.306,-.85,1.88),.096,'935d61')
    for j in range(4):
        z=1.44-j*.093
        tuft((s*.201,-1.027,z),(s*(.418-.021*j),-.813,z-.155),.101,steel if j==0 else snow if j<3 else ash)
    egg(s*.082,-1.364,1.208,.093,.131,.079,snow)
    egg(s*.047,-1.548,1.254,.022,.014,.013,'060916')
    tuft((s*.106,-1.414,1.18),(s*.112,-1.42,1.077),.022,'fff8de')
    egg(s*.158,-1.198,1.391,.114,.065,.071,ink,-s*.38)
    tuft((s*.051,-1.242,1.406),(s*.263,-1.095,1.532),.028,slate,.067)
    tuft((s*.078,-1.217,1.457),(s*.206,-1.136,1.543),.016,ash,.035)
    for j in range(3):
        egg(s*(.084+.023*j),-1.483+j*.013,1.21-.012*j,.007,.008,.008,ink)
part('Embers',(0,-.72,1.32))
for s in (-1,1):
    egg(s*.155,-1.254,1.389,.069,.021,.029,'ff7147',-s*.38)
    egg(s*.146,-1.27,1.39,.023,.011,.024,'ffdfa3')
    egg(s*.147,-1.281,1.39,.007,.005,.019,'221325')
for s in (-1,1):
    for front in (True,False):
        tag=('Fore' if front else 'Hind')+('L' if s<0 else 'R')
        x=s*(.244 if front else .226)
        y=-.412 if front else .584
        knee=y+(.109 if front else -.177)
        hock=y+(.02 if front else .181)
        part(tag,(x,y,1.033))
        egg(x,y,.935,.137,.184,.289,steel)
        tuft((x,y,.974),(x,knee,.59),.134,steel,.093)
        tuft((x,y+.127,.94),(x,y+.202,.617),.077,ash)
        part(tag+'Paw',(x,knee,.61))
        egg(x,knee,.61,.098,.106,.118,steel)
        tuft((x,knee,.635),(x,hock,.266),.098,ash,.061)
        egg(x,hock,.277,.071,.07,.083,ash)
        tuft((x,hock,.299),(x,y,.095),.061,snow,.082)
        egg(x,y-.043,.089,.109,.148,.088,snow)
        for j in (-1,0,1):
            egg(x+j*.056,y-.14,.06,.045,.063,.052,ash)
            tuft((x+.056*j,y-.18,.058),(x+.063*j,y-.237,.026),.018,ink)
part('Tail',(0,.831,1.104))
tuft((0,.794,1.13),(0,1.361,.737),.107,steel,.173,10)
egg(0,1.335,.751,.177,.222,.171,steel)
tuft((0,1.333,.742),(0,1.835,.417),.176,ash,.025,10)
for s in (-1,1):
    tuft((s*.099,1.212,.772),(s*.111,1.692,.647),.082,steel)
    tuft((s*.057,1.442,.677),(s*.074,1.733,.394),.094,snow)
