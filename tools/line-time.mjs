import assert from 'node:assert/strict';
import {lineSeconds} from '../js/line-time.js';

assert.equal(lineSeconds(''),0);
assert.equal(lineSeconds('Go.'),1.2);
assert.equal(lineSeconds('Go.',4.9),4.9);
assert.equal(lineSeconds('',2.75),2.75);
assert.equal(lineSeconds('Go.',NaN),1.2);
assert.equal(lineSeconds(('word ').repeat(170)),60);
assert(lineSeconds('We can go. Should we?')>lineSeconds('We can go should we'));
assert(lineSeconds('The path is clear.',.01)>1.2);
console.log('Caption reading time, pauses, silent and recorded durations passed');
