import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';

// Run the real Stop hook on a reply and return what it posts to /reply.
const posted = (reply) => new Promise((done) => {
  const got = [];
  const srv = http.createServer((req, res) => {
    let s = '';
    req.on('data', (c) => (s += c)).on('end', () => (got.push(s), res.end()));
  }).listen(0, '127.0.0.1', () => {
    const hook = spawn('node', ['referee/hooks/reply.js'], { env: { ...process.env, CF_FIGHT_PORT: String(srv.address().port) } });
    hook.stdin.end(JSON.stringify({ last_assistant_message: reply }));
    hook.on('exit', () => (srv.close(), done(got[0])));
  });
});

test('his words on a line of their own still reach the game', async () => {
  assert.equal(await posted('hit 3 | Where does it end?\n\nHis words: f(l,r) = ways b[l..r] is a forest'),
    'hit 3 | Where does it end? | f(l,r) = ways b[l..r] is a forest');
});

test('a reply line on one line goes as it is', async () => {
  assert.equal(await posted('Good.\n\nhit 3 | Where does it end? | f(l,r) is a forest'), 'hit 3 | Where does it end? | f(l,r) is a forest');
});
