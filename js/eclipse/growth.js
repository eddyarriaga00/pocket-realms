// The last forest conversation and the first ward interlude share step 9.
// The title must choose the same backdrop as the restored story, even on a detour.
export const wardStage=f=>f.step>=9 && !(f.step===9 && f.line!=null && !f.interlude);
export function chapterFor(save){
  if(!save)return 'forest';
  const f=save.stats?.lostForest;
  if(!f||(!f.campaign&&(f.away||f.done)))return 'coast';
  if(f.done)return 'academy';
  return wardStage(f)?'ward':'forest';
}

// Campaign milestones select the same mesh and portrait in every view.
// Saves before Eclipse keep adult proportions. Starting a fresh slot uses 12.
export const ages=[12,15,16,17,18];
export function heroAge(f){
  if(!f?.campaign||f.done)return 18;
  return ages.includes(f.age)?f.age:12;
}
/* What the pause screens call this moment of the story: the childhood chapters are lived at seven to eleven, or seven years earlier in Elias's boots. */
export function ageLabel(f,fallback){
  const c=f?.child;
  if(c&&!c.done){
    if(c.el)return 'Seven years earlier';
    if(c.ageNow)return 'Age '+c.ageNow;
    if(c.beat===0)return 'Age 7';
  }
  return 'Age '+(fallback??f?.age??12);
}
export const heroIcon=(id,age,face=false)=>'icons/eclipse/age-'+age+'-'+id+(face?'-face':'')+'.webp';
