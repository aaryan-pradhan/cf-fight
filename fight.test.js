import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fight, start } from './fight.js';

test('a hit reply line reaches the fight with its mob line', () => {
  const f = fight({}, { type: 'reply', line: "hit 3 | So what's x then?" });
  assert.deepEqual(f.reply, { tag: 'hit', steps: 3, mobLine: "So what's x then?" });
});

test('a reply without a reply line leaves the fight as it was', () => {
  const before = { reply: { tag: 'side', steps: 4, mobLine: 'Go on.' } };
  assert.equal(fight(before, { type: 'reply', line: 'Ready when you are.' }), before);
});

const reply = (state, line) => fight(state, { type: 'reply', line });

test('a fight starts with both bars full', () => {
  assert.equal(start.foe, 100);
  assert.equal(start.health, 100);
});

test('a hit takes hp left over steps left + 1', () => {
  assert.equal(reply(start, 'hit 3 | And then?').foe, 75);
});

test('a crit hits three times as hard', () => {
  assert.equal(reply(start, 'crit 5 | Oh?').foe, 50);
});

test('a sidestep or a parry deals nothing', () => {
  assert.equal(reply(start, 'side 4 | Go on.').foe, 100);
  assert.equal(reply(start, 'parry 4 | Ha! Try again.').foe, 100);
});

test('a crit leaves the bar standing while steps are left', () => {
  assert.equal(reply(start, 'crit 1 | Close.').foe, 50);
});

test('the finisher lands when steps left reaches zero', () => {
  assert.equal(reply(reply(start, 'hit 2 | And?'), 'hit 0 | No...').foe, 0);
});

test('switching to a longer route re-measures without healing the bar', () => {
  const f = reply(start, 'hit 3 | And then?');
  assert.equal(reply(f, 'side 9 | Hm.').foe, 75);
  assert.equal(reply(f, 'hit 9 | A new way?').foe, 67.5);
});

test('each broken piece shows the player\'s words for that step', () => {
  const f = reply(reply(start, 'hit 3 | And then? | sort by deadline'), 'parry 3 | Ha!');
  assert.deepEqual(f.pieces, [{ hp: 25, words: 'sort by deadline' }]);
});
