import assert from 'node:assert/strict';
import {watchersThread as q} from '../js/eclipse/watchers-thread.js';

const freeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o)}return o};
const save=(token,extra={})=>freeze({campaign:true,away:true,step:1,hollow:{seen:1},
  ...extra,...(token===undefined?{}:{errands:{thread:token}})});

// Contract identity and the start gate, with and without earlier records.
assert.equal(q.id,'thread');
assert.ok(q.title);
assert.equal(q.step(undefined,1),null);
for(let step=1;step<=5;step++)for(const seen of [undefined,0,1,2,'2']){
  const f=freeze({campaign:true,step,hollow:{seen}});
  assert.equal(!!q.step(f,1),seen===2||seen===1&&step<3,`start ${step} ${seen}`);
}
assert.equal(q.step(save(undefined,{hollow:undefined}),1),null);
for(const token of ['','start','bogus','toString','__proto__',null,0,true,{},[],['kept'],['float'],{toString:()=>'kept'}]){
  assert.equal(q.step(save(token),1),null,'token '+String(token));
  assert.equal(q.callback(save(token),'Net mender',1),null,'callback '+String(token));
}

// Every age, breach and bridge state, including saves that lost the rock record.
const worlds=[];
for(let step=1;step<=5;step++)for(const rescue of [undefined,'bridge','straps'])
  for(const hollow of [undefined,{seen:1},{seen:2}])for(const extra of [{},{errands:{other:'x'},waysideLights:{boat:1,hearth:2},meadow:{comb:'left'},trapMended:true}])
    worlds.push({campaign:true,away:true,step,rescue,hollow,...extra});

const places=new Set(['rock','boat','hearth','bridge','leanto']);
const paths=[],tokens=new Set();
function check(s,token){
  assert.ok(places.has(s.at));
  assert.match(s.verb,/^\S{1,8}$/);
  assert.ok(s.subject.length<=15,s.subject);
  assert.ok(s.hint.length<85,s.hint);
  assert.ok(s.speaker);
  assert.ok(s.line.length<210,`${s.line.length} ${s.line}`);
  assert.ok(s.actions.length>=1&&s.actions.length<=2);
  for(const a of s.actions){
    assert.ok(a.label.length<34,a.label);
    assert.ok(a.reply.length<145,`${a.reply.length} ${a.reply}`);
    assert.notEqual(a.next,token);
  }
}
function walk(token,path,parent){
  const route=x=>({at:x.at,actions:x.actions?.map(a=>[a.next,a.reward])});
  let first;
  for(const world of worlds){
    const f=freeze(structuredClone({...world,errands:{...world.errands,...(token&&{thread:token})}}));
    if(!token&&!(f.hollow?.seen===2||f.hollow?.seen===1&&f.step<3))continue;
    const s=q.step(f,3);
    assert.ok(s,'stuck at '+token);
    assert.deepEqual(q.step(JSON.parse(JSON.stringify(f)),99),s,'reload '+token);
    if(!s.done)check(s,token);
    first??=route(s);
    assert.deepEqual(route(s),first,'rerouted at '+token);
  }
  const s=q.step(save(token),1);
  if(s.done){
    assert.ok(places.has(s.at)&&s.line&&!s.actions);
    paths.push({path,end:token});
    return;
  }
  assert.notEqual(s.at,parent,'two stages in one place');
  for(const a of s.actions){
    assert.ok(!tokens.has(a.next),'reused token '+a.next);
    tokens.add(a.next);
    const final=q.step(save(a.next),1).done;
    if(final)assert.ok(['food','medicine','wood'].includes(a.reward));
    else assert.equal(a.reward,undefined);
    walk(a.next,[...path,s.at],s.at);
  }
}
walk(undefined,[]);

assert.deepEqual(paths,[
  {path:['rock','boat','hearth','bridge','rock'],end:'kept'},
  {path:['rock','boat','hearth','rock','leanto','boat'],end:'rested'}
]);

// The mender speaks at every stage, with a different memory for each ending.
for(const token of tokens){
  assert.ok(q.callback(save(token),'Net mender',1),'silent at '+token);
  assert.equal(q.callback(save(token),'Reed cutter',1),null);
}
assert.notEqual(q.callback(save('kept'),'Net mender',1),q.callback(save('rested'),'Net mender',1));
assert.notEqual(q.callback(save('kept'),'Net mender',1),q.callback(save('keep'),'Net mender',1));
for(const f of [undefined,save(undefined),save('bogus'),save('toString')])
  assert.equal(q.callback(f,'Net mender',1),null);

console.log('watchers-thread: both branches, reloads, ages and callbacks ok');
