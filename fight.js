// The fight rules: (fight, event) -> fight. The page only renders the result.

export const start = { foe: 100, health: 100 };

export function fight(state, event) {
  const m = event.line.match(/^(\w+) (\d+) \| (.*)$/);
  if (!m) return state;
  const [, tag, steps, mobLine] = m;
  const s = Number(steps);
  const shares = { hit: 1, crit: 3 }[tag] ?? 0; // a share is hp left / (steps left + 1)
  const foe = state.foe * Math.max(s + 1 - shares, Math.min(s, 1)) / (s + 1);
  return { ...state, foe, reply: { tag, steps: s, mobLine } };
}
