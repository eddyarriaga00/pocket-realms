import {gardenTips} from './eclipse/spire-garden.js';
import {glassTips} from './eclipse/glassreach.js';
import {harbourTips} from './eclipse/tidewood.js';
import {outpostDesk,houses as kilnNames,fitKilnRoom,kilnTips} from './eclipse/kiln-rooms.js';
import {populate,tickHouse,houseActions,houseHint,houseTarget,interact} from './eclipse/household.js';
import {chapterLayout,pillowPending} from './eclipse/interiors.js';
import {lodgingRoom,lodgingName} from './eclipse/lodgings.js';
import {loft} from './eclipse/sunwheel.js';
import {walkable} from './walk-doors.js';
import {cottageSite} from './eclipse/cottage-place.js';
import {buildingDoor} from './footprints.js';
import { N } from './world.js';
// Every building downtown opens its doors. The Agency, the Hotel, the Workshop, the Academy, the Library, the Hospital,
// the Police station and the pump house under the water tower, and the five shops on the side streets (a café, a
// boutique, an arcade, a gym and a ramen bar), each a furnished room you walk into, with staff behind the counter,
// people about, and things to do: take jobs at the Agency reception, read in the Library stacks, get patched up in a
// hospital bed, order at the counter, try on clothes, play the cabinets, train. One room at a time is moored out in a
// far sea corner of the island (like the Aozora Mart); the door puts you back on the street where you came in.
export const RW = 14, RH = 10, RDOOR = 7;
// a layout: name, floor and wall look, pieces [type, x, y, w, d, opts] (centre, size, in tiles), and people
// opts: walk (not solid), act { k, sub, do } (what you can do there), col, rot, wall (on the north wall), n (count)
const L = {
  cottage:{name:'Coast cottage',sub:'Search the pantry, fridge and drawers',floor:'wood',wall:'#f3e9d5',acc:'#48beae',people:[],
    clutter:['cup','plate','book'], pieces:[
      ['coldcase',1.35,.83,1.35,.9,{}],['cupboard',3.48,.8,2.38,.83,{}],
      ['counter',5.94,.8,2.25,.8,{col:'#426b76',bare:true}],
      ['bulbs',3.8,2.15,0,0,{walk:1,n:3,span:4}],
      ['rug',3.7,4.65,4.8,3.3,{walk:1,col:'#ad5362'}],
      ['table',3.65,4.5,2.2,1.12,{}],['chair',3.65,5.55,.55,.54,{}],
      ['chair',3.65,3.45,.55,.54,{rot:1}],
      ['sofa',2.4,8.2,3,.95,{col:'#427678',act:{k:'Sit',sub:'Window seat',do:'sit'}}],
      ['plant',.75,7.6,.65,.65,{}],['plant',8.65,.85,.7,.7,{}],
      ['hbed',11.7,1.95,2.45,3.1,{}],['crate',9.6,1.5,.84,.84,{}],
      ['desk',11.9,5.9,2.65,.95,{col:'#b97953',bare:true}],
      ['shelf',11.5,9.3,3.4,.55,{fill:'books'}],
      ['rug',10.8,5.3,4.4,3.4,{walk:1,col:'#537f8e'}],
      ['poster',11.7,.12,1.45,.15,{wall:1,text:'COAST'}]
    ]},
  guild: { name: 'Hunter Association', sub: 'Aozora branch', floor: 'marble', wall: '#e9edf5', acc: '#5fe0c8', clutter: ['cup', 'phone', 'book'], pieces: [
    ['counter', 7, 2.3, 5.2, 0.8, { col: '#2a3150', act: { k: 'Jobs', sub: 'Agency reception', do: 'guild' } }],
    ['board', 2.6, 0.12, 3.2, 0.2, { wall: 1, act: { k: 'Board', sub: 'Gate notices & jobs', do: 'guild' } }],
    ['screen', 11.4, 0.12, 3.2, 0.2, { wall: 1, text: 'HUNTER RANKINGS', act: { k: 'Rankings', sub: 'Where you stand', do: 'rank' } }],
    ['sofa', 2.4, 6.6, 2.8, 0.9, { col: '#3a4f7a', act: { k: 'Sit', sub: 'Lobby couch', do: 'sit' } }], ['table', 2.4, 5.3, 1.4, 0.7, { low: 1 }],
    ['sofa', 11.6, 6.6, 2.8, 0.9, { col: '#3a4f7a', act: { k: 'Sit', sub: 'Lobby couch', do: 'sit' } }], ['table', 11.6, 5.3, 1.4, 0.7, { low: 1 }],
    ['rug', 7, 5.6, 4.5, 3, { walk: 1, col: '#5fe0c8' }], ['plant', 0.6, 9.2, 0.6, 0.6, {}], ['plant', 13.4, 9.2, 0.6, 0.6, {}], ['pillar', 4.2, 4.3, 0.5, 0.5, {}], ['pillar', 9.8, 4.3, 0.5, 0.5, {}],
    ['logo', 7, 0.12, 3, 0.2, { wall: 1, text: 'HUNTER ASSOCIATION' }],
    ['fridge', 13.4, 2.1, 0.9, 0.7, { glass: 1, text: 'DRINKS' }], ['tv', 0.12, 4.0, 0.2, 1.6, { side: 'w', wall: 1, show: 'news' }], ['poster', 13.88, 3.6, 0.2, 0.7, { side: 'e', wall: 1, kind: 'anime' }], ['poster', 13.88, 7.8, 0.2, 0.7, { side: 'e', wall: 1, kind: 'map' }], ['bulbs', 7, 5.6, 0, 0, { walk: 1, n: 3, span: 1.5, shade: '#2a3150' }]],
    people: [['Receptionist Aya', 7, 1.4, 0, { hair: 'ink', style: 'bob' }, { shirt: '#ffffff', coat: '#2a3150', trim: '#5fe0c8' }, ['Welcome, hunter. Jobs are posted at the desk.', 'Gates only open outside the city. Stay sharp out there.']],
      ['Hunter Ren', 10.8, 4.9, 2.2, { hair: 'silver', style: 'spiky' }, { coat: '#3a2a6e' }, ['Heard an S-rank cleared a Gate solo last night.', 'Bring tonics. Always.']], ['Hunter Mio', 3.4, 4.6, -2.2, { hair: 'rose', style: 'ponytail' }, { coat: '#5a1f6e' }, ['Rift runs need a party. Want in?']]] },
  inn: { name: 'Hotel Aozora', sub: 'Rooms, lounge, a hot meal', floor: 'carpet', wall: '#f3ece4', acc: '#b57aff', clutter: ['cup', 'plate', 'phone'], counter: ['cup', 'bottle', 'phone'], pieces: [
    ['counter', 3.6, 2.2, 4, 0.8, { col: '#6a4a3a', act: { k: 'Check in', sub: 'A room and a hot meal', do: 'legacy:Rest' } }],
    ['counter', 11.3, 2.2, 4, 0.8, { col: '#2a2f3c', act: { k: 'Lounge', sub: 'Drinks & light meals', do: 'menu:bar' } }],
    ['elevator', 7.4, 0.12, 1.8, 0.2, { wall: 1, act: { k: 'Elevator', sub: 'Guest floors', do: 'line:Guest floors only. Your key card works on 4.' } }],
    ['chair', 2.2, 6.2, 0.9, 0.9, { col: '#8a5ad8', act: { k: 'Sit', sub: 'Armchair', do: 'sit' } }], ['chair', 4.4, 6.2, 0.9, 0.9, { col: '#8a5ad8', act: { k: 'Sit', sub: 'Armchair', do: 'sit' } }], ['table', 3.3, 6.2, 0.9, 0.9, { low: 1, round: 1 }],
    ['stool', 10, 3.3, 0.5, 0.5, {}], ['stool', 11.2, 3.3, 0.5, 0.5, {}], ['stool', 12.4, 3.3, 0.5, 0.5, {}],
    ['cart', 9.6, 7.4, 1, 0.6, { act: { k: 'Luggage', sub: 'Not yours', do: 'line:A bellhop waves you off. "Not yours, hunter."' } }], ['rug', 7, 5.8, 3.4, 4.6, { walk: 1, col: '#8a3a6a' }],
    ['plant', 0.6, 9.2, 0.6, 0.6, {}], ['plant', 13.4, 9.2, 0.6, 0.6, {}], ['plant', 6.2, 0.6, 0.5, 0.5, {}], ['logo', 3.6, 0.12, 3, 0.2, { wall: 1, text: 'HOTEL AOZORA' }],
    ['barshelf', 11.3, 0.12, 3.4, 0.2, { wall: 1, glow: '#3a2a6e' }], ['icemaker', 13.45, 0.65, 0.7, 0.65, {}], ['tv', 0.12, 6.2, 0.2, 1.5, { side: 'w', wall: 1, show: 'anime' }], ['bulbs', 3.3, 6.2, 0, 0, { walk: 1, n: 1, shade: '#b57aff' }], ['bulbs', 11.3, 3.1, 0, 0, { walk: 1, n: 3, span: 1.2, col: '#ffd6f2' }], ['poster', 13.88, 5.6, 0.2, 0.7, { side: 'e', wall: 1, kind: 'idol' }]],
    people: [['Concierge Sato', 3.6, 1.4, 0, { hair: 'silver', style: 'spiky' }, { shirt: '#ffffff', coat: '#3a2a4e', trim: '#b57aff' }, ['Welcome to Hotel Aozora. A room for the night?']],
      ['Bartender Kei', 11.3, 1.4, 0, { hair: 'ink', style: 'spiky' }, { shirt: '#ffffff', coat: '#16181f', trim: '#ff6ad5' }, ['Melon float? House special.']], ['Guest', 12.2, 6.8, -1.2, { hair: 'chestnut', style: 'long' }, { coat: '#c9d2e4' }, ['The view from floor 12 is unreal.']]] },
  smith: { name: 'Workshop', sub: 'Forge, tools, gear', floor: 'concrete', wall: '#c9cfd8', acc: '#ff8a5a', pieces: [
    ['forge', 2.4, 1.4, 2.6, 1.6, { act: { k: 'Forge', sub: 'Craft and upgrade', do: 'legacy:Forge' } }],
    ['bench', 7.2, 1.0, 3.6, 0.9, { act: { k: 'Workbench', sub: 'Craft and upgrade', do: 'legacy:Forge' } }], ['toolwall', 11.6, 0.12, 3.6, 0.2, { wall: 1 }],
    ['anvil', 4.6, 4.2, 0.9, 0.6, { act: { k: 'Anvil', sub: 'Hammer something', do: 'anvil' } }], ['shelf', 13.3, 4.8, 0.7, 3.4, { fill: 'parts' }], ['shelf', 0.6, 5.6, 0.7, 3, { fill: 'parts' }],
    ['bike', 9.6, 5.6, 2.4, 0.9, { act: { k: 'Motorbike', sub: 'Half rebuilt', do: 'line:Someone is rebuilding a Kaze 250 here. Nice.' } }], ['crate', 12.6, 8.8, 0.9, 0.9, {}], ['crate', 1.4, 8.8, 0.9, 0.9, {}], ['logo', 7, 0.12, 2.6, 0.2, { wall: 1, text: 'WORKSHOP' }],
    ['fridge', 13.4, 2.05, 0.8, 0.65, { col: '#c9d2e4' }], ['cables', 4.0, 2.7, 0, 0, { walk: 1, to: [2.6, 2.3], more: [[6.2, 1.6]] }], ['bulbs', 7, 4.6, 0, 0, { walk: 1, n: 3, span: 2, shade: '#2a2f3c' }], ['poster', 0.12, 2.9, 0.2, 0.7, { side: 'w', wall: 1, kind: 'band' }], ['shoes', 10.8, 9.3, 0.9, 0.3, { walk: 1 }]],
    people: [['Smith Goro', 5.4, 3.4, 2.4, { hair: 'chestnut', style: 'spiky' }, { shirt: '#3a4152', coat: '#5a4a3a', trim: '#ff8a5a', cap: '#2a2f3c' }, ['Bring me ore, I make you something sharp.', 'Mind the forge. It bites.']]] },
  school: { name: 'Aetheris College of Magic', sub: 'Lecture hall', floor: 'wood', wall: '#eef2e6', acc: '#7aa8ff', pieces: [
    ['chalkboard', 7, 0.12, 6, 0.2, { wall: 1, act: { k: 'Lectures', sub: 'The timetable', do: 'legacy:Academy' } }],
    ['desk', 7, 2.0, 2.2, 0.8, { col: '#a87a52', act: { k: 'Lectures', sub: 'Lecturer’s desk', do: 'legacy:Academy' } }],
    ...[3.6, 7, 10.4].flatMap(x => [4.4, 6.2, 8.0].map(y => ['sdesk', x, y, 1.3, 0.7, { act: { k: 'Sit', sub: 'Student desk', do: 'sit' } }])),
    ['locker', 0.45, 5.4, 0.7, 5, { col: '#7aa8ff' }], ['shelf', 13.5, 4.4, 0.7, 3, { fill: 'books' }], ['plant', 13.4, 9.2, 0.6, 0.6, {}],
    ['poster', 1.6, 0.12, 0.7, 0.2, { wall: 1, kind: 'study' }], ['poster', 12.4, 0.12, 0.7, 0.2, { wall: 1, kind: 'map' }], ['shoes', 12.0, 9.3, 1.6, 0.36, { rack: 1 }], ['tv', 13.88, 7.6, 0.2, 1.3, { side: 'e', wall: 1, show: 'anime' }]],
    people: [['Examiner Sen', 7.6, 1.2, 0, { hair: 'azure', style: 'long' }, { shirt: '#ffffff', coat: '#2a3f6e' }, ['The hall is open. Take a desk, or read the timetable on the board.']],
      ['Student', 3.6, 5.0, Math.PI, { hair: 'ink', style: 'twin' }, { shirt: '#ffffff', coat: '#2a3150' }, ['Is this on the test?']], ['Student', 10.4, 6.8, Math.PI, { hair: 'moss', style: 'spiky' }, { shirt: '#ffffff', coat: '#2a3150' }, ['zzz…']]] },
  library: { name: 'City Library', sub: 'Books, lore, quiet', floor: 'wood', wall: '#efe6da', acc: '#a77bff', clutter: ['book', 'cup', 'laptop', 'phone'], counter: ['book', 'cup', 'phone'], pieces: [
    ...[1.6, 3.6, 5.6].map(y => ['shelf', 3.2, y, 4.6, 0.55, { fill: 'books', act: { k: 'Read', sub: 'Browse the stacks', do: 'read' } }]),
    ['shelf', 0.45, 7.8, 0.7, 3.6, { fill: 'books', act: { k: 'Read', sub: 'Browse the stacks', do: 'read' } }],
    ['counter', 10.6, 1.8, 3.6, 0.8, { col: '#6a4a3a', act: { k: 'Librarian', sub: 'Study & borrow', do: 'legacy:Library' } }],
    ['table', 9.4, 6.0, 2.2, 1.1, { lamp: 1, act: { k: 'Study', sub: 'Reading table', do: 'legacy:Library' } }], ['table', 12.4, 6.0, 1.6, 1.1, { lamp: 1, act: { k: 'Study', sub: 'Reading table', do: 'legacy:Library' } }],
    ['chair', 9.0, 7.0, 0.6, 0.6, {}], ['chair', 9.9, 7.0, 0.6, 0.6, {}], ['chair', 12.4, 7.0, 0.6, 0.6, {}], ['rug', 11, 6.2, 5, 3, { walk: 1, col: '#5a4a8a' }], ['plant', 13.4, 9.2, 0.6, 0.6, {}], ['globe', 7.6, 8.6, 0.6, 0.6, { act: { k: 'Globe', sub: 'Spin it', do: 'line:You spin the globe. Your finger lands on… the sea, again.' } }],
    ['bulbs', 9.4, 6, 0, 0, { walk: 1, n: 2, span: 1, shade: '#3a5f4a' }], ['bulbs', 12.4, 6, 0, 0, { walk: 1, n: 1, shade: '#3a5f4a' }], ['poster', 13.88, 3.4, 0.2, 0.7, { side: 'e', wall: 1, kind: 'study' }], ['pc', 6.9, 0.7, 1.3, 0.7, { chair: '#5a4a8a' }]],
    people: [['Librarian Fumi', 10.6, 1.0, 0, { hair: 'silver', style: 'bob' }, { shirt: '#ffffff', coat: '#5a4a8a' }, ['Shh. Books on the left, study tables on the right.']], ['Reader', 12.4, 6.9, Math.PI, { hair: 'chestnut', style: 'ponytail' }, { coat: '#c9d2e4' }, ['…']]] },
  hospital: { name: 'Aozora General', sub: 'Treatment, pharmacy', floor: 'tile', wall: '#f2f6f8', acc: '#ff6a8a', clutter: ['cup', 'phone', 'book'], counter: ['cup', 'phone', 'book'], pieces: [
    ['counter', 5.2, 2.2, 4.4, 0.8, { col: '#e8eef8', act: { k: 'Reception', sub: 'Treatment & pharmacy', do: 'legacy:Hospital' } }],
    ...[1.8, 4.6, 7.4].map(y => ['hbed', 12.6, y, 1.2, 2.1, { act: { k: 'Lie down', sub: 'Full treatment · $20', do: 'bed' } }]), ...[3.2, 6.0].map(y => ['curtain', 12.6, y, 2.2, 0.1, {}]),
    ...[2.4, 3.4, 4.4, 5.4].map(x => ['chair', x, 6.6, 0.7, 0.7, { col: '#7ac0d8', act: { k: 'Sit', sub: 'Waiting room', do: 'sit' } }]),
    ['shelf', 0.45, 2.4, 0.7, 3.2, { fill: 'meds' }], ['vending', 8.8, 0.5, 1, 0.8, { act: { k: 'Vending', sub: 'A drink · $2', do: 'menu:vend' } }], ['plant', 0.6, 9.2, 0.6, 0.6, {}], ['logo', 5.2, 0.12, 3, 0.2, { wall: 1, text: '✚ AOZORA GENERAL' }],
    ['tv', 0.12, 6.0, 0.2, 1.4, { side: 'w', wall: 1, show: 'news' }], ['icemaker', 7.75, 0.45, 0.7, 0.6, {}], ['poster', 10.4, 0.12, 0.7, 0.2, { wall: 1, kind: 'safety' }], ['poster', 1.6, 0.12, 0.6, 0.2, { wall: 1, kind: 'safety' }], ['cables', 11.2, 1.0, 0, 0, { walk: 1, to: [12.0, 1.5], more: [[11.9, 4.3], [11.9, 7.1]] }]],
    people: [['Nurse Emi', 5.2, 1.4, 0, { hair: 'rose', style: 'bob' }, { shirt: '#ffffff', coat: '#ffffff', trim: '#ff6a8a' }, ['Hurt? Sign in here and we will patch you up.']],
      ['Dr. Kuro', 10.8, 4.6, -1.4, { hair: 'ink', style: 'spiky' }, { shirt: '#ffffff', coat: '#f4f6fa', trim: '#3a8fd8' }, ['Another Gate injury. Rest, fluids, no heroics.']], ['Patient', 3.4, 6.6, Math.PI, { hair: 'azure', style: 'spiky' }, { coat: '#8fd3ff' }, ['Been waiting an hour…']]] },
  police: { name: 'Aozora Police', sub: 'Bounty desk', floor: 'tile', wall: '#e6ebf2', acc: '#3de8ff', clutter: ['cup', 'phone', 'book'], desk: ['cup', 'phone', 'book', 'can'], pieces: [
    ['counter', 5.4, 2.6, 4.6, 0.8, { col: '#2a3f6e', act: { k: 'Front desk', sub: 'Bounties', do: 'legacy:Police' } }],
    ['board', 2.6, 0.12, 3.4, 0.2, { wall: 1, wanted: 1, act: { k: 'Wanted', sub: 'Bounty board', do: 'legacy:Police' } }],
    ['cell', 11.9, 2.3, 3.6, 4.2, { act: { k: 'Holding cell', sub: 'Empty, for now', do: 'line:The cell is empty. The bench inside looks very uncomfortable.' } }],
    ['desk', 3.0, 6.2, 1.8, 0.8, { pc: 1, act: { k: 'Computer', sub: 'Case files', do: 'line:CASE FILE: Aozora Mart robberies. Suspect: unknown. (For now.)' } }], ['desk', 6.4, 6.2, 1.8, 0.8, { pc: 1 }],
    ['chair', 3.0, 7.0, 0.6, 0.6, {}], ['chair', 6.4, 7.0, 0.6, 0.6, {}], ['shelf', 13.5, 7.6, 0.7, 3, { fill: 'files' }], ['plant', 0.6, 9.2, 0.6, 0.6, {}], ['logo', 7.6, 0.12, 2.6, 0.2, { wall: 1, text: 'POLICE' }],
    ['tv', 8.8, 0.12, 1.4, 0.2, { wall: 1, show: 'cctv' }], ['poster', 0.12, 4.0, 0.2, 0.6, { side: 'w', wall: 1, kind: 'wanted' }], ['poster', 0.12, 4.9, 0.2, 0.6, { side: 'w', wall: 1, kind: 'wanted' }], ['cables', 4.7, 6.7, 0, 0, { walk: 1, to: [3.6, 6.3], more: [[5.9, 6.3]] }]],
    people: [['Sgt. Mori', 5.4, 1.8, 0, { hair: 'ink', style: 'spiky' }, { shirt: '#2a3f6e', coat: '#2a3f6e', cap: '#1c2440', trim: '#e8eef8' }, ['Bounties are on the board. Bring them in, get paid.']],
      ['Officer Tan', 6.4, 7.0, Math.PI, { hair: 'chestnut', style: 'spiky' }, { shirt: '#2a3f6e', coat: '#2a3f6e', cap: '#1c2440' }, ['Paperwork. Always paperwork.']]] },
  tower: { name: 'Pump House', sub: 'Under the water tower', floor: 'concrete', wall: '#b9c0cc', acc: '#5fe0c8', pieces: [
    ['tank', 3.0, 3.0, 3.2, 3.2, {}], ['tank', 3.0, 7.2, 2.4, 2.4, {}], ['pipes', 8.5, 0.12, 6, 0.2, { wall: 1 }],
    ['panel', 10.6, 1.0, 2.4, 0.7, { act: { k: 'Control panel', sub: 'Check the pressure', do: 'valve' } }], ['pump', 10.4, 5.4, 2, 1.4, {}],
    ['crate', 12.8, 8.6, 1, 1, { act: { k: 'Toolbox', sub: 'Have a look', do: 'search' } }], ['crate', 12.8, 7.4, 0.9, 0.9, {}], ['logo', 10.6, 0.12, 2.4, 0.2, { wall: 1, text: 'AOZORA WATER' }],
    ['cables', 8.0, 7.6, 0, 0, { walk: 1, to: [10.2, 6.2], more: [[4.4, 7.6], [10.4, 1.5]] }], ['bulbs', 8.6, 4.4, 0, 0, { walk: 1, n: 2, span: 2, shade: '#2a2f3c' }], ['poster', 13.88, 3.4, 0.2, 0.7, { side: 'e', wall: 1, kind: 'safety' }]],
    people: [['Engineer Daichi', 8.6, 3.4, 1.8, { hair: 'chestnut', style: 'spiky' }, { shirt: '#3a4152', coat: '#1f5f8a', cap: '#5fe0c8' }, ['Pressure is fine. Mostly.', 'This tower feeds half of downtown.']]] },
  cafe: { name: 'Café Hoshi', sub: 'Coffee, cake, a window seat', floor: 'check', wall: '#f6ede2', acc: '#ff9ab8', clutter: ['cup', 'plate', 'phone', 'laptop', 'cup', 'plate'], counter: ['cup', 'plate'], pieces: [
    ['counter', 10.6, 2.0, 5, 0.9, { col: '#f4f1ea', act: { k: 'Order', sub: 'Coffee & cake', do: 'menu:cafe' } }], ['case', 10.6, 3.0, 2.6, 0.6, { act: { k: 'Order', sub: 'Cake case', do: 'menu:cafe' } }],
    ['espresso', 12.6, 0.5, 1.2, 0.6, {}], ['logo', 8.0, 0.12, 2.0, 0.2, { wall: 1, text: 'STAFF', act: { k: 'Work a shift', sub: 'Café Hoshi staff · paid', do: 'shift' } }], ['menuboard', 10.6, 0.12, 3.6, 0.2, { wall: 1, text: 'CAFÉ HOSHI' }],
    ...[[2.6, 3.2], [2.6, 6.4], [5.8, 4.8], [5.8, 8.0]].map(([x, y]) => ['table', x, y, 1.0, 1.0, { round: 1, chairs: 2, act: { k: 'Sit', sub: 'Window table', do: 'sit' } }]),
    ['plant', 0.6, 0.6, 0.6, 0.6, {}], ['plant', 13.4, 9.2, 0.6, 0.6, {}], ['rug', 4.2, 5.6, 5, 6.4, { walk: 1, col: '#ffd6e0' }],
    ['fridge', 8.0, 0.5, 0.9, 0.6, { glass: 1, text: 'DRINKS', sign: '#ff9ab8', col: '#f4f1ea' }], ['icemaker', 9.2, 0.45, 0.7, 0.6, {}], ['bulbs', 2.6, 3.2, 0, 0, { walk: 1, n: 1, shade: '#ff9ab8' }], ['bulbs', 2.6, 6.4, 0, 0, { walk: 1, n: 1, shade: '#ff9ab8' }], ['bulbs', 5.8, 4.8, 0, 0, { walk: 1, n: 1, shade: '#ff9ab8' }], ['bulbs', 5.8, 8, 0, 0, { walk: 1, n: 1, shade: '#ff9ab8' }], ['poster', 0.12, 4.8, 0.2, 0.6, { side: 'w', wall: 1, kind: 'anime' }]],
    people: [['Barista Hoshi', 10.6, 1.2, 0, { hair: 'rose', style: 'ponytail' }, { shirt: '#ffffff', coat: '#6a4a3a', trim: '#ff9ab8' }, ['Welcome to Hoshi! Strawberry shortcake is fresh.']],
      ['Customer', 2.6, 3.9, Math.PI, { hair: 'ink', style: 'long' }, { coat: '#c99aff' }, ['This latte art is a cat. A CAT.']], ['Customer', 5.8, 8.7, Math.PI, { hair: 'silver', style: 'spiky' }, { coat: '#2a3150' }, ['…typing on a laptop, very focused…']]] },
  boutique: { name: 'Mode Aozora', sub: 'Clothes, a mirror, a new look', floor: 'wood', wall: '#f7f2f6', acc: '#ff6ad5', counter: ['phone', 'cup', 'vape'], pieces: [
    ...[[3, 2.4], [3, 5.2], [7.2, 3.8]].map(([x, y]) => ['rack', x, y, 2.6, 0.6, { act: { k: 'Try on', sub: 'The racks', do: 'wardrobe' } }]),
    ['mirror', 0.12, 7.2, 0.2, 1.8, { act: { k: 'Mirror', sub: 'Change your look', do: 'wardrobe' } }], ['counter', 11.6, 2.0, 3.6, 0.8, { col: '#2a2f3c', act: { k: 'Cashier', sub: 'Styling advice', do: 'line:"That coat? Iconic. Try the wardrobe at home too."' } }],
    ['mannequin', 6.0, 7.6, 0.6, 0.6, { col: '#ff6ad5' }], ['mannequin', 8.4, 7.6, 0.6, 0.6, { col: '#5fe0c8' }], ['shelf', 13.5, 6.4, 0.7, 3, { fill: 'clothes' }], ['rug', 7, 7.4, 4, 2, { walk: 1, col: '#ff9ab8' }], ['logo', 7, 0.12, 3, 0.2, { wall: 1, text: 'MODE AOZORA' }],
    ['shoes', 0.4, 3.6, 0.36, 2.4, { side: 'w', rack: 1 }], ['shoes', 6.0, 8.15, 0.6, 0.3, { walk: 1 }], ['shoes', 8.4, 8.15, 0.6, 0.3, { walk: 1 }], ['poster', 1.6, 0.12, 0.7, 0.2, { wall: 1, kind: 'sale' }], ['poster', 9.2, 0.12, 0.7, 0.2, { wall: 1, kind: 'idol' }], ['bulbs', 3.0, 3.8, 0, 0, { walk: 1, n: 3, span: 1.1 }]],
    people: [['Stylist Rio', 11.6, 1.2, 0, { hair: 'azure', style: 'twin' }, { shirt: '#16181f', coat: '#ff6ad5' }, ['Everything on the racks, try it on. Free, darling.']], ['Shopper', 3.0, 3.4, 0, { hair: 'chestnut', style: 'bob' }, { coat: '#ff9ab8' }, ['Pink or teal… pink or teal…']]] },
  arcade: { name: 'Neon Arcade', sub: 'Cabinets, claw machines, prizes', floor: 'dark', wall: '#1c2034', acc: '#ff6ad5', dark: 1, clutter: ['can', 'vape', 'phone'], counter: ['can', 'vape', 'phone'], pieces: [
    ...[1.4, 3.0, 4.6, 6.2].map(x => ['cabinet', x, 1.0, 1.1, 0.9, { act: { k: 'Play', sub: 'Neon Beat cabinet', do: 'beat' } }]),
    ...[1.4, 3.0, 4.6].map(x => ['cabinet', x, 5.2, 1.1, 0.9, { rot: 1, act: { k: 'Play', sub: 'Neon Beat cabinet', do: 'beat' } }]),
    ...[9.4, 11.0].map(x => ['claw', x, 1.1, 1.2, 1.2, { act: { k: 'Claw machine', sub: '$1 a go', do: 'claw' } }]),
    ['counter', 11.6, 6.2, 3.6, 0.8, { col: '#2a1f4e', act: { k: 'Prizes', sub: 'Your plushies', do: 'prizes' } }], ['shelf', 13.5, 8.0, 0.7, 2.6, { fill: 'plush' }], ['logo', 7.6, 0.12, 3, 0.2, { wall: 1, text: 'NEON ARCADE' }],
    ['fridge', 13.4, 2.7, 0.8, 0.7, { glass: 1, col: '#1c2034', sign: '#ff6ad5', text: 'ENERGY' }], ['cables', 3.8, 2.2, 0, 0, { walk: 1, col: '#2a2f3c', to: [1.4, 1.5], more: [[3.0, 1.5], [4.6, 1.5], [6.2, 1.5]] }], ['cables', 3.8, 4.2, 0, 0, { walk: 1, col: '#2a2f3c', strip: false, to: [1.4, 4.7], more: [[3.0, 4.7], [4.6, 4.7], [3.8, 2.2]] }], ['poster', 8.0, 0.12, 0.7, 0.2, { wall: 1, kind: 'anime' }], ['poster', 13.88, 4.4, 0.2, 0.7, { side: 'e', wall: 1, kind: 'band' }], ['tv', 0.12, 3.1, 0.2, 1.3, { side: 'w', wall: 1, show: 'game' }]],
    people: [['Attendant Jin', 11.6, 5.4, 0, { hair: 'moss', style: 'spiky' }, { shirt: '#16181f', coat: '#5a3ad8', trim: '#ff6ad5', cap: '#ff6ad5' }, ['High score wins a plush. Claw machine is $1.']],
      ['Gamer', 3.0, 1.9, Math.PI, { hair: 'ink', style: 'spiky' }, { coat: '#2a3150' }, ['One more try. ONE more.']], ['Gamer', 4.6, 6.1, 0, { hair: 'rose', style: 'twin' }, { coat: '#ff6ad5' }, ['Full combo!!']]] },
  gym: { name: 'Iron Lotus Gym', sub: 'Train hard, hunter', floor: 'rubber', wall: '#d8dee7', acc: '#5fe0c8', counter: ['bottle', 'can', 'phone'], pieces: [
    ...[2.0, 4.0, 6.0].map(x => ['treadmill', x, 1.2, 1.0, 1.9, { act: { k: 'Run', sub: 'Treadmill · $5 day pass', do: 'train' } }]),
    ['weights', 10.4, 1.4, 2.6, 1.2, { act: { k: 'Lift', sub: 'Bench press · $5 day pass', do: 'train' } }], ['rack', 13.4, 4.2, 0.7, 3, { dumbbells: 1 }],
    ['bag', 9.4, 6.2, 0.7, 0.7, { act: { k: 'Punch', sub: 'Heavy bag', do: 'punch' } }], ['mat', 4, 6.6, 5, 3.4, { walk: 1, col: '#3ab8a8' }], ['mirror', 0.12, 6.6, 0.2, 3, {}],
    ['counter', 11.8, 8.4, 3.2, 0.7, { col: '#2a2f3c', act: { k: 'Front desk', sub: 'Day pass · $5', do: 'train' } }], ['logo', 8.4, 0.12, 3, 0.2, { wall: 1, text: 'IRON LOTUS' }],
    ['fridge', 13.4, 6.6, 0.8, 0.65, { glass: 1, text: 'PROTEIN', sign: '#5fe0c8' }], ['tv', 8.0, 0.12, 1.6, 0.2, { wall: 1, show: 'music' }], ['poster', 12.6, 0.12, 0.6, 0.2, { wall: 1, kind: 'gym' }], ['shoes', 1.4, 9.3, 1.6, 0.36, { rack: 1 }]],
    people: [['Coach Ryu', 10.4, 3.0, Math.PI, { hair: 'ink', style: 'spiky' }, { shirt: '#16181f', coat: '#16181f', trim: '#5fe0c8' }, ['Day pass is five bucks. Your legs will hate you.']], ['Member', 4.0, 1.4, Math.PI, { hair: 'moss', style: 'ponytail' }, { shirt: '#ff6ad5', coat: '#2a2f3c' }, ['Kilometre ten…']]] },
  ramen: { name: 'Ramen Kaze', sub: 'Broth since 1987', floor: 'wood', wall: '#efe2cf', acc: '#ff8a5a', clutter: ['plate', 'cup', 'bottle', 'phone'], counter: ['plate', 'cup', 'bottle'], pieces: [
    ['counter', 7, 2.4, 10, 0.8, { col: '#a87a52', act: { k: 'Order', sub: 'At the counter', do: 'menu:ramen' } }], ['kitchen', 7, 0.6, 10, 0.9, {}],
    ...[3, 4.5, 6, 7.5, 9, 10.5].map(x => ['stool', x, 3.4, 0.5, 0.5, {}]),
    ...[[3, 6.6], [7, 6.6], [11, 6.6]].map(([x, y]) => ['table', x, y, 1.6, 1.0, { chairs: 2, act: { k: 'Order', sub: 'Table service', do: 'menu:ramen' } }]),
    ['noren', 7, 9.6, 2.4, 0.1, { walk: 1 }], ['lantern', 1.2, 0.12, 0.6, 0.2, { wall: 1 }], ['lantern', 12.8, 0.12, 0.6, 0.2, { wall: 1 }], ['menuboard', 7, 0.12, 4, 0.2, { wall: 1, text: 'RAMEN KAZE · 風' }],
    ['fridge', 13.3, 1.1, 0.8, 0.7, { glass: 1, col: '#2a1a14', sign: '#ff8a5a', text: 'DRINKS' }], ['tv', 0.12, 5.0, 0.2, 1.3, { side: 'w', wall: 1, show: 'anime' }], ['poster', 13.88, 5.6, 0.2, 0.7, { side: 'e', wall: 1, kind: 'ramen' }], ['bulbs', 7, 6.6, 0, 0, { walk: 1, n: 3, span: 4, shade: '#ff8a5a' }]],
    people: [['Chef Kaze', 7, 1.4, 0, { hair: 'silver', style: 'spiky' }, { shirt: '#ffffff', coat: '#ffffff', trim: '#ff8a5a', cap: '#ffffff' }, ['Irasshai! Shoyu or spicy miso?']], ['Diner', 4.5, 3.5, 0, { hair: 'chestnut', style: 'spiky' }, { coat: '#3a4f7a' }, ['*slurp*']], ['Diner', 11, 7.2, Math.PI, { hair: 'azure', style: 'long' }, { coat: '#c99aff' }, ['Best gyoza in Aozora.']]] },
  club: { name: 'Neon Club', sub: 'After dark: DJ, dance floor, bar', floor: 'dark', wall: '#16182a', acc: '#b57aff', dark: 1, clutter: ['bottle', 'vape', 'can', 'phone', 'cup'], counter: ['bottle', 'can', 'vape'], pieces: [
    ['dfloor', 7, 5.2, 6, 4, { walk: 1, act: { k: 'Dance', sub: 'Hit the floor', do: 'dance' } }], ['discoball', 7, 5.2, 0.5, 0.5, { walk: 1 }],
    ['dj', 7, 1.4, 4, 1.0, { act: { k: 'Request', sub: 'Ask DJ Kira for a track', do: 'dj' } }], ['speaker', 4.2, 1.1, 1, 1, {}], ['speaker', 9.8, 1.1, 1, 1, {}],
    ['counter', 12.4, 5.4, 1.0, 4.4, { col: '#2a1f4e', act: { k: 'Bar', sub: 'Drinks & late bites', do: 'menu:club' } }], ['stool', 11.4, 4.2, 0.5, 0.5, {}], ['stool', 11.4, 5.4, 0.5, 0.5, {}], ['stool', 11.4, 6.6, 0.5, 0.5, {}],
    ['sofa', 1.5, 3.4, 1.0, 2.6, { col: '#5a3ad8', rot: 0, side: 1, act: { k: 'Sit', sub: 'VIP booth', do: 'sit' } }], ['table', 2.6, 3.4, 0.8, 0.8, { low: 1, round: 1 }],
    ['sofa', 1.5, 7.4, 1.0, 2.6, { col: '#5a3ad8', side: 1, act: { k: 'Sit', sub: 'VIP booth', do: 'sit' } }], ['table', 2.6, 7.4, 0.8, 0.8, { low: 1, round: 1 }],
    ['speaker', 0.7, 9.2, 0.9, 0.9, {}], ['speaker', 13.3, 9.2, 0.9, 0.9, {}], ['logo', 7, 0.12, 3.4, 0.2, { wall: 1, text: 'NEON CLUB' }],
    ['barshelf', 13.88, 5.4, 0.2, 3.6, { side: 'e', wall: 1, glow: '#3a1f5a' }], ['icemaker', 13.5, 8.1, 0.65, 0.75, { side: 'e' }], ['cables', 5.6, 1.9, 0, 0, { walk: 1, to: [4.2, 1.6], more: [[9.8, 1.6], [0.7, 8.8], [13.3, 8.8]] }], ['poster', 1.6, 0.12, 0.7, 0.2, { wall: 1, kind: 'club' }], ['poster', 12.4, 0.12, 0.7, 0.2, { wall: 1, kind: 'band' }]],
    people: [['DJ Kira', 7, 0.75, 0, { hair: 'rose', style: 'twin' }, { shirt: '#16181f', coat: '#16181f', trim: '#b57aff', dance: 1 }, ['This next one is for the hunters! 🎧', 'Request something, I take requests.']],
      ['Bartender Sora', 13.2, 5.4, -Math.PI / 2, { hair: 'ink', style: 'spiky' }, { shirt: '#ffffff', coat: '#16181f', trim: '#ff6ad5' }, ['Neon Fizz? It glows. Mostly safe.']],
      ['Dancer', 5.6, 4.6, 0.6, { hair: 'azure', style: 'long' }, { coat: '#ff6ad5', dance: 1 }, ['Woooo!']], ['Dancer', 8.4, 4.4, -0.6, { hair: 'silver', style: 'spiky' }, { coat: '#3a2a6e', dance: 1 }, ['This DJ goes HARD.']],
      ['Dancer', 6.6, 6.4, 2.6, { hair: 'moss', style: 'ponytail' }, { coat: '#5fe0c8', dance: 1 }, ['Dance with us!']], ['Dancer', 8.6, 6.2, -2.4, { hair: 'chestnut', style: 'bob' }, { coat: '#c99aff', dance: 1 }, ['♪ ♪ ♪']],
      ['Clubber', 2.6, 4.3, Math.PI, { hair: 'ink', style: 'wild' }, { coat: '#2a3150' }, ['VIP life.']]] },
};
export const LAYOUTS = L;
const SHOPS = ['cafe', 'boutique', 'arcade', 'gym', 'ramen'];
const MENUS = {
  kiln:['The Red Clay Inn',[['tea','Ginger tea','♨',2,{w:40},'Warm 40'],['broth','Bone broth','♨',3,{h:20},'Heal 20'],['rye','Hearth loaf','✦',6,{f:50,h:15},'Food 50, heal 15']]],
  pear:['The Spare Chair',[['tea','Pear tea','♨',2,{w:40},'Warm 40'],['broth','Bean soup','♨',3,{h:20},'Heal 20'],['rye','Hearth loaf','✦',6,{f:50,h:15},'Food 50, heal 15']]],
  star:['The Crooked Star',[['tea','Clove tea','♨',2,{w:40},'Warm 40'],['broth','Turnip broth','♨',3,{h:20},'Heal 20'],['rye','Hearth loaf','✦',6,{f:50,h:15},'Food 50, heal 15']]],
  heron:['The Blue Heron',[['tea','Mint tea','♨',2,{w:40},'Warm 40'],['broth','Fish broth','♨',3,{h:20},'Heal 20'],['rye','Hearth loaf','✦',6,{f:50,h:15},'Food 50, heal 15']]],
  water:['The Burn Ward',[['mint','Mint water','♧',2,{h:22},'Heal 22'],['water','Spring water','◊',2,{h:14,s:1},'Heal 14, stamina']]],
  cafe: ['Café Hoshi', [['latte', 'Latte', '☕', 3, { s: 1, w: 20 }, 'Full stamina, warm'], ['matcha', 'Matcha Latte', '🍵', 3, { h: 15, w: 20 }, 'Heal 15, warm'], ['cake', 'Strawberry Shortcake', '🍰', 4, { f: 25, h: 10 }, 'Food 25, heal 10'], ['donut', 'Sakura Donut', '🍩', 3, { f: 30 }, 'Food 30']]],
  bar: ['Hotel Lounge', [['tea', 'Hot Tea', '🫖', 2, { w: 40 }, 'Warms you right up'], ['float', 'Melon Float', '🥤', 3, { h: 20 }, 'Heal 20'], ['club', 'Club Sandwich', '🥪', 6, { f: 50, h: 15 }, 'Food 50, heal 15']]],
  ramen: ['Ramen Kaze', [['shoyu', 'Shoyu Ramen', '🍜', 6, { f: 55, w: 50 }, 'Food 55, warm'], ['miso', 'Spicy Miso Ramen', '🌶️', 7, { f: 60, w: 60, h: 10 }, 'Food 60, heal 10, warm'], ['gyoza', 'Gyoza ×6', '🥟', 4, { f: 25 }, 'Food 25'], ['icetea', 'Iced Tea', '🧊', 1, { h: 8 }, 'Heal 8']]],
  club: ['Neon Club Bar', [['fizz', 'Neon Fizz', '🫧', 3, { h: 25, s: 1 }, 'Heal 25, stamina'], ['sakura', 'Sakura Soda', '🌸', 2, { h: 15 }, 'Heal 15'], ['skewer', 'Yakitori Skewers', '🍢', 4, { f: 35 }, 'Food 35'], ['midnight', 'Midnight Ramen', '🍜', 6, { f: 55, w: 40 }, 'Food 55, warm']]],
  vend: ['Vending Machine', [['ramune', 'Ramune', '🫧', 2, { h: 22 }, 'Heal 22'], ['water', 'Ion Water', '💧', 2, { h: 14, s: 1 }, 'Heal 14, stamina']]],
};
const TIPS = ['Flash Step right before a hit lands and the world slows.', 'Relic sets of four beat four strong odd pieces.', 'The Sakura Line goes under all four districts.', 'Gates open in the west clearing. Nothing comes through into town.',
  'Benches heal you slowly. Sit, breathe, go.', 'Food trucks: one dish, one buff.', 'Breaks come at night; Rift runs take a party.', 'Bank your cash. The hospital bills your wallet, never your account.'];
