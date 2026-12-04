// The fight rules: (fight, event) -> fight. The page only renders the result.

export const start = { foe: 100, health: 100 };

export function fight(state, event) {
  const m = event.line.match(/^(\w+) (\d+) \| (.*)$/);
  if (!m) return state;
  const [, tag, steps, mobLine] = m;
  const s = Number(steps);
  const foe = tag === 'hit' ? state.foe * s / (s + 1) : state.foe;
  return { ...state, foe, reply: { tag, steps: s, mobLine } };
}
