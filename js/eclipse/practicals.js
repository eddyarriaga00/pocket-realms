import {insert} from './insert.js';
import {turn,target} from './first-class.js';

export function muster(submit){
  insert('board','Sen · The open examination',[
    '“Seven trained wardens. Two sick.” Sen lays two counters on their sides.',
    '“Three needed on the road. How many can you spare for the wall?”'
  ],submit,{speaker:'Examiner Sen',answers:[['Two on the wall','two'],['Five on the wall','five']]});
}

export function brassSun(h,save,submit){
  insert('aligned','The brass sun',[
    ['Copper east. Silver west. Gold south.','Copper holds. Silver west. Gold south.','Only the gold ring remains. South.','All three rings are locked.'][h.pins||0],
    'A white thread runs from the brass sun to the well.'
  ],()=>{
    for(let i=h.pins||0;i<3;i++){h.dial=target[i];turn(h,0)}
    save();submit();
  },{exit:'Record the reading',pins:h.pins||0});
}
