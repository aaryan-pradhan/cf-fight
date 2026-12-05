import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fight, start } from './fight.js';

test('a hit reply line reaches the fight with its mob line', () => {
  const f = fight(start, { type: 'reply', line: "hit 3 | So what's x then?" });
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

test('a crit near the end can land the finisher early', () => {
  assert.equal(reply(start, 'crit 1 | Close.').foe, 0);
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

test('a framework hint costs 15 health, a concept 25, a tactic 35', () => {
  assert.equal(reply(start, 'framework 6 | What does each edge add?').health, 85);
  assert.equal(reply(start, 'concept 6 | At most one odd count.').health, 75);
  assert.equal(reply(start, 'tactic 6 | Parity as a bitmask.').health, 65);
});

test('hints alone never empty health', () => {
  const f = ['framework', 'concept', 'tactic', 'tactic', 'concept', 'framework'].reduce((s, tag) => reply(s, `${tag} 6 | Hm.`), start);
  assert.equal(f.health, 25);
});

test('quitting, or asking for the form, knocks the player out', () => {
  assert.equal(reply(reply(start, 'framework 6 | Hm.'), 'quit 6 | Quitting so soon?').health, 0);
});

test('a knocked-out player\'s swings land nothing', () => {
  const out = reply(start, 'quit 6 | Quitting so soon?');
  assert.equal(reply(out, 'hit 5 | And?'), out);
});

test('a rematch brings both bars back full and keeps paid hints free', () => {
  const out = reply(reply(reply(start, 'hit 3 | And? | sort it'), 'framework 6 | Each edge?'), 'quit 6 | Quitting so soon?');
  const again = fight(out, { type: 'rematch' });
  assert.equal(again.foe, 100);
  assert.equal(again.health, 100);
  assert.deepEqual(again.pieces, []);
  assert.deepEqual(again.hints, [{ tag: 'framework', text: 'Each edge?' }]);
  assert.equal(reply(again, 'framework 6 | Each edge?').health, 100);
});

test('a rematch does nothing unless the player was knocked out', () => {
  const f = reply(start, 'hit 3 | And?');
  assert.equal(fight(f, { type: 'rematch' }), f);
});

test('a new hint at a level already paid is listed but costs nothing', () => {
  const f = reply(reply(start, 'framework 6 | Each edge?'), 'framework 6 | Each vertex?');
  assert.equal(f.health, 85);
  assert.deepEqual(f.hints.map((h) => h.text), ['Each edge?', 'Each vertex?']);
});
