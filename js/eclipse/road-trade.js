// Orders use the same IDs and inventory stacks as the pack and recipe book.
export const roadTraders = {
  kaji: {
    role:'Trail outfitter', idle:'Leave the straps loose until the swelling goes down. I learned that the hard way.',
    stock:{wood:2,hide:7,stone:2,iron:14,gel:5,tonic:15},
    order:{id:'road-splints',title:'The porter’s wrist',kit:'bandage',n:2,xp:55,gift:[['hide',3],['wood',4]],
      goal:'Bring two packed bandages',offer:'The porter slipped unloading the kiln cart. Can you bind two splints? Wood and hide will do. If you already have dressings, bring those.',
      wait:'Two bandages, packed. Keep them dry on the way over.',done:'Kaji fits one beneath the porter’s sleeve and tucks the spare behind the seat. He gives you enough leather to roll a bed for the road.'}
  },
  nettle:{
    role:'Wayside cook',idle:'Lift the skin from the grate when the edges curl. Any sooner and the fish sticks.',
    stock:{berry:3,fish:5,pepper:6,cooked:8,tonic:15},
    order:{id:'road-supper',title:'Before the coals fade',key:'cfish',t:'deliver',n:2,xp:50,gift:[['cooked',3],['pepper',2]],
      goal:'Bring two grilled fish',offer:'Two late walkers are due at dusk. If you catch anything, grill two fish and bring them here. I’ll wrap some supper for your own walk.',
      wait:'Two fish, grilled through. Raw fish won’t keep in the basket.',done:'Nettle sets two plates by the banked coals. Your share goes into a folded leaf with a twist of emberberries.'}
  },
  pell:{
    role:'Road provisioner',idle:'A bedroll each, if we can manage it. The boards in that loft have gaps wide enough to lose a spoon.',
    stock:{rod:30,wood:2,stone:2,hide:7,iron:14,tonic:15,'pet:hare':45,'mount:elk':120},
    order:{id:'road-bedroll',title:'A dry place to sleep',kit:'bed',n:1,xp:65,gift:[['wood',6],['stone',3]],
      goal:'Bring one packed bedroll',offer:'A family came in with their blankets soaked through. Could you spare a bedroll for the loft? Leave it rolled so I can carry it up.',
      wait:'Bring the roll here before you set it down at camp.',done:'Pell carries the roll upstairs. When he comes back he sets aside dry wood and hearthstones for your next fire.'}
  }
};
