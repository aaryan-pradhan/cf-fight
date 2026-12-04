import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pick } from './pick.js';

test('picks an unseen problem in range, every 5th from a miss tag', () => {
  const problems = [
    { contestId: 1, index: 'A', name: 'In Ledger', rating: 1200, tags: ['dp'] },
    { contestId: 2, index: 'A', name: 'Solved', rating: 1200, tags: ['dp'] },
    { contestId: 3, index: 'A', name: 'Too Easy', rating: 1000, tags: ['dp'] },
    { contestId: 4, index: 'A', name: 'Fresh Dp', rating: 1300, tags: ['dp'] },
    { contestId: 5, index: 'A', name: 'Fresh Greedy', rating: 1400, tags: ['greedy'] },
    { contestId: 6, index: 'B', name: 'Missed', rating: 1700, tags: ['dp'] },
  ];
  const line = (id, miss) => `${id} X | framework: f | concept: c | tactic: t | form: f | miss: ${miss}`;
  const seen = { rating: 1000, problems, solved: ['2A'], ledger: ['In_Ledger', 'triggers'] };
  const at = (random, triggers) => pick({ ...seen, triggers: triggers.join('\n') + '\n', random: () => random }).name;

  const fourth = [line('6B', 'gap'), line('9Z', 'none'), line('8Z', 'none')];
  assert.deepEqual([at(0, fourth), at(0.99, fourth)], ['Fresh Dp', 'Fresh Greedy']);

  const fifth = [...fourth, line('7Z', 'none')];
  assert.deepEqual([at(0, fifth), at(0.99, fifth)], ['Fresh Dp', 'Fresh Dp']);
});
