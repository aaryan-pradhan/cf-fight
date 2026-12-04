// The fight rules: (fight, event) -> fight. The page only renders the result.

export function fight(state, event) {
  const m = event.line.match(/^(\w+) (\d+) \| (.*)$/);
  if (!m) return state;
  const [, tag, steps, mobLine] = m;
  return { ...state, reply: { tag, steps: Number(steps), mobLine } };
}
