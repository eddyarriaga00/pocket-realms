// The illustration index refers to the original six ink plates.
export const chronicle = [
  [0, 'The silver mountains', 'The old wars', 'Both armies buried their dead on the same slope. Who kept lighting incense between the lines?'],
  [2, 'The last crossing', 'The retreat', 'The ferry burned with its rope still tied to the bank. How did the children reach the other side?'],
  [3, 'The border wards', 'The last watch', 'Every ward along the border failed in a single night. Why did the watch bells stay silent?'],
  [1, 'The first scar', 'A keeper’s record', 'The first recorded Eclipse scar split a shrine from roof to foundation. How did the paper prayers survive?'],
  [4, 'The Lost Forest', 'A warning at the gate', 'Things lost in these woods come back changed. What do you do when one of them knows your name?'],
  [5, 'Before the bell', 'Tonight · You are twelve', 'You have been running since sundown. Why can you still hear your own footsteps when you stop?']
];

export function rainTrail(stop) {
  return [
    stop('waking',440.5,214.5,'Look','Home before the bell','Look at what you’re holding. Find the lamp before the bell rings.',[
      ['bank','Under the cedars','Rain runs down your sleeve. Your knee has bled through the cloth. You try to stand, and your empty stomach folds you in half.'],
      ['knot','A little wooden fish','Your fingers have gone white around a carved fish. One fin is chipped. You know exactly where the chip is, even in the dark. Whose is it?']
    ],'Get up'),
    stop('reach',440.5,212.5,'Pull free','Follow the light','Head north toward the lamp. Something is moving under the roots.',[
      ['breach','A hand at your ankle','It pulls. Your chin strikes the stones. You throw one hand across your face.']
    ],'Cut yourself free')
  ];
}

export const lampLines = [
  ['bell','A familiar sound','Your shaking hands strike a spark. In the light you see the cottage bell hanging inside the lamp. Behind you, a black and white seam hangs in the rain.'],
  ['measure','The drill','“If you hear it, take the north window,” Elias used to say. “What if I’m already outside?” “Then you’re quicker than I am.”'],
  ['home','The first toll','The bell sounds once. You tuck the wooden fish inside your coat. Through the rain you see a light move past the cottage window, low down by the cellar steps.']
];
