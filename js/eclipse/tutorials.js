import {insert} from './insert.js';

// The assignment is accepted only after the player puts the evidence away.
export function tutorial(id,f,entry,accept,heroName){
  const knock=f.seen.dispatch==='sound',answer=f.seen.postReply;
  const drawing=id==='s1'?entry:f.entry,door=f.child?.said?.door;
  const inscription=knock?' Two more knocks. Your name writes itself on the opposite page.':
    f.seen.dispatch==='line'?' Your shadow signs the other page. Your hands haven’t moved.':
    ' On the other page, a line of ink creeps uphill.';
  const mark=f.signature==='name'?'Your name comes back in your own hand. You never touched the pen.':
    f.signature==='moon'?'The crescent comes back. The second curve moves like a closing eyelid.':
    'The groove from the post cuts through the paper. A second line opens just above it.';
  const evidence=f.seen.archive==='paper'?'Your lost rubbing is still wet.':f.seen.archive==='cuff'?'Your torn cuff is sewn into the spine.':'A shadow passes under the book.';
  const scenes={
    s1:['register','Ilsa · Two accounts',evidence+(knock?' Two knocks beneath the counter. The locks come loose.':' The locks come loose.'),
      (entry==='lamp'?'You draw the cottage lamp.':'You draw the well.')+inscription,'Take the book'],
    s2:['pin','Bram · A bent nail','The fracture on the pin fits the charcoal print.',
      drawing!=='lamp'&&drawing!=='well'?'The teeth of your brass key appear in the pin. Bram holds them together. “Even the nick is there.”':
      (drawing==='lamp'?'The cottage lamp':'The well')+' rises from the charcoal. “That’s what you drew for Ilsa. How did it get here first?”','Pocket the pin'],
    s3:['reverse','Pell · The reverse','The taper passes over the paper. Violet scratches appear beneath the lines.',
      'A ridge rises against your thumb. Pell shuts the book. “Get the gel before it tears through.”','Find the gel'],
    s4:['stamp','Nettle · The seal','Nettle hands you her stamp. “Just on that scrap there.”',
      'A violet cut opens beneath the wax. Nettle drops the stamp. “That was clean paper. Find me a seal that’s still cold.”','Look for a cache'],
    s5:['vigil','Ilsa · The vigil','“This was mine.” Ilsa lights a single candle. The bell rings.',
      'Five flames answer. One shadow curls around your wrist. “That one always waited for me.”','Follow the tracks'],
    s6:['groove','Bram · The last groove','Bram draws the rule across twenty mornings. The last groove knocks back.',
      door==='river'?'The knocks turn into bells, each farther away. You remember how Elias sent the sound downriver.':
      door==='still'?'From the wood, in your own voice, “Open up.” Elias heard his own voice through the cottage door that night.':'Your hand leaves the post. The knocks keep coming.'],
    s7:['signature','Nettle · The witness',answer==='answer'?'Four cuts in the paper. “Bram told me what you answered. Look once, before it changes.”':
      answer==='silence'?'Nettle locks the cupboard. “Bram warned me. Look at the mark while we can still see it.”':'Nettle holds the paper up to the light. “What did you ask him to carve?”',
      mark,'Find a witness']
  };
  const [key,title,a,b,exit]=scenes[id];
  insert(key,title,[a,b],reply=>{
    if(id!=='s6')return accept();
    const yes=reply==='answer';
    insert(yes?'dispatch':'bolt','Bram · The reply',yes?
      ['You knock twice. Two cuts open on your page. Two more appear on Bram’s.','Bram slams both books shut. “Now it knows there are two of us.”']:
      ['You wrap the post in your coat. The knocking moves to the cupboard.','Bram locks it. “Get that blade before you come back.”'],
      ()=>accept(reply),{speaker:'Old Bram',exit:yes?'Find a blade':'Leave the forge'});
  },{speaker:({s2:'Old Bram',s3:'Pell',s4:'Nettle',s5:'Ilsa',s6:'You'})[id],exit,drawing,heroName,signature:f.signature,dispatch:f.seen.dispatch,answers:id==='s6'?[['Knock back','answer'],['Muffle the wood','silence']]:null});
}
