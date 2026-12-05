import { test } from 'node:test';
import assert from 'node:assert/strict';
import { won, fresh, streak } from './progress.js';

test('a won fight adds a kill', () => {
  assert.equal(won(fresh, { move: 'prefix xor', hinted: true, day: '2026-12-05' }).kills, 1);
});

const day = '2026-12-05';

test('a won fight keeps its move in the Arsenal, not yet mastered', () => {
  assert.deepEqual(won(fresh, { move: 'prefix xor', hinted: false, day }).moves, { 'prefix xor': false });
});

test('a move used again without a hint is mastered; with a hint it is not', () => {
  const once = won(fresh, { move: 'prefix xor', hinted: false, day });
  assert.equal(won(once, { move: 'prefix xor', hinted: true, day }).moves['prefix xor'], false);
  assert.equal(won(once, { move: 'prefix xor', hinted: false, day }).moves['prefix xor'], true);
});

test('a mastered move stays mastered', () => {
  const mastered = { ...fresh, moves: { 'prefix xor': true } };
  assert.equal(won(mastered, { move: 'prefix xor', hinted: true, day }).moves['prefix xor'], true);
});

const win = (p, day) => won(p, { move: 'prefix xor', hinted: false, day });

test('the first win starts a Streak of 1', () => {
  assert.equal(win(fresh, '2026-12-05').streak, 1);
});

test('another win the same day keeps the Streak', () => {
  assert.equal(win(win(fresh, '2026-12-05'), '2026-12-05').streak, 1);
});

test('a win the next day grows the Streak, across a month end', () => {
  assert.equal(win(win(fresh, '2026-11-30'), '2026-12-01').streak, 2);
});

test('a missed day resets the Streak to 1', () => {
  assert.equal(win(win(win(fresh, '2026-12-01'), '2026-12-02'), '2026-12-04').streak, 1);
});

test('the Streak shown today holds through yesterday\'s win and is 0 after a missed day', () => {
  const p = win(win(fresh, '2026-12-01'), '2026-12-02');
  assert.equal(streak(p, '2026-12-02'), 2);
  assert.equal(streak(p, '2026-12-03'), 2);
  assert.equal(streak(p, '2026-12-04'), 0);
  assert.equal(streak(fresh, '2026-12-04'), 0);
});

test('a win without a named move keeps no move', () => {
  assert.deepEqual(won(fresh, { move: '', hinted: false, day: '2026-12-05' }).moves, {});
});
