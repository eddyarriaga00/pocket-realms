import {heroAge} from './growth.js';

// Stable selector values are also stored in interrupted creation drafts.
export const openings = [
  ['child',7,'Cottage'], ['canon',12,'Storm'],
  ['age13',13,'Daniel'], ['age14',14,'Well'], ['age15',15,'Family'],
  ['age16',16,'School'], ['age17',17,'Infirmary'], ['age18',18,'Exam']
];

export function wardStart(key) {
  const age = openings.find(([value])=>value===key)?.[1];
  if (!age || age < 13) return null;
  // The same lane used on the first walk into the ward, clear of the buildings.
  return {age,stage:{age:heroAge({campaign:true,age}),x:416.5,z:201.5,yaw:0}};
}

// Seed only earlier story beats. No quest XP, exam results or inventory grants.
// Every new slot gets its own history and the normal campaign takes over.
export function wardHistory(age) {
  const seen={safeRoad:true,boundary:true,shelter:'raise',linen:'bridge',cuffs:'green'};
  const history={
    age, step:13, dawn:{intro:1,road:1}, seen, awakened:true, awakeLevel:1,
    defeated:true, keepsake:'bell', study:'bridge', rescue:'bridge', cuts:0
  };
  if(age>=14)seen.handle='pair';
  if(age>=15)seen.shadowMark='chalk';
  if(age>=16){
    Object.assign(history,{step:14,seasons:true,family:'elias'});
    Object.assign(seen,{place:true,bench:'ask',brace:true,shaving:true,thaw:true});
  }
  if(age>=17){
    history.step=16;
    Object.assign(seen,{homework:'seven',span:'28',marks:true});
  }
  if(age>=18){
    history.step=17;
    Object.assign(seen,{fever:'watch',remedy:'third',vigil:true,shift:true});
  }
  return history;
}
