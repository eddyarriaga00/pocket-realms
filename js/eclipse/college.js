// Aetheris College of Magic: the first term's lectures.
// Five courses of three lectures. Two lectures fit in a day. Each lecture is a
// short talk from the lecturer and one question; attending earns 6 marks and a
// right answer makes it 10. Passing a course grants its lasting benefit.
export const PER_DAY = 2;
export const COURSES = [
  { id: 'ward', name: 'Wardcraft I', who: 'Examiner Sen', ic: '🛡️', perk: 'ward', does: '+10 max HP', lessons: [
    { say: ['A ward is a promise made to a place. It holds as long as someone keeps it.', 'The town barrier is forty wards tied end to end. One loose knot and the whole line sags.', 'So we check knots before we admire the light.'],
      q: 'The barrier flickers along the north wall. What do you check first?', a: ['The anchor knots at each post', 'How bright the light is', 'Who cast it'], ok: 0, why: 'A ward fails at its knots long before its light fades.' },
    { say: ['One person in five awakens. Fewer still can hold a ward through the night.', 'A tired mage holds a weak line. Rotate the watch before anyone is spent.', 'Pride has opened more breaches than monsters have.'],
      q: 'You have four mages and a twelve-hour watch. How do you set it?', a: ['The strongest holds all night', 'Short shifts, everyone rests', 'All four hold together until dawn'], ok: 1, why: 'Rested mages hold. A spent one drops the line without warning.' },
    { say: ['A breach is a tear, and tears run along the grain.', 'You cannot push a breach shut from the middle. Pin the ends, then draw it closed.', 'Mark where it began. It will try that spot again.'],
      q: 'A small breach opens in the practice yard. Where does the first pin go?', a: ['In the centre, where it is widest', 'At both ends', 'Wherever is nearest'], ok: 1, why: 'Pinned ends stop it running. Then the middle closes on its own.' } ] },
  { id: 'rune', name: 'Runes and Measures', who: 'Master Oriel', ic: '🧵', perk: 'run', does: '+6% run speed', lessons: [
    { say: ['Every working is measured before it is cast. Guessing is how barns burn down.', 'The measuring thread is the oldest tool we own. One knot, one span.', 'Tie your count where your hand can find it in the dark.'],
      q: 'Why does a field mage knot the thread instead of writing the number down?', a: ['Knots look better', 'A knot can be read by touch', 'Ink is expensive'], ok: 1, why: 'You will need the number when you cannot see the page.' },
    { say: ['A rune is a measure with a direction. It says how much, and which way.', 'Turn the same rune a quarter and it means something else entirely.', 'Always carve with the grain facing you.'],
      q: 'A carved rune has stopped working after the post was reset. Most likely cause?', a: ['The post was turned', 'The rune is too old', 'The weather'], ok: 0, why: 'Direction is half the rune. A turned post points it at nothing.' },
    { say: ['A Limit is the most a mage can draw before the working draws on them.', 'We record it so nobody learns theirs by accident.', 'If a record shows no upper mark, we measure again. Then we measure the ruler.'],
      q: 'A student’s Limit reads higher every week. What does the college do?', a: ['Celebrate and move on', 'Stop measuring', 'Measure again with a second instrument'], ok: 2, why: 'An unusual reading is checked before it is believed.' } ] },
  { id: 'remedy', name: 'Remedies', who: 'Sister Maren', ic: '🌿', perk: 'aid', does: 'Tonics heal 30% more', lessons: [
    { say: ['Fever root brings a fever down. It does nothing for the cause.', 'So you give the root, and then you go looking for the cause.', 'A patient who feels better is not yet a patient who is well.'],
      q: 'A child’s fever breaks after fever root. What next?', a: ['Send them home', 'Find what caused it', 'Give a second dose'], ok: 1, why: 'The root buys time. It is not the cure.' },
    { say: ['A splint holds the bone still. It must also let the blood through.', 'Check the fingers below the binding. Warm and pink, or you have tied it too tight.', 'Loosen first. Explain afterwards.'],
      q: 'The hand below a new splint is cold and pale. What do you do?', a: ['Loosen the binding at once', 'Wait an hour', 'Add another layer'], ok: 0, why: 'Cold and pale means the blood is cut off.' },
    { say: ['A tonic restores what the body already has. It cannot lend what it lacks.', 'Drink one after a fight, not before. Before, it is only an expensive drink.', 'And never two at once. The second does nothing but empty your purse.'],
      q: 'When does a red tonic do the most good?', a: ['Before the fight, to be safe', 'Two together, when badly hurt', 'After you are hurt'], ok: 2, why: 'It mends. It does not shield.' } ] },
  { id: 'blade', name: 'Bladework', who: 'Sergeant Corwen', ic: '⚔️', perk: 'blade', does: '+10% melee damage', lessons: [
    { say: ['Your feet win the fight. The sword only signs for it.', 'Stand so that you can step in any direction without thinking.', 'If you have to look at your feet, you have already lost a beat.'],
      q: 'What makes a guard a good one?', a: ['A high sword', 'Feet that can move any way', 'A strong grip'], ok: 1, why: 'A blade follows the body. The body follows the feet.' },
    { say: ['Twenty cuts a morning, into the same groove. That is the whole secret.', 'A cut you have made a thousand times arrives without being called.', 'A clever cut you invented today will arrive late.'],
      q: 'Why practise the same cut every morning?', a: ['So it happens without thought', 'To build strength', 'To wear in the sword'], ok: 0, why: 'Under fear, you only have what you have repeated.' },
    { say: ['Every strike leaves you open somewhere. Know where before you swing.', 'When your opponent winds up, that is your moment, not theirs.', 'Step off the line, then answer.'],
      q: 'Your opponent draws back for a heavy blow. Best answer?', a: ['Block it head on', 'Step aside, then strike', 'Back away and wait'], ok: 1, why: 'A heavy blow commits them. Off the line, it finds nothing.' } ] },
  { id: 'hearth', name: 'Hearth and Provision', who: 'Cook Nettle', ic: '🍲', perk: 'cook', does: 'Food heals 30% more', lessons: [
    { say: ['An army marches on bread. So does a first-year, whatever they tell you.', 'Eat before you are hungry on the road. Hunger makes fools of clever people.', 'And salt last. You can add it. You cannot take it out.'],
      q: 'On a long road, when should you eat?', a: ['When you are starving', 'Before you are hungry', 'Only at night'], ok: 1, why: 'By the time you feel it, your judgement has already gone.' },
    { say: ['A fire needs three things: something to burn, air, and a reason to stay lit.', 'Lay the small wood first. A log on a spark is a log on nothing.', 'Bank it at night and it will greet you in the morning.'],
      q: 'Your campfire keeps dying. What is the likely mistake?', a: ['Big logs on too early', 'Too much kindling', 'It is the wrong season'], ok: 0, why: 'Small wood catches. Big wood only keeps.' },
    { say: ['Berries keep a day. Cooked food keeps three. Dried food keeps a season.', 'Pack for the walk back as well as the walk out.', 'Share the pot. A fed party watches your back.'],
      q: 'You are leaving for four days. What do you pack?', a: ['Fresh berries', 'Whatever is lightest', 'Cooked and dried food'], ok: 2, why: 'Fresh food is gone by the second night.' } ] },
];
// Lecture credits are separate from the seven field assignments. A load
// can repair a ledger, but must never re-award XP or add max HP a second time.
export function restoreLectures(stats){
  const f=stats.lostForest;
  if(!f?.college)return;
  const record=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  const c=stats.civic=record(stats.civic);
  c.perks=record(c.perks);
  if(!Array.isArray(c.books))c.books=[];
  if(!f.term)return;
  const t=f.term=record(f.term);
  t.les=record(t.les);
  t.pages=record(t.pages);
  const number=n=>typeof n==='string'&&/^\d+$/.test(n)?Number(n):n;
  t.day=number(t.day);
  t.used=number(t.used);
  if(!Number.isSafeInteger(t.day)||t.day<1)t.day=-1;
  t.used=Number.isSafeInteger(t.used)?Math.max(0,Math.min(t.used,PER_DAY)):0;
  for(const {id,lessons,perk} of COURSES){
    const marks=t.les[id];
    const list=Array.isArray(marks)?marks.map(number).filter(n=>n===6||n===10).slice(0,lessons.length):[];
    if(marks!=null)t.les[id]=list;
    if(list.length===lessons.length)c.perks[perk]=1;
    const page=t.pages[id];
    if(page&&(page.i!==list.length||!lessons[page.i]||!Number.isInteger(page.step)||
       page.step<1||page.step>lessons[page.i].say.length))delete t.pages[id];
  }
}
const term = f => (f.term ||= { les: {}, day: -1, used: 0 });
export const lessonsLeft = (f, day) => { const t = term(f); return t.day === day ? Math.max(0, PER_DAY - t.used) : PER_DAY; };
export const courseMarks = (f, id) => (term(f).les[id] || []).reduce((a, b) => a + b, 0);
export const courseDone = (f, id) => (term(f).les[id] || []).length >= 3;
export const grade = m => m >= 30 ? 'Distinction' : m >= 26 ? 'Merit' : 'Pass';
export function standing(f) { const n = COURSES.reduce((a, c) => a + (term(f).les[c.id] || []).length, 0), m = COURSES.reduce((a, c) => a + courseMarks(f, c.id), 0); return { n, m, of: COURSES.length * 3 }; }
// record one attended lecture; returns the course if that finished it
export function attend(f,id,right,day){
  const t=term(f),c=COURSES.find(x=>x.id===id);
  if(!c||courseDone(f,id)||!lessonsLeft(f,day))return null;
  if(t.day!==day){t.day=day;t.used=0}
  t.used++;
  (t.les[id]??=[]).push(right?10:6);
  if(t.pages)delete t.pages[id];
  return courseDone(f,id)?c:null;
}
