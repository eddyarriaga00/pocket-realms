// Interpolate eight sRGB swatches without parsing strings or growing the
// renderer's colour cache as the clock advances and the weather changes.
function tone(a,b,d,wet=1){
  const r=Math.round(((a>>16)*(1-d)+(b>>16)*d)*wet);
  const g=Math.round((((a>>8)&255)*(1-d)+((b>>8)&255)*d)*wet);
  const b2=Math.round(((a&255)*(1-d)+(b&255)*d)*wet);
  return (r<<16)|(g<<8)|b2;
}
function smooth(x){
  const t=Math.max(0,Math.min(1,x));
  return t*t*(3-2*t);
}

// Open country: a firmer sun or moon over less flat fill, so forms turn.
// Both ease with daylight and give way to rain and city lamps.
export function forestBalance(daylight,nightK,rain,city,frost,out){
  const wild=1-city;
  out.moon=(1-daylight)*nightK*wild*(1-.75*rain);
  out.day=daylight*wild*(1-rain)*(1-frost);
  out.key=1+.12*out.day+.48*out.moon;
  out.fill=1-.10*out.day-.17*out.moon;
  return out;
}

// The same light follows a detour in the forest. Never write the solar
// time back to the civil clock, quest, or save. The renderer reuses out.
export function storyMood({chapter,frame,floor,indoor,studio,storm,time,rain=0,frost=0},out={}){
  if(!chapter?.campaign || chapter.done || floor!==1 || chapter.step>5)return null;
  if(indoor || studio || storm || frame?.indoors || frame?.murk || frame?.dawn)return null;
  const childhood=chapter.child && !chapter.child.done;
  if(!childhood && !(chapter.step<=5))return null;

  // The first crickets at .585 already sit in cool shade. The last amber
  // sun gives way to moonlight at the lamp and stays cool through midnight.
  const d=time<.3?1-smooth((time-.025)/.08):smooth((time-.55)/.13);
  const high=smooth((time-.08)/.19)*(1-smooth((time-.36)/.19));
  const wet=1-.30*rain;
  out.k=(childhood?1:.75)*(1-.35*frost);
  out.sun=tone(0xffb974,0x9dc0f5,d);
  out.sunPower=(1.24+.50*high-.24*d)*(1-.45*rain);
  out.sky=tone(0x94b3d1,0x7698c8,d);
  out.ground=tone(0x58505a,0x333a55,d);
  out.fill=1.43-.10*high-.12*d;
  out.zenith=tone(0x252941,0x0f172e,d,wet);
  out.horizon=tone(0x9f786b,0x46516b,d,wet);
  out.cloud=tone(0x9a8a87,0x515f7a,d,wet);
  out.cloudShade=tone(0x323a53,0x1d2539,d,wet);
  out.fog=tone(0x636884,0x394560,d,wet);
  out.near=10;out.far=53;out.cover=.83;
  return out;
}
