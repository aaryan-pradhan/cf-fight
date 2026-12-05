#!/usr/bin/env node
// One local server (ADR 0001): serves the page, runs the player's claude in a
// pty over a WebSocket, and pushes reply lines from the Stop hook, the
// served problem's statement and the won fight's elixir to the page, and
// keeps the player's progress in progress.json.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import pty from 'node-pty';
import { WebSocketServer } from 'ws';
import { served } from './pick.js';
import { check, toLedger, cruxToLedger } from './elixir.js';
import { fight, start } from './fight.js';
import { fresh, won, streak } from './progress.js';

const dir = import.meta.dirname;
const files = {
  '/': 'index.html',
  '/fight.js': 'fight.js',
  '/roster.js': 'roster.js',
  '/phaser.js': 'node_modules/phaser/dist/phaser.min.js',
  '/xterm.js': 'node_modules/@xterm/xterm/lib/xterm.js',
  '/xterm.css': 'node_modules/@xterm/xterm/css/xterm.css',
  '/addon-fit.js': 'node_modules/@xterm/addon-fit/lib/addon-fit.js',
  '/katex.js': 'node_modules/katex/dist/katex.min.js',
  '/riffwave.js': 'node_modules/jsfxr/riffwave.js',
  '/sfxr.js': 'node_modules/jsfxr/sfxr.js',
  '/auto-render.js': 'node_modules/katex/dist/contrib/auto-render.min.js',
  '/cf-fight.user.js': 'cf-fight.user.js',
};
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const pages = new Set(); // open /events streams
const key = randomUUID(); // the userscript's pass: only the served page carries it
let host, origin, statement, untold; // untold: Claude has not had the statement yet
let problem, fails = 0, hinted, ledgered; // the served problem; failed example checks of its elixir; a hint taken; its trigger line went in, crux still to come
const PROGRESS = path.join(dir, 'progress.json');
const progress = () => (fs.existsSync(PROGRESS) ? JSON.parse(fs.readFileSync(PROGRESS, 'utf8')) : fresh);
const today = () => new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
const link = (p) => `https://codeforces.com/problemset/problem/${p?.contestId}/${p?.index}`;
const brave = (url) => execFile('open', ['-a', 'Brave Browser', url]); // the one browser, with the userscript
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
  if (req.method === 'POST' && req.url === '/reply') return body(req, (line) => {
    if (fight(start, { type: 'reply', line }).health < 100) hinted = true; // a hint or a quit costs health
    push('reply', line);
    res.end();
  });
  // The Stop hook's elixir: a failed check goes back to Claude, at most twice;
  // a pass goes to the ledger. Either way the fight is won: progress counts it,
  // the statement is spent and the page opens the elixir.
  if (req.method === 'POST' && req.url === '/elixir') return body(req, (s) => {
    if (!statement) return res.end(); // no fight on: a late or repeated elixir must not commit or count again
    let e;
    try { e = JSON.parse(s); } catch { return res.writeHead(400).end(); }
    const failed = check(e.code ?? '', statement?.examples ?? [], e.any);
    if (failed && ++fails < 3) return res.end(failed);
    if (!failed) try { toLedger(problem, e.code, e.trigger); ledgered = true; } catch (err) { console.log(`Ledger commit failed: ${err.message}`); }
    fs.writeFileSync(PROGRESS, JSON.stringify(won(progress(), { move: e.move, hinted, day: today() })));
    statement = null;
    push('elixir', { code: e.code, move: e.move, link: link(problem), failed });
    res.end();
  });
  // The retrospective's crux: onto this fight's trigger line once, then Congo on the page.
  if (req.method === 'POST' && req.url === '/crux') return body(req, (crux) => {
    if (ledgered) try { ledgered = false; cruxToLedger(problem, crux); } catch (err) { console.log(`Ledger crux failed: ${err.message}`); }
    push('crux', crux);
    res.end();
  });
  if (req.method === 'POST' && req.url === '/next') return next(), res.end();
  if (req.url === '/progress') {
    const p = progress();
    return res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ ...p, streak: streak(p, today()) }));
  }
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
  // A sheet: the regex keeps it inside assets/.
  const sheet = /^\/assets\/[a-z0-9-]+\/[a-z]+\.png$/.test(req.url) && fs.existsSync(path.join(dir, req.url)) && req.url.slice(1);
  const file = files[req.url] ?? sheet;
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

// Serve the next problem. The userscript reads its page, posts the statement
// here and closes the tab.
async function next() {
  statement = problem = null;
  fails = 0;
  hinted = ledgered = false;
  problem = await served().catch((e) => console.log(e.message));
  if (!problem) return console.log('No problem served.');
  brave(`${link(problem)}#cf-fight=${server.address().port}:${key}`);
}

server.listen(0, '127.0.0.1', () => {
  host = `127.0.0.1:${server.address().port}`;
  origin = `http://${host}`;
  console.log(`cf-fight on ${origin}`);
  brave(origin); // the start screen: Enter draws the first mob
});
