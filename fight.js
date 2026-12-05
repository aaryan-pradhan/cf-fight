// The fight rules: (fight, event) -> fight. The page only renders the result.

export const start = { foe: 100, health: 100, pieces: [] };

const cost = { hint1: 15, hint2: 25, hint3: 35 };

export function fight(state, event) {
  const m = event.line.match(/^(\w+) (\d+) \| (.*?)(?: \| (.*))?$/);
  if (!m) return state;
  const [, tag, steps, mobLine, words] = m;
  const s = Number(steps);
  // The bar is s + 1 equal shares; a hit breaks 1, a crit 3 (so it can finish early).
  const shares = { hit: 1, crit: 3 }[tag] ?? 0;
  const foe = state.foe * Math.max(s + 1 - shares, 0) / (s + 1);
  const pieces = foe < state.foe ? [...state.pieces, { hp: state.foe - foe, words }] : state.pieces;
  const health = state.health - (cost[tag] ?? 0);
  return { ...state, foe, health, pieces, reply: { tag, steps: s, mobLine } };
}
