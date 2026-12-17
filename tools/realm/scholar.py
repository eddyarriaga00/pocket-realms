"""Swept curtain fringe over a tucked bob for Shino and Amelia."""
def lock(path,width,flat=.4,steps=2):
    def section(t):
        return width*(.015+ease(6*t)*(.86+.19*sin(pi*t))*(1-t**3.22))
    sweep('Locks',path,section,6,3,flat,steps,5)

for side in (-1,1):
    # Offset crown. The long side sweeps along the brow, the short side
    # turns above the hinge to leave room for Amelia's ribbon.
    for j in range(11):
        q=j/10
        wave=.011*sin(9*q+side)+.003*cos(12*j)
        lift=.009*cos(4*j)
        end=.087+.071*q
        # Comb outward before turning down. Avoid a sharp projection
        # above the ribbon on the narrow side of the part.
        if side>0:
            guide=[(-.049,2.134,.059-.066*q),
                   (-.035+.038*q,2.154+lift,.108-.078*q),
                   (.002+.084*q,2.125+.008*q,.158-.058*q),
                   (.042+.083*q,2.079+.017*q,.186-.054*q),
                   (.069+.077*q,2.033+.013*q+wave,.185-.068*q),
                   (end+.014+wave,1.988+.017*q+wave,.143-.062*q)]
        else:
            guide=[(-.029,2.135,.065-.062*q),
                   (-.058-.029*q,2.141+lift,.106-.066*q),
                   (-.078-.042*q,2.105+.016*q,.153-.056*q),
                   (-.104-.045*q,2.061+.009*q,.157-.058*q),
                   (-.119-.043*q,2.027+wave,.143-.063*q),
                   (-.141-.026*q,1.972+.039*q+wave,.124-.063*q)]
        lock(guide,.021+.008*sin(j*7)**2,.41,3)
    # Longer pieces skim the cheek and curl back behind the chin. The
    # inner edge is kept outside the wire frame throughout the turn.
    for j in range(11):
        q=j/10
        a=.127-.173*q
        shift=.007*sin(j*5+side)
        # A longer front edge and a shorter graduated section behind
        # the ear break up the row of points above the collar.
        lift=.018*sin(4*j+side)+.041*q+.007*side
        bend=.013*cos(7*q+side)
        guide=[(-.04,2.144,.035-.12*q),
               (side*.097,2.114+shift,a*.82),
               (side*.15,2.055+shift,a),
               (side*(.164+shift),1.985,a+.01),
               (side*(.151+shift+.041*q),1.901,a+.012),
               (side*(.154+.031*q+shift),1.843+lift*.4,a-.006+bend),
               (side*(.135+.029*q+shift),1.793+lift*.7,a+.002+bend),
               (side*(.108+.031*q+shift+bend),1.759+lift,a+.018-bend)]
        lock(guide,.023+.006*cos(j)**2,.43)
        if j%3==0:
            lock([(x*1.056+.007*sin(k+side),y+.012*cos(k+j),z+.007+.008*sin(k+j))
                  for k,(x,y,z) in enumerate(guide)],.003,.59)
    # Fine, unequal strands settle against the brow at the part.
    for j in range(6):
        q=j/5
        drift=.007*sin(4*j)
        lock([(-.036,2.135,.059),(-.041+side*.024,2.145+.006*sin(j),.111),
              (-.039+side*(.042+.044*q),2.115,.163-.024*q),
              (-.028+side*(.056+.051*q),2.073+drift,.178-.021*q),
              (-.018+side*(.058+.062*q),2.034+.021*q+drift,.176-.019*q),
              (-.015+side*(.069+.065*q),2.01+.022*q+drift*2,.158-.019*q)],
             .004+.003*q,.51,2)
# Lay the inner fringe diagonally across the forehead with a lifted
# outer corner. The last sections recede into the temple.
for j in range(6):
    q=j/5
    lock([(-.044,2.129,.069),(-.04+.013*q,2.117,.126),
          (-.031+.038*q,2.093,.154),
          (-.006+.056*q,2.058+.015*q,.175-.012*q),
          (.019+.069*q,2.031+.025*q,.179-.021*q),
          (.069+.051*q,1.994+.031*q+.014*cos(5*q),.169-.029*q)],
         .015,.4,3)
# Break up the straight part with two narrow S waves.
for side in (-1,1):
    for k in range(3):
        lock([(-.043,2.133,.036),(-.05+.012*side,2.149,.099),
              (-.047+.023*side,2.116,.155),
              (-.046+.027*side,2.063,.178-.006*k),
              (-.046+.018*side,2.021+.011*k,.176-.008*k),
              (-.054+.016*side,2.002+.013*k,.165-.009*k)],.003+.002*k,.52,3)
