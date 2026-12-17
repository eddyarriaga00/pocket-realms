"""Victoria and Elena share a woven hairline and two gathered side plaits."""
# Trace one continuous crossing from ear to ear. The double frequency on
# the normal puts alternating loops in front without a seam on the brow.
def crest(t,across=0,depth=0):
    a=1.31*t
    w=.167+.009*t*t
    return ((w+depth)*sin(a),2.072+.011*sin(5*t)-.092*t*t+across+.55*depth,
            (.144+depth-.64*across)*cos(a)+.001)

for strand in range(3):
    path=[]
    for k in range(97):
        t=k/48-1
        phase=5*pi*t+strand*2*pi/3
        path.append(crest(t,.017*sin(phase),.010*sin(phase*2)))
    sweep('Crown braid',path,.0128,6,3,.94,1,7)

# Sweep the top away from the face into the crown, with a narrow
# asymmetric part. The lower edge turns into the braid rather than
# ending in a straight row of points on the forehead.
for side in (-1,1):
    for j in range(13):
        t=j/12
        x,h,z=crest(side*t)
        curl([(-.027,2.115,-.061*t),(-.024+x*.46,2.155-.036*t,.032-.072*t),
              (x*.85-.011,2.152-.066*t*t+.006*sin(8*j),.095-.089*t),
              (x, h+.031,z-.006),(x*.97,h-.012,z-.009)],.028-.005*t)
    # Gather the crown behind the braid. Sweep the temple section
    # into the nape so the scalp is covered above the horizontal locks.
    for j in range(8):
        t=j/7
        turn=.006*sin(5*j+side)
        path=[(-.024,2.119,.016-.088*t),
              (side*.075,2.152-.014*t,.045-.117*t),
              (side*(.137-.022*t+.005*sin(pi*t)),2.106+turn,.065-.191*t),
              (side*(.176-.055*t+.011*sin(pi*t)),2.047-.011*t,.046-.208*t),
              (side*(.188-.06*t+.01*sin(pi*t)),1.977-.061*t,.022-.183*t),
              (side*(.175-.038*t+.011*sin(pi*t)),1.927-.084*t,-.018-.113*t),
              (side*(.148-.023*t),1.899-.077*t+turn,-.006-.069*t)]
        sweep('Locks',path,lambda u:(.028+.003*sin(7*j))*(.01+sin(pi*u)**.84),6,3,.36,2,4)
    # Small flyaways turn forward from the temple and tuck under the ear.
    for j in range(6):
        t=j/5
        d=.023*sin(j*4+side)+.038*t
        curl([(side*.08,2.086,.082),(side*(.102+.037*t),2.041,.119-.024*t),
              (side*(.113+.033*t),1.993,.121-.041*t),
              (side*(.127+.023*t),1.94+d,.104-.035*t),
              (side*(.119+.019*t),1.892+d,.119-.037*t+.009*cos(j*7)),
              (side*(.13-.009*t),1.852+d,.093-.017*t+.01*sin(4*j))],.006+.006*sin(t*pi))
    # Tie each plait at the temple with two narrow beaten bands.
    for t in (.786,.827):
        x,h,z=crest(side*t)
        sweep('Plait tie',[(x+side*.029*cos(a),h+.031*sin(a),z+.015*cos(a)-.013*sin(a))
                           for a in [k*pi/7 for k in range(15)]],.0031,6,7,steps=1,n=5)

# Fine locks swept across the heavier back layer give the gathered
# ends a direction. Expose the softer short hooks just below the ears.
for side in (-1,1):
    for j in range(9):
        t=j/8
        curl([(side*.048,2.102,-.087),(side*(.112-.086*t),2.064-.061*t,-.142-.064*t),
              (side*(.174-.039*t),2.008-.101*t,-.087-.079*t),
              (side*(.189-.021*t),1.973-.132*t,-.007-.063*t),
              (side*.165,1.964-.119*t,.059-.051*t),
              (side*.137,1.948-.107*t,.073-.041*t)],.015+.009*t)
    for j in range(3):
        x=side*(.145-.009*j)
        curl([(x,1.94,.035),(x,1.884,.032-.016*j),
              (x*.97,1.825,.031-.016*j),(x*.82,1.799-.009*j,.048-.021*j),
              (x*.9,1.805-.008*j,.057-.017*j)],.011)
