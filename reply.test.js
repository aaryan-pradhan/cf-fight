import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';

// Run the real Stop hook on a reply: what it posted ([url, body]) and what it printed.
// The game answers every post with `answer` (a failed example check, say).
const run = (reply, answer = '') => new Promise((done) => {
  const posts = [];
  let out = '';
  const srv = http.createServer((req, res) => {
    let s = '';
    req.on('data', (c) => (s += c)).on('end', () => (posts.push([req.url, s]), res.end(answer)));
  }).listen(0, '127.0.0.1', () => {
    const hook = spawn('node', ['referee/hooks/reply.js'], { env: { ...process.env, CF_FIGHT_PORT: String(srv.address().port) } });
    hook.stdout.on('data', (d) => (out += d));
    hook.stdin.end(JSON.stringify({ last_assistant_message: reply }));
    hook.on('exit', () => (srv.close(), done({ posts, out })));
  });
});
const posted = async (reply) => (await run(reply)).posts[0][1];

test('his words on a line of their own still reach the game', async () => {
  assert.equal(await posted('hit 3 | Where does it end?\n\nHis words: f(l,r) = ways b[l..r] is a forest'),
    'hit 3 | Where does it end? | f(l,r) = ways b[l..r] is a forest');
});

test('a reply line on one line goes as it is', async () => {
  assert.equal(await posted('Good.\n\nhit 3 | Where does it end? | f(l,r) is a forest'), 'hit 3 | Where does it end? | f(l,r) is a forest');
});

test('the crux line goes to the game as his crux', async () => {
  const { posts } = await run('Every case is covered.\n\ncrux | AI adds a piece only when AI exists and AI-1 does not');
  assert.deepEqual(posts, [['/crux', 'AI adds a piece only when AI exists and AI-1 does not']]);
});

test('an elixir that passes the examples opens the retrospective', async () => {
  const { out } = await run('```cpp\nint main() {}\n```\nelixir | prefix xor | framework: a | concept: b | tactic: c | form: d | miss: e');
  assert.match(JSON.parse(out).reason, /Retrospective/);
});
