// Stop hook: hands the last line of Claude's reply to the game (ADR 0002).
// A finisher holds the turn open so Claude brews the elixir; the elixir's
// code goes to the server's example check, and a failure comes back to fix;
// a pass opens the retrospective, whose crux line goes to the game.
import { fight, start } from '../../fight.js';

let input = '';
for await (const chunk of process.stdin) input += chunk;
const reply = (JSON.parse(input).last_assistant_message ?? '').trim();
let line = reply.split('\n').pop();
const post = (url, body) => fetch(`http://127.0.0.1:${process.env.CF_FIGHT_PORT}${url}`, { method: 'POST', body })
  .then((r) => r.text()).catch(() => ''); // game closed: the fight just goes on in the terminal
const block = (reason) => console.log(JSON.stringify({ decision: 'block', reason }));

const elixir = line.match(/^elixir(?<any> any)? \| (?<move>.*?) \| (?<trigger>framework: .*)$/)?.groups;
const crux = line.match(/^crux \| (.*)$/)?.[1];
if (crux) await post('/crux', crux); // the retrospective reached Congo
else if (elixir) {
  const code = reply.match(/```\w*\n([\s\S]*?)```/)?.[1];
  const failed = await post('/elixir', JSON.stringify({ ...elixir, code, any: Boolean(elixir.any) }));
  if (failed) block(`The examples failed. Fix the code, then send the code block and the elixir line again.\n\n${failed}`);
  else block('The elixir is in. Now the Retrospective section of the referee skill.');
} else {
  // Claude sometimes puts his words on a line of their own: join them back on.
  const words = line.match(/^his words:\s*(.*)$/i)?.[1];
  const tagged = words && reply.split('\n').findLast((l) => /^\w+ \d+ \|/.test(l));
  if (tagged) line = `${tagged.trim()} | ${words}`;
  await post('/reply', line);
  // The bar empties on this line whatever it held before, so the rules decide from the line alone.
  if (fight(start, { type: 'reply', line }).foe === 0) block('Finisher! Brew the elixir: the Elixir section of the referee skill.');
}
