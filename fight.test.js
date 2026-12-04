import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fight } from './fight.js';

test('a hit reply line reaches the fight with its mob line', () => {
  const f = fight({}, { type: 'reply', line: "hit 3 | So what's x then?" });
  assert.deepEqual(f.reply, { tag: 'hit', steps: 3, mobLine: "So what's x then?" });
});

test('a reply without a reply line leaves the fight as it was', () => {
  const before = { reply: { tag: 'side', steps: 4, mobLine: 'Go on.' } };
  assert.equal(fight(before, { type: 'reply', line: 'Ready when you are.' }), before);
});
