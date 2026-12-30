// A journey begun at twelve, or an older save, may have no childhood memories.
// Pick only a witnessed detail. The neutral reading needs no prior choice.
const chapters = [
  null,
  ['Why we leave a light', 'Age 7 · The south meadow'],
  ['The night you arrived', 'First night · Seven years earlier'],
  ['The house on stilts', 'One year later · Age eight'],
  ['One more mark', 'Age 12 · The storm'],
  ['Two places at the table', 'Age 12 · Daybreak'],
  ['Eclipse', 'Age 12 · The red banners']
];

export const readings = {
  '1': "In the south meadow, a hundred crickets were singing. You had an empty jar, and just enough daylight to catch three.",
  '2': "Seven years before you sat together on that step, Elias waited at the crossing. He had never held a baby.",
  '3': "By the first frost of your eighth year, you knew the road by heart. That morning, something had crossed it.",
  '2-tin': "You asked Elias about the tin. Inside was the little bell that nearly gave you both away seven years ago.",
  '2-mother': "You asked about your mother. Seven years earlier, she saw a light across the river, and ran toward it.",
  '3-quiet': "When the Hunter stopped to listen, Elias stood perfectly still. A year after he told you that story, he taught you to read tracks in the frost.",
  '3-echo': "Elias once sent his voice into the leaves to draw a hunter away. Now it was your turn to follow a trail.",
  '4': "For twelve years, the lamp had guided you home. Then came the night you had to find your way without it.",
  '5': "At daybreak, you listened for the sound of an axe splitting wood. The clearing was silent.",
  '6': "Elias had left you one last lesson. Out by the red banners, a shadow moved against the light.",
  '4-rag': "On the cloth you left beside his cup, two floury thumbprints made an owl. You could still see it when the rain began.",
  '4-stool': "Elias slipped a scrap of paper under the short leg of your stool. The rocking stopped. Then you heard the rain.",
  '5-wrist': "You tied the thread around your wrist. At daybreak you felt it move, and for a moment, forgot it was your pulse.",
  '5-wick': "You wove the last of the thread into the wick. Even in daylight, you could see it burning.",
  '6-help': "Your wooden wedge held the cellar door shut long enough for everyone to escape. At the red banners, you’d need a sword.",
  '6-warn': "Five people heard you call and made it out alive. Down by the red banners, something else had heard you.",
  '6-search': "The brass pin kept the cellar door shut long enough to get out. At the red banners, you’d need a sword.",
  '6-freeze': "One, two. You could still hear Lily counting. This time, you took the third step on your own.",
};

export function chapterReading(n, f) {
  if (!Number.isInteger(n) || !chapters[n]) return null;
  const [title, sub] = chapters[n];
  const said = f?.child?.said;
  let detail;
  if (n === 2) detail = said?.tin;
  if (n === 3) detail = said?.drewHunter ? 'echo' : said?.stillHand ? 'quiet' : null;
  if (n === 4) detail = said?.lastSupper;
  if (n === 5) detail = f?.seen?.farewell;
  if (n === 6) detail = f?.household?.response;
  const variant = typeof detail === 'string' && readings[n + '-' + detail];
  return {title, sub, text: variant || readings[n]};
}

// Only offer chapters on this route. An age-twelve start did not play childhood.
export function heardChapters(f, beats) {
  if (!f?.campaign || f.edition !== 1) return [];
  const heard = [];
  const c = f.child;
  if (c) beats.forEach((beat,i) => {
    if (beat.kind === 'card' && (c.done || i < c.beat)) heard.push(beat.n);
  });
  if (c && !c.done) return heard;
  if (!f.dawn?.intro && !(f.step > 0)) return heard;
  if (f.chapterDue !== 4) heard.push(4);
  if (f.chapterDue !== 5 && (f.seen?.farewell || f.step > 2)) heard.push(5);
  if (f.chapterDue !== 6 && f.step >= 3) heard.push(6);
  return heard;
}
