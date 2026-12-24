// Orders use the same IDs and inventory stacks as the pack and recipe book.
export const roadTraders = {
  ilsa:{
    role:'Keeper of the wayside lamps',idle:'When a wick smokes, trim the black tip. A flame that small can still bring someone home.',
    order:{id:'road-lamps',title:'The unlit bend',t:'deliver',key:'gel',n:3,xp:55,gift:[['tonic',1],['hide',2]],
      goal:'Bring three measures of slime gel',offer:'Lost a lamp at the bend last night. A boy walked right past the turning in the rain. Bring three measures of slime gel. I can stretch the last of my oil with it.',
      wait:'Three measures of gel. You can find slimes by the water. Keep out of reach when they draw back.',
      done:'Ilsa tips a drop onto the wick. It catches with a low blue hiss. “There. You can see the turn from the bridge now.”'}
  },
  bram:{
    role:'Bridge carpenter',idle:'Walk on the nail heads. There’s a beam under every one.',
    order:{id:'road-planks',title:'A gap underfoot',t:'deliver',key:'wood',n:5,xp:45,gift:[['iron',2],['hide',1]],
      goal:'Bring five pieces of wood',offer:'See the little boot print at the edge of that split plank? Five pieces of wood will let me replace the whole run before another child steps through.',
      wait:'Five sound lengths. Take them from the trees uphill. The bank wood rots from the heart out.',
      done:'Bram lays the timbers side by side. He cuts the piece with the boot print free. “I’ll keep this above the bench. So I remember who I’m building for.”'}
  },
  mei:{
    role:'Keeper of the strays',idle:'Sit sideways and let them come to you. A hand coming down from above looks a lot like a claw.',
    stock:{'pet:cat':180,'pet:hare':45,cooked:6,fish:5},
    order:{id:'road-strays',title:'The quiet bowl',t:'deliver',key:'fish',n:2,xp:40,gift:[['berry',4],['gel',3]],
      goal:'Bring two uncooked fish',offer:'A cat with a torn ear sleeps under my steps. She waits for me to go inside before she eats. Two fresh fish should see her through the cold.',
      wait:'Two fish, please. I’ll pick out the bones. Pell has rods if you need one.',
      done:'Mei sets the bowl down and turns away. This time a paw slips out before she reaches the door.'}
  },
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

// These are recollections, so hearing them after the breach never implies Elias is alive.
const memories={
  ilsa:['The window','Elias used to send me back up the hill to check his window. “Can you see it from here?” Another ten steps. “How about here?” We got all the way to the river.'],
  bram:['The short step','I built that cottage step twice. Elias made me lower it the second time. Then he sat on it with his knees up around his ears and said it was perfect.'],
  mei:['The hound','The old hound used to carry one of Elias’s gloves down the trail. I thought he’d stolen it. Then I saw Elias slip it into his mouth before they left.'],
  nettle:['The second bowl','He asked how to make enough stew for two. I told him to double everything. He came back the next day and asked if that included the pot.'],
  kaji:['The knot','Elias tied his parcels with a loop big enough for a small hand. Here, put your thumb through it. One pull. See? You can open it even with mittens on.'],
  pell:['The last bell','Once, at closing, Elias bought a bell and stood outside ringing it into the mist. A little voice answered from the trees. He came back in for a second bell.']
};
export function roadMemory(id){return memories[id]}

// Indexed by the stable site ID, even when a particular shore has no building.
export const roadStops = [
  ['Bellfoundry','iron',1,'The bell maker leaves the offcuts in a bucket by the gate.'],
  ['Crane Orchard','berry',3,'A paper bird holds down a note. “Take a handful for the walk.”'],
  ['Copperleaf Press','wood',2,'The printer sets aside the split blocks for kindling.'],
  ['Moonpool Forge','iron',1,'A cold rivet sits in the hollow of the anvil.'],
  ['Sunwheel Lodge','hide',1,'A saddle strap hangs beside a sign for passing menders.'],
  ['Iris Wick House','gel',2,'The lamp keepers share their last jar with the road.'],
  ['Heron Kitchen','cooked',1,'A warm parcel waits under an upturned bowl.'],
  ['Last Light Post','fish',1,'The ferryman leaves part of his catch for the next traveler.'],
  ['Westward Tannery','hide',1,'There’s a strip of good leather in the scrap basket.'],
  ['Dawn Infirmary','tonic',1,'The healer leaves a corked vial in the shade.']
];
