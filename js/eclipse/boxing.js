// Local shoulder space, scaled by each rig's upper arm + forearm.
// [hand, duration, contact fraction, load xyz, contact xyz, twist, dip, weave, elbow flare]
export const forms={
  jab:   ['L',.24,.33, .01,.02,.39, -.11,.08,.96, .32,.04,.02,.20],
  cross: ['R',.28,.38,-.18,-.12,.25, .19,.06,.98, .64,.08,.06,.34],
  hook:  ['L',.36,.43, .40,-.18,.27,-.35,.06,.68, .76,.09,.10,.94],
  body:  ['R',.31,.42,-.36,-.46,.18, .28,-.37,.75,.65,.30,.17,.72],
  rise:  ['L',.41,.48, .08,-.70,.25,-.14,.32,.66, .54,.28,.09,.24],
  slip:  ['R',.34,.42,-.22,-.23,.23, .16,.11,.97, .78,.19,.32,.28],
  step:  ['L',.22,.36, .06,.01,.37,-.09,.13,.98, .42,.09,.04,.22],
  drive: ['R',.25,.39,-.21,-.18,.26, .12,-.08,.96, .71,.14,.09,.28],
  shovel:['L',.34,.43, .27,-.49,.28,-.24,-.09,.79, .61,.22,.12,.65],
  over:  ['R',.34,.46,-.31,.19,.18, .23,-.05,.87, .82,.19,.15,.84],
  check: ['L',.32,.36,-.06,.05,.27,-.14,.01,.43, .88,.19,.18,.66],
  parry: ['L',.48,.47,-.23,.13,.36, .29,.12,.49, .34,.08,.22,.50],
  return:['R',.34,.37,-.24,-.28,.16, .25,.16,.80, .67,.15,.19,.62],
  cover: ['R',.29,.33, .07,.14,.28, .09,.18,.30, .18,.15,.13,.25],
};
export function sequence(n){return n%3===0?'jab':n%3===1?'cross':'hook'}

// Separate choreography from three-hit damage cadence and confirmed-hit
// techniques. Changing pace mid-string must never repeat the same hand.
const planted=['jab','cross','hook','body','rise','over'];
const advancing=['step','drive','shovel','body','rise','over'];
export function punchForm(beat,moving){
  return (moving?advancing:planted)[beat%6];
}
