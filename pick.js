// The problem picker (ADR 0002): an unseen problem in rating +100..+400,
// every 5th fight from the tags of the ledger's miss lines.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const HANDLE = '12IQpts';
export const LEDGER = path.join(os.homedir(), 'Documents/workspace/meow-meow-123/cf');

export const id = (p) => `${p.contestId}${p.index}`;
export const fileName = (name) => name.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');

// ponytail: fight count = trigger lines, so a fight counts once it is won.
export function pick({ rating, problems, solved, ledger, triggers, random = Math.random }) {
  const lines = triggers.split('\n').filter((l) => l.trim());
  const ids = (ls) => ls.map((l) => l.split(' ')[0]);
  const seen = new Set([...solved, ...ledger, ...ids(lines)]);
  let pool = problems.filter((p) => p.rating >= rating + 100 && p.rating <= rating + 400
    && !seen.has(id(p)) && !seen.has(fileName(p.name)));
  if ((lines.length + 1) % 5 === 0) {
    const missed = new Set(ids(lines.filter((l) => /miss: (gap|observation)/.test(l))));
    const tags = new Set(problems.filter((p) => missed.has(id(p))).flatMap((p) => p.tags));
    const weak = pool.filter((p) => p.tags.some((t) => tags.has(t)));
    if (weak.length) pool = weak;
  }
  return pool[Math.floor(random() * pool.length)];
}

// The API allows one call per 2 s.
async function api(query) {
  const res = await (await fetch(`https://codeforces.com/api/${query}`)).json();
  if (res.status !== 'OK') throw new Error(`Codeforces API: ${res.comment}`);
  await sleep(2000);
  return res.result;
}

export async function served() {
  const [{ rating }] = await api(`user.info?handles=${HANDLE}`);
  const solved = (await api(`user.status?handle=${HANDLE}`))
    .filter((s) => s.verdict === 'OK').map((s) => id(s.problem));
  const { problems } = await api('problemset.problems');
  const ledger = fs.readdirSync(LEDGER).map((f) => path.parse(f).name);
  const triggers = fs.readFileSync(path.join(LEDGER, 'triggers.md'), 'utf8');
  return pick({ rating, problems, solved, ledger, triggers });
}
