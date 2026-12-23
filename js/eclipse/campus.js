// Optional first-term work. Keep credits separate from Sen's compulsory field record.
export const wings={
  wardLab:{
    name:'Ward laboratory',student:'Hana',desk:'brew',course:'Binding',wall:'#313953',
    gate:[.42,5.91,.48,1.26],back:[1.47,5.91],
    intro:'My family mends nets. I got a place here on the strength of a knot. Will you take the other end?',
    offer:'Hold the cord for Hana',reply:'Here. Feel that tug? Both my hands are on the table.',
    solo:'Let her show you',other:'She winds the cord round a nail. The loose end winds itself around another.',
    lesson:'Sen leaves us a broken ward every morning. Turn the copper elbows until the light runs all the way across. Then cut the copper loop loose. I’ll hold the thread.',
    end:'The copper warms under your fingers. On the far side of the wall a nail scrapes slowly out of the plaster.',
    after:'I took the cord down for supper. Listen. Something’s still pulling on the nails.'
  },
  inkRoom:{
    name:'Scriptorium',student:'Kei',desk:'study',course:'Paleography',wall:'#493547',
    gate:[13.58,5.91,.48,1.26],back:[12.53,5.91],
    intro:'I copy the roll for my board. Last night the bursar docked me for a duplicate. I watched the ink dry on a blank page.',
    offer:'Share your paper',reply:'He tears the sheet in two. “One each. Tomorrow we compare them before the bell.”',
    solo:'Ask to see the fine',other:'Three whole days of meals. Kei folds the bill down to the size of a rice grain.',
    lesson:'Stack the practice copy over the original. Slide the sheet until both registration crosses line up. Watch the last stroke.',
    end:'The first strokes disappear into each other. The last hook turns backwards. Kei rubs his thumb across it until the paper tears.',
    after:'The clerk says a hand can slip. Fine. How does it slip the same way on six different pages?'
  },
  nightRoom:{
    name:'Dormitory',student:'Yui',desk:'supper',course:'Night watch',wall:'#342f45',
    gate:[4.54,9.57,1.46,.45],back:[4.54,8.8],
    intro:'The bed by the shelf is yours. Leave your register slip under the cup so you remember it in the morning. We take turns staying up. Last week someone called roll under the floor. One of the first years answered in his sleep.',
    offer:'Take the first watch',reply:'Yui hands you a cup. The tea is stone cold. “Wake me if you hear my name.”',
    solo:'Sit up together',other:'You split the last rice cake. For a while the loudest sound in the room is the two of you chewing.',
    lesson:'We practise the night signal on these cups. Repeat the four notes in order. The last knock comes from under the boards. Leave it unanswered.',
    end:'Four clean notes. The fifth comes again, further away. Under the next bed, someone draws a long breath.',
    after:'I slept an hour. Best I’ve had since I got here. Did it call for me?'
  }
};
export function campusLayout(key){
  const c=wings[key],pieces=[[c.desk,7,4.7,3,1.55,{act:{k:'Practice',sub:c.course,do:'course',course:key}}]];
  for(const x of [2.35,11.65]){
    pieces.push(['shelf',x,1,3,.92,{}]);
    if(key==='nightRoom')pieces.push(['quilt',x,5.3,2.05,2.77,{}]);
    else for(const z of [3.6,7.3])pieces.push([c.desk,x,z,2.85,1.36,{}]);
  }
  pieces.push([key==='wardLab'?'orrery':'shelf',7,1.32, key==='wardLab'?1.98:3,key==='wardLab'?1.98:.92,{}]);
  return {name:c.name,campus:c,chapter:key,pieces,people:[],acc:'#cf98aa',wall:c.wall,floor:key==='wardLab'?'marble':'wood'};
}

export function campusScene(room,talk){
  const {chapter:key,campus:c,house}=room.L,h=house.college;
  const id=talk?'meet_'+key:key,friend=h['meet_'+key];
  const subject=talk?house.people[0]:{x:7,z:4.7};
  const shot={id,at:{x:room.x+subject.x,y:room.y+subject.z},yaw:talk?.65:.26,dist:talk?3.1:4.1,pitch:talk?.28:.52,y:1.06,snap:true};
  const line=text=>['study',c.student,text];
  if(!talk)return {id,roomShot:shot,lines:[line(c.lesson),['study',c.course,c.end]],action:'Leave the bench'};
  if(friend)return {id,roomShot:shot,lines:[line(h[key]?c.after:friend==='help'?c.reply:c.other)],action:'Stay a moment'};
  return {id,roomShot:shot,lines:[line(c.intro)],reply:value=>line(value==='help'?c.reply:c.other),action:'Back to class',choices:[['help',c.offer],['listen',c.solo]]};
}
