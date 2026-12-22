// The district meshes a ribbon between whole-tile samples over dry terrain.
export const ford={x:440.5,z:224,span:14,banks:[-1.9,-1.53,-1.16,.94,1.61,2.1]};
export const bend=j=>Math.sin(j*.46)*.55;
export function inStream(x,z,broken){
  const dx=x-ford.x;
  if(z<221||z>227||Math.abs(dx)>ford.span)return false;
  if(Math.abs(dx)<=1.15&&(!broken||Math.abs(z-ford.z)>1.06))return false;
  const j=Math.floor(dx),offset=z-ford.z-bend(j)*(1-(dx-j))-bend(j+1)*(dx-j);
  return offset>=ford.banks[0]&&offset<=ford.banks.at(-1);
}
