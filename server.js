#!/usr/bin/env node
// One local server (ADR 0001): serves the page, runs the player's claude in a
// pty over a WebSocket, and pushes reply lines from the Stop hook to the page.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import pty from 'node-pty';
import { WebSocketServer } from 'ws';

const dir = import.meta.dirname;
const files = {
  '/': 'index.html',
  '/fight.js': 'fight.js',
  '/phaser.js': 'node_modules/phaser/dist/phaser.min.js',
  '/xterm.js': 'node_modules/@xterm/xterm/lib/xterm.js',
  '/xterm.css': 'node_modules/@xterm/xterm/css/xterm.css',
  '/addon-fit.js': 'node_modules/@xterm/addon-fit/lib/addon-fit.js',
};
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const pages = new Set(); // open /events streams
let host, origin;

// The WebSocket is a shell: refuse other sites (Origin) and DNS rebinding (Host).
const trusted = (req) => req.headers.host === host && (req.headers.origin ?? origin) === origin;

const server = http.createServer((req, res) => {
  if (!trusted(req)) return res.writeHead(403).end();
  if (req.method === 'POST' && req.url === '/reply') {
    let line = '';
    req.on('data', (c) => (line += c));
    req.on('end', () => {
      for (const page of pages) page.write(`data: ${JSON.stringify(line)}\n\n`);
      res.end();
    });
    return;
  }
  if (req.url === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream' });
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

server.listen(0, '127.0.0.1', () => {
  host = `127.0.0.1:${server.address().port}`;
  origin = `http://${host}`;
  console.log(`cf-fight on ${origin}`);
  execFile('open', [origin]);
});
