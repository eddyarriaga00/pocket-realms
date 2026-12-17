// One cast list for conversations, portraits and the people on the street.
export const termCast = new Map([
  ['ilsa', {avatar:4,relation:'Ilsa',role:'Aetheris · City registrar'}],
  ['bram', {avatar:6,relation:'Bram',role:'Aetheris · Smith'}],
  ['pell', {avatar:1,relation:'Pell',role:'Aetheris · Stationer'}],
  ['nettle', {avatar:3,relation:'Nettle',role:'Aetheris · Hearth cook'}]
]);

// The first college assignment shares the existing quest counters and
// rewards. Only the student's account of their first ward is new save data.
export function termChapters(f){
  const lamp=f.entry==='lamp',well=f.entry==='well';
  const record=lamp?'the forest lamp':well?'the ward well':'your entrance exam';
  const proof=lamp
    ? (f.seen?.farewell==='wick'?'You put your measuring thread in the wick. The fibres left a double twist in the wax.':'The thread at your wrist has two knots. I taught Elias the second one.')
    : well
      ? (f.seen?.straggler?'You stopped to tie a sandal with an examiner counting the seconds. That child is my neighbour.':'You kept the gate open for the last light. My neighbour and his little boy came through together.')
      : 'You left the road open until the last cart was safe. Elias would have waited too.';
  const reply=lamp?'Two little tugs. Safe.':well?'The boy made it home.':'Leave the way open.';
  return {
    s1:{
      title:'A Name in the Register',
      offer:(f.rescue==='bridge'?'Elena’s fever root saw us through the winter. The masons still owe us a bridge.':'Elena tells me you saved the crossing. She still walks it every week.')+
        ' I’m Ilsa. That brass key opens your field book. Aetheris wants three readings from the slimes outside the gate. Before you go, write down the first place you learned to keep someone safe. The lamp by the cottage, or the well at the exam?',
      wait:'Keep the key against the page. Take three readings by defeating slimes beyond the safe streets, then come back to me.',
      done:'You wrote about '+record+'. Look what happened under it. Each time you used Eclipse, the ink climbed another line. There’s no upper mark. Take this pin to Bram. He made its twin for Elias.',
      sys:'Eclipse · No upper limit recorded.',
      beat:'I opened my field book with the brass key and wrote about '+record+'. Ilsa sent me to the man who made Elias’s pin.'
    },
    s2:{
      title:'A Nail by the Door',
      offer:'Let me see that pin. I hammered both of those out of one bent nail. '+proof+' First rule of fieldwork. Make a place you can find again in the dark. Lay out a bed and light a fire.',
      wait:'Craft a campfire and a bedroll. Set both down from your backpack here on the first floor.',
      done:'Elias used to hang a schoolbag on that nail. One morning he asked me to cut it in two. Said he needed a clasp for a coat small enough to fit a child. Ask Pell to turn your page over.',
      sys:'There is writing on the other side.',
      beat:'Bram recognised the pin. He made a pair of clasps for Elias and a child. One of them is in my hand.'
    },
    s3:{
      title:'The Back of the Page',
      offer:'Hold your field book up to the window. See those dents behind your account of '+record+'? Someone wrote on this sheet before it was bound. Bring four measures of slime gel. I can lift the impression.',
      wait:'Four portions of slime gel. Keep the book shut until I mix the ink.',
      done:'There. Read it before the ink dries. “'+reply+'” I didn’t put that violet line there. It’s moving. Nettle saw the same hand under a wax seal.',
      sys:reply,
      beat:'Pell lifted a message from the back of my first page. “'+reply+'” The letters moved as I read.'
    },
    s4:{
      title:'A Note in Wax',
      offer:'See the three berries on my comb? I press them into the wax on every box I send out. This morning one came back with violet writing inside the seal. Pell calls it a hand. I call it the Margin. Open a hidden cache on this floor and bring me the wax.',
      wait:'Look for a hidden cache on the first floor. If you already opened one, show me the wax.',
      done:'Hold it over the stove. There, under the third berry. A folded page. “When the bell rings, count the voices.” Ilsa keeps a list of the people who went to that shrine. Ask her how many came back.',
      sys:'First leaf recovered. Listen between the notes.',
      beat:'Nettle recognised the violet script. A page inside the seal asked us to count voices in the shrine bell.'
    },
    s5:{
      title:'Five Sets of Tracks',
      offer:'Six of us lit the candles in Vigil Square. I came home carrying five empty bags. When the bell rings, the other five flames come back for a few seconds. At dusk, wolves walk the same route we did. Follow them outside the ward. I need to know where they stop.',
      wait:'On the second night or later, hunt three rime wolves beyond the green boundary. Leave the bell alone unless you’re ready to face the Hollow.',
      done:'The practice yard? Corin made us run that circuit blind. He used to tap his ring on the post at the finish so we could find it by sound. Bram still has that post. Ask him why the marks stop.',
      sys:'One route replaying. Five runners missing.',
      beat:'Five candles answered the bell. Three rime wolves followed the old practice route to Corin’s post. Bram kept it.'
    }
  };
}
