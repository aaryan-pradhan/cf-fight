// The fight rules: (fight, event) -> fight. The page only renders the result.

export function fight(state, event) {
  const [, tag, steps, mobLine] = event.line.match(/^(\w+) (\d+) \| (.*)$/);
  return { ...state, reply: { tag, steps: Number(steps), mobLine } };
}
