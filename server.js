#!/usr/bin/env node
// One local server (ADR 0001): serves the page, runs the player's claude in a
// pty over a WebSocket, and pushes reply lines from the Stop hook and the
// served problem's statement to the page.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import pty from 'node-pty';
import { WebSocketServer } from 'ws';
import { served } from './pick.js';

const dir = import.meta.dirname;
const files = {
  '/': 'index.html',
  '/fight.js': 'fight.js',
  '/phaser.js': 'node_modules/phaser/dist/phaser.min.js',
  '/xterm.js': 'node_modules/@xterm/xterm/lib/xterm.js',
  '/xterm.css': 'node_modules/@xterm/xterm/css/xterm.css',
  '/addon-fit.js': 'node_modules/@xterm/addon-fit/lib/addon-fit.js',
  '/katex.js': 'node_modules/katex/dist/katex.min.js',
  '/auto-render.js': 'node_modules/katex/dist/contrib/auto-render.min.js',
  '/cf-fight.user.js': 'cf-fight.user.js',
};
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const pages = new Set(); // open /events streams
const key = randomUUID(); // the userscript's pass: only the served page carries it
let host, origin, statement, untold; // untold: Claude has not had the statement yet
const sse = (page, event, data) => page.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
const push = (event, data) => pages.forEach((page) => sse(page, event, data));
const body = (req, then) => {
  let s = '';
  req.on('data', (c) => (s += c));
  req.on('end', () => then(s));
};

// The WebSocket is a shell: refuse other sites (Origin) and DNS rebinding (Host).
const trusted = (req) => req.headers.host === host && (req.headers.origin ?? origin) === origin;

const server = http.createServer((req, res) => {
  // The userscript posts from codeforces.com, so it shows the key, not our Origin.
  if (req.method === 'POST' && req.url === `/statement?key=${key}` && req.headers.host === host) {
    return body(req, (s) => {
      try { statement = JSON.parse(s); } catch { return res.writeHead(400).end(); }
      untold = true;
      push('statement', statement);
      res.end();
    });
  }
  if (!trusted(req)) return res.writeHead(403).end();
  if (req.method === 'POST' && req.url === '/reply') return body(req, (line) => (push('reply', line), res.end()));
  if (req.url === '/statement') { // the referee's prompt hook: once per statement
    res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(untold ? statement : null));
    untold = false;
    return;
  }
  if (req.url === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    if (statement) sse(res, 'statement', statement);
    pages.add(res);
    req.on('close', () => pages.delete(res));
    return;
  }
  const file = files[req.url];
  if (!file) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[path.extname(file)] });
  fs.createReadStream(path.join(dir, file)).pipe(res);
});

new WebSocketServer({ server, verifyClient: ({ req }) => trusted(req) && req.headers.origin === origin })
  .on('connection', (ws) => {
    untold = Boolean(statement); // a fresh claude has not seen it
    const { CLAUDECODE, ...env } = process.env; // let it start from inside a Claude Code session
    const claude = pty.spawn('claude', [
      '--plugin-dir', path.join(dir, 'referee'),
      '--settings', JSON.stringify({ voice: { enabled: true } }),
      '/cf-fight:referee',
    ], { name: 'xterm-256color', cwd: process.cwd(), env: { ...env, CF_FIGHT_PORT: String(server.address().port) } });
    claude.onData((d) => ws.send(d));
    claude.onExit(() => ws.close());
    ws.on('message', (m) => {
      const { input, cols, rows } = JSON.parse(m);
      input ? claude.write(input) : claude.resize(cols, rows);
    });
    ws.on('close', () => claude.kill());
  });

server.listen(0, '127.0.0.1', async () => {
  const { port } = server.address();
  host = `127.0.0.1:${port}`;
  origin = `http://${host}`;
  console.log(`cf-fight on ${origin}`);
  const brave = (url) => execFile('open', ['-a', 'Brave Browser', url]); // the one browser, with the userscript
  brave(origin);
  const p = await served().catch((e) => console.log(e.message));
  if (!p) return console.log('No problem served.');
  // The userscript reads this page, posts the statement here and closes the tab.
  brave(`https://codeforces.com/problemset/problem/${p.contestId}/${p.index}#cf-fight=${port}:${key}`);
});
