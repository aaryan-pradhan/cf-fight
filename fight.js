// The fight rules: (fight, event) -> fight. The page only renders the result.

export const start = { foe: 100, health: 100, pieces: [], hints: [] };

export const cost = { framework: 15, concept: 25, tactic: 35 };

export function fight(state, event) {
  // A rematch: the same mob at once, both bars full, paid hints kept. Only after a knockout.
  if (event.type === 'rematch') return state.health === 0 ? { ...start, hints: state.hints } : state;
  if (state.health === 0) return state; // knocked out: only a rematch moves the fight on
  const m = event.line.match(/^(\w+) (\d+) \| (.*?)(?: \| (.*))?$/);
  if (!m) return state;
  const [, tag, steps, mobLine, words] = m;
  const s = Number(steps);
  // The bar is s + 1 equal shares; a hit breaks 1, a crit 3 (so it can finish early).
  const shares = { hit: 1, crit: 3 }[tag] ?? 0;
  const foe = state.foe * Math.max(s + 1 - shares, 0) / (s + 1);
  const pieces = foe < state.foe ? [...state.pieces, { hp: state.foe - foe, words }] : state.pieces;
  // A hint level is charged once (rematches too), so hints take at most 75: never all of health.
  const hint = tag in cost;
  const charge = hint && !state.hints.some((h) => h.tag === tag) ? cost[tag] : 0;
  // Quitting (the form hint is the answer) is the only way to lose.
  const health = tag === 'quit' ? 0 : state.health - charge;
  const hints = hint && !state.hints.some((h) => h.tag === tag && h.text === mobLine) ? [...state.hints, { tag, text: mobLine }] : state.hints;
  return { ...state, foe, health, pieces, hints, reply: { tag, steps: s, mobLine } };
}
