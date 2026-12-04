// Stop hook: hands the last line of Claude's reply to the game (ADR 0002).
let input = '';
for await (const chunk of process.stdin) input += chunk;
const line = (JSON.parse(input).last_assistant_message ?? '').trim().split('\n').pop();
await fetch(`http://127.0.0.1:${process.env.CF_FIGHT_PORT}/reply`, { method: 'POST', body: line })
  .catch(() => {}); // game closed: the fight just goes on in the terminal
