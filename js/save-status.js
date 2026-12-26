// Use the checkpoint's wall clock. A failed attempt never moves this time.
export function saveLabel(stamp, failed, backup, conflict=false, now=new Date()){
  const time=new Date(Number.isFinite(stamp) && stamp>0 ? stamp : NaN);
  const valid=Number.isFinite(time.getTime());
  const when=valid ? (time.toDateString()===now.toDateString()
    ? 'at '+time.toLocaleTimeString()
    : time.toLocaleString()) : '';
  if(failed){
    const warning=conflict?'Slot changed in another tab. Saving stopped.':'Save failed. Check device storage.';
    return warning+(when?' Last saved '+when+'.':'');
  }
  const local=when?'Saved '+when:'Autosave on this device';
  const note={pending:'Backing up…',ready:'Backed up on device',failed:'Backup unavailable',stale:'Slot changed'};
  return note[backup]?local+' · '+note[backup]:local;
}