export function initRooms(api) {
  const { P, T, sfx, toast, float, save, gainXP, recentre, onOpen, day, legacy, guild, wardrobe, beat, rankLine, eat, busy, night, dj, onDance, gym, skill } = api;
  const seaX = (N - 32) * T, seaY = 8 * T;
  let OX = seaX, OY = seaY, placed = false;
  const R = () => (P.stats.rooms ||= { read: -1, train: -1, valve: -1, search: -1, plush: 0, visits: {} });
  let roomLine=null,lastSale=-Infinity,exitArmed=false;
  // A story room opens its mat only outside breaches' escapes and final scenes.
  const storyDoor=()=>b.type!=='chapter'||!exitArmed||cur.house?.escape||cur.house?.choosing||cur.house?.lastSeal?
    null:api.storyExit?.(key);
  let dancing = false, danceT = 0, inside = false, out = null, cur = null, key = '', b = null, el = null, said = new Set(), sayT = 0, say = null;
  const Lc = (x, y) => [(x - OX) / T, (y - OY) / T], px = (lx, ly) => ({ x: OX + lx * T, y: OY + ly * T });
  const rectOf = p => [p[1] - p[3] / 2, p[2] - p[4] / 2, p[1] + p[3] / 2, p[2] + p[4] / 2];
  // which layout a building gets: the named houses by kind, the five side-street buildings one shop each
  function kindOf(o, list) { if(o.kiln&&o.kind==='store')return 'cafe'; if(o.type==='lodging'||o.kiln&&(o.type==='bldg'||o.kind==='home'))return 'cottage'; if (o.shop) return o.shop; if(o.type==='bldg' && o.ham!==undefined)return 'cottage'; if (o.type === 'house') return L[o.kind] ? o.kind : null; const i = list.indexOf(o), k = i >= 0 ? SHOPS[i % SHOPS.length] : null; return k === 'arcade' && night && night() ? 'club' : k; } // the arcade turns into a club after dark
  function doorOf(o) { return o.door ||= buildingDoor(o,T); }
  const TOWN_SHOP = { cafe: 'Kissaten', ramen: 'Ramen-ya', boutique: 'Threads', gym: 'Dojo' }, nameOf = (o, k) => o?.kiln&&o.kind==='store'?lodgingName(o):o?.kiln?(outpostDesk(o,k)?.[0]||L[k].name):o?.type === "relay" ? o.name : o && o.town && TOWN_SHOP[k] ? `${o.town} ${TOWN_SHOP[k]}` : L[k].name; // a town's corner shop carries the town's name
  // The building list is stable for a floor. Only resolve a layout on approach
  // so the arcade can still change at night without filtering every frame.
  let buildings,shops;
  function nearby(objs,x,y,r,checkOnly){
    if(buildings!==objs){buildings=objs;shops=objs.filter(o=>o.type==='bldg');}
    for(const o of objs){
      const d=doorOf(o), dx=d.x-x, dy=d.y-y;
      if(dx*dx+dy*dy>=r*r)continue;
      const k=kindOf(o,shops);
      if(k)return checkOnly || {k:'Enter',sub:nameOf(o,k),room:{o,kind:k}};
    }
    return null;
  }
  const doorNear=(objs,x,y,r)=>!!nearby(objs,x,y,r,true);
  const near=(objs,r=22)=>nearby(objs,P.x,P.y,r,false);
  function blocked(x, y, r) {
    const [lx, ly] = Lc(x, y), rr = r / T; if (lx < -3 || ly < -3 || lx > RW + 3 || ly > RH + 3) return null;
    // The exit trigger is just beyond the south wall. Leave the mat open
    // for ordinary visits and open story doors. Escapes stay shut.
    if(ly>RH-.9&&ly<RH+1&&Math.abs(lx-RDOOR)<(placed?.64:1.05)-rr&&(cur.lodging!=null||b.kiln||storyDoor()))return false;
    if (lx < rr + 0.22 || ly < rr + 0.22 || lx > RW - rr - 0.22 || ly > RH - rr - 0.15) return true;
    for (const p of cur.pieces) { if (p[5].walk || p[5].wall || p[0] === 'stool'&&!cur.loft) continue; const [x0, y0, x1, y1] = rectOf(p); if (lx > x0 - rr && lx < x1 + rr && ly > y0 - rr && ly < y1 + rr) return true; }
    return false;
  }
  function soundDoor(resume=false){
    if(!cur.house?.alarm||P.stats.lostForest.mode==='hardcore')sfx('door');
    else if(!resume)sfx('door','storm');
  }
  let lampDay;
  function lit(L2,o){
    const lamps=L2.loft?api.lamps?.(o):null;
    return lamps==null&&L2.shelterLamps==null?L2:{...L2,shelterLamps:lamps};
  }
  function enter(room) {
    if (busy && busy()) { sfx('deny'); toast('Not now.'); return; }
    dancing = false; danceT = 0; b = room.o; key = room.kind; cur = L[key];
    roomLine=null;exitArmed=false;
    if(b.kiln&&kilnNames[key])cur=fitKilnRoom(cur,key,b.tide,b.prism,b.garden);
    if(b.type==='chapter'){cur=chapterLayout(key,P.stats.lostForest);populate(cur,P.stats.lostForest,room.lastSeal,room.morning);}
    // Story travellers find period rooms behind the roadside doors. Classic keeps its counters.
    const lodged=b.type==='lodging'||b.kiln&&b.kind==='store'||b.type==='relay'&&(!api.host||!!P.stats.lostForest?.campaign);
    if(lodged)cur=lodgingRoom(b,L,P.stats.lostForest);
    else if (b.type==='relay') {
      const host=api.host(b);
      cur={...cur,name:b.name,acc:b.tint,people:cur.people.map((a,i)=>i?a:[host.name,...a.slice(1,6),host.lines]),
        pieces:cur.pieces.map(p=>p[0]==='logo'?[...p.slice(0,5),{...p[5],text:b.name.toUpperCase()}]:p)};
      api.arrive(b);
    }
    cur=lit(cur,b);
    if(cur.loft)lampDay=day?.();
    // Story and return visits to Elias happen on the same forest floor.
    placed=cur.chapter==='keeperHome';
    if(placed)key='keeperHome';
    anchor(placed);
    // A tapped crossing cancels the old thumb gesture. Walking through keeps it.
    // Scripted room changes keep their own input and camera choreography.
    if(!room.walk&&(cur.lodging!=null||b.kiln))api.stopAtDoor?.();
    const d = doorOf(b); out = { x: d.x, y: d.y }; inside = true; said = new Set(); say = null;
    // Walking over the sill keeps the actor exactly where the stride left them.
    const s = placed&&room.walk ? {x:P.x,y:P.y} : px(RDOOR, RH - 0.8); P.x = s.x; P.y = s.y; P.angle = -Math.PI / 2; P.face = 'up'; P.riding = false; P.pk = null; P.jz = 0; P.swim = false; P.sit = null; P.target = null; P.trail = [];
    if(room.resumeQuestion&&cur.house?.alarm&&!cur.house.escape){
      // Rebuild the conversation on clear floor by Elias. Never deserialize
      // indoor coordinates, a camera transform or the proposed answer.
      const spot=px(7,5.35);
      P.x=spot.x;P.y=spot.y;
      interact(cur,P.stats.lostForest,{job:'answer'});
    }else if(cur.house?.escape){
      const spot=cur.house.escape==='open'?px(10,1.22):px(8.12,3.13);
      P.x=spot.x;P.y=spot.y;
    }
    // The storm door has a heavy latch. Resuming an indoor decision is silent.
    if(!room.lastSeal)soundDoor(room.resumeQuestion);
    recentre && recentre(room.walk); if(!room.cutaway){const v = R().visits; v[key] = (v[key] || 0) + 1;} if(!cur.chapter&&!cur.kiln)toast(`🚪 ${nameOf(b, key)} · ${cur.sub}`, 1800);
  }
  function leave(silent=false,walk=false) {
    if (!inside) return;
    if(cur.campus){
      const [x,z]=cur.campus.back;
      enter({kind:'starHall',o:b});
      if(key==='starHall'){
        const s=px(x,z);P.x=s.x;P.y=s.y;recentre?.();
      }
      return;
    }
    if(!walk&&(cur.lodging!=null||b.kiln))api.stopAtDoor?.();
    close(); dancing=false; inside=false; P.swim=false;
    if(!(placed&&walk)){P.x=out.x; P.y=out.y}
    // Face the lane on arrival. The ward's two houses open across the road.
    const side=cur.visiting||b.type==='chapter'?((b.id||key)==='washHome'?3:(b.id||key)==='herbHall'?1:0):
      b.kiln||cur.lodging!=null?b.face||0:0;
    P.angle=[Math.PI/2,Math.PI,-Math.PI/2,0][side];
    P.face=['down','left','up','right'][side];
    if(silent!==true)soundDoor();
    recentre && recentre(walk); if(silent!==true)save(); placed=false; }
  const rectD = (lx, ly, [x0, y0, x1, y1]) => Math.hypot(Math.max(x0 - lx, 0, lx - x1), Math.max(y0 - ly, 0, ly - y1));
  // Story errands still need the nearest fixture after its inspection is complete.
  function nearbyFixture() {
    if (!inside) return null; const [lx, ly] = Lc(P.x, P.y);
    if(cur.house?.escape||cur.house?.choosing)return null;
    if (ly > RH - 1.1 && Math.abs(lx - RDOOR) < 1.2) return { k: 'Leave', sub: cur.campus?'Entrance hall':cur.chapter||cur.kiln?'Outside':'Back to the street', room: 1 };
    let best = null, bd = 0.9; for (const p of cur.pieces) { if (!p[5].act) continue; const r = rectOf(p), d = rectD(lx, ly, p[5].wall ? [r[0], 0, r[2], 0.9] : r); if (d < bd) { bd = d; best = p[5].act; } }
    if (best?.do==='proof'&&R().proof) return { k:'Open drawer', sub:'Printer’s proofs', act: best };
    if (best?.do==='kindling'&&api.kindling) { const k=api.kindling(); return { k: best.k, sub: k.count+' wood · '+k.price+' mon', act: best }; }
    if (best) return { k: best.k, sub: best.sub, act: best };
    return null;
  }
  function quietHome(){
    return !!(inside&&!cur.visiting&&cur.chapter==='keeperHome'&&cur.alone&&!cur.house?.people.length&&!cur.house?.lastSeal);
  }
  function action(allowSleep=false) {
    const choice = nearbyFixture();
    if (cur?.visiting || cur?.chapter !== 'keeperHome' || !choice?.act) return choice;
    const f = P.stats.lostForest, act = choice.act;
    if (act.find==='keeperHome:quilt' && quietHome() && pillowPending(f)) return {...choice,k:'Resume'};
    if (act.find && f.roomNotes?.[act.find]) {
      // A return to the empty house is a chance to look again. Leave
      // quest fixtures and the family's recovery visit at their old priority.
      if (!quietHome()) return null;
      return {...choice,k:'Revisit'};
    }
    if (act.do === 'sit' && f.cottageRest?.[act.k] && !(allowSleep && act.sub==='Bed')) return null;
    return choice;
  }
  const price=value=>cur?.kiln?value+' mon':'$'+value;
  function use(a) {
    if (!inside || !a) return false; if (a.k === 'Leave' && a.room) { leave(); return true; } const act = a.act; if (!act) return false; const d = act.do, st = R();
    if(d==='wing'){
      if(cur.chapter==='starHall'&&action()?.act===act)enter({kind:act.wing,o:b});
      return true;
    }
    if(d==='proof'||d==='window')return action()?.act===act&&!!api.touch?.(d);
    if(d==='kindling'){
      if(!cur.press||action()?.act!==act||!api.give)return false;
      const now=performance.now();
      if(now-lastSale<500)return true;
      const {count,price:cost}=api.kindling?.()||{count:3,price:9};
      if(!(P.inv.coin>=cost)){sfx('deny');toast('A bundle costs '+cost+' mon.');return true}
      lastSale=now;
      P.inv.coin-=cost;
      api.give('wood',count,P.x,P.y-14);
      api.countCoins?.(cur);
      toast(count+' wood · −'+cost+' mon');
      save();
      return true;
    }
    if(d==='writ'||d==='writLedger'){
      if(action()?.act!==act)return false;
      if(!api.writ?.(d,b)){toast(act.line,2600);sfx('ui')}
      return true;
    }
    if (d.startsWith('legacy:')) { legacy(d.slice(7), b); return true; }
    if (d.startsWith('line:')) { toast(d.slice(5), 2600); sfx('ui'); return true; }
    if (d.startsWith('menu:')) { openMenu(d.slice(5)); return true; }
    if (d === 'guild') { guild(b); return true; }
    if (d === 'rank') { toast(rankLine(), 3000); sfx('ui'); return true; }
    if (d === 'sit') {
      if (cur.chapter === 'keeperHome'&&!cur.visiting) {
        if (action()?.act !== act) return false;
        const hp=Math.round(P.hp),warm=Math.round(P.warm||0);
        if(hp>=Math.round(P.maxHp)&&warm>=100){
          toast('You’re warm and well rested. Come back when you need to.',2200);
          return true;
        }
        (P.stats.lostForest.cottageRest ||= {})[act.k] = true;
        P.hp=Math.min(P.maxHp,P.hp+Math.round(P.maxHp*.12));
        P.warm=Math.min(100,(P.warm||0)+20);
        const healed=Math.round(P.hp)-hp,heat=Math.round(P.warm)-warm;
        const gains=[healed>0&&'+'+healed+' HP',heat>0&&'+'+heat+' warmth'].filter(Boolean);
        save(true);sfx('rest');float(P.x,P.y-26,gains.join(' · '),'#8fd3ff');
        return true;
      }
      P.hp = Math.min(P.maxHp, P.hp + Math.round(P.maxHp * 0.12)); P.warm = Math.min(100, (P.warm || 0) + 20);
      sfx('rest'); float(P.x, P.y - 26, '♨ a breather · +12% HP', '#8fd3ff'); return true; }
    if (d === 'read') { const tips=cur.tips?cur.tips:cur.garden?gardenTips:cur.prism?glassTips:cur.tide?harbourTips:cur.kiln?kilnTips:TIPS; if (st.read === day()) { toast(`📖 "${tips[(Math.random() * tips.length) | 0]}"`, 3000); sfx('page'); return true; } st.read = day(); gainXP(15 + P.lvl * 2); skill && skill('mind', 18); toast(`📚 You lose an hour in the stacks. +${15 + P.lvl * 2} XP. "${tips[(Math.random() * tips.length) | 0]}"`, 3600); sfx('page'); save(); return true; }
    if (d === 'bed') { if (P.hp >= P.maxHp) { toast(cur.kiln?'You’re well enough to travel. Rest if you need to.':'Dr. Kuro: "You are fine. Go home."'); sfx('deny'); return true; } if ((P.inv.coin || 0) < 20) { toast('Full treatment is '+price(20)+'.'); sfx('deny'); return true; } P.inv.coin -= 20; P.hp = P.maxHp; P.warm = 100; sfx('rest'); float(P.x, P.y - 26, '✚ Fully treated', '#ff9ab8'); save(); return true; }
    if (d === 'wardrobe') { wardrobe(); return true; }
    if (d === 'beat') { beat(); return true; }
    if (d === 'dance') { dancing = !dancing; danceT = 0; if (dancing) { sfx('quest'); float(P.x, P.y - 28, '🪩 Dancing · move to stop', '#ff9be3'); } return true; }
    if (d === 'dj') { const tr = ['Neon Rain (Kira edit)', 'Sakura Drive', 'Gate Break Anthem', 'Midnight Line', 'Hunter Rank S'][(Math.random() * 5) | 0]; dj && dj(); sfx('ui'); toast(`🎧 DJ Kira: "${tr}, coming up!"`, 2400); return true; }
    if (d === 'claw') { if ((P.inv.coin || 0) < 1) { toast('A go is $1.'); sfx('deny'); return true; } P.inv.coin -= 1; sfx('tick');
      setTimeout(() => { if (Math.random() < 0.28) { st.plush++; sfx('quest'); float(P.x, P.y - 28, `🧸 Got one! (${st.plush})`, '#ff9be3'); save(); } else { sfx('deny'); float(P.x, P.y - 28, 'So close…', '#cfe8ff'); } }, 900); return true; }
    if (d === 'prizes') { toast(st.plush ? `🧸 You have ${st.plush} plush${st.plush > 1 ? 'ies' : 'y'}. Jin: "A collector!"` : 'Jin: "Win something at the claw machine first."', 2400); sfx('ui'); return true; }
    if (d === 'shift' && api.shift) { api.shift(); return true; }
    if ((d === 'train' || d === 'punch') && gym) { gym(); return true; }
    if (d === 'train') { if (st.train === day()) { P.stam = 100; toast('Already trained today. A cooldown jog: stamina full.', 2000); sfx('ui'); return true; } if ((P.inv.coin || 0) < 5) { toast('A day pass is $5.'); sfx('deny'); return true; }
      P.inv.coin -= 5; st.train = day(); const n = 25 + P.lvl * 3; gainXP(n); P.stam = 100; sfx('level'); float(P.x, P.y - 28, `💪 Trained · +${n} XP`, '#5fe0c8'); save(); return true; }
    if (d === 'punch') { sfx('punch'); float(P.x, P.y - 26, ['THUD', 'WHAM', 'POW'][(Math.random() * 3) | 0], '#ff9ab8'); return true; }
    if (d === 'anvil') { sfx('mine'); float(P.x, P.y - 26, 'CLANG', '#ff8a5a'); return true; }
    if(d==='valve'){
      const lines=cur.garden?['A ribbon of rainwater runs down to the orchard.','The beds have enough water.']:
        cur.prism?['The first drop falls on the brass mark.','The clock is keeping time.']:
        cur.tide?['You ease the sluice open. The water slips down a step.','The steps are dry.']:
        cur.kiln?['You bleed the cistern. Cool water reaches the kiln.','The cistern is running clear.']:
        ['You help Daichi bleed the pressure valve.','Pressure is steady. Daichi gives you a thumbs up.'];
      if(st.valve===day()){toast(lines[1]);sfx('ui');return true}
      st.valve=day();gainXP(10);toast(lines[0]+' +10 XP',2400);sfx('steam');save();return true;
    }
    if(d==='search'){
      if(st.search===day()){toast(cur.kiln?'Only the tools are left.':'Just tools. And a sandwich. Not yours.');sfx('ui');return true}
      st.search=day();
      const n=5+((Math.random()*16)|0);
      P.inv.coin=(P.inv.coin||0)+n;
      toast((cur.kiln?'A purse marked “For the next watch” · +':'🔧 A tip jar under the wrenches. Daichi says keep it: +')+price(n),2400);
      sfx('coin');save();return true;
    }
    return false;
  }
  /* ---------- the menu sheet: order food and drinks ---------- */
  function sheetEl() {
    if (el) return el; el = document.createElement('div'); el.id = 'roomSheet'; document.body.appendChild(el);
    el.addEventListener('click', e => { const t = e.target.closest('[data-r]'); if (t) { if (t.dataset.r === 'x') close(); else buy(t.dataset.m, +t.dataset.v); return; } if (e.target === el) close(); });
    return el;
  }
  function openMenu(m) { const M = MENUS[m]; if (!M) return; onOpen && onOpen(); sheetEl().classList.toggle('provisions',!!cur.kiln); el.innerHTML = `<div class="eatsCard"><div class="eatsTop"><b>${cur.kiln?cur.name:M[0]}</b><small>Tap to order · ${cur.kiln?'Purse':'wallet'} ${price(P.inv.coin||0)}</small><button data-r="x">✕</button></div>
    <div class="eatsGrid">${M[1].map(([id, n, em, c, , line], i) => `<button data-r="buy" data-m="${m}" data-v="${i}" class="dish"><i>${em}</i><b>${n}</b><small>${line}</small><em>${price(c)}</em></button>`).join('')}</div></div>`; el.classList.add('open'); sfx('ui'); }
  function buy(m, i) { if(!inside||!el?.classList.contains('open'))return; const it = MENUS[m][1][i]; if ((P.inv.coin || 0) < it[3]) { sfx('deny'); toast(`That is ${price(it[3])}.`); return; } P.inv.coin -= it[3]; eat(it[4]); sfx('eat'); float(P.x, P.y - 26, `${it[2]} ${it[1]}`, '#ffd6f2'); close(); save(); }
  function close() { if (el) el.classList.remove('open'); }
  const isOpen = () => !!(el && el.classList.contains('open'));
  function tick(dt) {
    if (!inside) return; const [lx, ly] = Lc(P.x, P.y);
    // Sleeping in the loft can change both the lights and the exterior
    // preview without walking out and loading the room again.
    if(cur.loft&&lampDay!==day?.()){lampDay=day?.();cur=lit(cur,b)}
    // A stick still held toward the mat from a tapped entry must be let go first.
    if(!exitArmed&&b.type==='chapter'&&(api.stick?.()[1]||0)<=.3)exitArmed=true;
    if(cur.house){
      const h=cur.house;
      const count=h.answered;
      tickHouse(cur,dt,lx,ly);
      if(h.spoonPlace)stepToPlace(h,dt);
      // Only a live hand gesture makes a sound. The room clock stops in
      // menus and a skipped or superseded offer has no delayed callback.
      const offer=h.ack;
      if(offer&&offer.at!=null&&!offer.heard&&h.time-offer.at>=.52){
        offer.heard=true;sfx('offerItem',h.mem.escapeItem);
      }
      if(h.drill===3&&count!==h.answered)sfx(h.answered===1?'threadReply':'threadEcho');
      if(h.family&&h.alarm&&!h.mem.response&&!h.mem.thread&&h.time>=(h.nextEcho??2)){
        sfx('underfloor');h.nextEcho=h.time+15;
      }
    }
    if (dancing) { if (P.moving) dancing = false; else { danceT += dt; if (danceT > 8 && st0().club !== day()) { st0().club = day(); const n = 20 + P.lvl * 2; gainXP(n); float(P.x, P.y - 30, `🪩 The floor is yours · +${n} XP`, '#ff9be3'); onDance && onDance(); save(); } } }
    if (lx < -12 || ly < -12 || lx > RW + 12 || ly > RH + 12) { inside = false; close(); return; } // warped out some other way
    // The forest cottage lets go only once the actor is clear of its wall.
    if (!cur.house?.escape && ly > RH + (placed?.5:.1) && Math.abs(lx - RDOOR) < 1.4) {
      const story=storyDoor();
      if(!story&&b.type==='chapter')return;
      if(story&&!placed)out=story.out;
      const through=story?.o||(walkable(b,P.stats.lostForest)?b:null);
      leave(false,!!through);
      if(through)api.walkedOut?.(through);
      return;
    }
    // Use the same safe text area as story directions in Cinderfall.
    // Queue greetings when two residents are in earshot of the same desk.
    if(sayT>0)sayT-=dt;
    if(sayT<=0){say=null;roomLine=null}
    if(say||cur.loft&&ly<=loft.top)return;
    for(const [n,x,y,,,,lines] of cur.people){
      const k=n+x;
      if(said.has(k)||Math.hypot(lx-x,ly-y)>2.6)continue;
      said.add(k);
      const text=lines[(Math.random()*lines.length)|0];
      roomLine={speaker:n,text};
      say=k;sayT=Math.max(3,1.3+text.length*.055);
      break;
    }
  }
  const titleOf=(L,o,k)=>L.lodging!=null?L.name.toUpperCase():o?.type==="relay"?o.name.toUpperCase():o&&o.town&&TOWN_SHOP[k]?nameOf(o,k).toUpperCase():'';
  const st0 = () => R(); function view() { return inside ? { placed, x: OX / T, y: OY / T, key, L: cur, say, dancing, title: titleOf(cur,b,key) } : null; }
  // The room behind a door we are standing at, for the renderer to build early.
  // Everything runs on copies: looking must not move the story or the save.
  let ahead=null,aheadAt=null,aheadKind=null,aheadStep=null,aheadDay;
  function peek(room){
    if(inside||!room)return null;
    const {o,kind}=room,f=P.stats.lostForest,step=f?.step;
    // Story doors are fresh objects on every scan, so match them by kind.
    const at=o.type==='chapter'?'chapter':o;
    if(at===aheadAt&&kind===aheadKind&&step===aheadStep&&(!ahead?.L.loft||aheadDay===day?.()))return ahead;
    aheadAt=at;aheadKind=kind;aheadStep=step;ahead=null;
    if(o.type==='relay'&&api.host&&!f?.campaign)return null; // Classic picks a host on arrival
    let L2=LAYOUTS[kind];
    if(o.kiln&&kilnNames[kind])L2=fitKilnRoom(L2,kind,o.tide,o.prism,o.garden);
    if(o.type==='chapter'){
      const copy=structuredClone(f||{});
      L2=chapterLayout(kind,copy);populate(L2,copy);
    }
    if(o.type==='lodging'||o.type==='relay'||o.kiln&&o.kind==='store')L2=lodgingRoom(o,L,f);
    if(L2)L2=lit(L2,o);
    if(L2?.loft)aheadDay=day?.();
    return ahead=L2?{key:kind,L:L2,title:titleOf(L2,o,kind)}:null;
  }
  // The same room, seen from the forest through its own windows and door.
  let home=null,homeStep=null,homeStory=null,homeVisit=false;
  function placedView(){
    const f=P.stats.lostForest;
    if(inside||!f?.campaign)return null;
    const visit=!!(f.done||f.away);
    if(homeStory!==f||homeStep!==f.step||visit!==homeVisit){
      const copy=structuredClone(f);
      const L2=visit?lodgingRoom({type:'lodging',id:'keeperHome',ward:false},L,copy):chapterLayout('keeperHome',copy);
      if(!visit){
        populate(L2,copy);
        if(copy.child&&!copy.child.done){L2.house.people=[];L2.house.next=1e9}
      }
      homeStory=f;homeStep=f.step;homeVisit=visit;
      home={placed:true,x:cottageSite.origin.x,y:cottageSite.origin.z,key:'keeperHome',L:L2,title:visit?L2.name.toUpperCase():'',say:null};
    }
    return home;
  }
  function household(){
    if(!inside||!cur.house)return [];
    const primary=nearbyFixture();
    if(primary?.room&&cur.house.family&&cur.house.alarm&&!cur.house.mem.thread&&!cur.house.mem.response)
      return houseActions(cur,...Lc(P.x,P.y));
    return primary?.room?[]:houseActions(cur,...Lc(P.x,P.y),primary?.act);
  }
  function speak(a){
    if(!household().some(b=>b.k===a.k&&b.sub===a.sub))return;
    interact(cur,P.stats.lostForest,a);
    const sound={respond:'bellFar',hold:'cord',peel:cur.house.mem.peel===2?'rind':'season',goodBowl:'crockery',tea:'crockery',spoon:'crockery',thread:'cord',latch:'latch',practice:'cord',firstPull:'cord',repeatPull:'cord',replyPull:'cord'};
    if(a.job==='hold'&&cur.house.mem.escapeItem&&P.stats.lostForest.mode!=='hardcore')
      sfx('braceItem',cur.house.mem.escapeItem);
    else if(a.job!=='respond'||!cur.house.ack)
      sfx(sound[a.job]||(a.job?'page':'ui'));
    save(true);
  }
  // Carry the child the last step to the sixth bowl, facing the table. The
  // stick always wins, and a far or north-side approach reaches from there.
  function stepToPlace(h,dt){
    const set=h.spoonPlace,stick=api.stick?.();
    if(api.gentle?.()||stick&&Math.hypot(stick[0],stick[1])>.2){h.spoonPlace=null;return}
    if(set.reach==null){
      const dx=OX+6.52*T-P.x,dy=OY+6.1*T-P.y,d=Math.hypot(dx,dy);
      if(d<1||(P.y-OY)/T<5.9||h.time-set.at>1.2)set.reach=h.time;
      else{
        const step=Math.min(d,dt*T*2.2);
        P.x+=dx/d*step;P.y+=dy/d*step;P.moving=true;
      }
    }
    P.angle=-Math.PI/2;P.face='up';
  }
  const mat=px(RDOOR,RH),windowPoint=px(10,.55);
  function anchor(here){
    OX=here?cottageSite.origin.x*T:seaX;OY=here?cottageSite.origin.z*T:seaY;
    Object.assign(mat,px(RDOOR,RH));Object.assign(windowPoint,px(10,.55));
    Object.assign(landing,px(loft.mid,loft.top-1.14));
  }
  // During the breach, pointing at the south mat sends players away from
  // Elias. Leave the initial choice open, then follow the actual room props.
  const focus=px(0,0);
  const landing=Object.assign(px(loft.mid,loft.top-1.14),{label:'Stairs'});
  const bedroom={name:'Guest loft',sub:'Bed left, guest book right. Sit by the window.'};
  function guidance(){
    if(cur.loft&&(P.y-OY)/T<=loft.top&&Math.abs((P.x-OX)/T-loft.mid)>.68){
      // First clear the partition. A straight bearing to the mat
      // from either room would lead straight into the balustrade.
      const x=(P.x-OX)/T,z=(P.y-OY)/T;
      landing.x=OX+T*(z<1.71&&Math.abs(x-loft.mid)>1.9?x:loft.mid);
      return landing;
    }
    const h=cur.house;
    if(h?.escape)return windowPoint;
    if(!h)return mat;
    if(!h.alarm){
      if(!houseTarget(cur,focus,(P.x-OX)/T,(P.y-OY)/T))return mat;
      focus.x=OX+focus.x*T;focus.y=OY+focus.y*T;
      return focus;
    }
    if(h.family&&!h.mem.response&&!h.mem.thread)return null;
    if(h.mem.thread===1){
      const desk=cur.pieces.find(piece=>piece[0]==='study');
      if(!desk)return null;
      focus.x=OX+desk[1]*T;focus.y=OY+desk[2]*T;focus.label='Desk';
    }else{
      const keeper=h.people[0];
      if(!keeper)return null;
      focus.x=OX+keeper.x*T;focus.y=OY+keeper.z*T;focus.label='Elias';
    }
    return focus;
  }
  return { get house(){return inside&&cur.house}, get roomSpeech(){return inside&&roomLine}, get kilnHint(){return inside&&cur.kiln?(cur.loft&&(P.y-OY)/T<=loft.top?bedroom:roomLine||cur):null},get visiting(){return inside&&cur.visiting},get quietHome(){return quietHome()}, guidance,household,speak,hint:includeSpeech=>cur.visiting?[cur.name,cur.sub]:houseHint(cur,includeSpeech), near, doorNear, peek, enter, leave, blocked, action, use, tick, view, close, isOpen, get chapter(){return inside&&cur.chapter}, get inside() { return inside; }, get placed() { return inside && placed; }, placedView, get dancing() { return inside && dancing; }, get escaping(){return inside&&cur.house?.escape}, get exitPoint(){return this.escaping?windowPoint:mat}, get out() { return out; }, kindOf, doorOf };
}
