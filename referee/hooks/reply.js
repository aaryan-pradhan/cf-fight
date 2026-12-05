// Stop hook: hands the last line of Claude's reply to the game (ADR 0002).
// A finisher holds the turn open so Claude brews the elixir; the elixir's
// code goes to the server's example check, and a failure comes back to fix.
import { fight, start } from '../../fight.js';

let input = '';
for await (const chunk of process.stdin) input += chunk;
const reply = (JSON.parse(input).last_assistant_message ?? '').trim();
const line = reply.split('\n').pop();
const post = (url, body) => fetch(`http://127.0.0.1:${process.env.CF_FIGHT_PORT}${url}`, { method: 'POST', body })
  .then((r) => r.text()).catch(() => ''); // game closed: the fight just goes on in the terminal
const hold = (reason) => console.log(JSON.stringify({ decision: 'block', reason }));

const elixir = line.match(/^elixir( any)? \| (.*?) \| (framework: .*)$/);
if (elixir) {
  const code = reply.match(/```\w*\n([\s\S]*?)```/)?.[1];
  const failed = await post('/elixir', JSON.stringify({ code, any: Boolean(elixir[1]), move: elixir[2], trigger: elixir[3] }));
  if (failed) hold(`The examples failed. Fix the code, then send the code block and the elixir line again.\n\n${failed}`);
} else {
  await post('/reply', line);
  // The bar empties on this line whatever it held before, so the rules decide from the line alone.
  if (fight(start, { type: 'reply', line }).foe === 0) hold('Finisher! Brew the elixir: the Elixir section of the referee skill.');
}
