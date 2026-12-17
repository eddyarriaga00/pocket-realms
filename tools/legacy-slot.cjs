// Pre-Eclipse checkpoint for verifying that an existing character can still
// finish an interrupted Long Dive introduction after the campaign change.
module.exports=page=>page.addInitScript(()=>{
 const key='pocketrealms.save.v2';
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
  v:3,wv:3,name:'Coast tester',x:2984,y:2942,hp:100,maxHp:100,food:90,warm:100,
  inv:{wood:2,berry:3},lvl:1,floor:1,t:.31,day:1,stats:{opening:{done:false,page:0}}
 }));
});
