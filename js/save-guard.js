// Slot data can come from an older build, another tab or a pasted code.
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const forbidden=new Set(['__proto__','constructor','prototype']);
export function parseSlot(raw,imported=false){
  return JSON.parse(raw,(key,value)=>{
    if(imported&&typeof value==='string'&&value.includes('<'))throw Error('Unexpected markup');
    if(forbidden.has(key)||typeof value==='number'&&!Number.isFinite(value))throw Error('Unsafe save field');
    return value;
  });
}
export function usable(s){
  if(!record(s)||s.v!=null&&![1,2,3].includes(s.v))return false;
  if(s.memorial)return !!(s.memorial.id&&s.memorial.name);
  if(!record(s.inv)||!Number.isFinite(s.x)||!Number.isFinite(s.y))return false;
  if(s.v===3&&s.wv===3&&(s.x<0||s.x>=498*16||s.y<0||s.y>=498*16))return false;
  if(s.stats!==undefined&&!record(s.stats))return false;
  if(s.floor!==undefined&&(!Number.isInteger(s.floor)||s.floor<1||s.floor>5))return false;
  for(const k of ['hp','maxHp','food','warm','lvl','day','t','xp'])
    if(k in s&&!Number.isFinite(s[k]))return false;
  if(s.maxHp<=0||s.lvl<1)return false;
  const f=s.stats?.lostForest;
  if(f!=null&&!record(f))return false;
  if(f?.campaign&&(!Number.isInteger(f.step)||f.step<0||f.step>22))return false;
  return true;
}
export function protectedSlot(raw){
  if(raw===null)return false;
  try{return !usable(parseSlot(raw))}catch{return true}
}

// A localStorage replacement is atomic. Compare the exact bytes last read
// before committing, including after a background tab resumes.
export function slotWriter(storage,key,initial){
  let expected=initial;
  function write(snapshot){
    if(!usable(snapshot))throw Error('Invalid checkpoint');
    const raw=JSON.stringify(snapshot,(k,v)=>{
      if(forbidden.has(k)||typeof v==='number'&&!Number.isFinite(v))throw Error('Invalid checkpoint data');
      return v;
    });
    if(!write.current())throw Error('Slot changed in another tab');
    storage.setItem(key,raw);
    expected=raw;
  }
  write.current=()=>storage.getItem(key)===expected;
  return write;
}
