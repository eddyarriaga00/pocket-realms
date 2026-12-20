// Campaign milestones select the same mesh and portrait in every view.
// Saves before Eclipse keep adult proportions. Starting a fresh slot uses 12.
export const ages=[12,15,16,17,18];
export function heroAge(f){
  if(!f?.campaign||f.done)return 18;
  return ages.includes(f.age)?f.age:12;
}
/* What the pause screens call this moment of the story: the childhood chapters are lived at seven to eleven, or seven years earlier in Elias's boots. */
export const ageLabel=(f,fallback)=>{const c=f?.child;return c&&!c.done&&c.ageNow?(c.el?'Seven years earlier':'Age '+c.ageNow):'Age '+(fallback??f?.age??12)};
export const heroIcon=(id,age,face=false)=>'icons/eclipse/age-'+age+'-'+id+(face?'-face':'')+'.webp';
