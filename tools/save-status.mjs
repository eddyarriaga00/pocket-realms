import assert from 'node:assert/strict';
import {saveLabel} from '../js/save-status.js';
import {createVault} from '../js/vault.js';

const now=new Date(2026,11,26,10,5,1);
const stamp=now.getTime()-60000;
for(const value of [undefined,null,NaN,0,-1,'12',1e30])
  assert.equal(saveLabel(value,false),'Autosave on this device');
const label=(status,error=false,conflict=false)=>saveLabel(stamp,error,status,conflict,now);
const time=new Date(stamp).toLocaleTimeString();
assert.equal(label('pending'),'Saved at '+time+' · Backing up…');
assert.equal(label('ready'),'Saved at '+time+' · Backed up on device');
assert.equal(label('failed'),'Saved at '+time+' · Backup unavailable');
assert.equal(label('ready',true),'Save failed. Check device storage. Last saved at '+time+'.');
assert.match(label('ready',true,true),/another tab/);
assert.ok(saveLabel(stamp-86400000,false,undefined,false,now).includes(new Date(stamp-86400000).toLocaleString()));
const vault=createVault();
vault.mirror('missing',true);
assert.equal(vault.status('missing'),'failed');
vault.del('missing');
assert.equal(vault.status('missing'),undefined);
console.log('Local timestamp, failed checkpoints, stale tabs and independent backup labels passed');
