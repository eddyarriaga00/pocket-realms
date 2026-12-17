import {writeFileSync} from 'node:fs';
import {scenes,inquiries} from '../js/eclipse/script.js';

const direction=[
  'Begin beside the fire as Elias helps tie a boot. Follow his hand to the bridges. Cut to the war at the first mention of the mine burning. Return to the kitchen for the question about Mother.',
  'Keep the camera close enough to see the salt on the father’s sleeve. Let the different bells scatter in stereo. Stay on the child as the last two lights go out. We never see the pursuers.',
  'Repeat the kitchen framing at four ages. The stool gets shorter, the child taller. Let Elias lose the argument about the rent with dignity. His hands do not shake until the next scene.',
  'Play the first three lines like the thousandth version of the same joke. Each knock is a little closer to the microphone. Cut all music before the river story. Stay outside the house after the jump.',
  'The empty chair gets half the frame. The second cup is poured automatically. Hold long enough for the player to see what the child has done before they pour it back.',
  'Two dark planes meet on a hairline of white. The cut reaches the rock before the monster reacts. No explosion. Sound arrives a fraction late. The private window is silent and casts no light.',
  'A fixed view of the door marks the passage of winter. Light the study pages with the same lamp as the opening notebook. The player may stay at twelve, train or leave.',
  'Keep the glassback’s old scar visible. On the bridge branch, hold on the broken anchor. On the straps branch, follow one pale root down the cliff. Use the same camera height as the first encounter.',
  'Give Elena time to do the arithmetic. Daniel has already counted the chairs. He offers the ticket only after she looks up.',
  'Six places at a table for four. The sixth place is an upturned crate with a cushion. Let the refrigerator motor swallow the sound of Daniel crying over the form.',
  'Track the history notebook across three school years. Amelia’s handwriting gradually gives way to the player’s. The small envelope stays in the same jar above the sink.',
  'No boss music. Let the pen scratch and the clock tick. Sen writes down what the applicant asks for before looking at the answer sheet.',
  'Cut between the empty corridor and the crowded kitchen. The moment the call ends, return to the camera position from scene four. Let the audience count the marks.',
  'Follow the last student down one flight. Reverse direction as Mara climbs back up. Stay close to the floor for the arrival of the bird.',
  'Hold the horizon level as the kitchen turns upside down. Let the ticking spoon set the pace until Niko interrupts the count.',
  'Let the reunion play in the rain. Carry the sound of the first wingbeat into the call home. End on the sixth plate.'
];
const sections=[`# Pocket Realms · Eclipse
## Opening screenplay · Draft 3

The Lost Forest of Magic, the Arlen home and the first day at Aetheris. This is the complete dialogue for the interactive preview. The camera, sound and performance directions describe a future cinematic production. The preview uses still illustrations and text.

### Performance notes

- **The child** counts exits, measures danger and answers precisely. At twelve, a question can sound like a challenge. At fifteen, helping someone is easier than thanking them. At eighteen, the longest answers concern the safety of strangers.
- **Elias Veyr** is a human archmage in exile. He fears the breach and knows the cost of holding it shut. Never play his last scene as a riddle. His death is final.
- **Mother and Father** have rehearsed this handoff. Their last disagreement is about what their baby will need to sleep.
- **Daniel Arlen** uses humor to give everyone a moment to recover. His leg injury changes what jobs he can accept.
- **Elena Arlen** is a healer. She does the arithmetic out loud and never promises money she hasn’t got.
- **Amelia** loves an argument with a source. **Leo** collects stories to tell at school. **Lily** wants someone who has never heard hers.
- **Examiner Sen** gives the same time to every candidate. The pause after the first answer is an invitation to think again.
- **The private window** belongs to the protagonist alone. No one else speaks its lines or looks toward it. It presents a universal law and has no agenda.

### Continuity

The parents’ deaths and Elias’s sacrifice stand. The gods cannot identify the child. Twenty percent of humanity awakens. Eclipse is a lethal black-and-white cutting affinity with no predetermined limit. The exam changes marks and future witnesses. The scholarship is always earned. The forest route or family debt changes permanently according to the rescue.

The wars, school and family names, the glassback, Sen and room 306 are draft details. The future open world should remember deaths, broken routes, relationships and choices of allegiance. Plans for criminal, civic, business and political power remain outside this opening.

## Screenplay`];
const flags={}, options={};
const line=([name,text])=>'**'+name+'**  '+text;
for(const [i,scene] of scenes.entries()){
  sections.push('### '+(i+1)+'. '+scene.title, '*'+scene.time+'*', '> '+direction[i]);
  for(const [j,beat] of scene.beats.entries()){
    const topics=inquiries[i+'.'+j];
    if(topics)sections.push('**Optional questions**\n\n'+topics.map(([q,name,words])=>'- *'+q+'* — '+line([name,words])).join('\n'));
    if(beat.key){
      options[beat.key]=beat.options;
      flags[beat.key]=beat.options[0][1];
      sections.push('**Player choice**\n\n'+beat.options.map(([label])=>'- '+label).join('\n'));
    }else if(beat.jump){
      sections.push('*Wait for the player to advance to age '+beat.jump+'.'+(beat.jump===15?' Offer repeatable north trail hunts here.':'')+'*');
    }else if(beat.cut){
      sections.push(beat.cut==='cord'?'*Wait for a rising slash or the button. Keep the player’s level intact.*':'*Hold on the incoming lash. Let the player trace a rising cut or use the accessible button. Never kill the player for a missed gesture.*');
    }else if(typeof beat==='function'){
      const reads=new Set();
      beat(new Proxy(flags,{get:(obj,k)=>{reads.add(k);return obj[k];}}));
      if(reads.size!==1)throw Error('Update branch export for scene '+i);
      const [k]=reads;
      sections.push(options[k].map(([label,v])=>'- *'+label+'* — '+line(beat({...flags,[k]:v}))).join('\n'));
    }else sections.push(line(beat));
  }
}
writeFileSync(new URL('../docs/ECLIPSE.md',import.meta.url),sections.join('\n\n')+'\n');
