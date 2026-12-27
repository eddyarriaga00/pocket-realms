// The illustration index refers to the original six ink plates.
export const chronicle = [
  [0, 'The silver mountains', 'The old wars', 'Both armies buried their dead on the same slope. Who kept lighting incense between the lines?'],
  [2, 'The last crossing', 'The retreat', 'The ferry burned with its rope still tied to the bank. How did the children reach the other side?'],
  [3, 'The border wards', 'The last watch', 'The spells protecting the border all failed in one night. Why didn’t a single warning bell ring?'],
  [1, 'The first scar', 'A keeper’s record', 'The first Eclipse scar cut a shrine in two. How did it leave the paper prayers hanging inside untouched?'],
  [4, 'The Lost Forest', 'A warning at the gate', 'Things lost in these woods come back changed. What do you do when one of them knows your name?'],
  [5, 'Before the bell', 'Tonight · You are twelve', 'You’ve been running since sundown. When you stop, why do you still hear footsteps?']
];

export function rainTrail(stop) {
  return [
    stop('waking',440.5,214.5,'Look','Home before the bell','Look at what you’re holding. Find the lamp before the bell rings.',[
      ['bank','Under the cedars','You try to stand. Your knee is bleeding through your trousers and you’re so hungry you double over.'],
      ['knot','A little wooden fish','You open your fist. A little wooden fish. Even in the dark, your thumb finds the chip in its fin.']
    ],'Get up'),
    stop('reach',440.5,212.5,'Pull free','Follow the light','Head north toward the lamp. Something is moving under the roots.',[
      ['breach','A hand at your ankle','It pulls. Your chin strikes the stones. You throw one hand across your face.']
    ],'Cut yourself free')
  ];
}

// Both the 3D inscription and its transcript follow the route in the save.
export const bellWarning = story => story.dawn ? 'Wait by the lamp' : 'Run for the birches';

export const lampLines = [
  ['bell','A familiar sound','The wick catches. Inside the lamp hangs the brass bell from your cottage door. How did it get here? Behind you, a thin black crack edged in white splits the air.'],
  ['measure','The drill','“If the bell rings, climb out the north window,” Elias taught you. “What if I’m already outside?” you asked. “Then you’re quicker than I am.”'],
  ['home','The first toll','You wait. The bell rings once in your hand. You tuck the wooden fish into your coat. The red thread on your measuring post jerks toward the cottage.']
];
